# UI changes

Read [docs/design-system.md](docs/design-system.md) and [docs/performance-standard.md](docs/performance-standard.md) before implementing changes. Reuse approved color tokens and avoid hardcoding arbitrary colors. Introduce new brand colors only with explicit user approval. Update the design-system document whenever an approved design decision changes.

All future implementations must preserve the approved visual design and animation behavior defined in docs/design-system.md while complying with the technical performance requirements defined in docs/performance-standard.md. Performance improvements must not introduce noticeable visual or functional regressions without explicit user approval.

# Deployment and SEO

Read [docs/deployment.md](docs/deployment.md) before changing public routes, URL generation, assets or publishing configuration. Preserve both the GitHub Pages project path and the Cloudflare root build. Generate both from the shared templates and run `scripts/check-build.mjs` for each target. Keep `dist/` limited to rendered public files, their runtime dependencies and the applicable licenses. Preserve the production-branch indexing gate. Keep account configuration, DNS changes and publishing subject to owner approval.
