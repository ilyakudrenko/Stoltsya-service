# Столиця & Сервіс design system

## Brand Identity — Official Company Logo

The official `stolytsia-servis-logo.svg` lives at `assets/stolytsia-servis-logo.svg`. The supplied transparent 512 × 512 SVG has a `0 0 512 512` viewBox, circular outline and geometric symbol in the original artwork color `#88BA26`. The three-bar mark and its PNG favicon are superseded. The website UI accent uses `#92BA40`.

The shared header and footer use the same SVG beside the company name and descriptor. Center it vertically beside the wordmark. In the header use 49 × 49 CSS px with an 11 px gap, 44 × 44 px through 1210 px, and 42 × 42 px with an 8 px gap at 820 px and below. The footer uses a 9 px gap and 34 × 34 px logo, reduced to 32 × 32 px at 760 px and below. Use the original artwork on the light interior-page header, dark homepage header and dark footer. Keep the brand linked to the homepage. Use an empty image alt so assistive technology reads the adjacent wordmark and descriptor once.

The shared HTML head uses the same SVG as the browser favicon at any size, with a content hash in the favicon URL for cache refreshes. Organization structured data uses the absolute canonical SVG URL.

“The supplied stolytsia-servis-logo.svg is the single authoritative company logo. All future company branding implementations must reuse this canonical asset. Alternative, temporary, generated, or manually recreated company logos must not be introduced without explicit user approval.”

## Corporate colors

**Industrial Green** is the approved corporate palette. It supersedes the previous black-and-yellow direction.

| Approved role | CSS property | HEX | Usage |
| --- | --- | --- | --- |
| Brand | `--brand` | `#92BA40` | Corporate emphasis, process markers, and motion accents |
| Accent | `--accent` → `--brand` | `#92BA40` | Primary buttons, selected catalog filters, and dark-surface focus |
| Ink | `--ink` | `#20241D` | Text, icons, light-surface outlines and focus |
| Surface | `--concrete` | `#E8E9E0` | Alternate sections, secondary-button hover, and subdued text on dark surfaces |
| Paper | `--paper` | `#F4F3ED` | Page, cards, neutral controls, and main text on dark surfaces |
| Footer | `--dark` | `#191D17` | Footer, hero, and other dark surfaces |
| Muted | `--muted` | `#60655B` | Supporting text and control borders on light surfaces |
| Border | `--rule` | `#C8CDC0` | Card borders, dividers, and decorative separators |
| On Accent | `--on-accent` → `--ink` | `#20241D` | Primary-button and selected-filter text and icons |

The primary accent and selected filters use Ink on Green. Hover mixes 88% Accent with Paper (`--accent-hover`, approximately `#9EC155`), and pressed mixes 90% Accent with Ink (`--accent-active`, approximately `#87AB3D`). Secondary buttons use Ink outlines on light backgrounds and Paper outlines on dark backgrounds. The dark hover token mixes 85% Footer with Paper (`--inverse-hover`, approximately `#3A3D37`). Disabled controls use Surface, Border, and Muted. The existing photographic scrim uses 94% Footer mixed with transparency.

Aim for at least 4.5:1 for ordinary text and 3:1 for visible control boundaries and focus indicators against adjacent colors. Use Ink for focus on light surfaces and Accent where it contrasts with dark surfaces. Decorative dividers use Border. Use approved tokens for new UI. Preserve the original colors of photography, packaging, and other product artwork.

## Typography

- `--heading` uses Manrope from local variable WOFF2 files in `assets/fonts/`, weights 200–800. Headings use weight 800 and line-height 1.08.
- `--body` uses IBM Plex Sans from local variable WOFF2 files in `assets/fonts/`, weights 100–700. The body is `1rem / 1.55`, buttons and labels generally use weight 600–650, and phone links use 650. Both families load Latin and Cyrillic subsets with `font-display: swap` and system fallbacks. Font license files are adjacent.
- Global heading scales use `clamp()`: H1 2.5–6.4rem, H2 2–3.8rem, H3 1.15–1.65rem. The order-page H1 is 2.5–4.25rem, card and process H2s are 1.55–2.1rem, and ordering phone links are 1.4–1.8rem.

## Iconography

