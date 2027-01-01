# Industrial Performance

## Performance governance

Use [the design system](design-system.md) for approved appearance and motion. Preserve animation durations, delays, easing, keyframes, trajectories, opacity, color treatment, responsive layouts, and interaction behavior. Measure the current implementation before changing it. Keep a change when a measurable saving or a confirmed lifecycle improvement justifies it. Require explicit approval for visible or functional compromises. The static build uses Node.js and browser-native HTML, CSS and JavaScript. Add a dependency only when the existing stack cannot meet a demonstrated need.

Use the 16.7 ms frame budget at 60 Hz as a reference. Aim for field p75 LCP at or below 2.5 s, INP at or below 200 ms and CLS at or below 0.1. Use Lighthouse Performance 90+ as a lab target where practical. Report lab timing, blocking, heap samples and frame observations separately from field Core Web Vitals.

## Motion rendering

Prefer compositor-friendly transforms and opacity when they produce the approved effect. Keep the existing filters, masks, clips and gradients where the design depends on them. Animate named properties. Group layout reads before animation writes, reuse stable geometry, and invalidate it on a genuine size change. Use local, temporary `will-change` only after a trace shows a benefit. The current implementation adds no layer-promotion hints.

## Resource loading and assets

- Let the parser find the foreground hero pair immediately. Keep high fetch priority on the mixer; keep the plant and mixer in the same decode gate. Match `sizes` to the actual panorama width, including the tablet rules. Use the 480 and 840 px WebP variants at suitable widths and retain the existing 760, 1200 and 1800 px choices.
- Mobile Cinematic shares the same two images and animation controller with desktop. Reserve the scene height in CSS before either image loads. Use the actual canvas width for the mobile mixer source selection and the viewport width for the dimmed, cropped plant. Keep the decorative layers inside the scene and implement the fixed mist and photo fade with CSS gradients.
- Keep below-the-fold images lazy and give them stable CSS frames or intrinsic dimensions. Declare rendered slot sizes for homepage directions, the process gallery, the product-card grid, the two-column product illustrations and the detail galleries. Account for photographic cover fitting when it requires pixels beyond the slot width.
- Keep approved originals. Recent derivatives are WebP, include 384 px product illustrations and 480 or 760 px gallery photographs where applicable, and are selected by browser density and slot width. Keep the full-resolution versions in `srcset` and gallery links. Preserve proportions, printed text, texture, colors and alpha. Inspect the smallest chosen images at their rendered size and verify high-density candidates. Use AVIF or additional variants only after a measured quality and decoding comparison.
- Native lazy loading prepares both Material Reveal layers before hover. Enable the reveal after the second image decodes. Prepare the process frames before selection and retain the current image while decoding.
- Keep the approved Latin and Cyrillic Manrope and IBM Plex Sans variable WOFF2 subsets, their Unicode ranges and `font-display: swap`. Both scripts appear on the measured pages. Keep the canonical logo unchanged.
- The shared script is deferred. Load map code and vendor assets only when the map enters the viewport. Retain readable CSS and JS sources and the build's revisioned URLs. Use hosting compression for text assets; introduce production minification only when measured savings justify a reproducible build step.
- Keep the native page-transition opt-in in the generated head under the existing motion preference. Wrangler testing showed intermittent opt-in failures when the rule depended on the external stylesheet. Keep the animation definitions and timings in the shared CSS.
- Verify that the [Cloudflare output](deployment.md) contains every responsive image candidate and runtime-loaded asset. Keep the platform's default ETag revalidation for HTML and fixed asset paths. Reserve immutable caching for paths that change with asset contents.

## Component lifecycle

Initialize each component once per document. Scope listeners and observers to their component, unobserve completed one-shot entries and remove resources on page exit where appropriate. Preserve back/forward restoration. Use the Page Visibility API and intersection state for background suspension. Keep the reduced-motion and resource-failure fallbacks.

