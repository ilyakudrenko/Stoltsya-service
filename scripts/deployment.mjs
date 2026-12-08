import { copyFile, lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const pagesUrl = new URL('https://ilyakudrenko.github.io/Stoltsya-service/');
const cloudflare = '--target=cloudflare';

export function deployment(args = process.argv.slice(2), env = process.env) {
  if (args.length > 1 || (args[0] && !['--target=github-pages', cloudflare].includes(args[0]))) {
    throw new Error('Use --target=github-pages or --target=cloudflare.');
  }
  if (args[0] !== cloudflare) {
    return {target:'github-pages', base:pagesUrl.pathname, output:'.', canonical:pagesUrl.href};
  }

  const config = {target:'cloudflare', base:'/', output:'dist', canonical:null};
  if (env.WORKERS_CI !== '1' || env.WORKERS_CI_BRANCH !== 'main') return config;
  if (!['0', '1', undefined].includes(env.SITE_INDEXABLE)) throw new Error('SITE_INDEXABLE must be 0 or 1.');
  if (env.SITE_INDEXABLE !== '1') return config;

  let site;
  try { site = new URL(env.SITE_URL); } catch { /* Report a configuration error below. */ }
  const domain = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/;
  const reserved = /(?:^|\.)(?:workers\.dev|pages\.dev|github\.io|example\.(?:com|org|net)|example|invalid|localhost|local|test|internal)$/;
  if (!site || !/^https:\/\/[a-z0-9.-]+\/?$/i.test(env.SITE_URL.trim()) ||
      !domain.test(site.hostname) || reserved.test(site.hostname) || site.hostname.startsWith('www.')) {
    throw new Error('SITE_URL must be the confirmed public HTTPS hostname at the site root (without www).');
  }
  return {...config, canonical:site.href};
}

// Leaflet is loaded by location-map.js. Its unused default icons are replaced
// by a branded divIcon. The navigational SVGs are compiled into the HTML.
const extraFiles = [
  'assets/vendor/leaflet/leaflet.css',
  'assets/vendor/leaflet/leaflet.js',
  'assets/vendor/leaflet/LICENSE',
  'assets/fonts/manrope-LICENSE.txt',
  'assets/fonts/ibm-plex-sans-LICENSE.txt',
  'assets/icons/tabler/LICENSE.txt',
  'assets/icons/lucide/LICENSE.txt',
  'assets/icons/icon-monks/LICENSE.md',
  'assets/third-party-notices.txt',
];

const staticFile = /^(?:assets\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.(?:css|js|webp|png|jpe?g|avif|svg|ico|woff2?)|style\.css|(?:catalog|concrete|location-map)\.js)$/i;

export function htmlReferences(html) {
  return [
    ...Array.from(html.matchAll(/\s(?:href|src|data-module)="([^"]+)"/g), ([, value]) => value),
    ...Array.from(html.matchAll(/\ssrcset="([^"]+)"/g), ([, value]) =>
      value.split(',').map((candidate) => candidate.trim().split(/\s+/)[0])).flat(),
  ];
}

export async function prepareCloudflare(output, documents, socialAssets) {
  const files = new Set([...extraFiles, ...socialAssets]);
  for (const html of documents.values()) {
    for (const reference of htmlReferences(html)) {
      const file = reference.split(/[?#]/, 1)[0].replace(/^\//, '');
      if (staticFile.test(file)) files.add(file);
    }
  }
  for (const file of files) {
    if (!file.endsWith('.css') || file.startsWith('assets/vendor/leaflet/')) continue;
    const css = await readFile(file, 'utf8');
    for (const [, url] of css.matchAll(/url\(\s*['"]?([^\s'")]+)['"]?\s*\)/g)) {
      if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue;
      const resource = new URL(url, new URL(file, 'https://assets.invalid/')).pathname.slice(1);
      if (!staticFile.test(resource)) throw new Error(`Unsupported public CSS asset: ${resource}`);
      files.add(resource);
    }
  }
  // Validate before cleaning the prior output, and do not follow asset symlinks.
  for (const file of files) {
    if (!(await lstat(file)).isFile()) throw new Error(`Expected a regular public asset: ${file}`);
  }
  await rm(output, {recursive:true, force:true});
  await mkdir(output);
  for (const file of files) {
    const dest = join(output, file);
    await mkdir(dirname(dest), {recursive:true});
    await copyFile(file, dest);
  }
  return files.size;
}

export async function writeCloudflareHeaders(output, canonical) {
  const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Robots-Tag: noindex
`;
  // All alternate hostnames, including workers.dev and Version URLs, keep noindex.
  const indexableHost = canonical ? `\n${canonical}*\n  ! X-Robots-Tag\n` : '';
  await writeFile(join(output, '_headers'), headers + indexableHost);
}