The approved industrial set is [Construction Industry — Outline Icon Set](https://www.istockphoto.com/vector/construction-industry-outline-icon-set-gm1169241398-323145792), Grandico Pack #55 by lushik, asset 1169241398. The brief specifies 25 monochrome outline icons on a 48 × 48 grid with a 2 px stroke. Use the original geometry and aspect ratio at roughly 32–40 CSS px. The order-card template accepts an optional `industrialIcon` path and renders it at 32 × 32 CSS px, aligned at the upper left above the heading with a 12 px gap. Use a licensed monochrome export in corporate ink (`--ink`, `#20241D`) with the original geometry. The selected icons are **Crate** (second row, first position) for materials and services and **Cement Truck / Concrete Mixer Truck** (first row, third position) for concrete. See the [complete Grandico collection board](https://www.istockphoto.com/collaboration/boards/FwH1Zhu0rEuOegMW0JMa_w).

**License status, checked December 4, 2026:** No licensed files or purchase documentation were found locally. The [iStock asset listing](https://www.istockphoto.com/vector/construction-industry-outline-icon-set-gm1169241398-323145792) offers the complete EPS for US$33 (3 credits) with its standard license, or through the displayed subscription offer. The [iStock agreement](https://www.istockphoto.com/legal/license-agreement) allows eligible website uses and separately restricts standalone downloading, extraction, and redistribution under §3.3. For this public GitHub Pages deployment, obtain written confirmation or a custom grant from [iStock support](https://www.istockphoto.com/customer-support) that explicitly covers the planned web exports and their public repository distribution. The listed extended-license categories provide no confirmed exception for these standalone files.

Provide the licensed EPS (keep it outside the repository), or `grandico-crate.svg` and `grandico-cement-truck.svg` exported from that EPS, plus license documentation and written clearance for the exact web and repository use. Once cleared, set each order card’s `industrialIcon` path to its authorized production export. The cards use the approved free alternatives below.

**Active free alternatives:** [Tabler Package](https://tabler.io/icons?icon=package) (outline, MIT, retain the notice) and [Openclipart Cement truck icon](https://openclipart.org/detail/345890/cement-truck-icon) by dear_theophilus ([CC0](https://openclipart.org/share)).

[Tabler Icons Outline](https://tabler.io/icons) is the complementary functional set. Used icons are sourced from [official v3.34.1 SVGs](https://github.com/tabler/tabler-icons/tree/v3.34.1/icons/outline) under the MIT license stored at `assets/icons/tabler/LICENSE.txt`. The build inlines the local SVGs with their original geometry and lets strokes inherit the control color. The icons are hidden from assistive technology when text labels convey the action. Use approximately 16–24 px, with 20 px in the Contacts controls, and preserve the original 24 × 24 geometry.

| Semantic purpose | Icon name | Collection | Source | File path | Size | Usage | Approval / license |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Materials and services | Crate | Grandico #55 | iStock 1169241398 | Pending | 32 px | General ordering card | Selected, artwork and permissions pending |
| Concrete | Cement Truck / Concrete Mixer Truck | Grandico #55 | iStock 1169241398 | Pending | 32 px | Concrete ordering card | Approved selection, artwork and permissions pending |
| Materials and services | `package` | Tabler Outline | [Official SVG](https://raw.githubusercontent.com/tabler/tabler-icons/v3.34.1/icons/outline/package.svg) | `assets/icons/tabler/package.svg` | 32 px | General ordering card | Active, MIT |
| Concrete | Cement truck icon | Openclipart | [dear_theophilus](https://openclipart.org/detail/345890/cement-truck-icon) | `assets/icons/openclipart/cement-truck.svg` | 32 px | Concrete ordering card | Active, CC0 |
| Call | `phone` | Tabler Outline | v3.34.1 | `assets/icons/tabler/phone.svg` | 20 px | Call buttons | Available, MIT |
| SMS | `message-circle` | Tabler Outline | v3.34.1 | `assets/icons/tabler/message-circle.svg` | 20 px | SMS buttons | Available, MIT |
| Expand | `chevron-down` | Tabler Outline | v3.34.1 | `assets/icons/tabler/chevron-down.svg` | 20 px | Inquiry disclosure | Available, MIT |
| Copy | `copy` | Tabler Outline | v3.34.1 | `assets/icons/tabler/copy.svg` | 20 px | Copy SMS draft | Available, MIT |
| Forward | `arrow-right` | Tabler Outline | v3.34.1 | `assets/icons/tabler/arrow-right.svg` | 20 px | Next process photo | Active, MIT |
| Back | `arrow-left` | Tabler Outline | v3.34.1 | `assets/icons/tabler/arrow-left.svg` | 20 px | Previous process photo | Active, MIT |
| External map | `arrow-up-right` | Tabler Outline | v3.34.1 | `assets/icons/tabler/arrow-up-right.svg` | 20 px | Google Maps button | Active, MIT |
| Mobile navigation | `menu-2` | Tabler Outline | Official library | — | 16–24 px | Future labeled navigation control | Planned, MIT |
| Close | `x` | Tabler Outline | Official library | — | 16–24 px | Future dismiss control | Planned, MIT |
| Confirmation | `check` | Tabler Outline | Official library | — | 16–24 px | Future feedback beside status text | Planned, MIT |

The two active ordering-card SVGs use corporate ink and matching optical stroke weights in the 32 px slot. The package has a lighter outline and extra inset. The mixer has a heavier outline and single-ring wheels for legibility. Its wheel fills match the paper background. Select future industrial symbols from the approved picks and functional controls from Tabler. Document proposed additions, their licenses, and the intended use before approval.

### Iconography — Industrial Navigation

The shared `navigationIcons` mapping in `scripts/build.mjs` supplies desktop and mobile icons. Render the local outline SVGs in Accent, hidden from assistive technology beside the text label. Keep the 34 px desktop slots with a 13 px gap and the 25 px mobile slots with a 10 px gap. Retain original viewBoxes and proportions. Use a 1.6-unit presentation stroke for 24-unit symbols. Retain the mixer’s existing strokes and dark wheel fills. Use only the line layer of the Icon Monks crane.

| Navigation item | Concept and asset | Provider and license | Usage |
| --- | --- | --- | --- |
| Річковий пісок | [Fine sand pile](https://iconpantry.com/icons/sand-pile), `assets/icons/icon-pantry/sand-pile.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |
| Щебінь | [Faceted rock](https://lucide.dev/icons/stone), `assets/icons/lucide/stone.svg` | Lucide contributors, ISC, local notice | Active |
| Відсів | [Sieve](https://iconpantry.com/icons/sieve), `assets/icons/icon-pantry/sieve.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |
| Керамзит | [Rounded pellet shapes](https://iconpantry.com/icons/gravel), `assets/icons/icon-pantry/gravel.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |
| Гіпс | Fine powder mound, `assets/icons/stolytsia-servis/gypsum-powder.svg` | Original artwork for this project | Active |
| Холодний асфальт | [Paved road](https://tabler.io/icons?icon=road), `assets/icons/tabler/road.svg` | Tabler Outline v3.34.1, MIT, local notice | Active |
| Бетон | [Concrete mixer](https://openclipart.org/detail/345890/cement-truck-icon), `assets/icons/openclipart/cement-truck.svg` | Openclipart / dear_theophilus, CC0 | Active, existing |
| Фасування в біг-беги (Big Bag) | FIBC bulk bag with lifting loops, `assets/icons/stolytsia-servis/big-bag.svg` | Original artwork for this project, no third-party asset | Active |
| Доставка матеріалів | [Delivery truck](https://tabler.io/icons?icon=truck-delivery), `assets/icons/tabler/truck-delivery.svg` | Tabler Outline v3.34.1, MIT, local notice | Active |
| Самовивіз | [Warehouse pickup](https://tabler.io/icons?icon=building-warehouse), `assets/icons/tabler/building-warehouse.svg` | Tabler Outline v3.34.1, MIT, local notice | Active |
| Вантажівка з маніпулятором | [Truck with mounted crane](https://github.com/designmonks-llc/icon-monks/blob/833a55748393ddf4189f33435f1035cb05a70e6f/icons/crane-truck.svg), `assets/icons/icon-monks/crane-truck.svg` | Icon Monks / Design Monks, MIT, local notice | Active |
| Самоскид | [Raised dump bed](https://iconpantry.com/icons/dump-truck), `assets/icons/icon-pantry/dump-truck.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |
| Фронтальний навантажувач | [Wheeled front bucket](https://iconpantry.com/icons/wheel-loader), `assets/icons/icon-pantry/wheel-loader.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |
| Екскаватор | [Backhoe loader](https://iconpantry.com/icons/backhoe), `assets/icons/icon-pantry/backhoe.svg` | Icon Pantry / Green Pants Studio, website-use license | Active |

[Icon Pantry’s license](https://iconpantry.com/license) permits incorporation in commercial websites and software, and restricts sale as standalone icons and uploads to stock or icon sites. Keep these SVGs within the website project. [Lucide’s ISC license](https://lucide.dev/license) and the [Icon Monks MIT license](https://www.iconmonks.co/license/) are retained alongside their assets.

Every navigation destination must use a semantically appropriate icon consistent with the approved industrial icon system. Repetitive generic icons must not be used as substitutes for unrelated materials, services, or equipment.

## UI components

- **Buttons and links.** Reuse `.button.accent` for the primary action and `.button.line` for a secondary action on light surfaces. Buttons have a 48 px minimum height. Text links use a visible underline or underline on interactive hover, with explicit focus styling.
- **Contact cards.** Use equal grid tracks, a 16 px gap, 1 px rule-colored borders, sharp corners, and 18–32 px padding. Keep the phone and both actions together. The shared footer uses the same two destinations in a stacked label-and-link block.
- **Form fields.** Use native labeled controls with the existing square borders and validation. Prepared messages open the visitor’s SMS client or can be copied.
- **Disclosure.** Use native `details` and `summary`, a decorative chevron, and browser keyboard semantics. The generic Contacts route starts closed. Contextual inquiry links can open it with the topic and item populated.
- **Ordering process.** Use an ordered list with visually printed 01–03 markers and a thin green line per step. Preserve the semantic sequence and plain text.

## Materials Catalog — Hybrid Editorial

The shared catalog uses zero-radius cards, image frames, borders, category controls and catalog actions. The former rounded cards and filters are superseded. Use 1 px Border outlines and keep Ink on Accent for the selected category. Preserve the existing four-column grid above 1000 px and two columns at 1000 px and below, with a 16 px gap that reduces to 10 px at 720 px.

Show the cards in this order on the homepage and the catalog page: Річковий пісок, Гіпс, Відсів, Щебінь, Керамзит, Холодний асфальт, Бетон. Filters keep the relative order of the visible cards.

- The sharp, clipped 4:3 media frame supersedes the 2:1 standard. Every card uses the same media height within a grid row. Bag illustrations use white edge extensions to preserve the full packaging silhouette and proportions. Loose-material card crops retain the mound crest and texture, allowing the lower edge to run out of frame. Both states use the same white image matte and fill the frame. Position the crop individually when preparing each asset. The concrete preview extends the factory and yard to fill the 4:3 frame while retaining the entire original mixer and its branding.
- Keep the shared Manrope title hierarchy, Muted descriptions and any image disclosure. Let cards stretch to the row height and align the inquiry links at the bottom. Keep the card’s details link and the inquiry link independently focusable.

### Interaction — Industrial Shadow

Images start in original color at full brightness and scale 1, with a Border outline and Paper content. On fine-pointer hover anywhere on the card, use 76% brightness, 72% saturation and an image-only scale of 1.015. Fade in an inset edge shadow with a 22 px blur and 23% Ink mixed with transparency. Switch the border to Accent and the content to 8% Accent mixed with Paper. Animate filter, scale, edge opacity, border and background in both directions over 400 ms with the site easing `cubic-bezier(.22,.72,.24,1)`.

Keyboard focus keeps the Ink outline and adds an Accent border to the card. Touch uses the default image treatment and a single tap on either link. Reduced motion keeps immediate hover feedback with no image scaling or animated transitions.

### Catalog Interaction — Material Reveal

Packaged material is the default. River sand, crushed stone, screenings, expanded clay, gypsum and cold asphalt reveal the corresponding loose material on fine-pointer hover anywhere on the card or keyboard focus on the details link. The packaged layer moves up 10 px and fades from opacity 1 to 0. The loose layer enters from 14 px below and fades from 0 to 1. Both use 440 ms and `cubic-bezier(.22,.75,.22,1)`. CSS transitions reverse from the current frame on pointer exit. Industrial Shadow runs in parallel with its own 400 ms timing and 1.015 image-only scaling. Concrete retains Industrial Shadow with a single image.

`scripts/build.mjs` renders both layers with stable dimensions. `catalog.js` confirms the lazy-loaded secondary decodes before enabling the reveal. `style.css` moves the layer wrappers independently of the image scale. Reduced motion switches images immediately and preserves shadow feedback with no scaling. Touch starts on the packaged image and uses normal single-tap links. Both views appear on the product page.

### Product Variants

Щебінь remains one card, represented by the 5–10 мм pair. The detail page uses a native fraction selector to switch between the 5–10 мм and 5–20 мм bag and loose-material pairs from `src/content.mjs`. Pass the selected fraction in the existing inquiry item, from which the form prepares the message and SMS. Continue routing inquiries to the general company contact. The selector records an inquiry preference.

### Image governance

Use the primary thumbnail from centralized product data for catalogue cards, «Також у розділі» and other product previews. The first variant's bag illustration is primary where a material has both views. Keep loose-material hover images and technical packaging photographs in their designated roles unless a replacement is approved.

Use approved supplied originals and preserve them. Publish proportionally optimized WebP derivatives. The current bag canvases are 800 × 600, loose-material card crops are 640 × 480, and full loose-material detail images are 800 × 800. Label illustrative imagery in the card and detail layout. Retain existing product photographs and packaging diagrams in the detail gallery with links to the full assets. Preserve printed branding and use controlled cropping without stretching or unauthorized replacement.

### Brand graphics — Industrial Diagonals

Use two solid clipped Accent bands at 7.5% and 5% opacity, descending toward the left from the right edge of the homepage catalog. At 720 px and below, keep just the primary band and place it lower. Keep these decorative bands behind the catalog content, within section bounds and outside pointer hit testing. The explanatory text uses a separate 2 px Accent rule. Apply the bands only to this section unless another placement is approved.

## Layout and responsive behavior

The shared `.wrap` is capped at 1440 px and uses 100 px total gutters, 64 px at 1210 px and below, and 32 px at 760 px and below. Contacts uses 24–56 px vertical padding, 16 px grid gaps, and one-column cards and steps at 760 px and below. The footer uses the 760 px layout breakpoint. Navigation switches to mobile at 820 px. The form’s name and phone fields stack at 540 px and below. Use semantic headings and links, visible focus, text-labeled icons, readable text, and native keyboard controls.

## Navigation — Signal Stroke

Use the official logo and wordmark sizes in Brand Identity. The sticky header is 84 px on desktop and 68 px at 820 px and below. Between 821 px and 1050 px, move the section links to a second row within the header. The homepage uses Paper text on Dark. Interior pages use Ink on Paper. Keep the existing general phone and inquiry action, including inside the mobile menu.

IBM Plex Sans labels carry a narrow Accent stroke behind the lower text. Use a 60% Accent mix with transparency, set with `--signal-stroke-strength`. Apply it only to the isolated `.wipe::before` layer at z-index −1. Keep the labels, icons, and chevrons fully opaque on both header themes. Use 9 px on the top level and 7 px in the panel, offset 3 px from the bottom of the label wrapper. The stroke expands from the left and retracts toward the right using `scaleX` and a switched transform origin. Animate for 320 ms with `cubic-bezier(.22,.75,.22,1)`.

Only one top-level stroke stays active. An expanded disclosure takes precedence, followed by a keyboard-focused top-level item, fine-pointer hover, and the current page or section. Keep `aria-current` and the visible keyboard outline independently of the stroke. Gate hover styling on fine-pointer capability and suppress it after touch input until a mouse or pen returns. Use Ink for «Меню» on light headers and Paper on dark headers. Links and chevrons inherit the branded surface text color. Navigation controls use the design tokens across interaction states to prevent browser-default blue or purple text.

## Mega Menu — Industrial Navigation

The former narrow dropdowns are superseded. Center the Dark panel under the header. Use Paper text, a neutral outline, a 3 px Accent top border, square corners and a functional shadow of `0 12px 30px` using 24% Dark mixed with transparency. The panel spans `min(740px, calc(100vw - 48px))`, with two columns, an 18 px column gap and 25/29/28 px top, horizontal and bottom padding. Use the numbered green eyebrow, section heading, «Увесь розділ» link and thin internal separators. At 820 px and below, use inline, single-column disclosures inside the scrollable mobile menu.

Use the approved navigation asset inventory below. The disclosure chevron remains Tabler Outline.

Use the text arrow «→» as a decorative indicator. On item hover or keyboard focus, show it over 220 ms from opacity 0 and −5 px to opacity 1 and no offset. Use a 7% Paper tint over Dark for the row and 21% Paper over Dark for separators. Desktop rows are at least 64 px high with 14 × 9 px padding.

Open the panel with a 240 ms fade and 7 px downward entrance using the Signal Stroke easing. Rotate the disclosure chevron 180°. On a fine pointer, wait 130 ms before closing a hovered panel as the pointer leaves. Native disclosures support keyboard and click or tap. With JavaScript, only one opens at a time, Escape closes it, outside clicks dismiss it and moving keyboard focus beyond it closes it. Keep inline rows in place through a pointer-driven focus change so the pressed link, disclosure or mobile menu button can finish its click. Links retain their ordinary page destinations.

### Motion — Smart Scroll

The shared header uses sticky positioning and `.is-hidden` translates it by `-105%` without changing document spacing. Its transition is 360 ms with the Signal Stroke easing. `catalog.js` samples scroll via a passive listener and one requestAnimationFrame per update. Accumulate displacement until direction changes. Reveal after more than 9 px upward. Hide after more than 12 px downward once past 90 px. Keep the header visible through the first 18 px and retain its last state when scrolling stops.

Start visible, close desktop hover panels when hiding and keep the header visible while it contains visible keyboard focus or the mobile menu is open. Reconcile visibility after an anchor change, resize or history restoration. Reduced motion uses immediate state changes. Native disclosures and their destinations are available without JavaScript. Header markup and section data are rendered by `scripts/build.mjs`.

## Motion

Retain the layered Grid Signal entrance on the homepage and the existing view transitions, photo reveals, and catalog FLIP motion. Preserve usable HTML without animation and the `prefers-reduced-motion` fallback. The ordering disclosure uses native behavior and a switched chevron with no added animation timeline.

## Industrial Process — Floating Arrows V2

The «Від фасування до відвантаження» section presents the three original photographs in order, using `yard.webp`, `stone.webp`, and `delivery.webp`. Use the shared 1440 px maximum wrap, 1.1fr/1fr desktop columns and a `clamp(34px, 5vw, 90px)` gap. At 850 px and below, stack the gallery above the existing text and company link. Use a sharp 16:10 media frame, changing to 4:3 on narrow screens, with cover fitting and stable dimensions. The right-hand stage list is superseded.

- **Arrows.** Place approved Tabler arrows at vertical center, inside 44 × 44 px square buttons with 16 px side insets. At 600 px and below, use 40 × 40 px buttons and 10 px insets. Use 87.5% Dark over the photograph, a translucent Paper border and Paper icons. Use Accent and On Accent for interactive feedback.
- **Progress.** Place three clickable 32 × 4 px segments at the upper right, with 5 px gaps and 8 px Dark container padding. Small-screen segments are 22 px wide. Enlarge hit areas without changing the visible bars. Use Accent for prior stages and the current left-to-right fill. Use a subdued Paper and Dark mix for upcoming stages.
- **Caption.** Place the current Ukrainian stage at the lower left. Use Paper on Dark, 700 weight, 15 px type (14 px on small screens) and 9 × 14 px padding. Update it with the selected slide.

`scripts/build.mjs` renders the initial photograph, caption and semantic buttons. `catalog.js` uses one frame-based clock for the 5000 ms interval and the `--process-progress` fill. Pause and retain accumulated time on hover, visible keyboard focus, offscreen placement, inactive tabs and page exit. Resume from the same progress. Manual selection resets the clock. Use previous/next, a click or tap on the photo, direct segment selection, Left and Right keys, or a predominantly horizontal touch swipe of at least 45 px. Wrap in either direction. Wait for the image to decode before activating it.

In `style.css`, `.process-slide.is-active` fades to full opacity over 500 ms and settles from scale 1.015 over 650 ms. Both use `--nav-ease` (`cubic-bezier(.22,.75,.22,1)`). Keep inactive slides out of the accessibility tree and announce manual changes only. Reduced motion disables autoplay and animating the images. The first photo and caption render without JavaScript.

The approved interface omits pause/play controls, a numeric counter, a separate stage list and any thumbnail toolbar.

## Homepage Hero — Industrial Panorama

**Approved direction.** Use a continuous dark industrial scene with left-aligned type and a real text and action layer. The existing homepage wordmark and navigation take Paper text on the same Dark surface as the hero. The header uses the Accent primary request action. Interior pages retain their light header.

**Composition.** The three-line Manrope headline uses `clamp(2.65rem, 6vw, 6.25rem)`. Its period and the line above the IBM Plex Sans eyebrow use Accent. The actions follow the headline. The primary CTA uses Accent with Ink text, and the secondary uses the existing inverse outline.

**Image treatment.** The supplied plant and transparent mixer illustrations share the same frame and aspect ratio. Use the responsive `panorama-plant-{760,1200,1800}.webp` and `panorama-mixer-{760,1200,1800}.webp` assets. The monochrome plant stays fixed and establishes the figure dimensions. The mixer keeps its transparency and original green emblem, and loads at high priority. The scene uses the existing horizontal and vertical masks to blend into the dark hero. On desktop the left edge reaches full opacity at 24% of the frame, the rightmost 5% fades out, and top and bottom fades soften the boundary. The mist is a decorative Paper-colored radial gradient between the plant and mixer.

**Square graphic.** An approved, reusable Industrial Green graphic for selected industrial heroes or promotions. Use sharp 8 px squares on a 44 px grid. The decorative SVG is non-interactive and hidden from assistive technology. On desktop it occupies up to 36% of the hero width in the upper right, with a diagonal mask.

| Hero token | Desktop | Tablet, 761–1000 px | Mobile, up to 760 px |
| --- | --- | --- | --- |
| `--panorama-height` | `clamp(580px, 83svh, 880px)` | `clamp(690px, 73vw, 750px)` | `0px`, content determines height |
| Image width | `min(74%, 1700px)` | `78%` | Full-width scene, truck `min(116%, 680px)` |
| `--panorama-grid-opacity` | `.42` | `.30` | `.68` |

The desktop content column is up to 650 px wide and overlaps the faded edge of the right-hand image. On tablets the truck is lowered to keep the controls clear of its branding.

### Industrial Panorama — Mobile Cinematic

At 760 px and below, place the full-width scene immediately under the mobile header, then the eyebrow, headline, and two stacked actions. Reserve `clamp(270px, 76vw, 340px)` for the scene. Cover it with the static monochrome plant at 56% horizontal position. The transparent mixer keeps its original proportions at `min(116%, 680px)` with a −48% horizontal correction for asymmetric transparent padding. Set the tire contact line `clamp(22px, 7.5vw, 30px)` above the bottom of the scene. Compensate for the image's transparent margin beneath the tires and place a soft Dark contact shadow on that line.

Clip all decorative layers to the scene and keep them out of pointer hit testing. The Accent grid occupies up to 68% of the scene width, capped at 420 px, and 60% of its height. It sits 16 px from the top and 3% from the right with a radial fade toward the left and bottom. Keep it between the static plant and the mixer. Use low-opacity Accent gradients behind the mixer and near the ground, and reuse the timed mist above the mixer. Blend the photo into Dark at the top and from 87% to the bottom so the ground remains visible below the tires.

Use 20–26 px side gutters and a 600 px copy cap. Keep the Manrope headline at `clamp(2.25rem, 10.7vw, 2.875rem)` with natural wrapping and the Accent period. Use two full-width, square-cornered actions with a 52 px minimum height and a 10 px gap. Keep Accent with On Accent text for the primary and the existing Paper outline for the secondary. Both links remain usable during playback. With reduced motion or without scripts, show the settled scene. Reuse the same one-shot drive, grid and copy tracks. Preserve the tablet and desktop scene treatment and timings from 761 px upward.

### Approved hero entrance animation — Grid Signal with independent mixer drive

This layered entrance supersedes the three-panel reveal and the single-image Grid Signal entrance. Replace it only with explicit design approval. The plant remains static throughout. The animated tracks share `--signal-ease: cubic-bezier(.22,.75,.22,1)` and use fill mode `both` during the 1.5-second entrance.

| Track | Duration | Keyframes |
| --- | --- | --- |
| `signalSquare` | 480 ms per square | Opacity 0 and scale .6 at start, opacity 1 and scale 1 at 50%, then scale 1 at rest. Each square starts at `--col × 32ms + --row × 27ms`. |
| `mixerDrive` | 1500 ms | The mixer starts with opacity 0 and a left offset of `clamp(26px, 5vw, 84px)` through 12%. It reaches opacity .85 at 48% and settles at full opacity and its original position. |
| `mixerMist` | 1500 ms | The mist fades from opacity 0 at 8% to .75 at 32% and back to 0 at the end. |
| `copyIn` | 650 ms | Opacity .78 and translateY(8px) to opacity 1 and no translation, with heading, copy, and actions moving together. |

`catalog.js` measures the existing SVG and clones the 8 px square into its 44 px grid, using the zero-based `--col` and `--row` positions. The prototype specifies per-square resting opacity `min(.84, .28 + col × .065 + row × .04)`. Production squares end at opacity 1 inside the existing group opacity and mask so the restored static pattern has exactly its approved intensity and geometry. The generated markup in `scripts/build.mjs` retains that static pattern as the no-script and reduced-motion state. `style.css` applies the keyframes only while `.grid-signal-enter` is present.

The entrance starts once per new homepage visit after both image layers decode, with no scroll, resize, or hover replay. During decoding, the copy and actions are interactive in their opening position. If either image is still not ready after 1200 ms, the entrance is skipped and the static composition is restored. Back and Forward restoration keep the final state. A new homepage arrival skips the incoming native snapshot when Grid Signal is eligible, so the two entrances do not compete. Other site transitions stay active. Reduced motion, blocked JavaScript, and failed image initialization retain the static hero and usable links. The transient square nodes are discarded after the entrance.

## Equipment Showcase — Industrial Equipment Fade

The «Екскаватор» catalogue entry uses the shared equipment list row, detail template and general equipment enquiry. Preserve the proportions of the supplied backhoe image so both attachments remain visible. Include it with related loading equipment. The navigation uses the active Icon Pantry backhoe asset while the licensed [Grandico Pack #55](https://www.istockphoto.com/vector/construction-industry-outline-icon-set-gm1169241398-323145792) source file is unavailable in the project.

This secondary homepage showcase uses Industrial Panorama’s dark surface and masked photography. Industrial Panorama remains the primary cinematic hero. Industrial Equipment Fade retains the original photo colors and uses a restrained, stable composition. The former hard-edged equipment photo is superseded.

- **Composition.** Keep the Manrope section heading, supporting IBM Plex Sans copy and existing inverse outline CTA on the left within the shared wrap. Use Dark for the whole section, Paper for the title and Surface for supporting copy. The «ТЕХНІКА» eyebrow shares the hero’s Accent line, 2 px border and .13em tracking, with a minimum line width of 104 px. Set the desktop content area to `clamp(390px, 36vw, 520px)` minimum height.
- **Photo.** Reuse the original `assets/delivery.webp` and existing responsive versions. Fit it to the right with a `center 53%` focal point and a non-destructive `brightness(.84) saturate(.92) contrast(1.04)` treatment that retains its red panels. The plane is 68% of the section up to 1000 px, reduced to 64% at 761–1000 px.
- **Blending.** Intersect horizontal and vertical linear masks, each fully transparent at its outer edges. The opaque band spans 31–89% horizontally (38–89% on tablet) and 23–78% vertically. At 760 px and below, stack the photo beneath the copy and CTA in a centered 1.55:1 plane, capped at 510 px wide. The mobile opaque bands are 9–91% horizontally and 20–76% vertically.
- **Grid.** Reuse the hero’s 8 px squares on a 44 px grid. Position them in the upper right of the visual plane, masked diagonally, at .27 opacity on desktop and .19 on mobile. Keep them decorative, unfocusable and outside pointer hit testing.
- **Motion.** Reuse the existing observer in `catalog.js` for the one-time 560 ms image reveal. In the showcase, `.fleet-photo` fades from .55 opacity to 1 with `--motion-ease`, preserving the edge masks throughout. Reduced motion shows the final composition immediately. The grid and vehicle have no independent entrance animation. The component is rendered by `scripts/build.mjs` and styled through the `.fleet-*` selectors in `style.css`.

## Industrial Location — Map Panorama

Use the shared `locationPanorama()` template in `scripts/build.mjs` before the final sales CTA on the homepage and after the inquiry on Contacts. The same `companyLocations` records in `src/content.mjs` carry the company name, canonical logo, external Google Maps URL and the verified address and coordinate fields. A verified Place ID can be stored when available.

- **Layout.** Use the Dark surface and the shared wrap up to 1440 px, with up to 54 px vertical padding. Set the tracked Accent eyebrow to 13 px with a 2 px rule. The Manrope heading is `clamp(34px, 4vw, 56px)`; align the supporting copy to the right on desktop. Use a sharp 3.2:1 panorama with a 390 px minimum map height. Inset the stationary panel 24 px and give it a 3 px Accent top edge, 25 px padding, a width of 35% capped at 320 px and an 82% Dark translucent backdrop. Keep the text and controls opaque. Below 851 px, stack the heading and copy, then the map and a 16 px padded panel with 12 px separation.
- **Map UI.** In `location-map.js`, use a Leaflet geographic marker for the verified pickup coordinates when available. Otherwise label the user-supplied Street View point in the popup. The 48 × 55 px pin surrounds the supplied SVG logo with Dark and Accent. Its Paper popup has the name, verified address where available, and the external link. Open initially on desktop, leaving room beside the panel. Use visible attribution and square 39 px controls at the lower right, 44 px on mobile. Recenter to zoom 16 with the panel offset on desktop. Keep ordinary wheel scrolling, allow pointer dragging and two-finger touch navigation, and retain normal one-finger page scrolling. Use Ukrainian names and visible keyboard focus. Zoom and recenter controls do not animate.
- **Verification and fallback.** The supplied Google Maps URL resolves to Street View camera coordinates 50.3858773, 30.3974215. They are stored separately as `referenceView`, which anchors the labeled panorama marker until a pickup point is verified. Keep the pickup address empty pending confirmation and keep the direct Google Maps CTA available. If the script or tiles fail, show the map status with the same external action.
- **Loading and provider.** `catalog.js` imports `location-map.js` when the map viewport intersects the page viewport. The controller loads the vendored stable Leaflet 1.9.4 bundle (BSD-2-Clause, `assets/vendor/leaflet/LICENSE`) and requests [OpenStreetMap standard raster tiles](https://operations.osmfoundation.org/policies/tiles/) over HTTPS. These are best-effort shared infrastructure with no SLA or key. Request only tiles required by the interactive viewport, send the browser referrer and respect cache headers. Render [OpenStreetMap contributor attribution](https://www.openstreetmap.org/copyright) on the map. For traffic beyond the policy’s scope, configure a suitable tile provider and its attribution together in `location-map.js`. No map feature calls device geolocation. The privacy page describes external requests.

All future company-location maps must reuse the approved Map Panorama component and centralized verified location data. Do not introduce independently styled maps or duplicated location coordinates without explicit approval.

## Governance

Use the [Industrial Performance standard](performance-standard.md) for implementation, resource loading, and performance validation. This design system defines the approved appearance and interaction behavior.

Read this document before touching visual components. Reuse the approved tokens, fonts, icons, and components. Propose new icon sets or visual tokens before introducing them. Update this document when an approved decision changes, and mark proposals and missing assets separately from active implementations.

## Concrete Division V4

Use `materials/concrete/` for the Бетон navigation item and the existing concrete card in Materials. The shared menu places Бетон after Матеріали and retains its disclosures, icons, Signal Stroke and Smart Scroll. The intermediate header switches to two rows through 1160 px to accommodate the extra link. Concrete and its ordering routes use the dedicated concrete contact from `src/content.mjs` for header, mobile and inquiry actions. General pages continue to use the company contact. The concrete order page reuses the site's SMS draft form.

From 780 px upward, retain the original 1942 × 810 horizontal panorama, integrated HTML heading, desktop marker coordinates, and right-hand truck. The 11 precast categories form a four-column grid on desktop and a two-column grid at narrower widths. Each marker links to its product card in the catalogue. Give each card a table for product variants, dimensions and availability, plus its own enquiry link. Dimensions and availability are confirmed on request.

Use a 320 ms object and hotspot transition with the navigation easing. Active contours use #B7DF68 at 1.6 px over #92BA4018. The active marker scales to 1.18. Show the Ink tooltip with a 4 px Accent edge over 220 ms for opacity and 320 ms for position. Loop the 2800 ms pulse with the 170 ms stagger while the panorama is in view. Pause it outside the viewport and in hidden tabs. Hide pulses when reduced motion is requested. The panorama has no visible pause/play control at any width.

### Industrial Concrete — Vertical Mobile Panorama

At 779 px and below, use a single illustrative 941 × 1672 portrait composition with the original industrial yard as its photographic reference. Keep the building and fence behind the precast groups and the branded mixer in the foreground. The responsive picture selects `assets/precast/portrait-{480,768,941}.webp`; the portrait fills its frame without horizontal scrolling. Place the heading above the reserved image and show the tap instruction beneath it.

Keep one set of 12 links and shared product data. `src/precast.mjs` defines separate points and contours for the 11 product families and the mixer. CSS places the same HTML markers using percentages of the active photo. `concrete.js` switches the contour coordinates and SVG viewBox with the picture's media query and keeps the current selection. The circular white-bordered Accent markers retain at least 44 px targets. Tapping a marker opens the existing catalogue entry or mixer enquiry directly. Desktop hover still reveals the existing contour and tooltip. Each marker is a keyboard-operable link and works without JavaScript.
