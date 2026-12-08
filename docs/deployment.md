# Production deployment and technical SEO

GitHub `ilyakudrenko/Stoltsya-service` → Cloudflare Workers Builds → `dist/` → Workers Static Assets → custom HTTPS domain. The Worker serves the static multipage site with no application runtime, database or external form submission. The existing GitHub Pages site remains available during migration.

## Build and validate

Use Node.js 20+ for static generation and the existing Pages preview. Wrangler 4.171.1 is locked as a dev dependency and needs Node.js 22.12+. Workers Builds uses the preinstalled Node.js 24.22.1.

| Environment | Command | Output and indexing |
| --- | --- | --- |
| GitHub Pages | `node scripts/build.mjs` | Repository root at `/Stoltsya-service/`, canonical to the established Pages site |
| Local Pages preview | `node scripts/preview.mjs` | `http://127.0.0.1:8766/Stoltsya-service/`, local server sends `X-Robots-Tag: noindex`. Set `PORT` if necessary |
| Local Cloudflare or branch preview | `node scripts/build.mjs --target=cloudflare` | Root paths in `dist/`, HTML and HTTP `noindex`, no canonical or sitemap |
| Cloudflare production | Same Cloudflare build command | Same files and routes, with canonical URLs and sitemap when the production gate is open |

Run from the repository root:

```sh
node scripts/build.mjs
node scripts/check-build.mjs
node scripts/build.mjs --target=cloudflare
node scripts/check-build.mjs --target=cloudflare
npm ci
npx wrangler deploy --dry-run
npx wrangler dev --local
```

Open the localhost URL printed by Wrangler (port 8787 by default). Production SEO can be exercised locally by running both Cloudflare commands with `WORKERS_CI=1 WORKERS_CI_BRANCH=main SITE_INDEXABLE=1 SITE_URL` set to an explicitly selected test origin with a syntactically valid public hostname. Use localhost with a matching HTTP Host header to test that hostname without resolving it publicly. Rebuild with the gate closed after testing.

`scripts/deployment.mjs` defines the base, output, canonical origin and indexing policy. Cloudflare replaces only `dist/`. The build copies assets referenced by generated HTML and first-party CSS, explicitly listed runtime dependencies such as Leaflet, and license notices. The asset-only Wrangler configuration uses auto-trailing-slash and a custom HTTP 404 page. The existing `materials/concrete/zbv/` URL leads to the precast catalogue within `materials/concrete/`. It remains a non-indexable HTML refresh fallback and is excluded from both sitemaps.

## Owner setup in Cloudflare

After review and approval of the repository changes:

1. In **Workers & Pages → Create application → Import a repository**, authorize the GitHub integration for `ilyakudrenko/Stoltsya-service` and choose that repository. Use Workers Free. Keep the existing GitHub Pages settings during this rollout.
2. Enter these values in Workers Builds. Cloudflare installs the locked dependencies using the repository lockfile. If this is an existing Worker with legacy branch versions, use **Set up Worker Previews** in Builds before enabling isolated previews.

   | Setting | Value |
   | --- | --- |
   | Worker name | `stolytsia-servis` |
   | Repository | `ilyakudrenko/Stoltsya-service` |
   | Root directory | `/` |
   | Production branch | `main` |
   | Build command | `node scripts/build.mjs --target=cloudflare && node scripts/check-build.mjs --target=cloudflare` |
   | Deploy command | `npx wrangler deploy` |
   | Preview command | `npx wrangler preview` |
   | Enable Preview Builds | On |
   | Static assets | `./dist` in `wrangler.jsonc` |
   | Build variable `NODE_VERSION` | `24.22.1` |
   | Build variable `SITE_INDEXABLE` | `0` for initial testing |
   | Build variable `SITE_URL` | Leave unset for initial testing |

   Cloudflare supplies `WORKERS_CI` and `WORKERS_CI_BRANCH`. Leave them under Cloudflare control. Set project variables under **Settings → Builds → Build variables and secrets**. The site has no runtime variables or deployment credentials in source. Use the native integration and restrict its repository access. [Build settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Branch settings](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) · [Build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/).

