# UI changes

Read [docs/design-system.md](docs/design-system.md) and [docs/performance-standard.md](docs/performance-standard.md) before implementing changes. Reuse approved color tokens and avoid hardcoding arbitrary colors. Introduce new brand colors only with explicit user approval. Update the design-system document whenever an approved design decision changes.

All future implementations must preserve the approved visual design and animation behavior defined in docs/design-system.md while complying with the technical performance requirements defined in docs/performance-standard.md. Performance improvements must not introduce noticeable visual or functional regressions without explicit user approval.

# Deployment and SEO

Read [docs/deployment.md](docs/deployment.md) before changing public routes, URL generation, assets or publishing configuration. The full site is served from `https://stolytsia-servis.com.ua/` by Worker `stoltsya-service`. Generate both targets from the shared route list and run `scripts/check-build.mjs` for each. Keep `dist/` limited to public files, runtime dependencies and licenses. Publish only `pages-redirects/` to GitHub Pages. Preserve the old project path and one-to-one redirects for at least a year after launch. Keep generated output out of Git.

Preserve the production-branch indexing gate and preview isolation. Keep the Custom Domain and public Worker route settings in sync with the dashboard. After approved retirement of `workers.dev`, keep `workers_dev: false` and `preview_urls: true`. Obtain owner approval for account settings, DNS and production publication.
