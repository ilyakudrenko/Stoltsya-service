import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { deployment, htmlReferences } from './deployment.mjs';

const { target, base, output, canonical } = deployment();
const cloudflare = target === 'cloudflare';
const files = await readdir(output, {recursive:true});
const htmlFiles = files.filter((file) => file.endsWith('.html') &&
  (cloudflare || !/^(?:dist|node_modules|\.wrangler|\.git)\//.test(file)));
const pages = new Map(await Promise.all(htmlFiles.map(async (file) => {
  const route = file.replace(/(?:^|\/)index\.html$/, (suffix) => suffix.startsWith('/') ? '/' : '');
  return [route, await readFile(join(output,file),'utf8')];
})));
assert.ok(pages.has('') && pages.has('404.html'),'Missing homepage or custom 404');
const origin = canonical ?? 'https://local.invalid/';
const baseUrl = new URL(base, origin);
const titles = new Set();
const descriptions = new Set();
const canonicals = [];
const resources = new Set();

for (const [route, html] of pages) {
  const label = route || '/';
  const expected = canonical && !html.includes('http-equiv="refresh"') && route !== '404.html'
    ? new URL(route,canonical).href : null;
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title?.trim() && !titles.has(title), `Missing or duplicate title on ${label}`);
  assert.ok(description?.trim() && !descriptions.has(description), `Missing or duplicate description on ${label}`);
  titles.add(title);
  descriptions.add(description);
  assert.ok(html.includes('<html lang="uk">') && html.includes(`<base href="${base}">`), label);
  assert.equal(Array.from(html.matchAll(/<h1\b/g)).length,1,`Heading on ${label}`);
  assert.ok(Array.from(html.matchAll(/<img\b[^>]*>/g)).every(([tag]) => /\salt="[^"]*"/.test(tag)),
    `Image alt attribute on ${label}`);
  assert.deepEqual(Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g), ([, url]) => url),
    expected ? [expected] : [], `Canonical on ${label}`);
  assert.equal(html.includes('<meta name="robots" content="noindex">'),!expected,label);
  const og = html.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert.equal(html.includes(`<meta property="og:url" content="${expected}">`),!!expected,label);
  if (expected) {
    canonicals.push(expected);
    assert.ok(og?.startsWith(baseUrl.href+'assets/'),`Social image on ${label}`);
  } else {
    assert.equal(og,undefined,label);
  }
  for (const [, schema] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) JSON.parse(schema);
  for (const reference of [...htmlReferences(html), ...(og ? [og] : [])]) {
    const url = new URL(reference, baseUrl);
    if (url.origin !== baseUrl.origin) continue;
    assert.ok(url.pathname.startsWith(base), `Wrong base path on ${label}: ${reference}`);
    const destination = url.pathname.slice(base.length);
    if (!pages.has(destination)) resources.add(destination);
  }
}
for (const resource of resources) {
  assert.ok((await stat(join(output, resource))).isFile(), `Missing resource: ${resource}`);
}
const robots = await readFile(join(output,'robots.txt'),'utf8');
assert.equal(robots, `User-agent: *\nAllow: /\n${canonical ? `Sitemap: ${canonical}sitemap.xml\n` : ''}`);
if (canonical) {
  const sitemap = await readFile(join(output,'sitemap.xml'),'utf8');
  const entries = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
  assert.deepEqual(entries.sort(),canonicals.sort(),'Sitemap and canonical URLs must agree');
} else {
  assert.ok(!files.includes('sitemap.xml'),'Preview must omit sitemap.xml');
}
if (cloudflare) {
  const headers = await readFile(join(output,'_headers'),'utf8');
  assert.ok(headers.includes('X-Robots-Tag: noindex'));
  assert.equal(headers.includes('! X-Robots-Tag'),!!canonical);
  if (canonical) assert.ok(headers.includes(`\n${canonical}*\n  ! X-Robots-Tag\n`));
}
console.log(`Checked ${pages.size} ${target} pages, ${resources.size} linked public files and ${canonicals.length} canonical URLs.`);