| Component | Current performance rule |
| --- | --- |
| Industrial Panorama and Grid Signal + Independent Drive | Keep the plant static. Decode both images, measure the SVG grid once, append its squares as a fragment and let CSS schedule the stagger. Keep the approved watchdog, cleanup and replay behavior. |
| Signal Stroke and Smart Scroll | Use the existing CSS transitions and one passive scroll listener with a single scheduled frame. Check the focused element directly. Keep all thresholds and avoid header measurements on scroll. |
| Hybrid Editorial, Industrial Shadow and Material Reveal | Keep the 4:3 frame, the wrapper translation and the separate image-scale/filter track. Use `srcset` on both layers. For FLIP, snapshot all retained card positions before starting any animations. |
| Industrial Process | Keep the existing 5000 ms clock and pause/resume behavior. Scope the per-frame progress property to the active segment fill. Inspect the focused element directly and use the existing intersection, visibility and page lifecycle events. |
| Industrial Equipment Fade | Keep the existing single photograph, masks, static grid and one-time opacity reveal. Use responsive photo candidates. |
| Map Panorama | Initialize Leaflet only at the viewport, keep the reserved stage, reuse vendor resources per document and retain the existing resize and cleanup behavior. Request only tiles needed for the visible view; respect provider attribution and caching policy. |
| Concrete Division V4 | Use one art-directed picture with a reserved landscape or portrait aspect ratio. Load the dedicated script on the Concrete page only. Reuse one marker and contour set across orientations. Loop the pulse in view, pause it in hidden tabs and offscreen, and preserve the reduced-motion fallback. |

## Cross-device validation

Compare cold runs in the same browser, viewport, DPR, throttling, cache state and launch mode. Use representative Chromium desktop and mobile, Safari or WebKit, Firefox and tablet contexts where available. Label emulation and unavailable environments. Verify CSS masks, transparent assets, touch, keyboard, reduced motion, loading failures, preserved animation parameters, and responsive geometry. Preserve navigation, catalog, inquiry, slideshow and map interactions. Keep device support based on browser capabilities and preferences.

For visual regression checks, capture both versions at the same animation times and compare with fonts and images ready. Review crop and compression differences at the intended viewing size. For map interaction automation, intercept tile requests locally and verify provider rendering separately.

## Release measurement

The baseline is commit `405f8d7` on `ilyas-changes`. Measure the homepage, catalog, river sand, crushed stone, contacts and equipment before and after. Use a localhost static server with the production root path (use the original project path for historical measurements), gzip for text resources and cache disabled. Record median values from three cold Chrome 158.0.8127.108 runs at 390 × 844, DPR 2, 4× CPU slowdown, 1.6 Mbps download and 150 ms simulated latency. Read buffered FCP/LCP, CLS and long tasks, plus Resource Timing after network idle and a 650 ms settling period. Included bytes are encoded response bodies, excluding headers. This is a fixed laboratory scenario, which can include native lazy requests made near the initial viewport.

Document changes to this method before comparing future figures.


| Page | FCP ms | LCP ms | Initial kB | WebP kB | Requests | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 616 → 612 | 1920 → 1600 | 850 → 502 | 709 → 361 | 15 → 15 | 0.0009 → 0.0009 |
| `materials/` | 512 → 524 | 512 → 524 | 934 → 416 | 796 → 277 | 20 → 20 | 0.0006 → 0.0006 |
| `materials/sand/` | 552 → 548 | 1116 → 548 | 465 → 264 | 328 → 126 | 14 → 14 | 0.0005 → 0.0005 |
| `materials/crushed-stone/` | 560 → 568 | 888 → 568 | 1028 → 356 | 890 → 217 | 17 → 17 | 0.0070 → 0.0070 |
| `contacts/` | 540 → 544 | 540 → 544 | 141 → 141 | 0 → 0 | 11 → 11 | 0.0000 → 0.0000 |
| `equipment/` | 508 → 492 | 508 → 492 | 207 → 207 | 70 → 70 | 12 → 12 | 0.0007 → 0.0007 |

Median blocking time from observed tasks after FCP was 0 ms in this window on all six pages. This is an observation-window subtotal, with no Lighthouse TBT or field INP result. Four fonts loaded per route before and after. No map-library or tile requests occurred before reaching the map. The homepage layout count went from 13 to 29 in this cold-run window, with unchanged CLS. A short sampled JS heap ranged from 1.2 to 1.8 MB, with no material change; this is not a long-session or leak measurement.

Separate gallery sampling used three alternating runs per version, Chrome at 1440 × 900, 4× CPU slowdown and a 1.6 s visible playback window. Median style-recalculation time fell from 82.8 ms to 26.5 ms. Median frame-gap p95 was 16.8 ms before and 16.7 ms after, with no sampled gaps above 20 ms. About 97 progress writes moved from the gallery root to the active fill in each window.

The hero timing, delay, easing and keyframe snapshots matched at 1440 and 390 px, including the truck, mist and grid. Process transition and FLIP timing snapshots also matched. Desktop hero and mega-menu frames were pixel-identical. Visual review of the mobile hero, product hover states and process frames found small differences in image sampling. The larger image candidates remain available for high-density rendering. Filter, mask, hover and animation parameters were preserved. This build was validated in desktop Chrome and touch emulation. Safari automation was unavailable; Firefox, physical devices, Lighthouse and field metrics were not covered.