3. For initial testing, use the Worker URL shown in **Domains** (`stolytsia-servis.<account-subdomain>.workers.dev`). Keep Preview enabled for branch review. Pushes to `main` deploy to the Worker. Other branches build isolated Worker Previews with their own URLs. Run the smoke checks below and confirm that both temporary host types send `X-Robots-Tag: noindex` and omit `sitemap.xml`. [Worker Previews](https://developers.cloudflare.com/workers/previews/).
4. After domain registration and HTTPS verification, set `SITE_URL` to the confirmed apex HTTPS origin, with no path, query or fragment. The current candidate `stolytsia-servis.com.ua` is unconfirmed. Set `SITE_INDEXABLE=1` and rerun the build from `main`. All conditions must be present to emit canonical URLs, Open Graph URLs and images, structured data and a sitemap. Other branches ignore the two SEO variables. The production asset headers remove `noindex` only for the configured hostname, so alternate Worker URLs remain non-indexable even if they serve the production artifact. Leave crawling allowed in `robots.txt` so crawlers can see the header. [Static headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## Domain, DNS and HTTPS

1. Confirm the hostname and registration and renewal terms. Register through Cloudflare Registrar if it offers that zone, or through a registrar that supports it. Onboard the apex domain in Cloudflare and select Free.
2. Compare imported DNS with the authoritative zone. Preserve MX, TXT, SPF, DKIM, DMARC and other existing service records. At the registrar, use the nameservers assigned by Cloudflare. If DNSSEC is configured, follow the setup guide for removing and later restoring the correct DS record. Wait for the zone to show Active. [Cloudflare DNS setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/).
3. In **Worker → Domains → Add → Custom Domain**, enter the apex and select **Production** for the traffic scope if prompted. Resolve any conflicting web record deliberately. Cloudflare creates the necessary DNS record and issues TLS. Enable **Always Use HTTPS** and wait for the edge certificate to cover apex and `www`. [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
4. Make `www` proxied in the same zone (for example, a proxied CNAME to the apex if no web record already occupies `www`). In **Rules → Redirect Rules → Single Redirects**, use **Wildcard pattern**, request `https://www.<confirmed-domain>/*`, target `https://<confirmed-domain>/${1}`, status **301**, **Preserve query string** on. Replace each bracketed domain with the actual apex. Test `/materials/concrete/order/?topic=concrete` and verify the path and query on the apex. [Cloudflare WWW redirect](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/).
5. Verify public routes and HTTPS before activating indexing. Then enable the indexing settings from step 4 of Owner setup and verify the final build. The alternate host rule covers successful static responses, while the custom 404 itself also has HTML `noindex`.

## Launch and release checks

Verify the deployment commit in **Workers & Pages → stolytsia-servis → Deployments**. Visit the homepage, catalogue, nested material and equipment pages, concrete and precast catalogue, services, contacts, projects, careers and privacy. Confirm direct nested loads, one trailing-slash redirect and a real HTTP 404. Confirm photos, fonts, mobile navigation and animations. Check the Leaflet logo marker, tiles, attribution and the Google Maps link. Test draft preparation and copy without sending. General inquiries use `+380505110506`, concrete inquiries use `+380676612156`.

Check DevTools or HTTP headers for correct MIME types, ETag/revalidation, security headers and the intended indexing policy. On the final apex, check self-canonicals, absolute OG images, sitemap XML and absence of `noindex` from indexable pages. Check that the sitemap omits the legacy alias and 404. Test the old host and alternate Worker host separately.

If a build fails, check the configured project name, root, Node version, lockfile, branch, asset paths and build log. For missing assets check `dist/` and the production Network panel. For a missing Preview URL, check the Preview toggle, native Worker Preview mode and pinned Wrangler. For apex `noindex`, verify the CI branch, build variables and host, then inspect the generated `_headers`. Avoid blanket cache rules and manual purges. Workers Static Assets uses ETag and revalidates by default. Keep HTML and non-versioned asset paths revalidatable. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Build troubleshooting](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/).

To roll back, use **Deployments → previous known-good version → Rollback**. Verify routing, assets and indexing again, including whether the chosen version predates SEO activation. Restore the intended Git revision through a reviewed change before the next automatic deploy. [Rollback guide](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).

## Search Console, Business Profile and migration

- In Google Search Console, add a **Domain** property for the confirmed apex. Copy Google's supplied TXT record into Cloudflare DNS and complete verification. Leave the TXT record in place. Submit `sitemap.xml` under **Sitemaps**. Use **URL Inspection → Test live URL** for the home, concrete and representative product and equipment pages. Request indexing after the live checks pass. Monitor **Page indexing**, **Performance** and **Core Web Vitals** as field data becomes available. [Ownership verification](https://support.google.com/webmasters/answer/9008080) · [Sitemaps](https://support.google.com/webmasters/answer/7451001) · [URL Inspection](https://support.google.com/webmasters/answer/9012289) · [Core Web Vitals](https://support.google.com/webmasters/answer/9205520).
- Find and claim the existing company profile, or create one only if there is no appropriate listing and the business is eligible. Complete Google's required verification. Add the final URL, approved name and photos, business categories, verified customer-facing address or service area, confirmed hours and appropriate public phone. The site keeps the concrete line separate from general sales. Confirm legal/business name, pickup address and coordinates, delivery area, public hours and profile contact details before publishing them. The supplied map point is a Street View reference. [Business Profile](https://support.google.com/business/answer/2911778) · [Verification](https://support.google.com/business/answer/7107242).
- Keep the GitHub Pages build available until Cloudflare is verified. After launch approval, prefer one-to-one permanent HTTP redirects if the old host can provide them. GitHub Pages does not offer arbitrary server-side redirects on its default project URL. Evaluate its supported custom-domain redirect behavior separately before considering any domain move through Pages. Otherwise retain per-page cross-domain canonicals and update old internal links and sitemap in a separately approved migration, or deploy a mapped immediate HTML refresh where needed. An HTML refresh still returns HTML with status 200. Once visitors and search engines have moved, retire the old copy only with approval. [Google site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) · [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages).

## Optional Web Analytics and security

Use **Cloudflare → Web Analytics → Add a site** and choose the production apex. For a proxied host, use automatic injection and verify the beacon and reporting after approval. If automatic injection is unavailable, use the exact snippet supplied for the confirmed hostname in `shell()` immediately before `</body>`, scoped to the approved Cloudflare production build. Review the Ukrainian privacy text before enabling analytics. It currently describes the in-browser SMS draft, hosting and map requests. Document the added performance beacon, recipient and data handling in the notice. [Web Analytics setup](https://developers.cloudflare.com/web-analytics/get-started/) · [Data collection](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/).

Use MFA and separate collaborator accounts with least privilege, and store recovery codes securely. Prefer the Git integration's managed deployment credentials. If a token is required in the future, scope it to the needed actions and store it in the provider's secret manager. Keep `dist/` limited to public output. The static build sends `nosniff`, a referrer policy that keeps the cross-site origin for map requests, framing denial, and a permissions policy for camera, microphone and geolocation. The map needs none of those device features. Keep resources compatible with any future CSP.

Workers Free currently allows 20,000 static assets per version and 25 MiB per file. Static asset requests are free and unlimited. Workers Builds Free includes 3,000 build minutes monthly, one concurrent build and a 20-minute build timeout. The anticipated recurring cost is registration and renewal of the domain while use stays within the Free plan. [Static asset limits](https://developers.cloudflare.com/workers/static-assets/#limits) · [Pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Build limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).
