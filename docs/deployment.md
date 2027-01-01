# Production deployment and technical SEO

GitHub `ilyakudrenko/Stoltsya-service` → `main` → Cloudflare Workers Builds → `dist/` → existing Worker `stoltsya-service` → [production](https://stolytsia-servis.com.ua/). Workers Static Assets serves the site without application code. A separate GitHub Actions job publishes only redirects for the [old project address](https://ilyakudrenko.github.io/Stoltsya-service/).

## Build and validate

Use Node.js 20+ for static generation. Wrangler 4.171.1 requires Node.js 22.12+. Run from the repository root.

```sh
node scripts/build.mjs --target=cloudflare
node scripts/check-build.mjs --target=cloudflare
node scripts/build.mjs --target=github-pages
node scripts/check-build.mjs --target=github-pages
npm ci
npx wrangler deploy --dry-run
npx wrangler dev --local --infer-origin-from-routes=false
```

The default build and preview target is Cloudflare. `node scripts/preview.mjs` serves `dist/` at `http://127.0.0.1:8766/`. With `--target=github-pages` it serves `pages-redirects/` under `/Stoltsya-service/`. Both local previews send `X-Robots-Tag: noindex`. Set `PORT` to change the local port.

For a local production SEO test, use the following environment on both commands. Rebuild without it before routine preview work.

```sh
WORKERS_CI=1 WORKERS_CI_BRANCH=main SITE_INDEXABLE=1 SITE_URL=https://stolytsia-servis.com.ua/ node scripts/build.mjs --target=cloudflare
WORKERS_CI=1 WORKERS_CI_BRANCH=main SITE_INDEXABLE=1 SITE_URL=https://stolytsia-servis.com.ua/ node scripts/check-build.mjs --target=cloudflare
```

`scripts/deployment.mjs` accepts only the official origin, with or without the trailing slash, for an indexable build. The gate requires all four settings above. With the gate open, canonical URLs, Open Graph, structured data, sitemap and the sitemap entry in robots.txt use the official HTTPS origin. The alias `materials/concrete/zbv/` points to `materials/concrete/#precast-catalog`. The alias and 404 have HTML `noindex` and stay out of the sitemap.

Local and branch builds omit the sitemap and canonical metadata and send HTML and HTTP `noindex`. The production `_headers` removes the HTTP restriction only on the official hostname. To verify this locally, use the Wrangler command above with `curl -I -H 'Host: stolytsia-servis.com.ua' http://127.0.0.1:8787/` and then a preview hostname. Wrangler otherwise infers the origin from the configured route. [Static headers](https://developers.cloudflare.com/workers/static-assets/headers/).

## Release procedure

Get owner approval for dashboard changes, DNS, the merge and production release. Check the current deployment and save the previous settings and commit for rollback. Verify the existing Worker and HTTPS site before moving legacy traffic. Keep the existing apex DNS entry.

### Cloudflare Workers Builds

Open **Workers & Pages → stoltsya-service → Settings → Builds**. Check the existing GitHub connection and automatic builds. Use the settings below.

| Setting | Value |
| --- | --- |
| Repository | `ilyakudrenko/Stoltsya-service` |
| Root directory | `/` |
| Production branch | `main` |
| Build command | `node scripts/build.mjs --target=cloudflare && node scripts/check-build.mjs --target=cloudflare` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |
| Preview Builds | On |
| Build variable `NODE_VERSION` | `24.22.1` |
| Build variable `SITE_URL` | `https://stolytsia-servis.com.ua/` |
| Build variable `SITE_INDEXABLE` | `1` after indexing approval, otherwise `0` |

Set these under **Build variables and secrets**. Cloudflare supplies `WORKERS_CI` and `WORKERS_CI_BRANCH`. In **Settings → Domains & Routes**, verify that the existing production custom domain is `stolytsia-servis.com.ua` and preview URLs are enabled. Check for additional routes before deployment, since Wrangler manages the configured routes. `wrangler.jsonc` declares the custom domain, the existing Worker name, `./dist`, automatic trailing slashes and a custom 404. [Build settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

### HTTP and www

1. In the **stolytsia-servis.com.ua** zone, check **SSL/TLS → Edge Certificates** for an active certificate covering the apex and `www`. Check existing rules for conflicts.
2. In **DNS → Records**, if `www` is free, add **CNAME**, name `www`, target `stolytsia-servis.com.ua`, **Proxied** (orange cloud), TTL **Auto**. If a record already exists, verify its purpose before changing it.
3. In **Rules → Redirect Rules → Create rule → Single Redirect**, create these two **Wildcard pattern** rules. Select **301**, enable **Preserve query string**, and place them before broader redirects. The first wildcard in `http*` captures the optional `s`.

   | Name | Request URL | Target URL |
   | --- | --- | --- |
   | www to apex | `http*://www.stolytsia-servis.com.ua/*` | `https://stolytsia-servis.com.ua/${2}` |
   | apex to HTTPS | `http://stolytsia-servis.com.ua/*` | `https://stolytsia-servis.com.ua/${1}` |

4. Test each source with `curl -sSI` on `/materials/concrete/order/?topic=concrete&item=foo`. Expect one 301 with the exact HTTPS apex path and query, followed by 200. Check the root and an unknown path too. [WWW redirect](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) · [Wildcard settings](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/).

### GitHub Pages and retirement of the public Worker URL

1. Before merging, open **GitHub → Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. Verify the project still uses its default Pages URL. The new commit removes the old generated root files, so branch publishing would expose source files and lose the old pages. [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Merge the approved change to `main`. Verify the Cloudflare build and **Actions → Legacy GitHub Pages redirects** for that commit. If needed, run the workflow manually on `main`. It uploads only `pages-redirects/`. Keep the redirects for at least one year from the switch. Record the launch date.
3. Verify the old home, nested URLs, query parameters and fragments in a browser. Known paths return 200 with a fixed destination, a normal link and an immediate HTML refresh when JavaScript is unavailable. JavaScript preserves the query and fragment. Unknown paths return 404. Keep crawling allowed. [Google site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) · [Redirect types](https://developers.google.com/search/docs/crawling-indexing/301-redirects).
4. Verify the official site and an isolated preview. After separate approval, set `workers_dev` to `false` in `wrangler.jsonc` and deploy through `main`. Keep `preview_urls: true` and `previews: {}`. Confirm in **Settings → Domains & Routes** that the [public Worker address](https://stoltsya-service.stolytsia-servis-tech.workers.dev/) no longer serves the site. Static `_redirects` matches paths across hosts. A host-specific redirect here would require application logic. [Static redirects](https://developers.cloudflare.com/workers/static-assets/redirects/) · [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).

## Launch and release checks

Verify the deployment commit in **Workers & Pages → stoltsya-service → Deployments**. Visit the homepage, catalogue, nested material and equipment pages, concrete and precast catalogue, services, contacts, projects, careers and privacy. Confirm direct nested loads, one trailing-slash redirect and a real HTTP 404. Confirm photos, fonts, mobile navigation and animations. Check the Leaflet logo marker, tiles, attribution and the Google Maps link. Test draft preparation and copy without sending. General inquiries use `+380505110506`, concrete inquiries use `+380676612156`.

Check DevTools or HTTP headers for correct MIME types, ETag/revalidation, security headers and the intended indexing policy. On the final apex, check self-canonicals, absolute OG images, sitemap XML and absence of `noindex` from indexable pages. Check that the sitemap omits the legacy alias and 404. Check the legacy redirects and the preview indexing policy separately. Verify the public Worker URL according to the approved retirement stage.

If a build fails, check the configured project name, root, Node version, lockfile, branch, asset paths and build log. For missing assets check `dist/` and the production Network panel. For a missing Preview URL, check the Preview toggle, native Worker Preview mode and pinned Wrangler. For apex `noindex`, verify the CI branch, build variables and host, then inspect the generated `_headers`. Avoid blanket cache rules and manual purges. Workers Static Assets uses ETag and revalidates by default. Keep HTML and non-versioned asset paths revalidatable. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Build troubleshooting](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/).

To roll back, use **Deployments → previous known-good version → Rollback**. Verify routing, assets and indexing again, including whether the chosen version predates SEO activation. Restore the intended Git revision through a reviewed change before the next automatic deploy. Preserve the Worker name, custom domain and approved route settings. For a Pages failure, rerun the last successful redirects workflow or revert the faulty change on main. Disable only a faulty redirect rule if necessary and retest the apex. [Rollback guide](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).

## Search Console, Business Profile and migration

- In Google Search Console, add a **Domain** property for the confirmed apex. Copy Google's supplied TXT record into Cloudflare DNS and complete verification. Leave the TXT record in place. Submit `sitemap.xml` under **Sitemaps**. Use **URL Inspection → Test live URL** for the home, concrete and representative product and equipment pages. Request indexing after the live checks pass. Monitor **Page indexing**, **Performance** and **Core Web Vitals** as field data becomes available. [Ownership verification](https://support.google.com/webmasters/answer/9008080) · [Sitemaps](https://support.google.com/webmasters/answer/7451001) · [URL Inspection](https://support.google.com/webmasters/answer/9012289) · [Core Web Vitals](https://support.google.com/webmasters/answer/9205520).
- Find and claim the existing company profile, or create one only if there is no appropriate listing and the business is eligible. Complete Google's required verification. Add the final URL, approved name and photos, business categories, verified customer-facing address or service area, confirmed hours and appropriate public phone. The site keeps the concrete line separate from general sales. Confirm legal/business name, pickup address and coordinates, delivery area, public hours and profile contact details before publishing them. The supplied map point is a Street View reference. [Business Profile](https://support.google.com/business/answer/2911778) · [Verification](https://support.google.com/business/answer/7107242).
## Optional Web Analytics and security

Use **Cloudflare → Web Analytics → Add a site** and choose the production apex. For a proxied host, use automatic injection and verify the beacon and reporting after approval. If automatic injection is unavailable, use the exact snippet supplied for the confirmed hostname in `shell()` immediately before `</body>`, scoped to the approved Cloudflare production build. Review the Ukrainian privacy text before enabling analytics. It currently describes the in-browser SMS draft, hosting and map requests. Document the added performance beacon, recipient and data handling in the notice. [Web Analytics setup](https://developers.cloudflare.com/web-analytics/get-started/) · [Data collection](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/).

Use MFA and separate collaborator accounts with least privilege, and store recovery codes securely. Prefer the Git integration's managed deployment credentials. If a token is required in the future, scope it to the needed actions and store it in the provider's secret manager. Keep `dist/` limited to public output. The static build sends `nosniff`, a referrer policy that keeps the cross-site origin for map requests, framing denial, and a permissions policy for camera, microphone and geolocation. The map needs none of those device features. Keep resources compatible with any future CSP.

Workers Free currently allows 20,000 static assets per version and 25 MiB per file. Static asset requests are free and unlimited. Workers Builds Free includes 3,000 build minutes monthly, one concurrent build and a 20-minute build timeout. The anticipated recurring cost is registration and renewal of the domain while use stays within the Free plan. [Static asset limits](https://developers.cloudflare.com/workers/static-assets/#limits) · [Pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Build limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).
