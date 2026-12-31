# DESIGN.md — system of record

**Every agent working in this repo reads this file before writing code, and
updates it in the same commit as any change it describes.** See
[§0 Working agreement](#0-working-agreement).

This is the single source of truth for how the site looks, moves and is put
together. Where this file and the code disagree, that is a bug — fix one or the
other, never leave them out of sync.

Last verified against commit `0cc76da`.

---

## 0. Working agreement

### 0.1 Before you change anything

1. Read this file top to bottom. It is long on purpose; the values here were
   arrived at by measurement, not taste, and several look arbitrary but are not.
2. Read [§9 Traps](#9-traps-that-have-already-bitten-us). Every entry is a real
   bug that shipped or nearly shipped. Do not rediscover them.
3. If your change touches the hero, read [§6 Hero layout coupling](#6-hero-layout-coupling)
   in full. The hero's pieces measure each other at runtime; changing one value
   in isolation usually breaks another.

### 0.2 After you change something

Update this file **in the same commit**. Specifically:

| If you changed… | Update… |
| --- | --- |
| any CSS custom property | [§2 Foundation tokens](#2-foundation-tokens) |
| any component's visual values | that component's table in [§4](#4-component-tokens) |
| particle behaviour or sizing | [§5 Particle system](#5-particle-system) |
| how hero pieces measure each other | [§6 Hero layout coupling](#6-hero-layout-coupling) |
| routes, base path, deploy | [§7 Routing and deployment invariants](#7-routing-and-deployment-invariants) |
| the shape of `content.js` / `projects.js` | [§8 Content model](#8-content-model) |
| a case-study page, its copy, or its artwork | [§4.9](#49-case-study--cs) / [§4.10](#410-guide-case-studies--g), and [§11b](#11b-case-studies) / [§11c](#11c-the-guide-case-studies) |
| anything that cost you >20 min to debug | [§9 Traps](#9-traps-that-have-already-bitten-us) |
| anything at all | [§11 Changelog](#11-changelog) — one line |

### 0.3 Rules that are not negotiable

- **Never hardcode the base path.** Derive it from `import.meta.env.BASE_URL`.
  See [§7.2](#72-the-base-path-contract).
- **Never add a colour outside the palette** in [§2.1](#21-colour). If a new one
  is genuinely needed, add it as a token here first, with a stated role. The one
  standing exception is a case study, which keeps its own artwork's palette in a
  block-scoped token set — see [§4.9](#49-case-study--cs) and
  [§11b](#11b-case-studies). Those tokens are never promoted to `:root`.
- **Never add a fifth face.** The site has exactly four: `--display`
  (Clash Display) for the site's own headings, `--display-cs` (Zodiak) for the
  case studies' headings, `--body` (Satoshi) for body, `--small` (Figtree) for
  anything at the 12px floor. See [§2.2](#22-type). A block may keep its own
  *token name* pointing at one of the four; it may not name a family. This
  replaces the old per-case-study face matching, and it overrides the faces
  half of [§11b](#11b-case-studies)'s fidelity rule, which still governs
  colour.
- **Never set a case study's heading in `--display`, or a site page's in
  `--display-cs`.** The split is the system. `.about` is a site page.
- **Never set a heading's weight by hand.** Use `var(--display-wght)`. A heading
  at a weight of its own is how a page starts drifting from the rest.
- **Never set text below 12px, anywhere but the landing page.** The landing's
  10.5px labels and 11px foot are measured from Urvi's Figma frame and are the
  only exception. Any size scaled by a `k` factor must be written
  `max(12px, calc(…))`, because `k` drops to as low as 0.62 at narrow widths.
  See [§2.2](#22-type).
- **Never use `getBoundingClientRect()` to measure anything the particle field
  aligns to.** Use the `offsetTop` chain. See [§9.3](#93-parallax-poisons-getboundingclientrect).
- **Verify by measurement, not by screenshot.** The preview pane throttles
  `requestAnimationFrame`, so particle screenshots routinely show a half-settled
  field that looks broken but is not. See [§10 Verification](#10-verification-protocol).
- **Do not introduce a dark mode.** The sparkle palette is tuned for a white
  ground and would need a second palette. This is a deliberate single-look design.

### 0.4 Design intent, in one paragraph

A near-silent white page. All the energy is in one gesture: the name rendered
as a field of jewel-toned particles that scatter from the cursor and drift home.
Everything else — the type, the rules, the micro-labels — is quiet, tightly
tracked, and deep navy. The reference is `strangepixels.co` inverted to light,
with the layout doing the work of legibility rather than any scrim or shadow.

---

## 1. Stack and file map

React 18 · Vite 6 · GSAP 3 · react-router 7. No CSS framework, no component
library, no state manager. One stylesheet.

```
index.html              Google Fonts link, SPA-redirect decoder
vite.config.js          base: '/'
public/
  404.html              Pages SPA shim (pathSegmentsToKeep = 0)
  CNAME                  www.urvivarma.com — the custom domain
src/
  main.jsx              Router basename from BASE_URL
  content.js            ALL hero copy
  projects.js           Project names + slugs, and resolveProject()
  about.js              The About page's copy
  App.jsx               Routes + ScrollManager
  symbols.js            The twelve marks' path data. GENERATED, see §13.10
  symbolInk.js          Each mark's real ink box. GENERATED with it
  scrawl.js             The nav hover's marker path, see §13.12
  lib/
    nameMetrics.js      Shared name geometry (Hero + ParticleName)
    palette.js          The sparkle palette (ParticleName + ScrollCue)
    rich.jsx            Inline-markup renderer for case-study copy
  styles/global.css     Every style in the project
  pages/
    Home.jsx            The marks landing page + the work section
    About.jsx           Prose beside four collages, see §4.12
    Project.jsx         Case-study host, and the Guide's part tabs
    Stub.jsx            Photography and Contact
  components/
    Banner.jsx          The black site notice, see §4.14
    Nav.jsx             UV mark + links + the scrawl SVGs
    CursorFollower.jsx  Lagging dot / "View" badge
    Section.jsx         Generic section wrapper
    WorkGrid.jsx        Project card list
    Mark.jsx            One project mark, plus markFor(slug)
    Marks.jsx           The landing grid of twelve marks
    Hero.jsx            The retired sparkle hero. PARKED, nothing routes it
    ParticleName.jsx    Its canvas particle system. PARKED, wants Mukta (§5.1)
    ScrollCue.jsx       Its sparkle chevrons. PARKED with it
  caseStudies/          One data file + one page per study — see §8.3
  photoFrames.js        Drawn frames for About photos. UNUSED, see §4.12
  assets/
    tctd/               "Filling Cabinets to Fingertips" line art (SVG)
    guide1/ guide2/     Guide line art (SVG) and screenshots (WebP)
    about/photos/       21 cuts of the collages. UNUSED, see §4.12
tools/                  Figma-export extractors — see §11b, §11c
  extract_case_study.py         copy, out of /Type3 fonts
  extract_case_study_art.py     line art, as vector SVG
  extract_case_study_images.py  bitmaps, composited onto white as WebP
  render_case_study_regions.py  whole compositions, rendered via pdftoppm
  dump_pdf_boxes.py             the layout: every fill, every image placement
  *-regions.json                the region lists those three read
  about/cut-photos.mjs          cuts the About photographs out of the collages
  symbols/from-figma.mjs        rebuilds the marks from a Figma SVG export
  figma-marks/                  the Figma plugin that exports them
  icons/                        draws the case-study icon set, see §13.14
  figma-icons/                  the Figma plugin that takes it out for editing
```

The `tools/` scripts are **development-time only** — nothing at build time
reads them or the PDFs, which are gitignored.

**All styles live in `src/styles/global.css`.** Do not add CSS modules,
styled-components, or `<style>` blocks. One file, sectioned by comment banners.

---

## 2. Foundation tokens

Declared on `:root` in `global.css`. These are the only global tokens; component
values live in [§4](#4-component-tokens).

### 2.1 Colour

> **`--illus-blush` `#f0d1d1`** was added on 2026-12-29, and it is the one
> palette entry no component reads. Its role is **background decoration
> inside the case-study illustrations**, nothing else. The dashed blobs
> behind Guide's figures need to be quieter than the subject they sit behind:
> mapped onto a hot they shouted, mapped onto the ground they vanished. Urvi
> chose the value when mocking the marks into an illustration. The SVGs
> carry the literal hex rather than the token, because they load as `<img>`
> and cannot read a custom property, so changing it means re-running
> `tools/illus/apply.mjs`. See [§14b](#14b-the-illustrations).

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#f5f5f5` | The ground of every page but About. The same value as `--m-paper`: the landing was the only grey page until 2026-12-29, and each navigation off it was a step to white. **About is the exception**, held at `#ffffff` by `body:has(.about)` because Urvi asked for that page left exactly as it was; `Stub` shares the block, so Photography and Contact are white too. |
| `--blue` | `#001d57` | Primary ink. Headlines, nav, marks, strip. |
| `--ink` | `#001d57` | Alias of `--blue`, set as `body` colour. |
| `--muted` | `#4a5875` | Secondary prose only (`.sub`, `.section__note`, `.project__note`). |
| `--rule` | `rgba(0, 29, 87, 0.14)` | Every hairline divider. Always this, never a solid grey. |
| `--accent` | `#000000` | Section rules, headings outside the case studies, focus rings, the dashed rules. **It is the ink the name is set in**, not a colour of its own. It was `#8a4a7a`, a muted orchid plum carried over from the build with the sparkle field and the purple notice bar; Urvi took it out on 2026-12-29 ("no purple anywhere, use the same colour as my name"), because on this page the only colour should be the five that appear under the cursor. |
| `--cursor` | `var(--m-ink)` | The cursor follower and its "View" badge. Black, on Urvi's ask: the dot is on screen the whole time, and the accent it used to take was the one saturated thing on a page whose own colour only appears on hover. |
| `--card-ground` | `rgba(0, 29, 87, 0.035)` | **Unused since the 2026-12-28 card rebuild** — the work card's panel is gone and its cover takes `--m-paper`. Kept as the one "ink at low alpha" tint, which is the right recipe for any future pale panel. |
| `--rule-dash` | `var(--accent)` | Dotted and dashed rules. An alias, so the rules follow the accent. **Unused since the 2026-12-28 card rebuild** removed the work-card rule. |
| `--banner-h` | `44px` | Height of the site notice ([§4.14](#414-site-notice--banner)). A **measurement**, not a preference: the hero subtracts it. |

**The landing page's own palette.** `--m-paper` and `--m-ink` are local to
`.marks` and `.wcard`, because that ground is black on light grey rather than
blue on white. **The five `--m-hot-*` are on `:root`**, because the landing grid and the
work cards both reach for them and the cards are nowhere near `.marks`
([§13.12](#1312-the-hover-scribble)). Listed here so the hover colours are
tokens with stated roles rather than loose hexes, as the rule at the top of
this section requires:

| Token | Value | Role |
| --- | --- | --- |
| `--m-paper` | `#f5f5f5` | The landing ground, and the colour a knockout inside a mark is painted ([§13.8](#138-the-landing-page)). Set by Urvi 2026-12-28, over the `#f2f2f2` the Figma frame was drawn at. |
| `--m-ink` | `#000000` | The marks and the name at rest. Pure black, unlike the rest of the site. |
| `--m-hot-violet` | `#4830ff` | Hover colour. Also the default `--m-hot` for the foot links and the nav pill, which are not marks. |
| `--m-hot-green` | `#00a860` | Hover colour. |
| `--m-hot-orange` | `#f07818` | Hover colour. |
| `--m-hot-pink` | `#f04890` | Hover colour. |
| `--m-hot-amber` | `#ffa800` | Hover colour. |

The five are read off the reference Urvi recorded on 2026-12-28, which gives
each mark its own hover colour rather than one shared accent. Five is enough
that none lands next to itself across or down the grid, and they are all
strongly saturated: the reference also uses a pale yellow and a pale blue that
would disappear against `#f5f5f5` under a hairline dash. `content.marks.items`
says which mark takes which, by name.

Case studies do **not** use this palette. `.cs` declares its own tokens, local
to that block, because §11b's fidelity rule keeps the source artwork's colours.
They live in [§4.9](#49-case-study--cs) and must not leak onto `:root`. The
same is true of `.marks` ([§13.8](#138-the-landing-page)), listed just above,
of `.g`
([§4.10](#410-guide-case-studies--g)), `.n`
([§4.11](#411-ngma-case-study--n)) and `.sm`
([§4.13](#413-smarter-case-studies-sm)). `.sm`'s eight are the SMARTER
product's own palette, which is the one this project was given.

**Opacity is a token too.** Hierarchy below `--blue` is expressed as opacity on
`--blue`, not as new colours:

| Opacity | Used for |
| --- | --- |
| `1` | Headlines, titles, active nav |
| `0.72` | Nav links at rest |
| `0.6` | Project back-link at rest |
| `0.55` | Strip items |
| `0.72` | Credential pills |
| `0.45` | Eyebrow separators (`·`) |

### 2.2 Type

**Four faces, and only four, split along one line: the site speaks in Clash
Display, the case studies speak in Zodiak.** Set by Urvi on 2026-12-29. Every
block points its own type tokens at these, so there is one place to change a
face and no page can drift away from the others.

| Token | Stack | Used for |
| --- | --- | --- |
| `--display` | `'Clash Display', 'Figtree', 'Inter', system-ui, sans-serif` | **The site's own** headings: the landing's name, the `UV` wordmark, section and project titles, the About page, the Guide part tabs |
| `--display-cs` | `'Zodiak', 'Source Serif 4', Georgia, serif` | **The case studies'** headings, and nothing else |
| `--body` | `'Satoshi', 'Figtree', 'Inter', system-ui, sans-serif` | Every body column and every card title, everywhere |
| `--small` | `'Figtree', 'Inter', system-ui, sans-serif` | Pills, badges, nav links, card categories, captions: everything at or near the 12px floor |
| `--display-wght` | `500` | The weight both display faces are drawn at |
| `--body-wght` | `500` | Medium, not Regular. Urvi: "satoshi medium". At 400 Satoshi went thin against the headings on `#f5f5f5`, which is not white and gives back less contrast than paper |
| `--sans` | `'Inter', -apple-system, …` | Fallback only. Nothing sets it directly |

#### Why the case studies get their own heading face

Chosen from five pairings set against a real fragment of the sensor library
study and compared at full size, not by name. Zodiak is from the same foundry
as Satoshi and Clash Display, so it belongs beside them without repeating
either, and it makes a case study read as its own publication rather than as
more of the landing page.

It also fixes a real defect. Every case study sets its section titles and pull
quotes in italic, and **Clash Display has no italic cut**, so those were
rendering as a browser-faked slant. Zodiak ships a true italic. Before
swapping either display face again, check:

```js
[...document.fonts].map(f => f.family + ' ' + f.style)
```

The four rejected pairings, kept because the reasoning is the useful part:
Clash Display over Source Serif 4 (best pure reading, keeps the faked italic);
General Sans over Satoshi (safest, Clash with the personality turned down);
Clash and Satoshi with Martian Mono on every label (the architecture
inflection, cheapest to adopt); Archivo over Newsreader (furthest from the
landing, also has no italic).

**Weight is part of the display token's contract.** Clash Display is drawn at
**500, Medium**, and all 45 heading rules set `font-weight: var(--display-wght)`
rather than inheriting whatever their old face used. Those were 400 on the
serifs and 600 or 700 on the slabs, so this is a real change in colour on the
case studies, not just a change of shape. Both Fontshare faces are loaded as
**variable** cuts, which is what makes 500 a real instance of the font rather
than a weight the browser fakes.

Figtree is the first fallback inside `--display` and `--body` on purpose: it is
the one face of the three served from Google, so if Fontshare is slow or
blocked the page falls back to something with similar proportions instead of to
Times.

#### What each block points at

The per-block tokens still exist, because the sizes and tracking around them
are still the artwork's and are read against these names. Only what they
resolve to changed.

| Block | Token | Was | Now |
| --- | --- | --- | --- |
| `.cs` | `--cs-display` | Roboto Serif / Roboto Slab | `var(--display-cs)` |
| `.g` | `--g-display` | Roboto Slab | `var(--display-cs)` |
| `.sm` | `--sm-display` | Roboto Serif | `var(--display-cs)` |
| `.sm` | `--sm-small` | Roboto Slab | `var(--small)` |
| `.n` | `--n-display` | Bodoni Moda | `var(--display-cs)` |
| `.n` | `--n-body` | Figtree | `var(--body)` |

All four case-study blocks point at `--display-cs`. **`.about` does not**: it
is the site's own page, not a case study, so its headings are Clash Display.
That boundary is the whole point of having two display tokens, and it is
verified by rendering: `/about` shows Clash Display and no Zodiak, a case
study shows Zodiak plus one or three Clash (the nav wordmark, and the Guide's
part tabs).

This **overrides the faces half of [§11b](#11b-case-studies)'s fidelity rule**.
That rule still holds for colour: every case study keeps its export's own
palette as block-scoped tokens.

#### Five faces left, and the files with them

`--serif` (Self Modern over Newsreader), `--sans-copy` (Source Sans 3),
`--deva` (Mukta), `--cs-serif`, `--cs-slab`, `--g-slab`, `--sm-serif`,
`--sm-slab` are all **gone**, not aliased. A grep for any of them should return
nothing but history in comments.

Two things went with them:

- **`src/fonts.js` is deleted**, and its call in `main.jsx` with it. It
  registered Self Modern as a `FontFace` so the URL would pick up Vite's base
  path, because Vite does not rewrite absolute public-asset URLs in CSS
  ([§9.4](#94-vite-does-not-rewrite-absolute-public-asset-urls-in-css)). The
  woff2 files were never added, so for its whole life it issued two failing
  requests on every page load and fell back to Newsreader.
- **`public/fonts/` is deleted.** It held only a README about those two absent
  files.

Nothing is self-hosted now, so no `@font-face` on this site can 404 under a
base path. §9.4 still applies to every other public asset.

**Webfonts loaded** (`index.html`), keep this list minimal:

| Source | Families |
| --- | --- |
| Fontshare | `clash-display@variable` · `satoshi@variable` · `zodiak@variable`, one `<link>` each |
| Google | `Figtree` 400..700 · `Inter` 400..600 · `Space Grotesk` 400..600 |

Six Google families came out on 2026-12-29: Newsreader, Bodoni Moda, Roboto
Serif, Roboto Slab, Source Sans 3 and Mukta. A family left in that URL is not
free; it is CSS on first paint on every page whether or not anything sets it.

Figtree is requested as a **range** (`400..700`) rather than as a list of
static cuts, because `.sm .sm-label` and `.sm-keygroup__head` set 700. Asked
for as `400;500;600`, those two labels rendered a synthesised bold.

Space Grotesk is only used by the parked `/lab` pages. It stays until those
pages are deleted or kept for good; Google only ships the woff2 for a family
whose glyphs a page actually paints, so an unused family in the list costs one
line of CSS and no font file.

#### The 12px floor

**No text on the site is smaller than 12px, except on the landing page.** Urvi,
2026-12-29. The landing is exempt because its label and category sizes (10.5px)
and its foot (11px) are measured from the Figma frame.

The floor is applied **at the source of each size, not by a sweep over the
output**. Every case-study size is the artwork's point size times a `k` factor,
and `k` drops at narrow widths, so a size that clears 12 at 1440 does not at
375:

| Block | `k` at ≥1100 | at the first step | at the narrowest |
| --- | --- | --- | --- |
| `.cs` | 0.787 | 0.700 | 0.656 |
| `.g` | 0.7877 | 0.660 | 0.620 |
| `.sm` | 0.787 | 0.700 | 0.656 |

So all **155** k-scaled font sizes are written `max(12px, calc(Npx * var(--k)))`.
The `max()` does nothing where the product already clears 12 and is decisive at
the narrow steps. Writing it this way means the floor survives a change to `k`;
a one-time pass over the computed values would not.

Raised off the floor by hand, outside the k-scaled set: `.nav-links a`,
`.eyebrow`, `.pills li`, `.project__back`, `.cursor__label`, `.wcard__soon`,
`.wcard__cat`, `.wcard__sub` (all 10 or 11px) and `.n-swatch__hex`.

### 2.3 Spacing and rhythm

There is no spacing scale. Spacing is **fluid `clamp()` throughout** — this is
deliberate, the layout is composed against the viewport rather than a grid.

| Purpose | Value |
| --- | --- |
| Page gutter (hero, sections, project) | `clamp(20px, 3.4vw, 46px)` |
| Section vertical padding | `clamp(80px, 14vh, 160px)` |
| Strip inter-item gap | `8px clamp(18px, 2.6vw, 40px)` |
| Nav link gap | `clamp(18px, 2.4vw, 34px)` |

### 2.4 Motion

| Token | Value | Used for |
| --- | --- | --- |
| Standard ease | `cubic-bezier(0.2, 0.7, 0.3, 1)` | Hover transforms, underline sweeps |
| Entrance ease | `cubic-bezier(0.2, 0.7, 0.2, 1)` | The `rise` keyframe |
| Micro transition | `0.2s` | Colour and opacity changes |
| Hover transform | `0.25s`–`0.3s` | Arrow slides, card indent |

**Entrance is CSS, not GSAP.** The `rise` keyframe runs on `[data-animate]`
elements with staggered `animation-delay`. This is deliberate: a CSS animation
always completes, whereas a stalled JS ticker would leave the hero blank. See
[§9.1](#91-a-stalled-ticker-must-never-leave-the-page-blank).

| `data-animate` value | Delay |
| --- | --- |
| `eyebrow` | `0.25s` |
| `headline` | `0.38s` |
| `sub` | `0.58s` |
| `pills` | `0.72s` |

`rise` = `opacity 0→1`, `translateY(22px)→0`, `0.8s`.
`#sparkles` uses `fade` = `opacity 0→1`, `1s ease 0.15s`.

**GSAP is used for exactly one thing:** the scroll parallax on `.copy`
(`quickTo` on `y`, `0.5s`, `power2`, factor `0.16` of scrollY, capped at one
viewport height). If that is ever removed, drop the GSAP dependency.

**Reduced motion:** `prefers-reduced-motion: reduce` kills all transitions,
both keyframes, and the particle animation loop (particles render once at their
home positions).

---

## 3. Layout primitives

| Rule | Value |
| --- | --- |
| Hero height | `min-height: 100svh` (`svh`, not `vh` — mobile browser chrome) |
| Section height | `min-height: 78vh` |
| Project page height | `min-height: 100svh` |
| Prose measure | `max-width: 46ch` |
| Project title measure | `max-width: 20ch` |
| Copy column | `max-width: min(660px, 46vw)`, released at `≤900px` |

**Breakpoints.** Only two, and they do different jobs:

| Breakpoint | What changes |
| --- | --- |
| `≤900px` | `.copy` max-width released. **Also the JS `narrow` threshold** in `ParticleName` — the particle block switches from right-aligned to centred. These two must stay equal. |
| `≤820px` | Nav gap and tracking tighten; CTA drops to its own full-width row. |

---

## 4. Component tokens

### 4.1 Nav — `.nav`

Flex row, `z-index: 3`, `justify-content: space-between`, gap `16px`.

| Element | Property | Value |
| --- | --- | --- |
| `.mark` | family / weight / size | `--display` / `--display-wght` / `21px` |
| | letter-spacing | `0.12em` |
| | line-height | `1` |
| | colour | `--blue` |
| `.nav-links` | gap | `clamp(18px, 2.4vw, 34px)` |
| | alignment | `margin-left: auto` (right-aligned) |
| `.nav-links a` | size / weight | `11px` / `500` |
| | letter-spacing | `0.16em`, → `0.1em` at `≤820px` |
| | transform | `uppercase` |
| | opacity | `0.72` → `1` on hover |
| | padding-bottom | `3px` |
| `.nav-links a::after` | underline | `1px` `--accent`, `width 0→100%` over `0.28s` standard ease |

`.nav--inset` adds `22px clamp(20px, 3.4vw, 46px) 0` of padding. The hero
supplies that inset through `.hero`'s own padding; a page without a hero has to
supply it itself, so `<Nav inset />` is what every non-hero page renders. **The
two values must stay in step with `.hero`'s padding** or the wordmark moves
between the landing page and a detail page. See
[§9.12](#912-the-navs-inset-was-the-heros-padding).

Wordmark is `UV`. There is no language toggle — it was removed deliberately.

### 4.2 Hero copy column — `.copy`

`z-index: 2`, `pointer-events: none`, `margin-block: auto`.

| Element | Property | Value |
| --- | --- | --- |
| `.copy` | max-width | `min(760px, 42vw)` — the copy must stay left of ~45% of the viewport |
| | padding-bottom | `calc(var(--overhang, 0px) + clamp(24px, 5vh, 72px))` |
| `.eyebrow` | size / weight | `11px` / `600` |
| | letter-spacing | `0.2em`, `uppercase` |
| | colour | `--accent` |
| | margin | `0 0 14px` |
| `.eyebrow em` | separator | a **rule**, not a middot: `2px × 13px`, `--accent`, `margin: 0 12px`. Rendered as an empty `<em>`. Height is fixed px on purpose — an `em`-based height collapses to 0 if `font-size` is zeroed |
| `.copy h1` | family / weight | `--display` / `--display-wght` |
| | size | `clamp(36px, 4.4vw, 68px)` |
| | line-height | `1.14` |
| | letter-spacing | `0.005em` |
| | word-spacing | `0.06em` |
| | margin | `0 0 18px` |
| `.copy h1 .it` | third line | `font-style: italic` |
| `.sub` | size | `clamp(13px, 0.88vw, 15px)` |
| | line-height / colour | `1.6` / `--muted` |
| | max-width | `none` — fills the column, so each sentence is one row rather than two |
| `.pills` | layout | flex, wrap, gap `8px`, margin-top `clamp(20px, 2.6vh, 32px)` |
| `.pills` | gap | `6px`, margin-top `clamp(14px, 1.9vh, 24px)`. Three pills; a fourth pushes them to two rows |
| `.pills li` | border | `1px dashed var(--accent)`, radius `3.5px` — **not** the card frame |
| | padding | `6px 10px` |
| | type | `11px` / `500`, `0.01em`, sentence case, `nowrap` |
| | colour | `--blue` |
| | hover | `box-shadow: 0 2px 10px rgba(0, 29, 87, 0.13)`, border `--blue`, `translateY(-1px)` |

Pills are **sentence case, not uppercase**, and sized to sit on a single row —
wrapping to two rows makes the copy column taller than the name can reach.

Pills follow the earlier SVG reference: `1px dashed`, `rx 3.5`, in `--accent` (magenta `#B3197A` in the reference; aubergine since the 2026-09-11 accent change). Its drop
shadow was **explicitly dropped**; only the hover state carries one. The pills
are deliberately a lighter treatment than the card frame — see
[§9.10](#910-pill-geometry-feeds-the-hero-layout).

`.copy h1` and `.sub` are multiplied by **`var(--copy-scale, 1)`**, set from JS
— see [§6.2](#62-fitting-the-two-columns-to-one-band).

`padding-bottom: clamp(24px, 5vh, 72px)` is an intentional optical lift above
true centre.

### 4.3 Bottom strip — removed

The CTA row and credential strip are **gone**. Credentials are pills in the copy
column; there is no bottom rule. Do not reintroduce a strip without checking
[§6.2](#62-fitting-the-two-columns-to-one-band) — it changes the band the name
is fitted to.

### 4.4 Section — `.section`

| Property | Value |
| --- | --- |
| min-height | `78vh` |
| padding | `clamp(80px, 14vh, 160px) clamp(20px, 3.4vw, 46px)` |
| border-top | **none** — sections are separated by whitespace only |
| layout | flex column, `justify-content: center` |
| `.section__title` | `--display` `500`, `clamp(34px, 5vw, 68px)`, lh `1`, tracking `-0.012em`, **`--accent`** |
| | a `::after` hairline (`flex: 1`, `--rule`) runs from the text to the container edge — that rule is what makes it read as a heading rather than loose display type |
| `.section__note` | `clamp(15px, 1.25vw, 19px)`, lh `1.55`, `--muted`, `46ch`, margin-top `18px` |

**Sections carry no index numbers.** `01 —`, `02 —` etc. were removed
deliberately; do not reintroduce them.

### 4.5 Work — `.work` / `.work-tabs` / `.work-card`

Modelled on nicolearoberts.com's case-study list, at Urvi's request (2026-09-15):
**one large card per project, stacked**, with a row of **category tabs** under
"Work". The hero is untouched.

The heading was "Selected work" until 2026-09-20. Everything Urvi has made is
on the page, so "selected" claimed a curation that is not happening. The word
lives in `content.js` as `workTitle`, not in `Home.jsx`.

#### Tabs — `.work-tabs` / `.work-tab`

`All · Product Design · Visual Design · UX Research`, opening on **Product
Design**, the first category rather than All (Urvi, 2026-09-24). The default is
`categories[0].id`, so reordering the categories moves it. The
tab set is built from `categories` in `projects.js`, so a new category becomes a
tab with no other change.

They are a real WAI-ARIA tablist, not a row of buttons: `role="tablist"`,
`role="tab"` with `aria-selected` / `aria-controls`, one `role="tabpanel"`
around the list, a **roving tabindex** (only the selected tab is in the tab
order), and **arrow keys / Home / End** move between tabs and select as they go.
A pill row that only answers clicks is a mouse-only control.

| Element | Property | Value |
| --- | --- | --- |
| `.work-tabs` | layout | flex, wrap, gap `10px`, margin-bottom `clamp(28px, 4.4vh, 52px)` |
| `.work-tab` | type | `--sans` `12px` / `600`, `0.16em`, `uppercase`, `--blue` |
| | shape | `1px solid --rule`, radius `999px`, padding `11px 20px` |
| | hover | text and border → `--accent` |
| | selected | `--accent` fill, white text — the only filled pill besides the primary button, so it reads as state |
| | focus | `2px` `--accent` outline, offset `3px` |

#### Cards — `.wcard`

**Rebuilt 2026-12-28 to the reference's card grid.** Urvi asked for the card
layout on matthaeusjandl.com, with each cover carrying the same mark the
project has in the landing grid. The previous card was a wide pale panel with
the case study's own art on the right, an eyebrow, a tag row, an outcome
sentence and a metrics `<dl>`; all of that is gone, along with
`CardThumb.jsx`. The copy that is left is the title, the category and one
grey line.

**A four-column grid, not a stack.** `repeat(4, minmax(0, 1fr))`, gap
`clamp(22px, 2.6vw, 42px)` down and `--wgap: clamp(14px, 1.5vw, 24px)`
across. Three columns below `1100px`, two below `900px`, one below `520px`.
**Finished case studies sort first**, coming-soon cards after, each group in
`projects.js` order.

**No lone card in the last row.** Urvi's standing rule from 2026-09-26, which
the case-study grids already follow ([§4.13](#413-the-stacking-rules-and-the-grids)).
"All" is 13 cards, which is 4 + 4 + 4 + 1. The case studies let the orphan
span the leftover cells; a card here is a picture, and stretching its cover
would blow the mark up with it, so the orphan spans the row and is **centred
at exactly one column's width** — which is why the column gap is a variable
the rule can do arithmetic against. Each breakpoint resets the wider rule
before setting its own, because the 13th card is both `4n + 1` and `3n + 1`.

**The grid item is the `<li>`, not the `.wcard` inside it.** A first version
of the orphan rule selected `.wcard` and did nothing at all, silently.

| Element | Property | Value |
| --- | --- | --- |
| `.wcard__cover` | box | `aspect-ratio: 1 / 1`, radius `8px`, ground `--m-paper` `#f5f5f5`, **no border** |
| | measured | `321 x 321` at `1440`; `331` at `1100`, `375` at `820`, `350 x 280` at `390` |
| `.wcard__mark` | size | **`height: 64%`, `width: auto`**, capped at `max-width: 72%` |
| `.wcard__soon` | pill | bottom left of the cover, `rgba(0, 29, 87, 0.07)`, `11px`, `--muted` |
| `.wcard__line` | layout | flex, baseline, title left and category right; stacks below `520px` |
| | rule | `1px` above, at 8% of `--m-ink`, with `12px` of padding under it |
| `.wcard__title` | type | Satoshi, `clamp(13px, 0.95vw, 15px)` / `600`, `--blue` |
| `.wcard__cat` | type | Satoshi, `clamp(11px, 0.78vw, 12.5px)` / `500`, `--muted`, `nowrap` |
| `.wcard__sub` | type | same size, `--muted`, parts joined by a `·` |

**The only line on a card is the rule above its name.** The cover is the same
grey as the page, with no outline, no panel and no hover shadow: the grid is
marks on the ground, and a 1px rule at 8% of the ink separates each one from
its words.

Four treatments were tried on 2026-12-29, when `--bg` went grey and the cover
stopped being distinguishable from the page:

| | Urvi |
| --- | --- |
| Solid black outline | thicker, and softer |
| 1.5px at 15% of the ink | "get rid of the stroke" |
| Hover shadow, 10% and 22% | "it's SO aggressive, I need it to be super super subtle" |
| Hover shadow, 4% and 9% | "remove that. add a light line above the name" |

**The ground is why none of them worked.** On `#f5f5f5` there is no white for
a shadow to fall on, so a shadow dark enough to see is already heavier than
the page wants, and an outline strong enough to read turns twelve marks into
twelve boxes. A hairline between the picture and the words does the same job
and draws nothing around anything.

The cover still declares `background: var(--m-paper)` though it matches the
page, because that token is what the knockouts inside a mark read
([§13.8](#138-the-landing-page)), and `border-radius` stays because
`overflow: hidden` clips the "Coming soon" pill to the cover's shape.

**The faces are the landing page's**, on Urvi's ask (2026-12-28): Satoshi on
the titles, the categories, the grey line, the "Coming soon" pill and the
tabs above them, which is the face the marks carry their names in on the
landing grid. Clash Display stays on headings and the name; nothing in a card
is a heading.

**The mark is sized off the cover's height, not its width.** The twelve marks
have very different aspect ratios — the staircase is tall, the process map is
wide — and sizing by width made the wide ones twice the visual weight of the
tall ones. By height they all read at one size.

**It kept that size through every change to the card, until it was asked not
to.** Urvi asked first for four in a row with the icons unchanged, then
(2026-12-28) for the cards to be squarer. Each time the share moved to put the
mark back at the 256px it was. Then on 2026-12-29 Urvi asked for the icons
themselves "a bit smaller, by 20%", which is the one step in the table that
is not holding anything:

| Columns | Cover at 1440 | Share | Mark |
| --- | --- | --- | --- |
| 3 up, `7 / 9` | `432 x 555` | 46% | 255 |
| 4 up, `7 / 9` | `321 x 412` | 62% | 255 |
| 4 up, `1 / 1` | `321 x 321` | 80% | 257 |
| **4 up, `1 / 1`** | `321 x 321` | **64%** | **204** |

80% left 32px of air above and below the mark, which was tight. 64% leaves 58.
**The width cap moves with the share**, 90% to 72%, or it starts binding on
the wide marks and undoes the change for exactly those.

Two things this is not, both of which were tried:

- **Not a `clamp()` in `vw`.** It also hits 256 at 1440, but it ignores how
  many columns there are: at 820 the grid drops to two, the cover grows to
  `370 x 476`, and a viewport-driven mark *shrank* to 146 inside a bigger
  card. A percentage follows the cover at every column count.
- **Not capped at `max-width: 82%`.** An SVG box narrower than its content
  letterboxes rather than stretching (`preserveAspectRatio` defaults to
  `meet`), so a binding cap quietly leaves the widest marks' ink at 249 where
  every other mark is 256. Five of the thirteen were caught. The widest
  aspect in the set is 1.078, which needs 86%; the cap is 90%.

Verified at 1440: all thirteen marks render at exactly `256px` tall on every
tab, none squashed, none overflowing its cover.

**The right-hand slot carries the category, not a year.** The reference prints
a year there. No project in `projects.js` has one, and a guessed date on a case
study is worse than no date, so the slot takes `category` — the same Product
Design / UX Research / Visual Design the landing grid shows on hover. If years
are ever added to `projects.js`, this is the place for them.

**The grey line under the title is `note` and `context`**, at most two parts,
falling back to the leading tag when there is no context. It is never empty and
never invented.

**Guide Part 1 and Part 2 share one mark.** `markFor(slug)` in `Mark.jsx` falls
back to the slug with a trailing `-<digit>` stripped, so
`search-experience-for-guide-2` resolves to `guide-search`. Both Guide cards
therefore carry the same cover. The alternative was a thirteenth mark for a
second part of the same project, which the landing grid has no room for.

**Hover is the scribble**, the same five tints as the landing grid, keyed off
`.wcard--<tint>` and reached through `:has()` so hovering the title lights the
cover. The behaviour is not repeated here: the cards draw the same `Mark`
component, so they get it for free. See [§13.12](#1312-the-hover-scribble).

#### Where the copy comes from

Every word on a card is in `projects.js` ([§8.2](#82-srcprojectsjs)): `title`,
`category`, `note` and `context`. `outcome`, `metrics` and `eyebrow` are no
longer rendered anywhere — they are still in the file, and still true, but the
card that showed them is gone.

---


### 4.6b Dashed frame — `.dash-frame` / `DashFrame.jsx`

> **Retired (2026-09-11).** The work cards no longer have a frame — they
> separate picture from words with a dotted rule instead (§4.6), and
> `DashFrame.jsx` and `.dash-frame` are deleted. The notes below are kept
> because the technique (an unscaled `<svg>` rect for exact dash geometry on
> a rounded corner) is still the right answer if a dashed box comes back.

**Project cards only.** The credential pills keep their own `1px dashed
var(--accent)` at `3.5px` radius — applying this frame to them changed their
padding, which widened the copy column and moved the particle name. Do not
extend `DashFrame` to the pills.

Matches the supplied SVG reference exactly:

| Property | Value |
| --- | --- |
| `stroke` | `var(--rule-dash)` = `#B3197A`, our accent (the reference's `#D6576B` was not adopted) |
| `stroke-width` | `2` |
| `stroke-dasharray` | `10 10` |
| `rx` | `9px` |
| `fill` | `none` |
| Inset | `x/y: 1px`, `width/height: calc(100% - 2px)` — the reference's 283×202 rect in a 285×204 box |

**Why a real `<svg>` and not CSS.** Two earlier attempts failed:

- `border: dashed` derives dash length from `border-width`. There is no way to
  ask for 10/10.
- Repeating linear-gradients give arbitrary dash lengths but **cannot follow a
  rounded corner**, and the reference has `rx 9`.

The `<svg>` carries **no `viewBox`**, so SVG user units are CSS pixels and the
dashes never stretch with the box. Geometry is set from CSS rather than
presentation attributes because CSS allows `calc()`.

Host elements need `position: relative`.

### 4.7 Scroll cue — `.scroll-cue` / `ScrollCue.jsx`

Two chevrons rendered in **the same sparkle material as the name** — same
palette, same twinkle — as a quiet scroll prompt. An earlier label-plus-hairline
version was rejected as too literal.

**It is a `<button>`, not decoration.** Clicking it scrolls to `#work`, and it
is the only affordance in the hero, so it is keyboard reachable, carries an
`aria-label`, and takes a focus ring and a 10/16px hit area. The canvas inside
it is `aria-hidden`. It honours `prefers-reduced-motion` in how it *scrolls*
as well as how it animates — `behavior: 'auto'` rather than `'smooth'`.

**The chevrons are wide and shallow: a 44 × 9 V, not the 22 × 11 one this
started as.** At the steeper angle a pair of them reads as an arrowhead
pointing at something in particular; flattened out they read as "keep going",
which is what they mean.

| Property | Value |
| --- | --- |
| Canvas | `64 × 44` CSS, DPR-capped at 2 |
| Mask | two chevrons stroked at `3.4px`, round caps, `44` wide × `9` deep, tops at `9` and `24`, sampled at a 2px step, alpha > 120 |
| Colour | `pickColour()` from `lib/palette` — identical to the name |
| Twinkle | `0.35 + 0.6 × sin(t·sp − ph)`, `sp` 1.5–2.4 |
| Drift | `sin(t·0.9 − ph) × 0.8px`; phase runs down the pair so the shimmer travels **downward** |
| Position | absolute, centred, `clamp(14px, 2.6vh, 30px)` off the hero's bottom |

Static (no drift) under `prefers-reduced-motion`.

### 4.8 Cursor follower — `.cursor`

A lagging dot that swells into a "View" badge over anything carrying
`data-cursor="view"`.

| State | Value |
| --- | --- |
| Rest | `10px` circle, `--cursor`, which is `--m-ink`: the ink the name is set in |
| Over a card (`.is-view`) | `84px` circle, label `opacity 0 → 1` |
| Transition | `0.28s` standard ease |
| Follow | GSAP `quickTo`, `0.42s`, `power3` |
| Label | `--sans` `10px` / `600`, `0.14em`, `uppercase`, white |

Hover is detected by `elementFromPoint(...).closest('[data-cursor="view"]')` on
pointermove rather than per-card listeners, so cards rendered later need no
wiring. Hidden entirely for coarse pointers and reduced motion, where the
native cursor is left alone.

**THE ATTRIBUTE IS ON THE MARK, NOT THE CARD.** It was on `.wcard__cover`,
which meant the badge swelled anywhere over a 321px square of empty grey.
Urvi, 2026-12-29: it "should expand only when you hover on the symbols not
the background of the card". `WorkGrid` passes `data-cursor="view"` through
`Mark` onto the `<svg>` itself, whose box is the mark's 204px, and the hit
test finds it there. The whole cover is still the link, so the badge
narrowed but the click target did not.

### 4.6 Project detail — `.project`

The frame every detail page sits in: the site nav, a back link, optionally a
row of part tabs, then either a case study from `src/caseStudies` or, for a
slug with no case study yet, the title alone.

**A PROJECT CAN HAVE PARTS.** Guide is one project whose work ran twice,
before and after the product pivoted; Urvi asked on 2026-12-29 for one card
with two tabs behind it rather than two cards. `parts` in `projects.js`
declares it, and three things follow from it:

- **The grid shows one card.** Its words have to cover both parts, which is
  why the Guide outcome names the pivot: a card describing only the search
  architecture would be a card for Part 1 standing in front of both.
- **Either part's slug opens the page.** `resolveProject(slug)` returns the
  project and the part asked for, so `/work/search-experience-for-guide-2` is
  still live and lands on Part 2. Without it that URL falls through to the
  not-found stub and every link to Part 2 in the world breaks.
- **The part marked `default: true` opens first.** That is Part 2, the later
  work.

| Element | Property | Value |
| --- | --- | --- |
| `.ptabs` | layout | flex, `gap: clamp(20px, 3vw, 44px)`, 1px rule under the group |
| `.ptabs__label` | type | Clash Display `600`, `clamp(17px, 1.6vw, 22px)` |
| `.ptabs__sub` | type | Satoshi `400`, `clamp(12px, 1vw, 13.5px)`; hidden below `560px` |
| selected | | `--ink`, 2px rule under the tab, sitting on the group's own |
| unselected | | ink at 52%, no rule |

It is a real `role="tablist"` with arrow-key movement and roving `tabIndex`,
not a row of links, because **switching parts is not a navigation**: both
parts are one project, the page does not scroll back to the top, and Back
should return to the work grid rather than walk the tabs.

**The panel is keyed on the part's slug**, so switching remounts the case
study rather than reconciling one into the other. The two Guide pages have
different section counts and their own scroll-linked art; reused, the second
shows the first's measurements.

| Element | Property | Value |
| --- | --- | --- |
| `.project` | padding | `clamp(26px, 4.5vh, 52px) clamp(20px, 3.4vw, 46px) 80px` |
| `.project__back` | size / weight | `11px` / `600`, `0.16em`, `uppercase` |
| | opacity | `0.6` → `1` on hover, colour → `--accent` |
| | margin-bottom | `clamp(22px, 4vh, 44px)` |
| `.project__title` | `--display` `500`, `clamp(38px, 5.6vw, 84px)`, lh `1.06`, tracking `-0.012em`, `20ch` |
| `.project__note` | `--muted`, margin-top `18px` |

An unknown slug renders `Not found` plus the slug — it must never render blank.

The top padding used to be `clamp(96px, 18vh, 190px)`, propping the page down
because the nav was pinned to the very corner. `.nav--inset` fixed the cause, so
the padding is now an ordinary one. See [§9.12](#912-the-navs-inset-was-the-heros-padding).

---

### 4.9 Case study — `.cs`

One self-contained block per case study, currently only "Filling Cabinets to
Fingertips" (`src/caseStudies/TctdPage.jsx`). It is walled off from the rest of
the site on purpose: [§11b](#11b-case-studies)'s fidelity rule keeps the source
artwork's own colours, so `.cs` declares them locally and they appear nowhere
else.

| Token | Value | Role |
| --- | --- | --- |
| `--cs-green` | `#2f6454` | Body prose, the icon line art, the title |
| `--cs-dark` | `#1a3740` | Headings, card titles, figures, in-card prose |
| `--cs-coral` | `#d6576b` | Every dashed frame, the section numbers, numbered badges |
| `--cs-teal` | `#5b9aad` | Time-study bars, journey step discs, the "paper" panel |
| `--cs-deep` | `#2d5a4a` | The "digital" panel, mockup chrome, outcome figures |
| `--cs-band` | `#eef4f6` | The tint strip behind a row of text |
| `--cs-track` | `#d8dbd7` | Time-study bar track |
| `--cs-line` | `#e8eae9` | Solid card border |

| Element | Property | Value |
| --- | --- | --- |
| `.cs` | max-width | `1180px`, centred |
| | `--cs-k` | `0.787` — **the whole page's type scale** |
| | `--cs-display` | `var(--display)`. Was `--cs-serif` (`'Roboto Serif'`) and `--cs-slab` (`'Roboto Slab'`), the artwork's own faces, until 2026-12-29 ([§2.2](#22-type)) |
| | `--cs-dash` | `2px dashed var(--cs-coral)` |
| | `--cs-radius` | `9px` |
| | `--cs-shadow` | `0 0 6px rgba(0, 0, 0, 0.09)` — the export's blur, **not** its alpha; see below |
| | `--cs-pad` | `26px` solid-card padding |
| solid card | | `1px` `--cs-line`, radius `12px`, `0 2px 12px rgba(26,55,64,0.05)` |
| `.cs-badge` | disc | `34pt`, `--cs-coral`, white numeral at `20pt` |
| `.cs-step__n` | disc | `38px`, `--cs-teal`, white numeral |

**`--cs-k` is the one number that resizes the page.** Every font-size in the
block is `calc(<the artwork's point size> * var(--cs-k))`, so the sizes in the
CSS read as the Figma frame's own values and the whole page retunes from one
place. The frame carries **1500pt of content** against this page's 1180px,
which is where `0.787` comes from — change the max-width and this must change
with it or the type stops being in proportion to the layout. The responsive
steps hold the same ratio at `0.7` and `0.656`.

**The artwork's type, from its own CSS export.** The Figma export names the
faces and their metrics, so these are transcribed rather than matched by eye:

| | Face | Weight | Size / line-height | Tracking | Colour |
| --- | --- | --- | --- | --- | --- |
| body, notes, labels | Source Sans, now `--body` | 400 (700 when emphasised) | `24 / 30` | `0.05em` | `--cs-dark`, `--cs-coral` for a note |
| card title | Roboto Serif, now `--cs-display` | 600, now `--display-wght` | `28 / 25` | none | `--cs-dark` |

The **Face** and **Weight** columns name what the Figma export sets, which is
where the sizes and tracking beside them come from. The faces and weights
themselves are the site's since 2026-12-29 ([§2.2](#22-type)); everything else
in the table is still the artwork's and still holds.

Two of those are set on `.cs` itself and inherit: **line-height `1.25`** and
**letter-spacing `0.05em`**. Without them the block read looser and tighter-
tracked than the artwork at every size — it was the single biggest reason the
page looked wrong. The headings are set solid, so every heading resets the
tracking back to `normal` in one grouped rule.

**Gutters are per row, not global.** The artwork does not use one gutter: the
stat and meta rows sit on 27pt, the journey on 35pt, the department pair on
39pt, the problem cards on 51pt, the two-up card grid on 67pt, and the method
row on 71pt *inset* 37pt inside the content column. Each is written as
`calc(<pt> * var(--cs-k))` for the same reason as the type.

**Dashed frames.** One rule lists every dashed box and gives it `--cs-dash`,
`--cs-radius` and `--cs-shadow`; the sizes stay per row. The stroke and radius
are the export's (`2px dashed #D6576B`, `border-radius: 10px`, written here as
9px from the frame SVG — they disagree by a pixel and it does not show).

**The shadow's alpha is deliberately not the export's.** The export shadows
these cards with `drop-shadow(0 0 6px rgba(0,0,0,0.2))`, a filter that follows
the element's own alpha — for a dashed border that is *the dashes*, a broken
line of soft dots. A CSS `box-shadow` at the same alpha paints the whole card
instead, which reads several times heavier and looked wrong on the page.
`filter` cannot be substituted: it would shadow each card's text as well. So
the blur is the export's and the alpha is dropped to `0.09` to match the
weight. **If a card's shadow ever looks heavy, this is the number**; do not
raise it back to 20% on the grounds that the export says so.

The SVG's `stroke-dasharray="10 10"` has **no CSS equivalent**: `border-style:
dashed` lets the browser pick the dash length. If the dash rhythm ever has to
be exact, that means an SVG border in the style of `DashFrame` ([§4.6b](#46b-dashed-frame--dash-frame--dashframejsx)),
not a CSS border.

**The tint band.** `.cs-band` paints an **opaque** `--cs-band` strip that runs
`100vw` past its own box on both sides. Every cell in the row paints one, they
all overlap into a single unbroken strip, and the row (`.cs-stats`,
`.cs-probs`) clips it back with `overflow: clip` plus an
`overflow-clip-margin` of one gutter, which is the bleed the artwork has.

Three things about that are load-bearing:

- **The fill must stay opaque.** Every band overlaps every other one; a
  translucent fill would darken across the whole row.
- **`clip`, not `hidden`.** `hidden` would make the row a scroll container.
- **The clip margin is what lets the cards' shadows out.** Without it
  `overflow: clip` would cut `--cs-shadow` off at the row's edge.
- **It is `56px`, a literal.** Twice the export's 28pt bleed, so the strip
  reads as a deliberate full-width band. It cannot be written as a `calc()` —
  see [§9.15](#915-overflow-clip-margin-computes-to-0-from-a-calc).
- **The band's own depth is set per row.** The block default reaches further
  than the export does, and on `.cs-prob__text` it reached up over the coral
  note above the prose, so that row restates it: 7pt above the text and 11pt
  below, which is the export's `232-370` against a `239-359` text box. The
  30pt gap between note and prose is a margin on the **note**; as padding on
  the prose it would have been inside the band's box and pushed it back up
  over the note.

`.project` carries `overflow-x: clip` so that bleed can run into the page's
side padding without the page gaining a horizontal scrollbar — at ~900px the
gutter is narrower than the bleed. `clip`, not `hidden`, for the same reason as
the rows.

An earlier version bled each band by only half a gutter, which left it stranded
inside its own card's padding: three separate rectangles with white between
them instead of one band.

**Measures are set in the artwork's points, never in `ch`.** `ch` tracks the
font's zero-width, so a `ch` measure drifts the moment the face changes — and
it did: `.cs-body` at `62ch` was so much narrower than the artwork that every
section's opening paragraph ran three lines where the export runs two, and
`.cs-pull` at `62ch` broke the §01 constraint quote in half where the export
sets it on one line. Both now read from the export:

| | Artwork | Ours |
| --- | --- | --- |
| `.cs-body` | ~980pt of a 1492pt content column | `calc(980px * var(--cs-k))` |
| `.cs-pull` | longest line ~1214pt; the next block breaks before 1270pt | `calc(1270px * var(--cs-k))` |
| `.cs-hero__frame` inset | 37pt | `calc(37px * var(--cs-k))` |
| `.cs-hero__sub` band | clears the frame by 8pt each side | `calc(-45px * var(--cs-k))` |

The hero inset is load-bearing: a larger one wrapped the h1, which the artwork
sets on one line. So is the hero band's overhang — it runs 32pt past the frame
on each side in the artwork, so `.cs-hero__sub::before` is `-69pt` (37pt of
frame inset plus the 32pt).

**The numbered badge lives inside `.cs-card__title`, not on top of the card.**
The title is a flex row — title, then badge, `space-between` and centred — so
the badge is aligned to the title's own middle and its right edge falls on the
card's padding, making the two side insets equal by construction. Absolutely
positioned it could only be aligned to the card's corner, which put it below
the title's centre and, on the §08 cards, on top of the sub-heading beneath it.
Being in flow is also what stops it overlapping anything: it takes its own
space in the row.

`.cs-card__title` is **24pt, not the artwork's 28pt**. These cards are narrower
than the export's, so at 28pt the title crowded the card and dwarfed the panels
inside it.

**Card spacing is the export's, and its horizontal insets are not uniform.**
`.cs-prob` is a 464pt card with the icon 37pt down, the title block 30pt below
it, the note 6pt under the title, the prose 30pt below that and 34pt clear of
the bottom. The title block runs nearly the full card (3pt inset) while the
prose is inset 24pt — **that asymmetry is what keeps a card title on one
line**, and a uniform padding is what had them wrapping into their own notes.
`.cs-stat` uses the same 74pt icon and a 38pt gap on both sides of the value;
at 14px the value and its label read as one block.

**`.cs-time__label` is left-aligned at every width.** The artwork sets all six
time-study labels flush left on a common line; a right-aligned column reads as
a different layout, and the mobile step used to have to undo it.

---

### 4.10 Guide case studies — `.g`

**One block, two pages.** `Guide1Page.jsx` and `Guide2Page.jsx` are two halves
of one Figma document and one design language, so they share `.g`; `.cs`
([§4.9](#49-case-study--cs)) stays TCTD's alone. Part 2 adds `g--p2` for the
three things it genuinely does differently.

| Token | Value | Role |
| --- | --- | --- |
| `--g-navy` | `#1b235b` | Every heading, and prose set inside a card |
| `--g-slate` | `#364156` | The hero title, and nothing else |
| `--g-coral` | `#cc614d` | Running prose, quotes, the icon line art |
| `--g-plum` | `#260030` | Prose inside the four meta cards |
| `--g-green` | `#2d6a4f` | Every dashed frame, and the connector arrows |
| `--g-band` | `#f5f8ff` | The tint strip behind a row of text |
| `--g-coral` on `.g--p2` | `#b55644` | Part 2's darker prose coral |
| `--g-warm` on `.g--p2` | `#fbf6f5` | Part 2's second tint, behind the Feature Analysis cards |
| `--q-t` / `--q-p` / `--q-c` | `#f7e7e4` / `#e5f4e7` / `#f5f8ff` | Part 2's quote cards: therapist / patient / client |

| Element | Property | Value |
| --- | --- | --- |
| `.g` | max-width | `1180px`, centred |
| | `--g-k` | `0.7877` — **the whole page's type scale** |
| | `--g-bleed` | `calc(26px * var(--g-k))` — how far a band runs past its row |
| | `--g-clip` | the same 26pt as a **literal** (`20.5` / `17` / `16px`), because `overflow-clip-margin` computes a `calc()` to 0 — [§9.15](#915-overflow-clip-margin-computes-to-0-from-a-calc) |
| | `--g-dash` | `2px dashed var(--g-green)` |
| | `--g-radius` | `calc(14px * var(--g-k))` |
| | body | Source Sans `24/1.34` |
| `--g-display` | | `var(--display)`, **every** heading on both pages. Was `'Roboto Slab'` until 2026-12-29 |

**`--g-k` is the one number that resizes the page**, exactly as `--cs-k` does
for TCTD. The Guide frame carries **1498pt of content** against this page's
1180px, which is where `0.7877` comes from; change the max-width and this must
change with it. The responsive steps hold `0.66` and `0.62`.

**The faces were the export's own, identified from the render, not guessed.**
Every heading was **Roboto Slab Bold** — the blunt slab serifs, the spurred `G`
and the flat-terminal `a` are unmistakable at 300dpi — over Source Sans for
everything else. Both were replaced by the site's three faces on 2026-12-29
([§2.2](#22-type)): headings take `--g-display`, body takes `--body`. The
identification is kept because it is what the point sizes below were read
against.

**The band is behind the frame, not inside it.** This is where `.g` differs
from `.cs`. In the Guide artwork the tint strip is a rectangle *under* the
dashed border, overhanging its card by about 26pt on each side, with the dashes
drawn over it — so `.g-band::before` bleeds by `--g-bleed` and keeps square
corners, and `.g-card` has no `overflow: hidden`. Two consequences are
load-bearing:

- **The four meta cards become one strip.** Their 26pt bleeds meet across a
  39pt gutter and overlap, which is exactly what the artwork draws. The fill
  must therefore stay **opaque** — a translucent one would darken where the
  bleeds overlap.
- **Rows whose bleed would reach the page edge set `overflow: clip`** (never
  `hidden`, which would make them scroll containers) with an
  `overflow-clip-margin` of one bleed — written as `--g-clip`, a literal, for
  the reason [§9.15](#915-overflow-clip-margin-computes-to-0-from-a-calc)
  gives. Keep the two in step at every breakpoint.

Three rows set `--g-bleed: 0` because the artwork gives each of their bands
exactly its own box: the three Key Questions columns, the Sprint Q cards, and a
framed panel's caption bar.

**Gutters are per row, not global**, same as `.cs`: the meta row is 39pt, the
overview pair 32pt, the insight cards 23pt, the panel grid 36pt. Each is
written `calc(<pt> * var(--g-k))`.

**Numbered image panels come in two kinds and they are not interchangeable.**
A *framed* panel (`framed: true` in the data) is a dashed box with its caption
on a short tint bar above it; a plain one is a tint panel with the caption
inside it, over the picture. Both put the coral connector arrow in the white
between one caption and the next, which is why the arrow is a flex sibling with
a negative right margin rather than something inside the bar.

**The 2×2 competitor map is placed off the artwork's own coordinates.** Marks
carry `x`/`y` percentages measured out of the export; the axes are two
`repeating-linear-gradient` rules crossing at 50/50 because that is where the
export puts them, and the four arrowheads are CSS triangles.

**Part 2's project timeline threads one coral rule through the ticks.** The
rule is a flexed `::after` on `.g-tl__tickrow` with a negative right margin, so
it runs on out of one panel and into the next; only the very last tick's rule
is suppressed.

---

### 4.11 NGMA case study — `.n`

`NgmaPage.jsx`. Its own block, not `.cs` or `.g`: those encode the TCTD and
Guide frames' grids and this artwork has neither. A visual-design case study
is a different shape — short commentary alternating with full-bleed mockups —
so the page is one column with the pictures running the full measure.

| Token | Value | Role |
| --- | --- | --- |
| `--n-navy` | `#091133` | Every heading, and the body copy |
| `--n-green` / `--n-blue` | `#43a363` / `#355592` | The gallery's own logo colours |
| `--n-yellow` / `--n-teal` | `#f5bd33` / `#58c3c3` | Mumbai, and the calm of the gallery |
| `--n-orange` / `--n-rose` | `#ff6a35` / `#f45b6a` | The accents |
| `--n-display` | `var(--display)` | Was Bodoni Moda, standing in for the export's Quiche Display — see [§11d](#11d-the-ngma-case-study) |
| `--n-body` | `'Figtree'` | Standing in for Articulat CF — same section |
| `--n-gap` | `clamp(56px, 8vw, 128px)` | The rhythm between sections |

**There is no `--n-k`.** The other two case studies scale from one number
because their artwork is a fixed-width frame of small components. This one is
mockups at whatever size the viewport allows, so it sizes with `clamp()`
against the viewport instead — which is also why it needed no legibility floor
([§9.17](#917-a-proportional-scale-is-not-a-legibility-floor)): nothing in it
is derived from a shrinking multiplier.

**Mockups take a hairline border.** Several of the frames start on white, and
without `1px solid rgba(9, 17, 51, 0.1)` they dissolve into the page.

---

### 4.13 SMARTER case studies: `.sm`

**One block, four pages.** `SmarterNavPage.jsx`, `SmarterLibPage.jsx`,
`SmarterEhiePage.jsx` and `CampusPage.jsx`.

The prefix is now **a page short of its name**. `.sm` and `smarterParts.jsx`
are the shared case-study kit, not a SMARTER-only one: the campus study
([§11g](#11g-the-campus-case-study)) is built from them and adds four pieces
of its own in `campusParts.jsx`, prefixed `c-`. Renaming the prefix would
touch roughly 400 CSS rules and four page components to buy nothing a comment
cannot say, so it stays. **Before you change an `sm-` rule, check all four
pages**, not three.

**This block follows TCTD ([§4.9](#49-case-study--cs)), not the Guide.** Urvi
asked (2026-09-20) for the SMARTER pages to match "Filling Cabinets to
Fingertips": its section label and bold italic serif title, its dashed cards
with an icon over the title and the prose on a tint band, its numbered solid
cards, its stat row. `--sm-k` is `0.787`, TCTD's own, from 1500pt of artwork
against this page's 1180px.

**Match the visual language, do not copy the structure.** This is Urvi's own
correction and it is the difference between the two. TCTD's *look* is the
reference; TCTD's *section sequence and shapes* are not. Reaching for one of
its forms because it exists is how the pages went wrong once already: the row
anatomy was set as TCTD's time-study bar chart, which implies magnitudes worth
comparing, when a row height against an icon size is nothing of the kind. It
is now `Specs`, a redline list with no TCTD twin. When the content does not fit
a shape on the list below, add a shape.

**A two-column table is where content goes to be ignored.** Urvi's note on the
nav page's interaction contract was "there is a lot of text, I need more
graphic representation of things" (2026-09-26). All three tables are gone, and
each went to a different shape, because they were three different kinds of
content wearing one costume:

| was | is | why |
| --- | --- | --- |
| nav §06, nine interaction rules | `Keymap` | Four of the nine are arrow keys. An arrow drawn as a key cap is recognised as a shape; "Right" in bold has to be read |
| lib §08, four task results | `Results` | Three at 100% and one at 0% is the finding. A row of bars says it before the sentences do |
| lib §05, four selection rules | `NCards` | Rules with reasons, which is what the numbered card already was |

**The exception, and it is narrow: a table is right when the GRID is the
finding.** The navigator page gained a two-dimensional one on 2026-12-30 and
it does not break the rule above, because the rule is about two-column tables,
which are a list of pairs drawn as a grid for no reason. `Matrix` is a grid
because the argument is a grid: subject down the side, aspect across the top,
and the claim is about which cells vary. Drawn any other way it stops being an
argument. The test before you add one: if transposing the table or reading it
as a list loses nothing, it is not this case.

**Two conceptual diagrams, on the navigator page only.** Urvi, 2026-12-30:
"make some conceptual diagrams that show how the actual navigation works, so
it's value can be seen at one time, the point of the work is to show the
thinking behind the work." Every other figure on that page is a photograph of
the built thing, and the model underneath them was argued in prose and never
drawn. `src/caseStudies/smarterDiagrams.jsx` holds both:

| | where | what it shows |
| --- | --- | --- |
| `Axes` | §03, between the claim and the evidence | The two controls as orthogonal axes. Tabs pick the aspect, the navigator picks the subject, a view is the pair. It makes "they stopped competing" a fact about the model rather than a preference |
| `Matrix` | §05, before the scope cards | The same model filled in. One column varies down the rows and three hold still, so the scoping decision is visibly a reading of the structure |

Three things about them are load-bearing:

- **They are live HTML, not rendered sheets.** Boxes and words cost nothing to
  keep as text, and text holds the 12px floor at every width, reflows on a
  phone, takes the page's own palette, and needs no Chrome (§9.26c). The
  sheets in `art/` are screenshots of a real interface and cannot be.
- **The constant columns are ONE cell**, `colSpan` by `rowSpan`, not three
  cells saying the same thing. The merge is the finding, so it is the markup
  and not a drawing of a merge, and a screen reader gets the same fact the eye
  does.
- **The varying column has to be seen varying.** The first build put one
  sentence about variation in all three of its cells, which argued against the
  diagram from inside it. Each row carries its own values now.

`Keymap` groups by what you are touching, and the grouping carries a
distinction the table could not: a key cap (`<kbd>`, tint face, heavier bottom
edge) is something you **press**, and a condition ("Under 1024 px") is a flat
dashed chip and a `<span>`. `<kbd>` means keyboard input, so putting a
breakpoint in one would be wrong markup as well as a wrong picture. The key
column is a fixed width so every behaviour starts on one line down the page,
which is most of why it scans faster.

`Results` draws its bar `aria-hidden` with the figure beside it as real text,
so the number is never carried by a length alone. A zero is drawn as an
outlined empty track rather than a short bar, because a 0% that looks like a
very small bar reads as a rounding error instead of the finding it is.

**The bar is only honest because the figure is measured.** `pct` comes from the
expert panel round and nothing else. Do not add a bar to anything the research
did not count.

**An arrow between chips is a claim.** `Chips` draws `\2192` between every
pair, which is correct for a flow and wrong for a list of peers. The library's
§02 lists the eight role types the requirements were drawn against, and those
do not happen in an order; its §03 lists the five metadata domains, which are
tabs rather than steps. Both pass `set`, which adds `.sm-chips--set` and takes
the arrows out. Reach for `set` whenever the items are a set: the default is
the sequence, because that is the harder thing to draw.

**Three diagrams that stand in for paragraphs.** Urvi, 2026-12-29: "lighter
on the words, more on visual artifacts." Each of these exists because a claim
was being made in a sentence that a reader skims, and the same claim fits in
something they can see at a glance.

| Component | Where | The paragraph it replaced |
| --- | --- | --- |
| `Trace` | lib §02 | 6 interviews, 8 role flows, 4 factors, each card saying whose work it was. The provenance was being explained twice in prose, because "the team's research, my requirements" is the one thing §02 has to land |
| `Matrix` | The IA claim. Which of the seven sections each of the three surfaces carries, read off the shipped screens |
| `Swap` | lib §09 | The contribute route before and after, carrying the 0% across from §08. `fail` takes the same red as the zero bar, so the reader recognises it without being told twice |

They are HTML and CSS, not drawn SVG, so they reflow, honour `--sm-k`, and
their text is selectable and reaches a screen reader. `Spine`'s connector is
a rule and a bracket rather than curves, because a bracket survives any width
without distorting; under 760px it turns vertical on its own.

**The icons wear the marks' ring.** Urvi, 2026-12-29: "adapt my existing
graphics to the new symbol based visual design we have going on, i dont wanna
get rid of the current graphics all together, just want to incorporate some
elements for cohesion." The landing marks are built from two shapes only, a
solid disc and a ring (§13.8); the case-study icons are thin literal
pictograms in `--sm-orange`. The ring is the element that transfers, because
it encloses a pictogram without touching it: all fifteen icons survive exactly
as drawn and the page still reads as the marks' family.

It is a border and padding on the `<img>`, nothing more. The icons are
`<img>`, so their insides cannot be restyled, but a ring needs no access to
their insides. Nothing in `src/assets/smarter/` changes and the whole
treatment lifts out as one block. `border-box` holds the outer box at the
74px and 66px the rhythm is built on, so no spacing moves; the pictogram
inside drops to about 0.62 of the box.

Four other treatments were built and rendered into a real card at real size
before this one was chosen, which is the only way to judge it: a solid disc
with the icon knocked out was nearest the marks and lost the pictogram at
58px; a ring with four orbiting dots was the most literal borrow and read as
a crosshair; a cluster of dots beneath the icon read as an afterthought;
thickening the strokes alone connected to the marks not at all.

Scoped to `.sm--symbol-icons` on the sensor library's `<article>`, because
Urvi asked for that study first. Rolling it out to the navigator and the EHIE
map is adding the one class to each page.

**No card is ever left alone in a row.** Urvi's rule, 2026-09-26: "never have
overflow items like this. all case studies should be presentation ready." A
grid sized with `auto-fit` picks its columns from the width available and
ignores how many cards there are, which is how `.sm-ncards` put seven cards in
3 + 3 + 1 and `.sm-probs` put six in 4 + 2.

`gridFit(n)` in `smarterParts.jsx` decides both grids. Columns divide the count
where they can; where they cannot, the **last card spans the leftover cells**,
which reads as deliberate rather than stranded:

| cards | columns | last card |
| --- | --- | --- |
| 2 | 2 | |
| 3 | 3 | |
| 4 | 2 | |
| 5 | 2 | spans 2 |
| 6 | 3 | |
| 7 | 3 | spans 3 |

It sets `--cols`, `--last-span` and `--last-span-narrow` as inline custom
properties; the stylesheet reads them, and the two breakpoints below 1040px
and 640px fall to two columns and then one, resetting the span as they go.
`.g-panels` and `.g-changes` on the Guide pages do the same thing in CSS alone,
with `:last-child:nth-child(odd)`, which is true exactly when the count is odd.

**Six is the ceiling for a card grid** (Urvi, 2026-09-26). Three columns by two
rows is the presentation shape; a seventh card starts a third row that a
`--last-span` can fill but cannot make look intended.

Nav §02 was the one grid over it, and cutting from it was not free. Three
things counted the cards: §02's lede said "seven notes", §03's lede said "all
seven turned out to be one problem", and §03's figure **numbers seven problems
against seven answers**, anchored to specific rows in both screenshots. The
figure is a rendered asset and cannot be re-cut here.

So the card went, and the prose stopped counting rather than counting
differently: "a page of notes", "all of them". The figure still shows seven,
and it now carries a caption saying what the seventh was, which is where the
naming point survives. **Before dropping an item to round a count, grep the
section for the number and look at its figures.**

Two earlier versions of this block were wrong and both are worth naming so they
are not tried again. The first invented a layout in Inter on fluid `clamp()`
sizes. The second copied `.g`. Read "TCTD CASE STUDY.pdf" before changing
anything here.

**The rule that matters most is not a colour, it is density.** TCTD almost
never runs more than two short paragraphs before it breaks into cards, chips,
bullets or a diagram. A section that is four paragraphs of prose is wrong even
if every token is right. The data files enforce this by shape: a section is
`label`, `title`, a `lede` of at most two strings, and then structured content.

**Colour is Urvi's own instruction and it departs from the artwork.** TCTD sets
its titles in dark green and its labels in coral. These pages run **black text,
orange highlights, blue tertiary** (Urvi, 2026-09-25):

| Token | Value | Role |
| --- | --- | --- |
| `--sm-orange` | `#dc6b01` | Orange: **highlights only**. The eyebrow label, the numbered disc, a step number, inline emphasis and the drawn icons. It is **not** the heading colour |
| `--sm-blue` | `#2c3957` | CTA Blue: tertiary text. Notes, captions, sub-labels, chips, spec and table text. It carried the section titles until 2026-12-29; `--sm-head` has them now |
| `--sm-teal` | `#0f6576` | Deep teal at 190 degrees, ten past cyan: the **structure**. `--sm-rule` is an alias for it, so it is every dashed frame, rule, bar, bullet and chip arrow. Added 2026-12-29 at `#0f766e` and taken bluer the same day |
| `--sm-rule` | `var(--sm-teal)` | **Every** dashed frame, rule, bullet and chip arrow. Was `#939598` until 2026-12-29 |
| `--sm-head` | `#133b47` | Ink teal: **every heading**, h1 down to card title, plus the stat figures and the task percentages. Added 2026-12-29 |
| `--sm-grey` | `#939598` | 50% Gray. **No consumer as of 2026-12-29**: its last one was `.sm-trace__who`, at 2.93:1 on the sheet, which fails AA at any size. Do not reach for it for type |
| `--sm-line` | `#e2e4e6` | Salt Flat Gray: the solid card border |
| `--sm-red` | `#be0000` | Utah Red: the open-question aside, nothing else |
| `--sm-band` | `#edf4f8` | The teal at about a fifteenth strength: the tint band, and the track a result bar runs in. Was `#f4f5f6` until 2026-12-29 |


| `--sm-sheet` | `#fcfcfc` | The ground the SMARTER spec sheets are drawn on |
| `--sm-dark` | `#0f1419` | Primary Dark: **body copy**, and the pull quote. It carried the h1, the card titles and the stat figures until 2026-12-29; those are `--sm-head` now |

**The dashes were grey, and the page paid for it.** TCTD dashes its frames in
its coral accent, and doing the same here put orange on every frame, rule, bar
and bullet. Urvi's note in Sept 2026 was that the orange was too much for the
dotted lines and that only headings should carry it, so `--sm-rule` went to
50% Gray and the accent was spent on headings alone.

That reasoning held, and it is also why nobody wanted to read the page. Almost
every line on a SMARTER page is a dashed frame, and all of them were grey, so
the page read as grey scaffolding with black text in it. Urvi, 2026-12-29:
"there is a legibility problem. the styling and colours do not make a
compelling case for someone to even want to read the case study ... See the
Guide case studies, see how I have used colour there ... Make people want to
read it."

**What the Guide does, and what was taken from it.** `.g` runs four colours
with four jobs: `--g-green` on every dashed frame, `--g-band` as a pale tint
inside the cards, `--g-navy` on the headings and `--g-coral` on the running
prose. The structure is a colour there, not a neutral, and the heading is
distinguished by hue as well as by face.

Three of those four transferred. `--sm-teal` takes the frames, `--sm-band`
becomes a pale teal instead of a pale grey, and `--sm-head` takes every
heading. **The fourth did not**: SMARTER's running prose stays `--sm-dark` at
18:1. The Guide can set prose in coral because its artwork is coral; here the
complaint named legibility first, and lightening the body would have answered
the second half of it by making the first half worse.

**Teal, and why not green.** Green (`#00a860`, the landing's own green and the
Guide's) was built and rejected by Urvi on sight the same day. Teal is the
editorial partner for a burnt orange, and it is deliberately **not** one of
the five landing tints, so a reader never mistakes the page's structure colour
for a project's identity colour. Navy, plum and violet were built and compared
on the real page at real size; navy read as dark grey at a 2px dash, plum's
band read pink, violet is the station navigator's tint.

**The hue is 190 degrees, and that was a second pass.** The first teal was
`#0f766e` at 175 degrees, which is green of cyan, and Urvi asked for it
"slightly more blue". 185, 190 and 195 were built on the page: 185 barely
registered as a change, 195 left teal for a steel blue and pulled the band
towards lavender. 190 is visibly bluer and still unmistakably teal, and it
agrees with `--sm-head`, which was already sitting at 194. The bluer hue is
also darker, so the teal went from 5.33:1 to 6.51:1 on the sheet.

**Contrast, measured on the shipped page.** Headings 11.73:1 on the sheet and
10.83:1 on the band, body 18.04:1 and 16.66:1, captions 11.19:1 and 10.33:1.
All clear of AAA. The teal itself is 6.51:1 and is **line work only**, never
type: at the 12px floor it would pass AA and fail AAA, which is why
`.sm-trace__who` takes `--sm-blue` rather than the teal it sits inside.
**Spacing is TCTD's; the type is not any more** (Urvi, 2026-09-25, amended
2026-12-29). The three pages follow `.cs` at the section head except where
the row says otherwise:

| | Value | Matches |
| --- | --- | --- |
| label | `--sm-small` `700`, `20pt * k`, lh `1.4`, the block's `0.05em` (was Roboto Slab) | `.cs-num` |
| label → title | `14px` | `.cs-num` margin-bottom |
| title | `--sm-display` italic, **`38pt * k`**, lh `1.18`. Was `28pt`, lh `1.25` | **departs from `.cs-h2`**, see below |
| title → lede | `28px` | `.cs-body` margin-top |
| lede → content | `--sm-block` | `.cs-lead` margin-bottom |
| block → block | `--sm-block` | `.cs-sec`'s internal rhythm |
| around a pull quote | `--sm-block-lg` | `.cs-pull` |
| section rhythm | `clamp(104px, 15vw, 212px)` | `.cs-sec` |

#### The type scale was the artwork's, and the artwork had no hierarchy

Urvi, 2026-12-29: "I'm unhappy with the CSS, the fonts, the sizing, none of it
is seeming good to me." Measuring the page against the Guide, which is the one
Urvi holds up as working, found four things:

| | SMARTER, before | Guide | Now |
| --- | --- | --- | --- |
| Section title ÷ body | **1.17x** | 2.0x | **1.73x** |
| Body line-height | **1.25** | 1.34 | **1.45** |
| Measure at 1440 | **82 chars** | 33 to 76 | **68** |
| Distinct sizes inside a 2px band | **four** (20, 19, 18, 15pt) | two | **two** |

**The first one is the whole problem.** At `28pt` a section title was 1.17x
the body, and `28pt` is *also* `.sm-card__title`, `.sm-prob__title` and
`.sm-meta__title`. Four different levels of heading were the same size, so the
page had no hierarchy to read by. It came straight from TCTD's artwork, where
28 over 24 is drawn for a caption column rather than for the paragraphs these
pages are actually made of. §11e already records that the SMARTER pages are
written rather than extracted; the type is the place that mattered most.

The title went to `44pt` first, which fixed the ratio and overshot the
absolute size: at the widest breakpoint (`k` 0.787) that is 34.6px of title
over 18.9px of body, and Urvi came back the same day with "all the fonts are
too big, it all looks very overwhelming and unreadable". **Every step then
came down about 12%**, which keeps the ratios and calms the page:

| | 56 | 44 | 38 | 34 | 30 | 28 | 24 | 22 | 20 | 18 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **now** | 48 | 38 | 33 | 29 | 26 | 25 | 22 | 20 | 18 | 16 |

So the section title is `38pt`, 1.73x the body and 26.6px at 1024 against the
Guide's 31.7px. Card titles are `25pt` and clearly subordinate. `.sm-h1` is
`48pt`: it went up from `46pt` first, because at `46pt` the page's one h1 was
only 1.05x the heading repeated eleven times under it, and then down with
everything else.

**The folds inflated the small end too**, which is part of what felt
overwhelming: `19pt` into `20pt` raised captions, stat keys and card
sub-lines, and `15pt` into `18pt` raised the provenance sub-line from 11.8px
to 14.2px. The 12% pass took both back down.

**Line-height and the measure.** 1.25 on 16.8px prose across 82 characters is
a wall, and it is the other half of what "legibility problem" named. 1.5 was
the first try and read airy once the scale came down, so it is `1.45`.
`.sm-lede` went `980pt` to `820pt`, then to `750pt` when the narrower body
pushed the line back out to 75 characters.

It is `1130pt` now, which is 889px and about 100 characters. Urvi drew the
line she wanted it to reach on 2026-12-30. That is past any editorial
measure, and the measure was not what was wrong: at `750pt` the lede was 590
of the column's 1180, so every section opened with a half-width paragraph
stranded above cards and figures that ran the full width. The page reads as
one column again.

**Two small steps, not four.** `19pt` folded into `20pt` and `15pt` into
`18pt` (now `18` and `16` after the 12% pass), instead of four steps inside
1.4px of each other, which read as inconsistency rather than as a scale.
`26pt` was a single orphan on the task percentage between 24 and 28 and went
to match the title it shares a line with. **Only font sizes moved**: the same
`calc()` values are used for padding and margin throughout the block and
those are untouched.

#### Captions were sitting on the 12px floor

Urvi, 2026-12-29: "text under images is too small." `.sm-fig figcaption` was
`16pt`, and 16 times `k` is 12.6 at the widest breakpoint and 11.2 at 1024,
so `max(12px, ...)` was doing all the work and a caption rendered at exactly
12px at every width the site is used at. A caption is read, not skimmed
past; it is `20pt` now, which is 14px, with the leading up from 1.35 to
1.45.

The same pass removed `max-height: 760px; object-fit: cover` from
`.sm-pair .sm-fig img`. That cropped the image a *second* time, after the
crop spec had already framed it, and the browser's cut lands wherever 760px
happens to fall. Anything that will not fit its column needs a tighter crop,
not a `max-height`.

#### The spine became a matrix, because a diagram should be checkable

Urvi, 2026-12-29: "improve these graphics, why are they so poor." §03 drew a
dashed box holding five domains, a line across the page, and a bracket
holding three surfaces. Three things were wrong with it:

- **The dashed frame was borrowed and meant nothing.** It is the stat cards'
  frame, where it marks a card. Round a list it is just decoration.
- **The connector asserted a relationship without showing one.** The line
  left the box at no particular domain and arrived at no particular surface.
- **It spent the page's full width to say "five, then three"**, which is the
  sentence directly above it.

It is now a table: seven rows, three columns, a mark where that surface
carries that section. **Every cell was read off the shipped screens**, and
doing that is what turned the diagram from decoration into a finding:

| Surface | Source screen | What it carries |
| --- | --- | --- |
| Detail page | `02 Sensor Detail Page.png` | the five, **plus Community** |
| Comparison | `03 Comparison Dashboard Filled_ Technical.png` | exactly the five |
| Intake form | `04. Intake_ Technical.png` | the five **plus Manufacturer**, with cost and quality **split in two** |

So "one vocabulary" holds, and each surface then adds only what it alone
needs. A tidy five-by-three would have been quicker to draw and would have
hidden that. `in` is a count rather than a flag, so the split shows as two
marks instead of needing a footnote. Absence is a short rule, not an empty
cell, because an empty cell reads as an oversight and a rule reads as a
decision.

**`.sm-mx__cell` must keep `position: relative`.** The per-cell `.sm-sr`
spans are `position: absolute`, and with no positioned ancestor they resolve
against the page rather than the cell. The hidden spans in columns past the
fold then sat outside the viewport and dragged the document to 407px at a
375px width, putting a horizontal scrollbar on the whole page. The table is a
scroll container under 620px, so its cells have to contain their own
absolutes. Measured: 407 to 375 with that one line.

#### Two pieces that were not pulling their weight

**The task bars are a dot array now.** Urvi, 2026-12-29: "improve the quality
of the data visualization." `Results` drew a full-width bar per task, and
with three of the four tasks at 100% that is three identical maxed-out bars
carrying no information, while the zero, which is the finding the section
turns on, was an empty outline and so got the least ink on the page. It is
now six dots per task, one per panelist, filled for completed. That is a
tenth of the width and it shows the denominator: **"0 of 6" is a harder and
more honest figure than "0%"**, because six is a small panel and a reader is
entitled to see it. The component takes `of` and each task takes `done`;
`pct` is gone.

**The hero is the project's own symbol, and the ring is gone.** Two
instructions on 2026-12-29: "i dont want circles around the icons, leave
them as is, but the size of the circle", and "replace the graphic of the
woman in the header with the icon from the landing page with the same
colour changing hover".

*The ring.* It had lasted a day. It was a 74pt circle (66pt on the metas)
with a 3pt border and 11pt of padding, built to tie the old Streamline
pictograms to the landing marks. Once the icons BECAME the landing set it
was solving a problem that no longer existed. Removing it is not only
deleting the rule: the border and padding meant the artwork drew at 46pt,
so dropping the ring alone would leave a 46pt mark adrift in a 74pt space.
The base rules already state `74pt` and `66pt`, which were the rings' outer
sizes, so the marks now fill exactly the circle that used to surround them.
`.sm--symbol-icons` is gone from the markup; it had no rules left.

*The hero.* `art-nav/lib/ehie.svg` were Streamline illustrations, a third
hand on the page next to the marks and the icon set, and a generic figure
at a laptop said nothing about the project. `Hero` now takes `mark` and
draws the same `components/Mark` the landing grid, the work card and the
scroll-to-top button use, so a reader arrives on the thing they clicked.
`Project.jsx` passes `markFor(slug)` down. `smarterArt.js` is deleted, now
that nothing imports it; `src/assets/smarter/art-*.svg` stay on disk,
Urvi's licensed files.

**The hero mark's hover is the landing page's, 140ms.** Urvi, 2026-12-29:
"the hover is too sudden on the header make it more subtle like the landing
page". It was `transition: none`, written here on the mistaken belief that
the landing grid changes colour instantly. It does not: `.marks__svg`
carries `transition: color 140ms ease-out`. The prose in the shared hover
block says the colour "changes at once", and the rule underneath it
disagrees, which is how the wrong value got copied. **Read the rule, not
the paragraph above it.** The hero mark is many times the area of a grid
one, so the same abruptness is far more visible here.

**The hover target is the drawing's box, not the column.** Urvi, same day:
"reduce the hover radius a bit". The symbol stretched `inset: 0` across a
column wider than any mark, so 60 to 86px of empty column each side still
answered to the cursor. It is now `width: auto` with `height: 100%`,
centred, so its box is the drawing's, and the hover sits on
`.sm-hero__sym` rather than on `.sm-hero__art`. An `<svg>` is a replaced
element, so `:hover` answers across its whole box and the gaps inside a
mark stay live.

Two traps here, both measured. `height: 100%` must be STATED: an
absolutely positioned replaced element takes its intrinsic height when
`height` is auto and ignores `bottom` as over-constrained, so `top: 0;
bottom: 0` alone silently dropped the mark from 264px to **192px**. And
the width and the hover selector are a pair: shrink one without the other
and the target goes straight back to the full column.

**The mark measures the frame and must not push it.** Sized at 100% of both
axes inside a column the grid stretches, it matches the dashed frame's
height exactly, with `preserveAspectRatio` fitting a wide mark by its width
instead. But the two columns will size each other if you let them: the
symbol is square, so at 100% of a 380px column it asks for 380px of height,
the stretched row grows, and the frame inflates with a band of empty space
under the text. Measured at 1211px: the frame went 310px to **384px**. So
the symbol is `position: absolute; inset: 0`, contributing nothing back to
the row. `.sm-hero__art`'s `min-height` is deliberately low (120px): it is
only there so a page with no mark keeps two columns, and above any real
frame it starts driving the row again. On one column it is the floor, which
is what keeps a 330px mark off a 375px screen.

**Sensor Library and the Research Data Workflow swapped tints.** Urvi:
"change the hover to the orange we're using and switch another orange one
with this green on the homepage." The library goes green to orange and the
process map orange to green, which holds the landing grid at three of each
and keeps row 1 from carrying two oranges side by side. A tint is one
value in `content.js` and reaches the landing mark, the work card, the
hero and the scroll-to-top button together.

**All three SMARTER pages draw from the locked set.** Urvi, 2026-12-29:
"icons are almost commited in the other chat, once they are, use the
appropriate ones in this study." They landed in `0ae9282`, and the fifteen
slots the pages already had moved onto them.

They were an `<img>` pointed at `src/assets/smarter/icon-*.svg`: Streamline
Freehand, Urvi's own licensed set, fine strokes on a 24 unit grid with
`#f07818` baked in. Those files stay on disk, unreferenced. They are Urvi's,
not mine to delete, and the Guide studies still draw from the same family,
so two hands now sit side by side on the site until those pages move too.

`tools/gen-smarter-marks.mjs` generates `smarterMarks.jsx` from
`art/icons/v3`. Which drawing took which slot is `tools/icons/map.json`'s
mapping, written by the set's author. Three things the generator exists to
guarantee:

- **Inlined, not `<img>`.** Every path is `currentColor`, so one CSS rule
  tints a mark with whatever it sits in. An `<img>` resolves `currentColor`
  against the SVG's own root and renders it black, the trap §11b records for
  `icons.js`.
- **Ids are unique per INSTANCE, from `useId`.** Prefixing by slug is not
  enough. The set numbers masks per file, so many ship `id="k1"`, and the
  same mark often appears more than once on a page: measured on the station
  navigator, 15 mask ids with **8 duplicates**, every `url(#...)` resolving
  to whichever copy mounted first. The generator emits a `p` prefix prop and
  `Mark` fills it from `useId`. The build passes either way, so this is only
  ever caught by measuring the DOM.
- **`#fff` and `#000` inside a `<mask>` are luminance, not colour.** Swapping
  them for `currentColor` turns the mask off.

A mark is an inline `<svg>` now, so its rules state `width` as well as
`height`: `.sm--symbol-icons` sets `box-sizing: border-box` and a width, and
a stated width is what keeps the content box square inside the ring. They
take `color: var(--sm-orange)`, which is what the baked `#f07818` was.

`users` replaced `context` on the two stats that count people. `context` is
the team mark, and it was drawing the same shape twice on one screen,
directly above the Team meta. `map.json` records `users` for "8 Users, 6
Users", which is that.

**The eight roles carry their icons.** Urvi, 2026-12-29: "the roles- use the
icons we made in the other chat." They come from `art/icons/v3`, the set
drawn in the landing marks' hand, and `smarterRoleIcons.jsx` inlines them.

Three things about that file, all of which bite if it is hand-edited:

- **Inlined, not `<img src={...}>`.** Every path is `currentColor`, so one
  CSS rule tints all eight with the section's structure. An `<img>` resolves
  `currentColor` against the SVG's own root and renders them black, the trap
  §11b records for `icons.js`.
- **Every id is namespaced with its slug.** Five of the eight carry a mask
  and all five ship it as `id="k1"`. Inlined together those ids collide,
  every masked icon resolves to the first `k1` in the document, and four
  draw the wrong shape. The file is generated so the rename cannot be
  forgotten: regenerate rather than edit.
- **`#fff` and `#000` inside a `<mask>` are luminance, not colour.** Swapping
  them for `currentColor` turns the mask off. Only paths outside the mask
  are tinted.

**The set takes the stat card's shape, without its ring.** Urvi, same day:
"roles should be in this format, big icon and role below, remove the
intermediate strokes ... I dont want any circles around the icons, leave
them as is. increase the size a bit, I want the aesthetic to be in sync with
the landing page." So: a centred column per role, mark on top and name
under it, four across and two down.

The index number and the hairline above each cell are both gone. Each was
compensating for rows that looked alike, which the marks now handle, and
eight rules round eight short names only fenced the set back into the table
it was meant to stop being.

`66pt`, which is 46px at 1024 and 43px at 375. The ringed stat icons are
`74pt` including 11pt of padding and a 3pt border, so a `66pt` mark with
nothing round it carries about the same weight: that is what "in sync with
the landing page" asks for, where the marks are large and unboxed. `40pt`
(28px) was legible but read as an inline bullet rather than as artwork.
Below about 22px these strokes start to fill in, so do not go under it.

**`.sm--symbol-icons` must not be extended to `.sm-roster__icon`.** That rule
draws the orange ring round `.sm-stat__icon`, `.sm-prob__icon` and
`.sm-meta__icon`. These marks are shown as drawn.

**The eight roles are a `Roster`, not `Chips`.** Urvi, same day: it "looks
like an afterthought there is nothing that makes it readable". Pills are
right for three or four tags and wrong for eight things a reader is meant to
take in: they wrap into a cramped block, each carries the same weight, and
nothing tells you how many there are. `Roster` is a numbered grid, four
across, a hairline above each cell. The index makes the count visible without
the label claiming it, and the rules give the eye a line to run along. Two
columns under 900px, one under 520px. `Chips` stays for real flows, which is
now the nav page's §01 only.

**There are exactly two gaps inside a section, and they are tokens.**

| Token | Value | Role |
| --- | --- | --- |
| `--sm-block` | `48px * k` | Between any two blocks in a section, including lede → first block. `.sm-lede`'s margin-bottom is this, so the two collapse to one value |
| `--sm-block-lg` | `66px * k` | Above **and** below `.sm-pull-wrap`, which is centred and needs to sit apart from the column |

Before these, the same relationship was written five ways and measured
**0, 27, 34, 38 and 42px** on one page. The cause was that a block's own
`margin-top` was `34px` *scaled* (26.8px) while `.sm-lede`'s `margin-bottom`
was a **literal** `34px`, so the first block after a lede cleared more air than
every block after it, which is backwards. Urvi called the result "so many css
and spacing errors" (2026-09-26). **A new block gets `var(--sm-block)` and
nothing else.** The live test is that a section's internal gaps print exactly
`38`, `52` and `42` at 1440px, where 42 is the hero's own stats → metas.

**A tint band inside a dashed frame stops at that frame.** `.sm-stat__k` and
`.sm-prob__text` both painted their band through a `::before` at
`inset: 0 calc(-28px * k)`, so it bled a gutter each side and the cards in a
row joined into one continuous strip. The intent was a single band; the result
was a grey stripe lying across four closed dashed boxes, overhanging the
content column at both ends, and at 375px the bleed was wider than the card it
belonged to. Urvi called it out on 2026-09-26. Both are `inset: 0` with
`border-radius: 0 0 8px 8px` now, which is the frame's `rx="9"` rect less its
1px inset, so the band fills the foot of the card and the dashes stay a closed
box.

`.sm-prob` is a flex column for this: the three cards in a row are equal height
and their prose is not, so `.sm-prob__text` takes `margin-top: auto` and the
bands share a bottom edge. `.sm-stat` already did this.

The `overflow: clip` on `.sm-stats` and `.sm-probs` was there to contain that
bleed. It no longer contains anything and is left only because it is harmless.

**The hero's band still overhangs its frame, and that one is deliberate.**
`.sm-hero__sub::before` runs 32pt past `.sm-hero__frame` on each side, which is
the artwork's own measurement (§11e). It is one band on one frame rather than a
strip across a row, so it reads as a device instead of a mistake. Do not
"fix" it to match the two above without checking the artwork.

**A framed table runs flush to its frame**, so a cell's padding is the only
thing between the text and the dashes. At `13px * k` that measured 9px at the
top against 17px at the sides and the frame looked pinched; it is
`18px * k` by `26px * k` now, and the table's radius is the frame's `8px`
rather than a separate `9px * k`.

A label that introduces the block below it is the one exception: `.sm-card__label`
keeps the card's tighter `26px * k` inside a card, takes `--sm-block` as a
section's own child, and `.sm .sm-card__label + *` pulls the block it
introduces back to `12px * k` so the pair reads as one unit.

Three bugs surfaced while matching them, all invisible until measured:

- **`--sm-slab` was referenced but never defined**, so every section label had
  been falling back to the block's sans instead of Roboto Slab.
- **`.sm p { margin: 0 }` (0,1,1) outranks `.sm-label` (0,1,0)**, so the gap
  under every label was being cancelled. It is `:where(.sm p)` now, which is
  the general fix: see [§9.21](#921-a-descendant-reset-outranks-every-class-it-resets).
- **Five different block gaps**, above.

**Why it changed.** Orange used to be on every heading, label, number and icon
while all running text was blue. The page read as an orange page with text on
it. Black now carries the content, orange is spent on small marks, and blue
drops to the quiet third level. **If a new element needs a colour, it is black
unless it is a mark, and never orange because it is a heading.**

`--sm-rule` is an alias for `--sm-teal`, so re-toning every line on all three
SMARTER pages is one token.

**Before adding orange to anything, check it is a heading.** The live test:
every element computing to `rgb(220, 107, 1)` should be `.sm-h1`, `.sm-label`,
`.sm-title`, or a `__title` / step numeral. Nothing else.

**The type is specified, not chosen.** Urvi annotated a render on 2026-09-25
and these are Urvi's sizes; they are not the site's and not TCTD's:

| Role | Face | Size |
| --- | --- | --- |
| section label (`01. Browse and Filter`) | Roboto Slab Bold | 20 |
| section title, italic | Roboto Serif SemiBold | 28 |
| every card title | Roboto Serif SemiBold | 28 |
| all running text | Source Sans | 24 |

These are **the export's** faces, which is how the point sizes were read. The
page renders them in the site's three ([§2.2](#22-type)). All four sizes are
`max(12px, calc(<pt> * var(--sm-k)))`, so the page retunes from one number and
still cannot fall through the 12px floor.

**The dashed frame is drawn, not bordered.** `border-style: dashed` lets the
browser pick the dash length, and Urvi's stroke is exact: **dash 10, gap 10,
flat dash cap, miter join**. So `DashFrame` in `smarterParts.jsx` renders an
SVG `<rect>` with `stroke-dasharray: 10 10` and `stroke-linecap: butt`. The SVG
carries **no viewBox**, so its user units are CSS pixels and the dash is
literally 10px. The rect insets 1px a side so a 2px stroke sits inside the box.
This is the technique the retired `DashFrame` used ([§4.6b](#46b-dashed-frame--dash-frame--dashframejsx)),
brought back for the same reason.

**Dashes are for infographics only. Never for an image.** The dashed frame
marks something this page drew: a stat card, a problem card, the redline list,
the table, the hero frame, the open-question aside. Putting it round a
screenshot claims the screenshot is one of those. Images take a 1px solid
`--sm-line` instead. Urvi's note, 2026-09-25. The live test: no `.sm img`
should compute to `border-style: dashed`, and every `.sm-dashframe` should have
an infographic for a parent.

**The component vocabulary**, all in `smarterParts.jsx`, each mirroring one of
TCTD's:

| Piece | TCTD equivalent |
| --- | --- |
| `Section` | the label plus the bold italic serif title |
| `Stats` | the four dashed figure cards with a tint-band label |
| `Metas` | the unframed Team / Duration / Methods / Role row |
| `Probs` | the dashed card: icon, serif title, orange note, prose on the band |
| `NCards` | the numbered solid card, disc inside the title row |
| `Steps` | a short numbered sequence set side by side |
| `Specs` | a redline list. **No TCTD twin**: its bar chart would imply magnitudes these values do not have |
| `Chips` | a flow, never set as a sentence |
| `Pull` | the centred constraint quote with its label above |

**The numbered disc lives inside the title row, not on top of the card**, so it
is aligned to the title's own middle and its right edge falls on the card's
padding, making the two side insets equal by construction. This is
[§4.9](#49-case-study--cs)'s rule and it applies here for the same reason.

**Tint bands bleed and must stay opaque.** `.sm-stat__k` and `.sm-prob__text`
each paint a band one gutter past their own box on both sides, so a row of them
meets into one strip. A translucent fill would darken where two bleeds overlap.
Rows carry `overflow: clip` with an `overflow-clip-margin` written as a
**literal** `56px`, because `overflow-clip-margin` computes a `calc()` to 0 in
Chrome. See [§9.15](#915-overflow-clip-margin-computes-to-0-from-a-calc).

**`.sm` must not carry `overflow-x: clip`.** It had it, and it silently cut
every full-bleed figure off at the 1180px column edge instead of at the
viewport, a clipping `getBoundingClientRect` cannot see: the box measures its
full width whether or not its content paints. `.project` clips at the viewport
already ([§4.6](#46-project-detail--project)).

**Everything stays inside the 1180px column. There is no full-bleed figure.**
An earlier version ran the spec sheets out to the viewport gutters while the
prose stayed in the column, which gave the page two different left margins and
read as though the figures were zoomed in. TCTD keeps everything in one column
and so does this. A sheet illegible at column width needs cropping, or a
`.sm-pan` scroller: `.sm-fig--pan` gives the EHIE diagrams a fixed height and
lets them scroll sideways inside the column, with `tabIndex="0"`,
`role="group"` and an `aria-label` so the scroller is reachable by keyboard.

**Assets are rendered for a 2x display, and that is a measurement, not a
guess.** A figure at column width is about 1180 CSS px, so it needs 2360 device
pixels. The sheets were shipping at 2200 and were being upscaled on every
retina screen, which is what "poor quality" meant. The render scripts now run
at `SCALE=4 MAXW=2600`, so `MAXW` rather than `SCALE` decides every width and
no crop can fall short: at `SCALE=3` the narrow `before` crop (706pt) came out
2118px for a 1180px slot, which is 1.79x. The live test is
`naturalWidth / (displayedWidth * 2)`, which must be at least 1 for every
figure on all three pages.

**A figure's type size is set by its crop, not by `SCALE`.** One user unit of
the sheet lands on `1180 / crop-width` CSS px, so a 13pt label in a 1440pt
screen reads at 10.7px however sharp the raster is. The renderer prints the
factor and the effective sizes for every crop and flags anything under the
12px floor. Seven of this page's eight figures were failing it.
See [§9.24](#924-a-figures-crop-width-is-its-type-size-and-css-cannot-reach-it).

**`Fig` — a sheet, a caption, and sometimes a numbered key.** Two kinds of
figure, and the difference is where the annotation lives:

- A **drawn sheet** writes its own notes beside the artwork. It takes `cap`
  and no `keys`. `before`, `after`, `click-does`, `row-states`.
- A **product screen** has no margin to write in. Numbered pins are drawn into
  the raster from `pins` in `tools/smarter-nav-regions.json`, and their words
  are `keys`, rendered by `.sm-figkey` as live text under the figure.
  `scope-dropdown`, `station-overview`, `nav-in-page`, `long-content`.

`keys[i]` is the note for badge `i + 1`, so the order is the numbering.

| token | value | role |
| --- | --- | --- |
| `.sm-figkey` columns | 2, one under 760px | the notes are short; two columns keep the key from out-running its figure |
| `.sm-figkey` gap | `16pt / 36pt` | |
| `.sm-figkey__n` | `26pt` disc, `15pt` bold, `--sm-orange` on white | matched to the drawn pin, which is a 22pt disc and lands at 20.6px in this column |
| `.sm-figkey__d` | `18pt`, `--sm-blue` | the same size as `figcaption`, floored at 12px on a phone |

#### The jump-to-section rail

`SmarterToc.jsx`, in every SMARTER study. Urvi asked for "a jump to section
thing on the left that is sticky", which the portfolio design contract also
calls for.

The labels in the data are written `NN. Title`, so `tocItem()` splits the
number off and the section's `id` becomes `sec-NN`. The id is the number and
never the title: a title can be reworded without breaking a link somebody
saved.

| token | value | role |
| --- | --- | --- |
| rail width, shut | `54px` | a 22px mark and its padding, nothing more |
| `left` | `clamp(12px, calc(50% - 590px - 76px), 28px)` | hard against the window on a tight screen, drifting in only when the margin is wide |
| appears from | `1360px` | below this the margin cannot hold even the shut rail |
| opens from | `1584px` | see below |
| `.sm-toc__icon` | `22px`, `--sm-blue`, `--sm-teal` when current or hovered | the floor these drawings hold before they fill in |
| current marker | `7 x 2px` rule in `--sm-teal`, `left: -11px` | on the LINK, see §9.6 |
| open panel | `#fff`, `0 1px 24px rgba(15,101,118,0.1)`, 6px radius | only above 1584px |
| `scroll-margin-top` | `clamp(24px, 6vh, 64px)` | a jumped-to heading clears the top edge |

**The rail only opens where the titles fit.** Urvi, after seeing it over the
prose: "move it a bit left so it doesnt overlap." Moving it was not enough,
and the arithmetic says why. The margin beside a centred 1180px column is
120px on a 1420px window and the open panel is 225px, so no left offset
clears it. Anchoring the panel's right edge so it grew leftward did clear
the column and put 145px of the panel off the side of the screen, which is
worse than the problem.

So the expansion is gated at `1584px`, the width at which the margin can
hold the panel, and below that the rail stays shut and the marks carry the
meaning, each link holding its title in a `title` attribute. Measured at
1420px: rail 28 to 82, article starts at 120, nothing overlaps at any width.
At 1700px the panel opens to 225px and stops 7px short of the column.

#### Every section carries a mark

Urvi, 2026-12-29: "add sectional icons in our style and then put the icons
instead of numbers in the toc." Each section names one in `tocIcon`, and
`SmarterToc` draws it in place of the number. A section with no `tocIcon`
falls back to its number, so the rail is never empty.

The marks come from the locked v3 set, not from new drawing. The set is
closed at 49 and holds an idea for every section a case study has: `search`
for the problem, `hierarchy` for the architecture, `compare` for the
comparison work, `crowd` for the conference demo, `waiting` for what is
still open.

Three of them are reached by two names. `search`, `layers` and `methods` are
the drawings' own names, and `problem`, `states` and `gears` are the older
slot names the stat rows still use. The generator keys components by the
DRAWING, so both names resolve to one component: keyed by slot it emitted
`const MSearch` twice and the build failed outright.


---

### 4.12 About — `.about`

**The ground is white**, `#ffffff`, where the rest of the site is `#f5f5f5`.
It is the one page that did not change when `--bg` did on 2026-12-29, on
Urvi's ask that it stay identical to how it was. The rule is
`body:has(.about)`, not a background on `.about`, which is a 1180px centred
column and would paint a white stripe down a grey page.

The site's own page, not a case study, so it takes the **site** palette and
faces: `--accent` for the headings, `--ink` for the prose, `--display` for
display. The Figma export sets its headings in its own crimson; adopting that
would have put a second colour in the palette for one page, which §0.3 forbids
without a reason. (`--accent` is black as of 2026-12-29, so the headings are
black; see [§2.1](#21-colour).)

What the export **does** dictate is the structure: four sections, each a
column of prose beside a photo collage, the collage alternating sides. Each
collage is one `.webp` out of Figma, a loose arrangement of overlapping
photographs, so it is one picture rather than a grid this page could rebuild.
`Stub` shares this block so Photography and Contact land somewhere styled.

| Element | Property | Value |
| --- | --- | --- |
| `.about` | box | `1180px`, centred, `--body`, `clamp(15px, 1.15vw, 17px)` / `1.62` |
| `.about__title` | type | `--display` `500`, `clamp(34px, 5vw, 60px)` |
| `.about__row` | grid | `1fr / 1.02fr`, `gap: clamp(28px, 5vw, 84px)`, centred; one column below `820px` |
| `.about__heading` | type | `--display` `500`, `clamp(24px, 2.6vw, 36px)`, `--accent` |
| `.about__collage` | | full width, auto height |

The collage alternates sides with `order: -1` rather than a second grid
definition, so the markup stays in reading order, prose first, at every width.
Stacked below 820 the picture goes back under the words that introduce it.

The nav is the site nav (`<Nav inset spread />`), the same as every other page
since 2026-12-29.

#### Two pages were built over this one and both came off

Both on 2026-12-29, and the code for both is in git at `767915f` and the
commits around it. **Do not rebuild either from this description.** It is
here so the ideas are not lost and so nobody spends the same days twice.

**The Two26 page.** After the about page at two26.studio, which Urvi sent:
pictures left and words right the whole way down, a small tracked eyebrow over
each headline, a very thick orange ribbon weaving down the left that draws
itself on scroll, four belief panels stacking on `position: sticky`, a cloud
of methods built from `projects.js` tags so it could only list what a case
study stands behind, and the name at the close. Four numbers in it were
measured rather than guessed, and are the expensive part to recover: the
panels need `min-height: 44vh` or the list is shorter than the screen and
nothing parks; a 76px step or the parked panels are blank slivers; the
ribbon's range is 68% because the story's foot is at 64% of the scroll; and
plates span two columns, not the row, or a plate falling second in a cluster
leaves two cells empty beside it. The ribbon's weight was measured off Urvi's
screen recording of the reference: four scanlines give a horizontal run of 238
to 280 device pixels on a 3420px retina capture of a 1710px window, so 119 to
140 CSS px, about 7.5vw.

**The bordered-collage page.** This page's layout, but with each collage
rebuilt from its parts so every photograph could carry a thin coloured frame.
`tools/about/cut-photos.mjs` cuts the 21 photographs out of the four exports
by flood-filling the white between them; a version of it also wrote their
positions as fractions of the collage, so the page could lay them back out in
exactly the arrangement they came from. One measurement from that is worth
keeping: **the tightest gutter between two photographs is 0.67% of the
collage's width**, about four pixels at 1440. A frame drawn outside a
photograph's box therefore lands on its neighbour's, which is what an
`outline` with an offset did. Drawn inside the box, or with each photograph
inset by 0.9% a side first, it does not.

**What survives from both:** `src/photoFrames.js` (the ornamental frames, a
ring, petals, an arch, a stem and a scallop, each drawn in one of the five
landing tints around an aperture), `src/assets/about/photos/` (the 21 cut
photographs) and `tools/about/cut-photos.mjs` itself. All of it is unused.
`src/aboutPhotos.json` was deleted with the page that read it; the tool still
computes those fractions and prints them.

**The four `collage-*.webp` must not be deleted.** They are what this page
draws, and they are also the source the cutting tool reads.

### 4.14 Site notice — `.banner`

One bar above every page, on every route, rendered by `Banner.jsx` from
`content.banner`. **Setting `content.banner` to `null` takes it down**; the
component then renders nothing and every page reclaims the height.

**It is down.** `content.banner` is `null` as of 2026-12-28, on Urvi's ask.
The copy it carried is kept in a comment beside the key, so putting it back is
one edit and nothing else has to change. Everything below describes the bar as
it is built, for when it returns.

**The token collapses on its own.** `:root:not(:has(.banner))` sets
`--banner-h: 0px`, so the height follows the element rather than being a second
switch that has to be remembered. Without it every
`calc(100svh - var(--banner-h))` on the site reserves 44px (58, 62 or 80 at the
narrower steps) for a bar that is not in the DOM, and the landing page ends
short of the viewport. The rule outranks the plain `:root` declarations, so it
wins at every width regardless of source order.

Taking the bar down hands the landing page 44px it was not drawn with. Where
that goes is [§13.8](#138-the-landing-page). It used to split evenly above
and below the grid, because `.marks__rows` carried `margin-top: auto` and
`margin-bottom: auto`; since the page was tightened to Urvi's denser frame
those autos are gone and the slack falls into the one gap the foot's own
`margin-top: auto` opens above it.

| Element | Property | Value |
| --- | --- | --- |
| `.banner` | layout | flex, centred, `min-height: var(--banner-h)`, padding `10px clamp(20px, 3.4vw, 46px)` |
| | fill | `--m-ink` `#000000`, white text |
| `.banner__text` | type | `--sans` `13px` / `500`, lh `1.45`, centred, `112ch` (`12px` below `700px`) |

It sits **in the flow, not fixed**, so it can never cover the nav, and
`role="status"` rather than `role="alert"`: a screen reader should mention it
on reaching it, not interrupt what it is already reading.

**`--banner-h` and the hero are coupled.** `.hero` is
`min-height: calc(100svh - var(--banner-h))`, so the scroll cue stays on screen
instead of being pushed under the fold. That makes the token a measurement, not
a preference: **if the notice's copy, type or padding changes, re-measure and
update the token and its steps**, or the hero will overflow the viewport by the
difference.

The steps are where this copy wraps, measured rather than guessed:

| Width | `--banner-h` | Lines |
| --- | --- | --- |
| `941px` and up | `44px` | one |
| `940px` down | `58px` | two |
| `700px` down | `62px` | two, at `12px` |
| `420px` down | `80px` | three |

Verified at 1400, 900, 820, 700, 480 and 390: the rendered bar matches the
token at each, and `.hero` ends exactly on the viewport edge.

## 5. Particle system

`src/components/ParticleName.jsx`. The single most intricate part of the site.

### 5.1 What it does

Renders `lines` (currently `['URVI', 'VARMA']`) in **Mukta 800** into an
offscreen canvas, samples the glyph pixels on a grid, and turns each hit into a
particle. Particles spring toward their home pixel, are repelled by the pointer,
and twinkle continuously.

> **Mukta is no longer loaded.** `ParticleName` is not mounted on any route
> (`Hero.jsx` is parked, see [§4.1](#41-hero--hero)), and Mukta came out of
> `index.html` with the other five retired families on 2026-12-29
> ([§2.2](#22-type)). The glyph sampling would silently fall back to
> `system-ui` and the particle field would take a different shape. **To revive
> this, put `Mukta:wght@800` back in the Google request first.** The
> `document.fonts.load('800 100px Mukta', …)` await in the component will
> resolve either way, so nothing throws; it just samples the wrong letters.

### 5.2 Colour

Lives in **`src/lib/palette.js`** and is shared by every particle surface — the
name and the scroll chevrons — so they read as one material.

| Constant | Value |
| --- | --- |
| `PALETTE` | `#B3197A` `#D6246B` `#E08A00` `#C25E00` `#0E7C6B` `#1E8A4D` `#0F6FA8` `#2A3FA8` `#5B2BA8` `#8A1FA0` |
| `BLUE` | `#001D57` — assigned to **14%** of particles, tying the field to the headline |
| `pickColour()` | the 14/86 draw, used by both surfaces |
| Glint layer | **3.5%** of particles (`bright: Math.random() < 0.035`) |

Ten jewel tones: magenta, ruby, gold, amber, emerald, green, sapphire, indigo,
violet, orchid. Tuned for white — do not reuse on a dark ground.

### 5.3 Sizing — fills the band

The name and the copy column **share one band**: same top line, same bottom
line. The type is solved to fill that band rather than targeting a fixed size.

| Constant | Value | Meaning |
| --- | --- | --- |
| `GAP_RATIO` | `70 / 210` | Gap between lines as a ratio of cap height (from the original 210/70 spec) |

Ratios are measured once at 100px, so the solve is **direct, not iterative**:

```
blockPerPx = ascR + ascR × (1 + GAP_RATIO) × (lines − 1) + descR
size       = (bottomLimit − topInset) / blockPerPx
```

Then one width clamp: if the widest line exceeds `targetW`, scale down.
`targetW` is everything right of the copy column plus a **72px gutter**, passed
in as `pin.left` — never a fixed viewport fraction (see [§9.6](#96-fixed-width-fractions-cannot-hold-a-cap-height-spec)).

Because the name can only ever be *shorter* than the band (never taller), it
cannot hang below the copy — which is why the old overhang mechanism was removed.

### 5.3b Backing

A **crisp** glyph-shaped fill sits behind the particles:

| Constant | Value |
| --- | --- |
| `BACKING` | `rgba(0, 76, 228, 0.03)` — `#004CE4` at 3% |

Rendered once per resize into its own canvas and blitted with a single
`drawImage` per frame. **No blur** — the edges stay sharp. This is deliberately
unlike the soft shadow that was tried and removed; if you find yourself adding
a `filter`, you are re-introducing that mistake.

Verified by pixel readback: dominant backing pixel at alpha `8` (8/255 = 3.1%).
Small RGB drift from `0,76,228` on readback is canvas premultiplied-alpha
quantization at low alpha, not a colour error.

### 5.4 Physics

| Parameter | Value |
| --- | --- |
| Spring stiffness `k` | `0.01 + random × 0.02` (per particle) |
| Damping | `×0.865` per frame on both axes |
| Repel radius | `108px` |
| Repel force | `(1 − d/R)² × 7.5` |
| Particle size `base` | `0.85 + random × 1.25` |
| Twinkle speed `sp` | `0.7 + random × 1.6` |
| Twinkle phase `ph` | `random × 2π` |
| Entry scatter | `60 + random × 0.5 × max(W,H)` px from home, random angle |

Springs are deliberately **soft** — the field settles slowly and never looks
locked. A stiffer spring reads as mechanical.

Glints: drawn only when `sin(t × sp × 1.4 + ph) ≥ 0.72`, as an arc of radius
`base × 2.6 × tw`, alpha ramped from the threshold.

### 5.5 Rendering

- **Sampling step:** `5px` when narrow or `width > 1700`, else `4px`. Alpha
  threshold `> 140`.
- **Batched draw:** particles are grouped by colour and drawn as one path per
  colour — ~11 `fill()` calls per frame instead of one per particle.
- **DPR** capped at `2`.
- A frame is painted **synchronously** on boot before the first `rAF`, so the
  name is never missing on a throttled or backgrounded tab.
- Fonts are awaited (`document.fonts.load('800 100px Mukta', …)`) with a
  **2500ms** timeout before sampling — sampling before the face loads yields
  fallback-font shapes.

### 5.6 Props

| Prop | Purpose |
| --- | --- |
| `lines` | Array of strings, one per rendered line |
| `id` | Canvas id, defaults `sparkles` |
| `align()` | Returns `{ top, bottom, left }` in canvas-local px — the band and left bound |
| `onMetrics({top, bottom})` | Reports the band actually occupied, after sizing |
| `rebuildRef` | Populated with a rebuild function so the parent can re-run sizing |

---

## 6. Hero layout coupling

**Read this before touching the hero.** Four pieces measure each other at
runtime; changing one in isolation will break another.

### 6.1 The alignment contract

The particle block's **ink top is pinned to the top of the copy column** (the
eyebrow's cap height), so eyebrow, headline, sub, note and the name all sit
inside one band.

`Hero.jsx` supplies this via `align()`:

| Field | Derivation |
| --- | --- |
| `top` | `offsetTopWithin(eyebrow, hero) + capTopOf(eyebrow)` |
| `bottom` | `copyTop + last.offsetTop + last.offsetHeight` — the copy column's own bottom. A **target**, not a floor: the name fills to it |
| `left` | `copy.getBoundingClientRect().right − hero.left + 72` |

`capTopOf()` computes the **true optical cap top**, not the line-box top:

```
halfLeading = (lineHeight − (fontAscent + fontDescent)) / 2
baseline    = halfLeading + fontAscent
capTop      = baseline − actualBoundingBoxAscent
```

At the current headline size these differ by ~10px — aligning to the line-box
top looks visibly wrong.

### 6.2 Fitting the two columns to one band

**This is the part that was repeatedly got wrong, so read it before changing
either column.**

The name is right-aligned into whatever width is left beside the copy column.
That width **caps how tall the name can be**:

```
availW    = heroW × 0.96 − (copyRight + 72)
maxNameH  = (availW / widthR) × heightR      // ratios from lib/nameMetrics
```

If the copy is taller than `maxNameH`, the name physically cannot reach the
bottom of the band and the columns end on different lines. Growing the name
does not help — it is width-bound, not height-bound.

So `Hero` runs a layout pass that **shrinks the copy to the name's achievable
height**, via `--copy-scale` on the headline and sub, iterating at most 8 times
to within 2px. Then the band `[copy cap top, copy bottom]` is handed to
`ParticleName`, which fills it exactly.

Measured at 1728×970: before this, copy `220–697` vs name `228–610` — **87px
adrift at the bottom.** After: copy `273–673`, name `279–665`, both deltas
within the 4px sampling step.

The ratio maths lives in `src/lib/nameMetrics.js` and is imported by *both*
`Hero` and `ParticleName`, so the two cannot disagree about the geometry.

**Both sides must measure the name's left bound identically.** `nameLeftBound()`
is the single source: the right edge of the copy's widest **text** (a `Range`,
not the column box — the box is wider than the text fills) plus `GUTTER = 40`.
`align()` and the fit pass both call it. When they disagreed — the fit pass
measuring text, `align()` measuring the box plus 72 — the name was sized more
conservatively than the fit assumed and sat 46px short at the bottom. That is
subtle and was mistaken for a sizing problem three times.

**Only ever shrink, and only gently.** `MIN_SCALE = 0.88`. Crushing the
headline to force a perfect bottom match reads far worse than a small residual
gap — a supplied WRONG/RIGHT comparison made this explicit: the RIGHT version
keeps the headline near full size and tolerates ~12px of mismatch. An earlier
build shrank the headline from 68px to 49px to close the gap, and that was
rejected. Current: headline 63px, residual gap 18px.

The other levers, used before touching scale: keep the pills on **one row**,
keep each sub sentence to **one line**, `GUTTER = 40`, and the name's right
edge at `0.985` of the hero width. Current: headline **68px at `--copy-scale: 1`** — the one-sentence
sub-headline made the copy column short enough that no shrink is needed at all.
Top +5, bottom −7.

### 6.3 Legibility comes from layout

On wide viewports the copy sits left on clean white and the name occupies the
right field. There is **no scrim, no shadow, no dimming** — a soft shadow was
tried and explicitly removed. If they ever overlap, fix the geometry.

Measured at 1440×820: copy text ends `x=513`, sparkle ink starts `x=783`.

---

## 7. Routing and deployment invariants

### 7.1 Routes

| Path | Renders |
| --- | --- |
| `/` | `Home` — the hero and Work, **and nothing else** |
| `/about` | `About` — see [§4.12](#412-about--about) |
| `/photography` | `Stub`, until there is film work to show |
| `/contact` | `Stub`, until there are contact details |
| `/work/:slug` | `Project` — the case study registered for that slug, else the title alone |
| `*` | `Project`, which renders `Not found` |

**The landing page is the hero and the work.** About, Photography and Contact
used to be placeholder *sections* in the home scroll, so scrolling past the
work ran into three empty headings. They are their own routes now, which is
why only one nav item is still a hash link: Work is a section of the landing
page and the other three are not.

`ScrollManager` in `App.jsx` scrolls to `hash` if present, else to top.
Nav and CTA hrefs are **absolute** (`/#work`, `/about`), so they work from a
detail page.

### 7.2 The base path contract

Served from the **custom domain root**, so there is no path prefix.
**Three places must agree** — change them together or the site breaks:

| Where | Value |
| --- | --- |
| `vite.config.js` | `base: '/'` |
| `src/main.jsx` | router `basename`, derived from `import.meta.env.BASE_URL` |
| `public/404.html` | `pathSegmentsToKeep = 0` |

It was **four** until 2026-12-29. `src/fonts.js` built a font URL from
`BASE_URL`; it is deleted, along with the self-hosted face it loaded, so no
webfont on this site is served from our own origin any more
([§2.2](#22-type)).

Live at **https://www.urvivarma.com**

`public/CNAME` holds the domain and is what tells Pages to serve it. It is
copied verbatim into `dist/` by the build. **Deleting it un-sets the custom
domain in the repo's Pages settings on the next deploy**, which is the usual
way a working custom domain silently reverts.

This was `/designportfolio/` while the site lived on the project repo's Pages
URL. To go back, reverse the three rows above and remove `public/CNAME`.

### 7.3 The SPA shim

Pages has no server-side rewrite, so `/work/elderease` would 404. `public/404.html` encodes the path into a query string and redirects;
`index.html` decodes it before React mounts.

**Known and accepted:** deep links return an **HTTP 404 status** even though
they render correctly, because the redirect is client-side. Users never notice;
crawlers may. Fixing it would require pre-rendering.

### 7.4 The custom domain

`www.urvivarma.com` is the primary domain; the apex redirects to it. DNS is at
GoDaddy (`ns13`/`ns14.domaincontrol.com`).

| Type | Name | Value |
| --- | --- | --- |
| `CNAME` | `www` | `urvivarma5-source.github.io.` |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |

The four apex `A` records are what let `urvivarma.com` redirect to the `www`
host; GitHub issues that redirect itself once both resolve. GoDaddy's parked
`A @` record must be **replaced**, and the stock `CNAME www → urvivarma.com`
**repointed** — left as it was, `www` resolves back to the parked page and the
site never appears.

Leave the `NS`, `SOA`, `_domainconnect` and `_dmarc` records alone; none of
them affect where the site is served from.

Then, in the repo: **Settings → Pages → Custom domain →** `www.urvivarma.com`,
wait for the DNS check to pass, then tick **Enforce HTTPS**. The certificate is
issued by Let's Encrypt and can take up to an hour after the check passes.

The router `basename` needs no change — it follows `BASE_URL`.

---

## 8. Content model

### 8.1 `src/content.js`

**All hero copy lives here.** Never hardcode copy in a component.

| Key | Shape | Notes |
| --- | --- | --- |
| `nameLines` | `string[]` | One entry per particle line. Currently `['URVI','VARMA']` |
| `nameRoman` | `string` | Accessible label |
| `logo` | `string` | Wordmark, currently `UV` |
| `nav` | `{label, href}[]` | Hrefs absolute (`/#work`) |
| `eyebrow` | `string[]` | Joined with a dimmed `·`. Currently Product Design · Research · Strategy |
| `headline` | `{text, it?}[]` | **Exactly 3**, each ≤ ~20 chars so it cannot wrap — see [§9.8](#98-headline-lines-silently-wrap-and-the-usual-wrap-check-is-a-lie). `it: true` marks the italic line |
| `sub` | `string[]` | The sub-headline. One sentence; wraps within the copy column |
| `phNote` | `string \| null` | Placeholder marker. Currently `null` — real copy is in |
| `credentials` | `string[]` | Rendered as dashed pills **inside the copy column**. There is no bottom strip |

Hero copy is now real, not placeholder. `phNote` is `null`.

### 8.2 `src/projects.js`

Exports `categories` (the grouped, rendered structure), `projects` (a flat list
with `category` attached), and `getProject(slug)`. ElderEase is back in
UX Research — it appears in the supplied reference artwork.


Each project is `{ slug, title, note?, desc? }` — `desc` is the one-line
summary shown on the card, `note` a small accent label above the title (e.g.
"Part 1"). Titles and descriptions come from the supplied case-study artwork. Detail pages are still blank by
design. Slugs match the original Adobe Portfolio URLs where they existed; three
projects are new and have no page content: `smarter-project`,
`branding-for-sugar-rush`, `employee-tool-use-at-intuit`.

Each project is `{ slug, title, context?, note?, desc?, tags?, outcome?, metrics?, live? }`.
The eyebrow line reads **category · context · note**, the middots drawn in CSS.
`context` names the product or domain the work sat in, which keeps it out of
the title: the two Guide cards are titled "Building a Robust Search Experience"
rather than repeating "Guide App:" in a line that already says it
(Urvi, 2026-09-20). **The card's
eyebrow is not a field** — it is the project's category, attached by the
`projects` flat map, so it can never disagree with the tab that filtered it.
`metrics` is a list of `{ value, label }`, and a project without real figures
**omits the key** rather than carrying an empty one; the header comment in
`projects.js` names the case study each figure came from. `tags` on a project
with no case study are marked `PLACEHOLDER` there.

`live` is `{ label, href }` and renders `.work-btn--secondary`
([§4.5](#45-work--work--work-card)); only NGMA has one, taken from its case
study's own prototype link. When adding metadata (year, role), add the fields here, extend `WorkGrid`, and
**document the new card tokens in [§4.5](#45-work-grid--work-grid--work-card)**.
**Card artwork is not a field here and no longer a component either.** Since
2026-12-28 a card's cover is the project's mark from the landing grid, looked
up by slug in `Mark.jsx`; `CardThumb.jsx` is deleted. A new project needs an
entry in `content.js`'s `marks.items` to get a cover.

`outcome`, `metrics` and `eyebrow` are still in this file and still true, but
nothing renders them since the card rebuild.

### 8.3 `src/caseStudies/`

One folder, the same kinds of file per case study, and the same
copy-out-of-components rule as `content.js`:

| File | Holds |
| --- | --- |
| `index.js` | `caseStudies`, a slug → component map, and `getCaseStudy(slug)`. A slug absent from it renders the stub in [§4.6](#46-project-detail--project) |
| `tctd.js`, `guide1.js`, `guide2.js`, `ngma.js`, `smarterNav.js`, `smarterLib.js`, `smarterEhie.js` | **Every word** of a case study, as structured data |
| `TctdPage.jsx`, `Guide1Page.jsx`, `Guide2Page.jsx`, `NgmaPage.jsx`, `SmarterNavPage.jsx`, `SmarterLibPage.jsx`, `SmarterEhiePage.jsx` | Layout only — each reads its data file and holds no copy |
| `icons.js`, `guide1Art.js`, `guide2Art.js`, `ngmaArt.js`, `smarterNavArt.js`, `smarterLibArt.js`, `smarterEhieArt.js` | Import a page's artwork from `src/assets/<study>/` and re-export it as maps |
| `rich.jsx` | Turns the Guide files' `{ em }` runs into markup — the one place that happens |

**Emphasis lives in the data, not the layout.** In the Guide files a paragraph
is a string, or an array whose members are strings and `{ em }` objects; `em`
is the artwork's bold-italic run in running prose and its bold run inside a
card. One level only, because the artwork only ever has one. A `\n` inside a
string is a line break the artwork actually has, and `rich.jsx` renders it as
one — do not collapse them.

To add a case study: add `<slug>.js` (copy), `<Name>Page.jsx` (layout), its
assets, and one line in `index.js`. **Give the component file a name that does
not collide case-insensitively with the data file** — see
[§9.13](#913-tctdjsx-and-tctdjs-are-the-same-file-on-macos).

Artwork is imported, never referenced by path, so Vite hashes it and applies the
base path. An absolute `/assets/...` URL breaks the moment the base path is
not `/` — it has been, and could be again;
the JSX twin of [§9.4](#94-vite-does-not-rewrite-absolute-public-asset-urls-in-css).

---

## 9. Traps that have already bitten us

### 9.1 A stalled ticker must never leave the page blank

The entrance was originally GSAP `.from()` tweens. When the ticker didn't run,
the hero stayed invisible. Entrance is now **pure CSS keyframes**. Do not move
it back into JS.

### 9.2 Save the data file before the components that read it

Saving `Hero.jsx` referencing `content.logo` *before* saving `content.js`
crashed the app through HMR (`Cannot read properties of undefined`). When adding
a content key: **write `content.js` first.**

### 9.3 Parallax poisons `getBoundingClientRect`

`.copy` carries a GSAP scroll transform, so `getBoundingClientRect()` returns a
shifted position mid-scroll. All vertical measurement uses the `offsetTop`
chain (`offsetTopWithin`), which ignores transforms. `left` may use rects
because the parallax is vertical only.

### 9.4 Vite does not rewrite absolute public-asset URLs in CSS

`url(/fonts/x.woff2)` in an `@font-face` stayed rooted at `/` and 404'd under
the base path. Fonts are now registered via the **FontFace API** in `fonts.js`
using `BASE_URL`. Never reference a public asset by absolute path in CSS.

### 9.5 The strip's margin broke optical centring

`ul.strip` had `margin-top: clamp(40px, 7vh, 86px)`, which sat inside the space
the copy's auto margins were dividing, pushing the composition off centre. It is
now `margin: 0`; the `border-top` does the separating. **Keep it at 0.**

### 9.6 Fixed width fractions cannot hold a cap-height spec

A fixed `44vw` allowance silently prevented the 210px cap from ever being
reached. The name now claims the real remaining width beside the copy column.
Size specs and width fractions fight; let the measured space win.

### 9.7 Sampling before the font loads gives fallback shapes

Always await `document.fonts.load(...)` (with a timeout) before sampling glyphs.

### 9.8 Headline lines silently wrap, and the usual wrap check is a lie

`headline` in `content.js` is three *authored* lines, but each is a block that
will wrap if it exceeds the column. The three-line composition then quietly
becomes five and nobody notices in a thumbnail.

**Width budget:** each line must fit the copy column unbroken. At the largest
step that is **660px at 68px type — roughly 20 characters.** Measure new
wording before committing it.

`getClientRects().length` **does not detect this.** `.line` spans are
`display: block`, so they always return exactly one rect no matter how many
text rows they contain. Check either of these instead:

```js
// rendered rows
Math.round(span.getBoundingClientRect().height / lineHeight) === 1
// or true text width, via a Range — the block's own rect is full-column
const r = document.createRange(); r.selectNodeContents(span)
r.getBoundingClientRect().width <= columnWidth
```

---

### 9.9 A fit pass that dispatches `resize` will re-enter itself

`Hero`'s fit pass dispatches a synthetic `resize` so the canvas re-reads the
settled geometry — and `Hero` also *listens* for `resize` to re-fit. Without a
guard that is an infinite loop. A `selfDispatched` flag brackets the dispatch;
`dispatchEvent` is synchronous, so listeners run before the flag resets.

If you add another listener-plus-dispatch pair, guard it the same way.

### 9.10 Pill geometry feeds the hero layout

The credential pills sit inside `.copy`, so **their padding and font size feed
`nameLeftBound()` and the copy column's height** — which is what the particle
name is sized and positioned against. Changing pill padding by 1–2px silently
moves URVI/VARMA.

This bit once: restyling the pills to use the card's `DashFrame` changed their
padding from `6px 10px` to `7px 12px` and shifted the name. If you touch the
pills, re-measure the hero afterwards ([§10.2](#102-checklist-for-a-hero-change)).

### 9.11 `note` is UI copy, not a comment

`note` in `projects.js` renders as the accent label above a card title. A note
reading "Placeholder name, rename freely" shipped to the page as a visible
label. Annotations for a human reader belong in a `//` comment; `note` is only
for real labels like "Part 1".

### 9.12 The nav's inset was the hero's padding

`.nav` carried no padding of its own. On the landing page it did not need any:
it is the first child of `.hero`, and `.hero`'s `22px clamp(20px, 3.4vw, 46px)`
positioned it. On a detail page the same component rendered as a bare child of
`<main>` and landed flush in the top-left corner — a different-looking nav on
every page that is not the hero, with a large empty gap under it because
`.project` was compensating with `clamp(96px, 18vh, 190px)` of top padding.

The fix is `<Nav inset />` and `.nav--inset`, which restates the hero's padding.
**The two must be changed together.** If you retune `.hero`'s padding and not
`.nav--inset`, the wordmark shifts when you navigate to a detail page — which is
exactly the symptom that is easy to see and hard to attribute.

Check both, don't assume: `document.querySelector('.mark').getBoundingClientRect()`
must give the same `top` and `left` on `/` and on `/work/<slug>`.

### 9.13 `Tctd.jsx` and `tctd.js` are the same file on macOS

The case study's layout and its copy were first called `Tctd.jsx` and `tctd.js`.
The default macOS filesystem is case-insensitive, so `import Tctd from './Tctd'`
resolved to the **data** module and the app died with

> The requested module '/src/caseStudies/tctd.js' does not provide an export
> named 'default'

which reads like a broken export, not a name collision. Worse, it would have
worked on the case-sensitive filesystem a CI runner uses. Hence `TctdPage.jsx`.
Never let two files in one folder differ only by case.

### 9.14 Raster strategy: WebP, one format, no `<picture>`

The Guide case studies are the first pages with photographs and screenshots on
them, and they settle the open question Open threads used to carry. The rules:

- **One format: WebP**, quality 82, no JPEG fallback and no `<picture>`. Every
  browser that can run this site can decode it, and a fallback would double the
  asset count for nothing.
- **Capped at 2200px wide**, rendered at 2× the artwork's points and clamped.
  That is retina at the widest step and still a few dozen KB per panel.
- **`loading="lazy"` on every one of them**, because both pages are long and
  the visitor sees perhaps a fifth of the images.
- **Imported, never referenced by path** — the JSX twin of
  [§9.4](#94-vite-does-not-rewrite-absolute-public-asset-urls-in-css).

The extraction and the trade-off between the two ways of getting a raster out
of a Figma export are in [§11c](#11c-the-guide-case-studies).

### 9.15 `overflow-clip-margin` computes to 0 from a `calc()`

`overflow-clip-margin: var(--cs-gap)` works. `overflow-clip-margin: calc(2 *
var(--cs-gap))` computes to **`0px`** in Chrome — no warning, no invalid-value
message in devtools. The row then clips the tint band flush at its own edge
and takes the cards' shadows with it, which looks like the band rule broke
rather than like a unit problem. Write the value as a literal.

### 9.16 An extracted SVG has no intrinsic size

`extract_case_study_art.py` writes `<svg viewBox="0 0 W H">` with **no `width`
or `height`**. An `<img>` of one therefore has no intrinsic size, and any CSS
that leans on that — `width: auto`, `max-width: 100%` with nothing to be 100%
*of* — collapses it to zero. The card renders as an empty grey block, which
looks like a missing file rather than a sizing bug.

The TCTD thumbnail never hit this because every piece of it is given an
explicit `width` as a share of the media block. `.card-art--single` has to do
the same thing: a definite box (`width`/`height` at 100% of a padded, absolutely
positioned parent) plus `object-fit: contain` to letterbox inside it.

Screenshots of the work grid are also not evidence here, for the reason
[§10](#10-verification-protocol) gives about the hero: the home page's hero is
`100vh`, so a tall headless capture inflates it and pushes the grid out of the
frame, and pane captures of this page come back blank. Measure instead — an
`<img>`'s `getBoundingClientRect()` and `naturalWidth` together say whether it
both laid out and loaded — or render the thumbnails on their own in a harness
page at the real card size.

### 9.17 A proportional scale is not a legibility floor

`--cs-k` and `--g-k` scale a whole case study from one number, which is what
keeps it in proportion to its Figma frame. They are the right tool for the
layout and the wrong one for the fine print: at the phone step `.cs`'s
`calc(10px * 0.656)` is **6.6px**, and the Guide pages' smallest labels land at
8.7px. Both pass every overflow check and neither can be read.

So each block sets a floor at its phone breakpoint — `font-size: max(12px,
calc(<pt> * var(--k)))` on every size that would otherwise fall under 12px.
Two things about it:

- **It is scoped to that breakpoint.** Applied at full size it would raise
  sizes the artwork deliberately sets small, which is the fidelity rule's
  whole point.
- **It has to come after the declaration it floors.** Three `.g--p2` sizes are
  declared *below* the shared block's media query, so a floor written there
  lost the cascade and silently did nothing. They are floored in the Part 2
  breakpoint instead.

`.work-card__note` and `.work-card__tag` were the same problem outside a case
study — a 9px tracked eyebrow, fine on a desktop card, floored to 11px under
700px. Both are gone with the card rebuild; the replacement `.wcard__cat` and
`.wcard__sub` bottom out at `11px` by their `clamp()` minimum, so they need no
separate floor.

**`.sm` was added after this section was written and never got a floor.** Its
`--sm-k` drops to 0.656 at 640px, which turns every `calc(18px * var(--sm-k))`
into 11.8px, and nine classes were shipping there: `figcaption`,
`.sm-ask__label`, `.sm-ask__after`, `.sm-card__label`, `.sm-chip`, `.sm-cond`,
`.sm-key`, `.sm-keygroup__head` and `.sm-spec__note`. The floor is now the last
rule in the block, so nothing can out-cascade it. **A new block needs a floor
of its own; it is not inherited from anywhere.**

**A floor can also be undone by a later declaration in the same breakpoint.**
`.g-table` was floored at the top of the Guide's 900px block and re-declared
fifty lines down the *same* block as plain `calc(18px * var(--g-k))`, which
won and left the table at 11.2px. That is the second half of the rule above:
the floor must come after the declaration it floors, and nothing may re-declare
the size after the floor. Checking for it is mechanical, so do it that way: see
§10's duplicate-selector check.

The `.g-map` axis labels are a third shape of the same bug. They are bare
`<p>`s with no size of their own, inheriting `.g-map`'s `18px * --g-k`, so the
floor goes on the container rather than on the labels.

### 9.18 A headless screenshot at a phone width is a lie

`--window-size=390,5200` does **not** give you a 390px layout. Chrome will not
lay out below its minimum window width; it lays the page out wide and hands
back a 390px-wide *crop*. The result looks exactly like a page that overflows
horribly on mobile — clipped mid-word, columns running off the edge — and it is
an artefact every time.

This cost a real detour: a capture of the TCTD page at 390 showed catastrophic
clipping while a DOM measurement of the same page at the same width showed
`.cs` at 350px wide inside a 390px viewport with nothing out of bounds. The
measurement was right.

Check a narrow viewport by putting the page in a **same-origin iframe** of that
width — media queries respond to the iframe's viewport, and the document inside
is fully measurable. `tools/audit/` holds both harnesses; its README says how
to run them.

### 9.19 A render region that overlaps live text prints it twice

`render_case_study_regions.py` rasterises a rectangle, and a rectangle drawn
around some artwork will happily include any *text* that shares those
coordinates. If that text is also rendered as live copy — which it is, because
the copy file has it — the page shows it twice: once baked into the picture,
once underneath in the real font.

It happened on NGMA's "Drawing from Architectural Elements": the motif row's
region reached left and down far enough to catch the aside paragraph beside it,
so the paragraph appeared inside the image *and* as live text below it. It is
easy to miss, because the image looks like a legitimate composition.

Two defences:

- **Check the text blocks before cutting a region.** `dump_pdf_boxes.py` gives
  every fill's bbox; Type3 glyph runs show up among them, so a region with no
  text in it has no fills where the copy is.
- **Prefer the vector extractor when the artwork is vector.** Both the motif
  row and the chevron are flat shapes: `extract_case_study_art.py` matches by
  *containment*, so it cannot drag in a neighbouring paragraph the way a
  rectangle crop can — and the result is sharp at any size and a tenth of the
  bytes.

### 9.20 A live-text SVG in an `<img>` loses the page's webfonts

The SMARTER spec sheets are Figma SVG exports whose labels are **live `<text>`
in Inter**, not outlined paths. Importing one and dropping it in an `<img>`
(which is what `ngmaArt.js` does for its vector art, and what §8.3 otherwise
recommends) does not work here. An SVG referenced by an `<img>` renders in an
isolated document that cannot reach the host page's `@font-face` rules or its
Google Fonts link, so every label silently falls back to Helvetica. Because the
text in these sheets is absolutely positioned with no wrapping, the fallback
does not merely look different: labels overrun their boxes and collide.

So the sheets are **rasterised** by `tools/render_svg_sheets.mjs`, which inlines
each one into a page that links Google Fonts and screenshots it in headless
Chrome. That is the only reason these case studies carry WebP where vector
would otherwise be better. `ngma.js`'s SVGs are safe because they are paths.

Three things the renderer has to handle, each of which cost a run:

- **Some exports carry an `<?xml ?>` declaration**, so the root element is
  found rather than anchored at position 0.
- **The BPMN exports have a non-zero `viewBox` origin** (`120 10 …`). The
  default crop is the sheet's own viewBox, not `[0, 0, w, h]`; assuming zero
  shifts every diagram up and left by its own inset.
- **A crop re-frames the root `viewBox`** rather than wrapping the content in a
  transformed `<g>`, which would break the filters and gradients these sheets
  use.

Design PNGs go through `tools/crop_png_shots.mjs` instead. It also uses Chrome,
because `sips` crops from the centre and every box in these specs is given from
the top-left.

**Not every export in a source folder is usable.** `Aim4_Outline_View` ships as
both SVG and PNG and both are broken, with overlapping boxes and content
running past the right edge, so neither is on the EHIE page. Render a sheet and look at it
before writing copy around it.

### 9.21 A descendant reset outranks every class it resets

`.sm p { margin: 0 }` reads like a reset and is not one. Its specificity is
(0,1,1), so it beat **every** single-class rule on a `<p>` in the block, and it
did so silently: the class rule is still in the stylesheet, still looks
correct, and computes to nothing.

Four rules were dead this way before anyone measured: `.sm-label`,
`.sm-note`, `.sm-card__label` and `.sm-hero__sub` all set margins that never
applied. `.sm-label` was fixed once by raising it to `.sm .sm-label`, which
treats the symptom one rule at a time and leaves the next one to be found by
eye.

The fix is to take the specificity off the reset instead:

```css
:where(.sm p) { margin: 0; text-wrap: pretty; }
```

`:where()` contributes **zero** specificity, so the rule still resets a bare
`<p>` and loses to any class that has an opinion. **Write a descendant reset
inside `:where()`.** If you find a margin that computes to `0` for no visible
reason, check for a reset like this one before rewriting the rule.

### 9.22 The published artwork is the spec, and it is measurable

The TCTD case study is published at
`urvidesigns.myportfolio.com/filling-cabinets-to-fingertips`, and it is
**twelve flattened PNG slices with no live text at all** (`innerText` on that
page is "Powered by Adobe Portfolio"). That makes it awkward to read and
authoritative to measure: it is the artwork as Urvi signed it off, not an
approximation of it.

Three values in `.cs` and `.sm` were short against it, and all three had been
written into this document as if they matched:

| | was | artwork | now |
| --- | --- | --- | --- |
| label → title | 6px (rendered 10px of ink) | 18px of ink | 14px |
| title → lede | 20px (rendered 23px) | 31px | 28px |
| section rhythm | 128px (rendered 133px) | 216px | 212px |

The section rhythm was the big one: the site was running at **62%** of the
artwork's. Urvi's note was "see the spacing and margins properly"
(2026-09-26).

**Measure ink, not margins.** A CSS margin and an artwork gap are not the same
quantity: the margin excludes the font's ascender and descender slack and the
artwork gap includes it. Comparing `margin-bottom: 6px` against "18px of white
in the PNG" is comparing two different things, which is how the mismatch
survived being written down. Measure **both sides as ink**: decode the pixels,
find the rows that carry any, and report the blank runs between them.
`tools/measure_ink_gaps.mjs` does this, and `tools/png_read.mjs` is the small
PNG reader under it (8-bit, non-interlaced, colour types 0/2/3/4/6) because
the repo has no image library.

Two traps in that measurement, both of which produced wrong numbers first:

- **Normalise by the content column, never the image.** A site capture's
  widest ink is the full-bleed banner, so auto-detecting the column gives the
  viewport and scales every gap by 1180/1440. Pass `--measured=1180` for a
  site capture. The artwork slices have no full-bleed element and auto-detect
  correctly.
- **A coral run is not always a section label.** The pull-quote label uses the
  same colour at nearly the same size, so slices whose pull quote is detected
  as a second "section" report a rhythm that is really a block gap. Check the
  slice before trusting a rhythm number from it.

**What not to change on this evidence.** `lede → first block` measures 27 to
55px across the slices depending on what the block is, and the site's 37px
sits mid-range. It was left alone. Only change a value the artwork is
*consistent* about.

### 9.23 Two rules for one selector in one context

`.work-card--text` was in the stylesheet twice, byte for byte. Harmless, but
the same shape caused a real bug in §9.17: a second `.g-table` in the same
media block silently cancelled a legibility floor.

So this is worth checking mechanically rather than by eye. Parse the
stylesheet, track `@media` nesting, and key every declaration block by
*context + selector*; any key seen twice is a duplicate, and any property
declared with two different values across those duplicates is a live conflict
where the later one wins. A run of that check over the whole file found six
duplicate keys and exactly one real conflict, which was `.g-table`'s floor.

Duplicates are not always wrong. `.sm-stat__k` is declared twice on purpose:
once to push itself down the flex column, once for the band it draws. The
check is for the conflicts, not the duplicates.

### 9.24 A figure's crop width is its type size, and CSS cannot reach it

Every case-study figure is fitted to the **1180px column**. So one user unit of
the source sheet lands on

```
1180 / crop-width   CSS pixels
```

and that single number decides whether anything in the picture can be read.
`SCALE` in `tools/render_svg_sheets.mjs` buys sharpness and nothing else; a
2600px raster of a 1440pt sheet is a crisp picture of 10.7px text.

The Station Navigator shipped for two months with **seven of its eight figures
under the 12px floor** §9.17 sets for every other piece of type on the page:

| figure | crop | factor | its 13pt body read at |
| --- | --- | --- | --- |
| `tree-old` | 1040pt | ×1.135 | 14.8px |
| `before-after` | 1400pt | ×0.843 | 11.0px |
| `click-does` | 1400pt | ×0.843 | 11.0px |
| `row-states` | 1400pt | ×0.843 | 11.0px |
| `scope-dropdown` | 1440pt | ×0.819 | 10.7px |
| `station-overview` | 1440pt | ×0.819 | 10.7px |
| `detail-in-situ` | 1440pt | ×0.819 | 10.7px |
| `long-content` | 1440pt | ×0.819 | 10.7px |

Three consequences, and none of them is a stylesheet change:

- **Narrowing the crop is the only lever.** `before-after` was one 1400pt
  sheet holding two annotated panels. Cropped apart into `before` and `after`
  at 706pt each, the same annotations went from 11.0px to 18.4px. Two stacked
  figures also read better than one squeezed pair, and the numbered notes
  still match across them.
- **A full product screen cannot be made to fit.** A 1440pt page has no crop
  narrower than itself. It has to be cropped to the band that carries the
  argument, which also drops `detail-in-situ` from 1753px of page height to
  774px, and `long-content` from 1827px to 657px.
- **Some figures legitimately fail it.** `click-does` is three selections and
  the three panel headers they produce, side by side; at 1390pt its 12pt
  sub-lines land at 10.2px. Laid out any other way it is over 2000px tall. Its
  headline type (20pt step titles, 22–24pt panel titles) reads at 17–20px, and
  the sub-lines repeat what `Steps` says in live text above it. A known,
  reasoned failure beats a silent one, which is why the renderer prints the
  figure for every crop and flags the ones under the floor.

**Annotation splits in two.** Numbered pins are drawn into the raster, where
their size is fixed by the crop; their words are live HTML in `.sm-figkey`
under the figure, where they scale, take the phone floor, and can be selected.
That split is also the only way to annotate a product screen at all: a 1440pt
page has no margin to write a sentence in. A sheet that writes its own
annotations, like `before` or `row-states`, takes a caption and no key.

**The sheets live in `art/smarter-nav/`, not on a Desktop.** The paths this
pipeline used to carry pointed at `~/Desktop/High Fidelity Screens/`, which was
reorganised out from under them; a figure whose source has moved is a figure
nobody can re-crop. `src` in a region spec is now relative to the repository
root.

---

### 9.26 Chrome is gone, so `crop_png_shots.mjs` cannot run here

`tools/crop_png_shots.mjs` shells out to
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, and Chrome
is no longer installed on this machine. Every figure tool that routes
through it is dead on this checkout; the committed WebP files are all that
is left of those pipelines until Chrome is back or the tool is ported.

`qlmanage` is QuickLook, which is WebKit, and it renders SVG. Two things to
know before using it as the replacement:

- **It fits to the WIDTH and clips what falls below the box.** A portrait
  diagram loses its bottom. Pad the artwork to a square first, which makes
  fit-to-width the same as fit-to-height.
- **The padding that leaves is symmetrical**, which is the one crop
  `sips -c` does correctly, since it crops from the centre (§9.25).

Both were proved on the IA figure on 2026-12-30, in a recolour Urvi then
asked to revert, so no tool in the repo demonstrates it today.

### 9.26c Chrome is gone, so the sheets get a QuickLook renderer

`tools/render_svg_sheets.mjs` shells out to Google Chrome, which is **not
installed on this machine** (§9.26). That made every sheet in `art/`
unfixable, and a figure you cannot re-render is a figure you cannot correct:
the only way to change `before.webp` on 2026-12-30 would have been to redraw
it in Figma.

`tools/render_svg_sheets_ql.mjs` is the same renderer over `qlmanage`, which
is WebKit and ships with macOS. Same spec file, same pin drawing, same output
shape. Two things Chrome did for free had to be solved:

**Fonts.** The sheets are live text in Inter, which is not installed here and
is not in the repo. QuickLook renders an SVG in an isolated context, so a
`<link>` to Google Fonts is ignored and every label falls back to `system-ui`
and drifts off its absolute position. The renderer fetches the Inter latin
variable subset once into `tools/.fontcache/` and inlines it as a base64
`@font-face`, which makes the working SVG self-contained. Any rasteriser then
gets the right faces, QuickLook included.

**Aspect.** `qlmanage -t -s N` always writes an N x N thumbnail and fills it
by the SMALLER dimension, clipping the larger: a 4:3 crop came back with a
quarter of its width missing. So the viewBox is padded out to a square before
rendering and the padding is cut off after. `sips -c` crops from the CENTRE
(§9.25), so padding symmetrically means one centred crop restores the artwork
exactly.

The spec also grew a `drop` key, a list of patterns removed from the working
copy before rendering, so a sheet can lose baked annotations without being
redrawn.

**When you verify one of these, bypass the dev server's cache.** Vite held a
stale `after.webp` through a re-render, a hard reload and a cache-busting
query, and the browser kept reporting pin positions from two renders earlier.
Measuring the file on disk settled it in one step; restarting Vite with
`node_modules/.vite` removed was what actually cleared it.

### 9.26b An `<svg>` has no pseudo-elements, and the rule just vanishes

The rail's current-section marker was a `::before` on `.sm-toc__n`, which is
a `<span>`, and it worked. When the number became a drawing the selector
moved with it to `.sm-toc__icon`, which is an `<svg>`: a replaced element,
with no pseudo-elements. Nothing rendered and nothing complained. The build
passed, the page had no console error, and the only symptom was a missing
7x2px dash.

The marker now hangs off `.sm-toc__link`, which is an `<a>` and positioned
for it. **Any `::before` or `::after` on an `<svg>`, `<img>`, `<input>` or
`<video>` is dead CSS.** When a rule stops drawing after an element changed
tag, check that first.

### 9.27 A hidden Browser pane throttles rAF, and scroll-spy tests lie

Three sweeps of the rail's scroll-spy reported 3/16, 6/23 and 7/11 wrong,
all one section behind, and the component was correct the whole time. With
the pane hidden the page is a background page: `requestAnimationFrame` runs
at a crawl or not at all, so a handler coalesced onto a frame never fires
between one programmatic `scrollTo` and the measurement after it. Shown, the
page ticked 32 frames in 500ms and the same test read 0 wrong out of 23.

Two more ways the same test lied, both worth knowing:

- **A target placed exactly on the threshold is a coin flip.** Scrolling each
  section's top to precisely the 30% line, against a rule reading
  `top <= line`, failed on 8 of 11 at sub-pixel rounding. Aim well past the
  boundary.
- **Lazy figures move the target after you have measured it.** Each jump
  loads images further down, the page grows, and the section is no longer
  where it was. Force `loading="eager"` and await every image first.

**Before believing a scroll measurement, show the pane** with
`mcp__ccd_view__show_pane`, and confirm rAF is ticking.

### 9.25 `sips -c` crops from the centre, and a figure can end mid-card

Two separate traps, found together on 2026-12-29 while trimming the SMARTER
figures. Urvi: "gaps are too huge they look unintentional and erronious."

**A figure that stops mid-card reads as a layout bug, not a crop.** The
section rhythm was a uniform 92px and perfectly correct; what made it look
broken was the image directly above ending halfway through a card, so the
normal gap underneath looked like a hole. Three assets were doing it:
`detail` ran 3333px and stopped a card and a half into the page, `browse`
ran 99px into its next sensor card, and `filter` was a 7113px export that
CSS then sliced. **Every figure must end on background**, and that is
checkable rather than a matter of taste: see §10.

**`sips -c <h> <w> --cropOffset <top> <left>` does not crop from the top.**
It takes a *centred* window, and `--cropOffset` did not move it in the cases
tried here. Every trim made with it silently lost content from the top as
well as the bottom, which is why four successive attempts at the same
boundary each reported a different answer: each measurement was taken on a
differently shifted image. **Crop through `tools/crop_png_shots.mjs`**,
which positions the source with explicit CSS offsets inside a clipping box,
or the numbers will not mean what they say.

**Find the boundary in a canvas, not by eye.** Draw the rendered asset into
a `<canvas>`, read the page background from a top corner, and look for rows
that are background right the way across. Two refinements matter:

- A *single column* scan is useless. Sampled down the centre it reads the
  inside of a card as background and finds boundaries that are not there.
  Sample across the full width.
- On a screen with a sidebar, such as the browse listing, there is never a
  full-width background row at all. Restrict the scan to the card column,
  about 26% to 97% of the width.

**The source of record is not always in `~/Desktop/UU`.** `detail.webp` has
no matching export: `02 Sensor Detail Page.png` is branded **MDR**, the name
the product had before SMARTER, and its measurement cards are expanded where
the asset's are collapsed. It happens to crop to the same 2400x3333, which
makes it look like the right source until you read the logo. The asset is
therefore trimmed from the committed `.webp` itself, decoded to PNG and put
back through the crop tool, and it carries no entry in
`tools/smarter-lib-png-regions.json`. Do not add one pointing at that export.

## 10. Verification protocol

**Screenshots of the particle field are not evidence.** The preview pane
throttles `requestAnimationFrame`; a capture routinely shows a half-settled
field that looks broken but is fine. Verify by **measuring the DOM and canvas**.

### 10.1 Measuring the particle band

Read the canvas pixels and take a **trimmed percentile**, not raw min/max —
in-flight particles are outliers that inflate the bounding box:

```js
const rows = new Float64Array(c.height); let total = 0
for (let y = 0; y < c.height; y += 2)
  for (let x = 0; x < c.width; x += 2)
    if (img[(y * c.width + x) * 4 + 3] > 90) { rows[y]++; total++ }
const pct = p => { let a = 0; for (let y = 0; y < c.height; y++) { a += rows[y]; if (a >= total * p) return y } }
const inkTop = pct(0.01) / dpr, inkBottom = pct(0.99) / dpr
```

### 10.2 Checklist for a hero change

- [ ] `sparkleInkTop ≈ eyebrowTop` (within the sampling step, ~8px)
- [ ] Copy's rightmost text < sparkle ink left edge
- [ ] Nothing overlaps the strip
- [ ] Space above the band ≈ space below it
- [ ] Checked at wide (2000×1263), mid (1440×820) and mobile (375×812)
- [ ] Each headline line still renders as **one** row (see §9.8 — not `getClientRects`)
- [ ] Name top **and bottom** are within ~8px of the copy column's — the bottom
      is the one that drifts (see §6.2)
- [ ] `prefers-reduced-motion` still renders the name

### 10.2b Checking a case study end to end

A case-study page is 14–22k pixels tall, so scrolling and screenshotting it in
a preview pane is slow and — when the pane is hidden — returns stale frames
that look like missing content. Render the whole page in one shot instead:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --virtual-time-budget=12000 --window-size=1400,22000 \
  --screenshot=out.png "http://localhost:<port>/work/<slug>"
```

Then slice `out.png` into readable strips and compare them against the same
strips cut out of the source PDF with `pdftoppm -r 72 -x/-y/-W/-H`, which puts
the two side by side at the artwork's own scale.

For overflow, measure rather than look:

```js
const w = document.documentElement.clientWidth
;[...document.querySelectorAll('.g *')].filter(e => e.getBoundingClientRect().right > w + 2)
```

Both Guide pages return zero at 430, 820 and 1120px. Run it after any change to
a bleed, a gutter, or a grid — the tint band's overhang is the thing that
escapes.

### 10.3 Checklist for a routing or deploy change

- [ ] `npm run build` clean
- [ ] `npm run preview`, then load the **base path**, not `/`
- [ ] A deep link renders and the query string is cleaned
- [ ] No request 404s. There is no longer a known-absent font, so any 404 is real
- [ ] Every nav/CTA href carries the base prefix

---

## 11. Changelog

Newest first. One line per meaningful change, with the commit.

| Commit | Change |
| _pending_ | **The campus study is built, from Urvi's own Figma export.** Urvi, 2026-12-30: "this is the case study for Navigating Campus Spaces / make it exactly like this and push it to the website". `Space Exploration.pdf` is one frame **1805 x 25993pt**, and `pdftotext` returns "N avigating ca m pus" because Figma writes letter-spaced runs as separate glyph positions, so it was read visually in sixteen bands. Eleven sections in the document's own order, content and order reproduced, **look not**: the export has its own faces and colours and this site has four faces and one palette. Built on `.sm`, which makes the prefix a page short of its name, with four new `c-` pieces in `campusParts.jsx`. **`Bars` is the one place on the site that draws a bar**, because the survey's percentages really are magnitudes out of a stated denominator, and it scales against that denominator rather than against the set's largest value. **Three screenshots were captures of a live student record** carrying a name, a UID and a residency classification; `tools/redact_png.mjs` paints those fields out of the pixels before the webp is made, destructively, and the two captions say so. Figures are transcribed: 64.2% and 66% keep their decimals, and the snack pie's unlabelled fourth slice is given no number. The export lists "user testing" among its methods and holds no testing section, so the page lists the methods it can show and the word is left out until results exist. Four plain source typos corrected silently; persona bios changed only far enough to drop pronouns (new §11g, new §14c, §4.13, `src/caseStudies/campus.js`, `CampusPage.jsx`, `campusParts.jsx`, `campusArt.js`, `index.js`, `src/projects.js`, `tools/redact_png.mjs`, `src/assets/campus/`, global.css) |
| _pending_ | **Three things from the source doc go into the library study.** Urvi, 2026-12-30: "add all three." (1) The reframe closes §01: "They are not browsing instruments. They are building trust in data." (2) §03 gains the decision sequence as `Steps`, the five questions researchers evaluate in order, placed BEFORE the matrix, because the sequence orders the page while the matrix sorts the attributes, and without it the matrix is a grid with no argument behind it. It closes on the design question that caused the reorder: "Why is quality grade buried four sections down when it is the first filter researchers apply?" (3) Five attributed participant quotes: P9 in §04, P7 and P5 on the §08 tasks they belong to, P2 in §08's strengths and labelled as the mid-fi round so it cannot be read as a panel score, P8 in §09. `Results` gains an optional `who`, rendered as a `<cite>`; the two quotes the record leaves unattributed stay that way |
| _pending_ | **The library study is reconciled against Urvi's own source document.** Urvi supplied `smarter.pdf` on 2026-12-30: "if there is any issues, this doc is truth." Four corrections. The team is six (two experts, a PM, two developers, Urvi), not seven. Methods gain affinity mapping. The top `stats` row drops "6 experts on the test panel", "4 rounds of testing" and "90 sensors" for the three programme figures the page never carried, 95% task completion, 4.4 / 5 satisfaction and 15+ usability sessions, beside the 90.4 SUS. §02's trace gains the 24 functional requirements, which is the number the section is about and never gave. Urvi confirmed that the 15+ session programme and the six-expert SUS round are separate and their figures must not be merged, so §08 is untouched |
| _pending_ | **The navigator's fourth stat reports status, and §08 drops the past tense.** Both followed from the pilot correction. "2 · Clickable prototypes" undersold a thing that is in the product's pilot, so it is now "Built · Into the product's pilot". A word where the other three studies carry a number is fine: the stat value is one line at `33px * var(--sm-k)` and the library's own "90.4" is the same four glyphs, so all four cards still sit at one height. No count of feedback sessions, because Urvi gave none and it is not ours to invent. §08's "it was still open when I left" is now "it is still open", since summative testing in February 2027 is Urvi's to run |
| _pending_ | **The navigator study says what a station is, who named it, and why the levels matter.** Urvi, 2026-12-30: "the station is called that- only because i have called it that… it's basicallty a meta sensor instrument that has multiple instruments within it and then sensors within each of those. Researchers need to be able to access metadata of any of those components for synthesis and data harmonization." §01 had presented "station" as domain vocabulary, which gave away a piece of the design work, and justified the three levels as comparison shopping. It now says Urvi coined the word, and that the levels exist because a researcher harmonising data with another team's has to know which component produced each number |
| _pending_ | **Plain language in the navigator study.** Urvi, 2026-12-30: "what is folding is housekeeping? why do you write like this? just be clear nothing fancy." Nine sentences carried a mechanism in a metaphor and so never stated the mechanism. "Folding is housekeeping" is now what folding does; selection "stopped imitating the tab pill" is now the tint, bar and weight it takes; scope being "a reading of the model, not a matter of taste" is now the fact that there is nothing on those tabs to change. The rule is in the header of `smarterNav.js` so it is not undone |
| _pending_ | **The navigator study states its real status.** Urvi, 2026-12-30: "dont say not met a real researcher, I have run feedback testing sessions within the team and it has been created in the pilot of the product. Summative testing is to follow in February next year." §08 had said it left Urvi's hands as a spec and two prototypes and had not met a researcher, which was wrong twice over. It is built into the pilot, feedback sessions ran inside the team, and summative testing follows in February 2027. The standing "nothing is invented" note at the head of `smarterNav.js` carried the same wrong claim to every future agent and is corrected with it |
| _pending_ | **Two conceptual diagrams on the navigator page.** Urvi, 2026-12-30: "make some conceptual diagrams that show how the actual navigation works, so it's value can be seen at one time, the point of the work is to show the thinking behind the work." `Axes` in §03 draws the two controls as orthogonal axes; `Matrix` in §05 fills the same model in and the scoping decision falls out of it. Live HTML, not rendered sheets. New `src/caseStudies/smarterDiagrams.jsx`, styles in `global.css`, copy in `smarterNav.js`. The standing "a two-column table is where content goes to be ignored" rule is unchanged, and §11b now states the narrow case a grid is right for |
| _pending_ | **The before and after cards are redrawn as pinned figures, and shrink by a third.** Urvi, 2026-12-30: "make ths graphic better, its too large and unreadable - draw pointer arrows with dotted lines to show", with a reference board of screens joined to their notes by leader lines. Both cropped 706 units of sheet, which the 1180px column blew up 1.67x, and two fifths of that was a baked column of notes repeating the seven cards sitting right above the figure. Each now crops its card alone at 392 units, `drop`s every baked marker and note, and carries seven pins whose dotted leaders land on the row each card is about. The seven cards are the key, and already carry the same seven numbers. New `.sm-fig--narrow` holds both to 560px, because a narrow crop comes out too BIG, not too small (§9.24). The page is 1,088px shorter (`tools/smarter-nav-regions.json`, `smarterParts.jsx`, `global.css`, `smarterNav.js`, `SmarterNavPage.jsx`) |
| _pending_ | **A Chrome-free renderer for the design sheets.** `tools/render_svg_sheets_ql.mjs`, over `qlmanage`. Chrome is not installed here, which had made every sheet in `art/` impossible to re-render. Inter is fetched once and inlined as base64 so QuickLook's isolated context still gets the right faces, and the viewBox is padded square so QuickLook cannot clip the crop. Adds a `drop` key to the spec for removing baked artwork. See §9.26c |
| _pending_ | **The navigator goes back to the shared teal palette.** Urvi, 2026-12-30: "revert t our previous colours its fine." Both of the day's palettes come out, the indigo-led one and the oxblood that replaced it, along with the `.sm--nav` class, the full-bleed white ground and the violet rail hover. All three SMARTER pages are one palette again, as §2.1 describes. The copy and structure changes of the same afternoon are untouched (`global.css`, `SmarterNavPage.jsx`) |
| _pending_ | **The navigator's palette goes oxblood, and the violet shrinks to one state.** Urvi, 2026-12-30, supplying the scheme: `#FAF3F2 #F3CFD3 #7A1836 #4730FF #210D15`. Replaces the indigo-led palette of an hour earlier, where `#4730FF` was the accent and, in Urvi's words, "should not be as prominent as it is now it's just to maintain consistency with the icon colour hover colour from the landing page". `#7A1836` takes the accent, `#210D15` takes headings and body ink, `#F3CFD3` the band. The ground is pure white on Urvi's follow-up, which leaves `#FAF3F2` unused. The violet survives only as the rail mark's hover, read from `--m-hot-violet` rather than written as a hex. See §2.1 (`global.css`) |
| _pending_ | **The station navigator gets its own palette, built on `#4730FF`.** Urvi, 2026-12-30: "use a different colour palette that incorporates 4730FF". Scoped to that one study on `.sm--nav`, chosen over re-toning all three SMARTER pages so the library and the EHIE guide keep the teal. Indigo takes both the teal's structure role and the orange's label role; orange stays in the palette but only appears inside figures, which all eight of this study's carry. See §2.1 for the six tokens and the contrast figures (`global.css`, `SmarterNavPage.jsx`) |
| _pending_ | **Urvi built the navigator's page; it was not inherited.** The study opened "I inherited a page drawn around one instrument", which was wrong. Urvi, 2026-12-30: "I didnt inherit it, I built it but then was givven an additional use case." §01 now says Urvi designed the sensor detail page, then got the station use case, and explains why it matters: most air quality research runs off a station rather than one sensor, so a page that holds one instrument cannot describe what people actually deploy. Also names the SMARTER project website as what this is part of, and says in a line that the study is about the navigation for that use case. Four grander phrasings came down with it, on "it's not that complex, you're making it sound like more than it is" (`smarterNav.js`) |
| _pending_ | **The navigator study is cut 12%, 1594 reading words to 1409.** Urvi, 2026-12-30: "similar way make it concise, readable ... no mistakes, high quality with polish." Sentence-level tightening across all ten sections, no section dropped and no fact changed. Benchmarked against the library, whose sections run a median of 129 words and top out at 184. Nine of ten are now at or under that; §07 Scope is 243 and cannot reach it by tightening alone, because it carries two decision cards, an escalated question and an annotated figure. Figures untouched, on Urvi's instruction (`smarterNav.js`) |
| _pending_ | **The navigator study drops to eight sections and loses 15% of its words.** Urvi, 2026-12-30: "all of the copy and language still sounds very severely like AI ... many phrases and statements have no context ... it doesnt have to follow the exact format that we have for everything else." Run through the `ux-case-study-reviewer` skill's `/tight`. Three structural cuts: §03 Design Strategy absorbs §04 What a Click Does (a split you cannot see is not a split, so the demonstration belongs with the idea); §04 The Component absorbs the row spec and the interaction table, which were one handover in two sections; §07 Scope loses its escalated question, which said the same thing as the first item of §10 Still Open. §09 Why These Choices drops from six principles to four. The redline table drops Icon and Corner radius, and §06 drops one of four long-content keys: handover detail carried as narrative was most of what read as inflated. 1531 words to 1297, ten sections to eight (`smarterNav.js`, `SmarterNavPage.jsx`) |
| _pending_ | **Every noun in the navigator study is now introduced before it is used.** Urvi, 2026-12-30, quoting the copy back: "The old card shipped with a Tree Key to explain it. The new one does not need one, so there is not one ... they are confusing and make no sense." Five terms appeared cold. The Tree Key is now named in §02 as part of the old card, which is the only place it has context, and the circular principle that referred to it is gone. "Platform" was the category word printed in one screenshot row and is out of the prose; the levels are station, module and sensor throughout. "The path" is defined where §03 first shows one. "The objection the review raised" now states the objection, in both places it bears on. A card titled "Skip to a section, never filter one out" whose body was about a dropdown is retitled to what the body says. Also fixes a six-against-seven contradiction: the stat said 7 problems, the grid listed 6, §03 said "all six" and the caption said the seventh was in the caption. The grid now carries all seven, matching the seven pins on the sheet (`smarterNav.js`, `SmarterNavPage.jsx`) |
| _pending_ | The `chapters` comment in all three SMARTER pages had blank lines inserted through it when the rail went in. Repaired (`SmarterLibPage.jsx`, `SmarterNavPage.jsx`, `SmarterEhiePage.jsx`) |
| _pending_ | **The lede runs to three quarters of the column, not half.** Urvi drew the line, 2026-12-30. `750pt` to `1130pt`, 590px to 889px. Past an editorial measure, and the balance of the page was what was wrong: every section opened with a half-width paragraph above full-width cards (§4.13) |
| _pending_ | The library's "What the next round has to answer" block is deleted, data and render, on Urvi's ask (2026-12-30). §11 is the status table alone (`smarterLib.js`, `SmarterLibPage.jsx`) |
| _pending_ | **A jump-to-section rail, marked with the icon set.** `SmarterToc.jsx`, sticky on the left of all three SMARTER studies, from 1360px. Sections get `id="sec-NN"` from their numbered label, so a reworded title cannot break a saved link. Each section names a drawing from the locked v3 set in `tocIcon`, and the rail shows the mark in place of the number: 11, 10 and 7 of them, all distinct. The rail only expands to show titles from 1584px, the width at which the margin beside the 1180px column can hold the 225px panel; below that the marks carry it and the titles are tooltips, so the rail never covers a word at any width. Scroll-spy reads rects on a coalesced scroll handler, not an IntersectionObserver (§9.27), and the last section lights at the foot of the page where it cannot reach the line. Verified 11/11 and 10/10 sections, 0 overlap at 1420 and 1700, hidden at 1300 and on a phone (§4.13, §9.26, §9.27) |
| _pending_ | **"Instead of" and "rather than" are out of the copy.** Twenty across the three SMARTER studies, rewritten to say the thing and stop. Urvi: "language like this reads very much like AI." Added to the voice rules in §11e |
| _pending_ | The mark generator keys components by drawing, not by slot, so `search`/`problem`, `layers`/`states` and `methods`/`gears` resolve to one component each. Keyed by slot it emitted `const MSearch` twice and the build failed (§4.13) |
| --- | --- |
| _pending_ | **The hero mark's hover softens to the landing page's 140ms and its target shrinks to the drawing.** Urvi, 2026-12-29: "the hover is too sudden on the header make it more subtle like the landing page ... reduce the hover radius a bit." `transition: none` was wrong about `.marks__svg`, which has always been `140ms ease-out`. `width: auto` + stated `height: 100%`, hover moved to `.sm-hero__sym` (§4.13, global.css) |
| _pending_ | **The icon board in Figma is final.** Urvi, 2026-12-29: "make final changes to the icon board, whatever you have committed". The plugin draws one board, "Case-study icons": the locked 49, with no versions or options left on it. It says when earlier boards can be deleted, its messages fit Figma's 100 characters, and the role captions lose the index numbers the page lost. No drawing changes. §13.14 and §11e now say which icons are on the site (`tools/figma-icons/`, `map.json`, `kit-v3.mjs`) |
| _pending_ | **The hero takes the project's symbol, the icon ring comes off, and two tints swap.** Urvi, 2026-12-29. `Hero` draws `components/Mark` from `markFor(slug)`; `smarterArt.js` deleted. The ring's 74pt/66pt outer sizes become the marks' own. Sensor Library goes orange and the process map green (§4.13, global.css, `smarterParts.jsx`, `content.js`, `Project.jsx`, the three SMARTER pages) |
| _pending_ | **All three SMARTER pages draw from the locked icon set.** Urvi, 2026-12-29: "use the appropriate ones in this study." New `tools/gen-smarter-marks.mjs` generates `smarterMarks.jsx` from `art/icons/v3`; the fifteen Streamline `<img>` slots retire (files kept, unreferenced). Ids unique per instance via `useId`, fixing 8 duplicate mask ids on the navigator. `users` replaces `context` on the two people counts (§4.13, global.css, `smarterParts.jsx`, `smarterArt.js`, `smarterLib.js`) |
| _pending_ | **The roles become a grid of marks.** Urvi, 2026-12-29: "roles should be in this format, big icon and role below, remove the intermediate strokes ... I dont want any circles around the icons ... increase the size a bit, I want the aesthetic to be in sync with the landing page." Centred column per role, icon `40pt` to `66pt`, the per-cell hairline and the index number dropped, no ring. Two across below 600px (§4.13, global.css, `smarterParts.jsx`) |
| _pending_ | **The case-study icon set is in the repo: 49 icons, locked.** Urvi, 2026-12-29: "Thick, bold, slightly abstracted", and on the last four, "Use all A". `tools/icons/kit-v3.mjs` draws `art/icons/v3`, and `tools/figma-icons/` takes it to Figma and back. Nothing on the site changes: only the eight roles use it, from their own copy (new §13.14, §11e, the file map) |
| _pending_ | **The eight roles carry their icons.** Urvi, 2026-12-29: "the roles- use the icons we made in the other chat." New `smarterRoleIcons.jsx` inlines the eight from `art/icons/v3` so `currentColor` tints them with the section; mask ids namespaced per slug because all five masked icons ship as `id="k1"` and would collide. `40pt`, and the index number dropped (§4.13, global.css, `smarterParts.jsx`, `smarterLib.js`) |
| _pending_ | **Captions off the 12px floor, three figures recropped, the matrix note moved beside the table.** Urvi, 2026-12-29: "too much white space", "text under images is too small and gaps are too huge they look unintentional and erronious." Caption `16pt` to `20pt`; `max-height`/`cover` dropped from `.sm-pair` images; `filter` 7113px to 2016, `detail` 3333 to 2516, `browse` 1850 to 1740, each cut on a measured background row; the matrix note now sits in the empty half beside the table. New §9.25 on `sips -c` centring and on finding a crop boundary in a canvas (§4.13, §9.25, global.css, `smarter-lib-png-regions.json`) |
| _pending_ | **§03's spine becomes a coverage matrix.** Urvi, 2026-12-29: "improve these graphics, why are they so poor." The dashed box, connector line and bracket are replaced by a seven-row table checked cell by cell against the shipped screens, which turned up that each surface adds what only it needs (Community on the detail page, Manufacturer on the intake form, cost and quality split in two there). `Spine` and `.sm-spine` are gone. `.sm-mx__cell` carries `position: relative` to stop the hidden `.sm-sr` spans dragging the page to 407px at 375 (§4.13, global.css, `smarterParts.jsx`, `smarterLib.js`) |
| _pending_ | **The scale comes down 12%, the task bars become a dot array, the roles become a roster.** Urvi, 2026-12-29: "improve the quality of the data visualization", the eight roles "looks like an afterthought", and "all the fonts are too big, it all looks very overwhelming and unreadable". Every type step down about 12% keeping the ratios, body leading `1.5` to `1.45`, measure `820pt` to `750pt`. `Results` draws six dots per task instead of a full-width bar and reports "n of 6". New `Roster` replaces `Chips` for the eight roles (§4.13, global.css, `smarterParts.jsx`, `smarterLib.js`) |
| _pending_ | **The SMARTER type scale gets a hierarchy.** Urvi, 2026-12-29: "I'm unhappy with the CSS, the fonts, the sizing, none of it is seeming good to me." Section title `28pt` to `44pt` (it was 1.17x the body and the same size as three other heading levels), `.sm-h1` `46pt` to `56pt`, body line-height `1.25` to `1.5`, `.sm-lede` measure `980pt` to `820pt` (82 characters to 68), and the four small steps inside a 2px band folded to two. Measured against the Guide throughout. All three SMARTER pages (§4.13, global.css) |
| _pending_ | **The teal goes bluer, 175 degrees to 190.** Urvi, 2026-12-29: "the teal could be just a slightly more blue". `--sm-teal` `#0f766e` to `#0f6576` and `--sm-band` with it. 185 and 195 were built on the page and rejected: 185 did not register, 195 left teal for a steel blue. It now agrees with `--sm-head` at 194, and the darker hue lifts the teal's own contrast from 5.33:1 to 6.51:1 (§4.13, global.css) |
| _pending_ | **The SMARTER pages take a teal structure and ink-teal headings.** Urvi, 2026-12-29: "there is a legibility problem ... the styling and colours do not make a compelling case for someone to even want to read the case study", pointing at the Guide. `--sm-rule` grey to `--sm-teal` `#0f766e` (every dashed frame, rule, bar, bullet, chip arrow), `--sm-band` grey to a pale teal, and a new `--sm-head` `#133b47` taking every heading plus the stat figures off `--sm-dark`. Running prose is untouched at 18:1, because the complaint named legibility first. Green was built and rejected; navy, plum and violet were compared on the real page. Also fixed `.sm-trace__who`, which was 50% Gray at 2.93:1 and failed AA. All three SMARTER pages, since they are one palette (§4.13, global.css) |
| _pending_ | **The sensor library study cut 27% and gained three diagrams.** Urvi, 2026-12-29: "the case study is verbose ... lighter on the words, more on visual artifacts", and "we dont need screenshots of the whole form". 1,655 reader-facing words down to about 1,210; `Trace`, `Spine` and `Swap` added to the kit and used in §02, §03 and §09; the intake form's full-page screenshot dropped. No figure moved and nothing true was cut (§4.13, §11e, `smarterLib.js`, `SmarterLibPage.jsx`, `smarterParts.jsx`, global.css) |
| _pending_ | **The NGMA mockups get analytical captions.** Five full-bleed frames had `alt` text and nothing else, so a sighted reader was given no reason to look at any of them. The captions name the decision each frame shows and where it sits on the loud-to-quiet gradient, which is the only argument the study makes; they deliberately do NOT redescribe the picture, since the alt text already does that for somebody who cannot see it. From an audit against four published case-study rubrics, 2026-12-29: see §15 for the three gaps that need Urvi rather than me (`ngma.js`, `NgmaPage.jsx`, `.n-cap`) |
| _pending_ | **The NGMA copy is rewritten.** It was the worst prose on the site and the clearest answer to Urvi's "the words shouldn't sound like AI": "digital realm", "tangible essence", "carefully curated", "captivating narrative", "transformative journey", "strikes a perfect balance", "cutting-edge", "a symphony of geometric shapes". Eight sections rewritten in plain sentences. **Not one fact changed**: same staircase, same motif set, same seven hex values and their sources, same two typefaces, same five pages. It was transcribed from Urvi's own Figma export, so the original is in git if any of it is wanted back (`ngma.js`) |
| _pending_ | **Eight AI-shaped sentences out of the sensor library.** Not vocabulary this time, sentence SHAPE. The two worst were descending numeric tricolons used as headings, "Six interviews, eight roles, one set of requirements" and "Built, in internal use, and written up", which is the most recognisable generated-heading form there is. Also two perfectly mirrored antithesis pairs, one of which this file's own header already banned. The three job cards lost the invented verb "Judge" for the product's real words, Browse, Compare and Contribute, and their notes now carry a fact instead of restating the title (`smarterLib.js`) |
| _pending_ | **Every case study is now white; only the landing page keeps the grey.** `body:has(.project)` joins `body:has(.about)` in overriding `--bg`. Overriding the TOKEN and not just `background` is the point: sections inside a case study tint themselves by mixing against `--bg`, so setting the background alone would leave those tints mixed against the old grey (§2.1) |
| _pending_ | **The work filters take the nav's scrawl.** Same path, same 500ms, same ease; only the pen changes, and it is derived rather than copied: 0.643 of the element height, so 18px on a 28px nav link becomes **25px** on a 39px pill. The selected tab gets no scrawl, being solid ink already. Documents the trap for the next reuse, that lane spread is set by the WIDEST element and gaps past ~275px, because `non-scaling-stroke` spreads lanes with width while the pen stays put (§13.12, `WorkGrid.jsx`, `--tab-scrawl-w`, debug control) |
| _pending_ | **The SMARTER problem cards line up.** They were flex with `margin-top: auto`, which bottom-aligned the tinted band and left its TOP ragged: a three-line card started its tint 44px above its two-line neighbours, and since the tint is a visible block the row read as broken. Bottom-aligning fixes the wrong half. The band needs the same top AND bottom in every card, so the cards share row tracks via **subgrid** (`.sm-probs`, `.sm-prob`) |
| _pending_ | **The 85 case-study illustrations move onto the site palette.** They carried **24 colours between them with no two case studies sharing a palette**, none of them a site colour; they now use nine. The mapping is by ROLE, not hue, which two cases prove: `#2F6454` is tctd's subject (cabinet, building, crowd) and goes to the palette green, while `#2D6A4F` is Guide's dashed blob *behind* the figure and goes to a new `--illus-blush`, because mapped by hue it came out louder than the thing it sits behind. `guide1/mark-check.svg` and `guide2/icon-target.svg` use that same blob green as their subject, a tick and a target, so `OVERRIDES` keeps them green: the only two places in 85 files where colour alone gets the role wrong. Recolouring the art alone left every study mismatched, its heading in the old teal against new green artwork, so `--cs-green`, `--g-green` and `--n-green` moved too. **The rest of the per-study colour has not**, and that is the open piece. `--illus-blush` is the one palette entry no component reads; the SVGs carry the literal hex because they load as `<img>`. New §14b (§2.1, §14b, `tools/illus/`, all 85 `src/assets/*/*.svg`, global.css) |
| _pending_ | **The case-study icons wear the marks' ring.** Urvi, 2026-12-29: adapt the existing graphics to the symbol language rather than replace them. A border and padding on the `<img>`, so no asset changes and the outer box does not move. Five treatments were rendered into a real card at real size and judged there; the reasoning and the four rejects are in §4.13. Scoped to `.sm--symbol-icons`, sensor library only, at Urvi's instruction (§4.13, global.css, `SmarterLibPage.jsx`) |
| _pending_ | **A local-only debug panel.** Urvi asked for one whose controls change over time, starting with a slider for the scrawl's stroke thickness. Adding a control is one entry in `src/debug/controls.js`; the panel builds itself from that array. Each control writes a CSS custom property on `<html>` and the stylesheet reads it with the shipped value as its fallback (`var(--scrawl-w, 18px)`), so the property is normally unset, the panel only ever adds an override, and Reset removes it rather than setting it back. Values persist in `localStorage`; **Copy CSS** is how a value that survives the squint gets back into `global.css`. Gated twice so it cannot reach the live site: a hostname test in `main.jsx`, and a dynamic `import()` so Vite splits it into its own chunk. Verified on the built output, main bundle has no occurrence of `uv-debug-root` and the panel is a separate 2.8kB chunk; the hostname test is what lets it still work under `npm run preview`. New §14, Open threads becomes §15 (§14, `src/debug/`, `src/main.jsx`, global.css THE DEBUG PANEL) |
| _pending_ | **Each case study carries its own symbol as the way back up.** Urvi, 2026-12-29. `src/components/ToTop.jsx`, mounted once in `Project.jsx`, so all seven get it and none of them knows about it. It draws the same `Mark` the landing grid and the work cards draw, and the hover is not re-stated: `.totop--<tint>` sets `--m-hot` on the same lines as `.marks__item--<tint>`, and the selector joins the one hover-colour block, so the three places a symbol appears cannot drift. No chrome, because every other mark on the site sits directly on the page. It waits for 0.8 of a viewport, and while hidden it is `visibility: hidden`, `tabIndex -1` and `aria-hidden`, so it is neither an invisible tab stop nor a click target over the content. Not mounted on a stub. Verified on all seven: correct symbol and correct tint each, hover reaching #00a860 on the sensor library, and the click returning to 0 (§13.13, `src/components/ToTop.jsx`, `src/pages/Project.jsx`, global.css THE SCROLL-TO-TOP MARK) |
| _pending_ | **The SMARTER section gap was 212px and is now 128px.** Urvi: "gaps are huge, resolve that". `.sm-sec` had been given TCTD's `clamp(104px, 15vw, 212px)` with the comment "TCTD's `.cs-sec` rhythm exactly", but that number is measured off TCTD's *exported artwork*, which carries ~110px of its own whitespace above each label and ~106px below its last ink (§9.22). The SMARTER pages are written rather than extracted, so there was no artwork whitespace to reproduce and the figure was simply inherited. Measured at 1440: 212px between sections against a largest in-section gap of 52px, a ratio of 4:1. Now `clamp(72px, 9vw, 128px)`, which is 2.5x the internal maximum. Affects all three SMARTER pages. TCTD's own `.cs-sec` is left at 212px, where the measurement is real (§4.13, global.css) |
| _pending_ | **The scrawl draws like a pen now, not a wipe.** Urvi: "it just looks like the colour is coming in from the left". The path and the fill were already right; what was missing is that **the reference animates its stroke width from 0 to full alongside the draw**. Watching two26's own `path` element through a `MutationObserver` during a real hover: 0px wide at 16ms, 14px at 264ms, 24px at 481ms, on the same curve as the dash. Early on the ink is thin enough to read as a line, so the eye sees a pen crossing the pill; only at the end does it thicken into fill. A constant stroke means the first frame is already a fat blob and the only thing changing afterwards is coverage, which is a wipe by definition. Same run gave the real duration (500ms, not 300) and the real ease: 0.9% drawn at 3% of the time, 56.9% at 53%, 99.8% at 97%, which is a plain quadratic in-out. The snappier curve shipped before was 83% done by the half-way point, so the pen vanished early and the back half was ink thickening in place. Checked by freezing the animation on that curve at 20/40/60/85/100%: a faint touch-down, visible jagged teeth through the middle, solid at the end (§13.12, global.css THE SCRAWL) |
| _pending_ | **The sensor library study runs the whole process now.** Urvi's brief on 2026-12-29: show the role and the process from formal requirements out of previously conducted research, through information architecture, design, testing, redesign and the public demo at a conference, with the testing numbers and the real impact. The page did none of the four stages at either end: it opened at the design and closed on open questions. Rebuilt as eleven sections in process order, sourced against `~/Desktop/UU` rather than written from the design files alone. **§02 is new** and credits the research correctly: the six role-based interviews (Nelson et al., 7–26 Feb 2025, HITREF) were the team's, and the requirements and the eight role flows drawn from them were Urvi's. **§03 is new**, the five metadata domains and the sitemap engineering built from. **§09 is new** and is a checkable before and after: the version the panel tested is on disk as an annotated walkthrough and contains no Community tab, Contribute control, Sensor Component field or Derived / Calculated label, all four of which answer a numbered finding. **§10 is reframed** from a round with no results into what it was, a lightning talk, poster #20 and a live demo at ASIC 2026 in Los Angeles, with the manufacturer interviews inside it and their analysis still honestly marked as not in. **§11 is new**: built, internal use only, handed to engineering, first-author paper. Old §03 and §07 merged into §05 and §07 to keep it crisp. **SUS corrected to 90.4** from the per-participant scores; the AMIA abstract's 90.0 is a rounding. The comparison figure is **regenerated from the filled export**, so the grid carries four real sensors and the dashed difference marks instead of cells reading "Value"; `community.webp` and `ia.webp` are new, and **`browse.webp` moved to the Apr 2026 Home Page export**: the older one is populated with invented sensors (AirGuard, DustGuard, Pollution Tracker, all from fictional manufacturers) and repeats the same six twice, where the new one is real instruments with real photographs. Prose was swept for the paradox and antithesis constructions Urvi has rejected twice (§4.13, §11e, `src/caseStudies/smarterLib.js`, `SmarterLibPage.jsx`, `smarterLibArt.js`, `smarterParts.jsx`, `src/projects.js`, `tools/smarter-lib-png-regions.json`, global.css) |
| _pending_ | **The scrawl fills the pill now.** Urvi: "there is too much white space ... the end state should be more filled". The first build was guessed from the recording; this one was read off two26.studio's own `.stroke-fill` markup, which settles the construction in a minute: six **tall loops**, a stroke of **24 on a 36-unit box** (0.65 of the link's height), and a **solid** end state. The old path was five horizontal traverses at an 8px stroke, a quarter of the height, and it rendered as a pointed lozenge with bare corners and white slashes through it. Horizontal lanes cannot fill the ends of a pill however many you add, and a quarter-height stroke cannot close the gaps between them. Replaced with 11 leaning near-vertical lanes on a 100 x 36 box at an 18px stroke, turns overshooting to y -12/48 and x -12/112 so no cap shows as a taper. The lean is what makes the ink arrive diagonally, as the reference does: checked at 25/50/75/100% and the leading edge is a slant at every stage, with the end state solid edge to edge on both grounds and at 375. Lane count is set by the widest link, since the viewBox stretches and the stroke does not. The geometry is **generated**: `tools/scrawl/gen.mjs`, verified to reproduce the shipped string byte for byte (§13.12, `src/scrawl.js`, `tools/scrawl/gen.mjs`, global.css THE SCRAWL) |
| _pending_ | **The four parked landing-page directions are deleted.** Urvi's call on 2026-12-29, having kept them reachable but unlinked since they were built: the pixel living room, the shelf strip, the scatter and the 3D object field. Out with them: `src/pages/Lab.jsx` and the six components, `src/three/`, `src/voxels.json`, three generated manifests, `tools/room/`, `tools/three/`, `tools/pixel-art/`, three `public/` sprite folders, the four `art:*` scripts, the `three` / `@react-three/fiber` / `@react-three/drei` dependencies, Space Grotesk (nothing else used it), `--room-label`, and 883 lines of CSS. The 984kB Lab chunk is gone and the bundle is one 577kB file; `Suspense` and `lazy` came out of `App.jsx` with the last lazy route. The `/lab/*` paths now fall through to the catch-all and render "Not found", verified. **§12 is condensed from 535 lines to 80**, keeping only what the work taught: render and look every time (the rule that produced the marks), the four codixel failure modes that raise no error, what the 64px grid would not allow, and why Urvi dropped the whole direction. The code is in git history (§12, §1 file map, `src/App.jsx`, `index.html`, `package.json`) |
| _pending_ | **The scrawl is back, in black, on the header's three plain links.** Urvi asked for it on 2026-12-29, and this is the reference's own case: the recording the whole thing was measured against is the two26.studio nav pill, not a mark. One serpentine path in `src/scrawl.js`, drawn on by running `stroke-dashoffset` to zero over the measured 300ms, with `pathLength="100"` so the dash array is a percentage and survives edits to the path. The label is painted white under `mix-blend-mode: difference`, so it resolves to near-black over the page and to white over the ink and tracks the stroke as the stroke is drawn; a timed colour change cannot, because for 300ms half the label is over each. Two non-obvious requirements, both found by rendering: the link must carry the page's ground as a background or the blend has no backdrop and all three links vanish, and it must clip to its pill or the path's deliberate overshoot hangs out as loose ends. **The marks' "stroke over lane spacing under 1" rule is deliberately broken here (1.4)**: that rule is about line art, and a nav link is a solid box. Also corrects §13.12, which promised the deleted 2026-12-28 build was "in git". It never was: those files were created and deleted between commits (§13.12, `src/scrawl.js`, `src/components/Nav.jsx`, global.css THE SCRAWL) |
| _pending_ | **The mobile nav fallback had never run.** Below 760px `.nav-links` is supposed to become a right-aligned wrapping cluster, and the media query sets `flex`, `gap`, `flex-wrap` and `justify-content` on it. All four were inert: above 760 the element is `display: contents` so it has no box of its own, and the query never changed that back. The links were being squeezed as flex items of `.nav` and spilling their boxes, invisible until the scrawl's `overflow: hidden` clipped "photography" to "photograpl". The query restores `display: flex` and gives the links `flex: none`. At 375 the nav now takes two rows with nothing clipped and no overflow; at 1440 the five gaps are still equal at 245 (§13.8, §13.12, global.css NAV — SPREAD VARIANT) |
| _pending_ | **The case studies get their own heading face, and body goes Medium.** Urvi picked Zodiak from five pairings on 2026-12-29, each set against a real fragment of the sensor library study and compared at full size rather than by name. The split is now the system: `--display` (Clash Display) is the site's own voice, on the landing, the wordmark, section and project titles and the About page; `--display-cs` (Zodiak) is the case studies' and nothing else. It is from the same foundry as the other two, so it belongs without repeating either. It also fixes a defect the unified system introduced: every case study sets its section titles and pull quotes in italic and **Clash Display has no italic cut**, so those were a browser-faked slant; Zodiak ships a true one, confirmed by reading `document.fonts`. Body is `--body-wght: 500` on Urvi's "satoshi medium", because 400 went thin against the headings on `#f5f5f5`. The four rejected pairings are kept in §2.2 for their reasoning. Verified: `/about` renders Clash and no Zodiak, the case studies render Zodiak with a real italic, and no route has anything under 12px (§0.3, §2.2, §11b, `index.html`, global.css) |
| _pending_ | **Three faces, and only three.** Urvi set the type system on 2026-12-29: Clash Display Medium for every heading, Satoshi for every body, Figtree for anything at the 12px floor. It replaced seven faces, each matched per page to its own Figma export under §11b's fidelity rule, which now governs colour only. `--display`, `--body`, `--small` and `--display-wght` live at `:root`, and every block token (`--cs-display`, `--g-display`, `--sm-display`, `--sm-small`, `--n-display`, `--n-body`) points at them, so there is one place to change a face. `--serif`, `--sans-copy`, `--cs-serif`, `--cs-slab`, `--g-slab`, `--sm-serif`, `--sm-slab` and `--deva` are gone rather than aliased; no rule names a family any more. All 45 heading rules take `var(--display-wght)` instead of the 400, 600 and 700 their old faces used, which is a real change in colour on the case studies. Verified on all 17 routes: three families render and nothing else, with Clash 500, Satoshi 400/600 and Figtree 500/700 all confirmed loaded rather than synthesised (§0.3, §2.2, §4.9, §4.10, §4.13, §11b, `index.html`, global.css throughout) |
| _pending_ | **Nothing under 12px, except the landing.** Urvi, 2026-12-29. The floor is applied at each size's source: all **155** k-scaled case-study sizes are now `max(12px, calc(Npx * var(--k)))`, not swept once over the computed output, because `k` falls to 0.656 on `.cs` and `.sm` and 0.620 on `.g` at narrow widths, which is exactly where a one-time pass would have missed. A stylesheet audit found 14 offenders; the rendered pages held far more, because sizes inherit down `em` chains the CSS does not show. Nine non-scaled rules were raised by hand from 10 and 11px. Re-measured at 375 wide with `k` at its lowest: zero elements under 12px, zero overflow, zero clipped boxes on `.cs`, `.g` and `.sm`. The landing keeps its 10.5px labels and 11px foot, which come off Urvi's frame; all 26 remaining sub-12px nodes were confirmed to sit inside `.marks` (§0.3, §2.2, global.css throughout) |
| _pending_ | **Six webfonts and a dead loader came out.** Newsreader, Bodoni Moda, Roboto Serif, Roboto Slab, Source Sans 3 and Mukta all left `index.html`. `src/fonts.js` is deleted with its call in `main.jsx`: it registered Self Modern through the FontFace API so the URL would pick up Vite's base path, but the woff2 files were never added, so for its whole life it issued two failing requests per page load and fell back to Newsreader. `public/fonts/` went with it. **The base-path contract is three places now, not four** (§7.2), and CLAUDE.md's rule 1 is updated to match. Figtree is requested as a range, `400..700`, because `.sm .sm-label` and `.sm-keygroup__head` set 700 and the old `400;500;600` list rendered them synthesised. The `UV` wordmark moved from Mukta 800 to the display face, so the nav mark and the landing's name are now the same letters drawn the same way, and the nav links moved from Satoshi to Figtree with the rest of the 12px chrome; gaps re-measured equal at 170 x 4. `ParticleName` still wants Mukta and is not mounted anywhere: §5.1 carries the warning for anyone reviving it (§2.2, §5.1, §7.2, `index.html`, `src/main.jsx`, `CLAUDE.md`) |
| _pending_ | **The hover scribble is gone and the hover is a colour change again.** Six passes built it: five hatch patterns trying to make the finished state look scratchy, then a masked marker stroke that drew the colour on over 900ms. The last one was right in principle, passed a per-mark coverage check in headless Chrome, and came out anyway on 2026-12-28 because it did not run on Urvi's machine. `src/scrawl.js`, `tools/scrawl/`, the `scrawl:check` script, `src/scribble.js` and `ScribbleDefs.jsx` are all deleted; `Mark.jsx` is one copy of the symbol with `color` on the wrapper. §13.12 keeps the two numbers that govern a scribble if one is ever wanted back, because neither is guessable (§13.12, §4.5, `src/components/Mark.jsx`, `src/App.jsx`, `package.json`, global.css THE MARKS + THE WORK CARDS) |
| _pending_ | **The landing grid is denser**, measured off Urvi's Figma frame `Landing · 1903` rather than estimated: marks 158 to 166, the row gap 74 to 60, the intro column 480 to 409 so the grid and the name start at 513 instead of 584, and the whole vertical rhythm re-solved. `.marks__rows` loses its `auto` margins, which were centring the block and made every gap depend on every other; the gaps are explicit now and the foot is pinned to the bottom with `margin-top: auto`. Against the frame: row 1 ink top 99 against 100, row 2 bottom 491 against 492, grid left 513 against 511, name cap 572 against 573, intro right 473 against 470. The role line also had to change: it is one string with pipes left to wrap, and it only ever landed on three lines because the column happened to be 480 wide, so at 409 it broke as "... | Design / Strategist". `Marks.jsx` now splits it on ` | ` and sets one title per line, which is how the frame has it; the pipes stay in `content.js` as the separator they are (§13.8, `src/components/Marks.jsx`, `src/content.js`, global.css THE MARKS) |
| _pending_ | **The work cards take the reference's layout and the marks as covers, four to a row.** A grid of square covers, each carrying its project's mark sized off the cover's *height* so the wide and tall marks read at one size, with the title left and the category right beneath, all in the landing page's Satoshi. The old `.work-card` panel, its eyebrow, tag row, outcome sentence and metrics `<dl>` are gone, and `CardThumb.jsx` with them; `Mark.jsx` holds the shared renderer and a `markFor(slug)` lookup whose trailing-digit fallback gives both Guide parts the same cover. The right-hand slot carries the category rather than a year because no project in `projects.js` has one. The share follows the cover so the mark holds its size through both changes Urvi asked for: 46% at three up and `7 / 9`, 62% at four up, 80% once the cover went square on 2026-12-28, each putting the mark back at 256px at 1440. The width cap went from 82% to 90% at the same time — at 82% five of thirteen marks letterboxed to 249 instead. A lone card in the last row is centred at one column's width, per Urvi's 2026-09-26 rule; the selector has to target the `<li>`, which is the grid item (§4.5, §8.2, `src/components/WorkGrid.jsx`, `src/components/Mark.jsx`, global.css THE WORK CARDS) |
| _pending_ | **The About page was rebuilt and then put back.** The rebuild followed the Two26 Studio page Urvi sent: pictures left and words right, a thick ribbon drawing itself on scroll, the four flattened collages cut into 21 photographs by `tools/about/cut-photos.mjs` and each set in a drawn frame from `src/photoFrames.js`, four belief panels stacking on `position: sticky`, a methods cloud from `projects.js` tags. Then a shorter version of the original with the photographs re-laid from a position manifest and given thin coloured borders. Urvi asked on 2026-12-29 to "reset the about page to as it was before, just keep the changed nav bar", so `About.jsx`, `about.js` and the `.about` CSS block are restored from `767915f` and the page is four rows of prose beside four collage images again. What stays changed: the nav is the site nav, the headings are black rather than purple because `--accent` is, and three em dashes are gone. `photoFrames.js`, the cut photographs and the cutting tool are kept and unused; `src/aboutPhotos.json` is deleted (§4.12, `src/pages/About.jsx`, `src/about.js`, global.css ABOUT) |
| _pending_ | **The landing page's spare height goes above the grid, not under the name.** On a viewport taller than the 894 the frame was drawn at, the slack used to fall into the gap the foot's `margin-top: auto` opened, which left the name floating over a band of nothing; Urvi drew a red line through it. `.marks__rows` takes the auto now and the foot's gap is fixed at 60. At 1049 tall: 155px of slack above the grid, the name still 60 off the foot (§13.8, global.css THE MARKS) |
| _pending_ | **One nav, equidistant, on every page.** It was the spread nav on the landing and a right-aligned cluster of small caps everywhere else; Urvi asked for one nav on all pages (2026-12-29). The gaps were not equal either, and could not be: `.nav` spread the logo and the links box to the two ends, the box spread the links inside itself, and the logo-to-work gap was a `margin-left` that no value could hold equal to gaps whose width depends on the labels. `display: contents` on `.nav-links` promotes the four links to children of `.nav`, so one `space-between` gives one gap five times over. Measured at 1440: 270, 270, 270, 270. The `#f5f5f5` background comes off the nav, since `.landing` already paints it and a strip of its own would band the top of every other page (§13.8, `src/components/Nav.jsx`, `src/pages/Project.jsx`, `src/pages/Stub.jsx`, `src/components/Hero.jsx`, global.css NAV — SPREAD VARIANT) |
| _pending_ | **The name's colour follows the cursor, one letter at a time.** `Marks.jsx` splits the name into spans and each takes its own tint on `:hover`, with the two letters either side taking 45% of theirs so the cursor never sits between two dead letters. The build before it ran a wave along the word on a loop; Urvi: "this is like disco lights, that is not what I want." Nothing runs on a timer now. The previous letter needs `:has()`, and where that is unsupported the spill is one-sided (§13.8, `src/components/Marks.jsx`, global.css THE MARKS) |
| _pending_ | **The magnet into the work section actually bites.** It was `#work { scroll-snap-align: start }` under `mandatory`, and it did nothing past the first screen: a snap area taller than the viewport is oversized, so every offset inside it already counts as snapped. Measured, a ten-tick scroll from the top landed at 1000 and stayed, 100px past the section's own top, which is the "plain scroll" Urvi reported. The snap area is a zero-height `#work::before` on the section's top edge now, which cannot be oversized, with `scroll-snap-stop: always` so a flick is required to stop there. `proximity` rather than `mandatory`, because with one small area mandatory would trap the page on its second screen. Measured after: a ten-tick flick stops at exactly 900, a further flick runs free to the end, scrolling up returns to 0 (§13.8, global.css THE MARKS) |
| _pending_ | **Guide is one project with two tabs, Part 2 open first.** It was two cards. `parts` in `projects.js` is what declares it, `resolveProject()` maps either part's slug to the project so `/work/search-experience-for-guide-2` still opens Part 2, and `Project.jsx` renders a real tablist with arrow-key support. The panel is keyed on the part's slug, so switching remounts the case study instead of reconciling one into the other: the two pages have different section counts and their own scroll-linked art. The card's own words had to be rewritten to cover both parts rather than the first (§4.5, §8.2, `src/projects.js`, `src/pages/Project.jsx`, global.css PART TABS) |
| _pending_ | **No purple anywhere, and the whole page is `#f5f5f5`.** `--accent` was `#8a4a7a`, a muted orchid plum from the build before the landing was redrawn, standing on section rules, About headings, focus rings and the cursor follower; it is `#000000` now, the ink the name is set in, on Urvi's ask. The nav pill's `#5a3eff` hover becomes `--m-hot-violet`, a colour the page already owns. `--bg` goes from `#ffffff` to `#f5f5f5`, so the whole site is the landing's ground rather than only the landing. **Four treatments were tried on the work cards** to keep them reading as cards against it, and the last one is a hairline: a solid black outline, then 1.5px at 15% of the ink, then a two-layer hover shadow at 10% and 22% ("it's SO aggressive"), then the same at 4% and 9%, then none. What is there now is a 1px rule at 8% above each card's name and nothing around the cover at all. The ground is the lesson: on `#f5f5f5` there is no white for a shadow to fall on, so any shadow dark enough to see is heavier than the page wants. The cover keeps `background: var(--m-paper)` even though it matches the page, because that token is what the knockouts inside a mark read (§2.1, §4.5, §4.8, global.css :root + THE WORK CARDS) |
| _pending_ | **The work-card marks drop a fifth**, 80% of the cover's height to 64%, 257px to 204 at 1440, with the width cap moving 90 to 72 so it does not start binding on the wide marks. The share table in §4.5 has all four steps. **The "View" badge is narrowed to the symbol**: `data-cursor="view"` moves off `.wcard__cover` onto the mark's `<svg>`, so the cursor swells over the artwork and not over the card's empty ground. The whole cover is still the link, so nothing got harder to click (§4.5, §4.8, `src/components/WorkGrid.jsx`, `src/components/Mark.jsx`, global.css THE WORK CARDS) |
| _pending_ | **The twelve marks are rebuilt from Urvi's Figma export**, which replaces `kit-v3.mjs` as the source of the artwork. Urvi reworked all of them by hand on 2026-12-28; `tools/symbols/from-figma.mjs` (`npm run symbols:build`) reads `art/symbols/landing-marks-v4.svg` and writes both `src/symbols.js` and `src/symbolInk.js`. Path data is emitted exactly as Figma wrote it, in the export's own coordinates, so nothing is rounded and the hand-set stroke widths survive; only the paint is rewritten, and each rewrite is load-bearing: black becomes `currentColor` so a mark can take its hover colour, Figma's white knockouts become `var(--m-paper)` so they stay holes rather than pale blobs, and stroked paths get an explicit `fill="none"` or they flood solid inside our wrapper. kit-v3.mjs stays for the history and must not be run (§13.8, §13.10, `tools/symbols/from-figma.mjs`, `src/symbols.js`, `src/symbolInk.js`, `package.json`) |
| _pending_ | **Every mark gets its own hover colour**, after a reference Urvi recorded. Five saturated tokens, `--m-hot-violet` `#4830ff`, `--m-hot-green` `#00a860`, `--m-hot-orange` `#f07818`, `--m-hot-pink` `#f04890` and `--m-hot-amber` `#ffa800`, assigned per mark by name in `content.marks.items` and resolved by a modifier class, so no colour is written in the component and none lands next to itself across or down. Measured off the recording: colour is the only thing that changes, the change is immediate, and the mark returns to black when the cursor leaves. Five rather than seven because the reference's pale yellow and pale blue would disappear against the ground (§2.1, §13.8, `src/content.js`, `src/components/Marks.jsx`, global.css THE MARKS) |
| _pending_ | **The landing ground is `#f5f5f5`**, set by Urvi over the `#f2f2f2` the Figma frame was drawn at. It carries the nav strip, the marks block and the knockouts inside a mark, which read the same token (§2.1, §13.8, global.css THE MARKS + NAV — SPREAD VARIANT) |
| _pending_ | **The hover names the discipline as well as the project.** The label's second line is the project's `category` from `projects.js`, one of Product Design, UX Research or Visual Design, read by slug rather than repeated in `content.js` so the two cannot disagree. Below 1100 the label stops being an overlay and takes its own space in the cell, because the extra line made the out-of-flow version sit 22px into the foot at 390: the flex autos that centre the grid cannot see an absolutely positioned label, so the room was never reserved (§13.8, `src/components/Marks.jsx`, global.css THE MARKS) |
| _pending_ | **The site notice came down and went back up in black.** `content.banner` was set to `null` on 2026-12-28 and restored on 2026-12-29, now filled with `--m-ink` rather than the purple `--accent` it carried before. The mechanism that made it safe to take down is the part worth keeping: `--banner-h` collapses to zero on its own through `:root:not(:has(.banner))`, so the height follows the element and no `calc(100svh - var(--banner-h))` reserves space for a bar that is not there. Verified with the bar back up at 1440 x 900: the bar is 44px, the token is 44px, the landing is 856 and ends at exactly 900, and the magnet still stops at the work section's top (§4.14, §13.8, `src/content.js`, global.css site notice) |
| _pending_ | **The landing page is rebuilt to Urvi's Figma frame**, which supersedes the reference site as the spec. Urvi redrew the page and sent the frame's SVG export, 1900 x 894, and the export is now what every number is measured against: `#f2f2f2` from y 44 to the bottom edge with no white band under the foot, the copy bottom-aligned with the name instead of set above the grid, no hairlines either side of the name, a 480 intro column, and the grid and the name both spanning x 584 to 1836. The hairlines are gone because the frame has none. §13.8 rewritten; "Not done yet" becomes §13.11 (§13.8, §13.10, `src/components/Marks.jsx`, `src/content.js` `marks`, `src/pages/Home.jsx`, global.css THE MARKS + NAV — SPREAD VARIANT) |
| _pending_ | **The faces were identified from the export, not chosen**: Clash Display at weight 550 for the name and Satoshi at 400 and 700 for the copy, both free from Fontshare. Figma outlines all type on export, so they were recovered by fingerprinting size-independent ratios (`U`/cap, name/cap, x/cap) against candidates rendered in a browser; Clash reproduces the export's ink width to 0.1% and Satoshi its body width to 0.46%, where the previous Figtree is 4.4% out. Weight 550 needs the variable cut. Two `<link>`s, one per family, because the Fontshare CSS API silently drops every `f[]` after the first (§13.10, §13.8, `index.html`) |
| _pending_ | **Every mark is normalised to one ink height, not one box.** The twelve share a 240 grid but fill it from 179 to 222 across, so at a single cell size they rendered at visibly different weights. `tools/symbols/from-figma.mjs` (`npm run symbols:build`) measures each mark's drawn extent and writes `src/symbolInk.js`, which `Marks.jsx` uses as the symbol's viewBox; the rows then lay out `space-between` on the ink, which is what puts column 1 and column 6 on the measure's edges. The measurement has to add half the stroke width itself: `getBBox()` is fill geometry and Chrome's `getBoundingClientRect()` leaves stroke out on SVG elements (§13.8, §13.10, `src/symbolInk.js`, `src/components/Marks.jsx`, `package.json`) |
| _pending_ | **A magnetic scroll from the landing into the work**, as Urvi asked. CSS only, no script, with snap points on `.landing` and the top of `#work`. `.landing` needs `scroll-margin-top: var(--banner-h)` or the snap pulls the banner off screen. Off entirely under `prefers-reduced-motion`. Breaks if a footer is ever put after `#work` outside it. **Superseded the same week**: the first version used `mandatory` with `#work` itself as the snap area and did nothing past the first screen; see the row above (§13.8, `src/pages/Home.jsx`, global.css THE MARKS) |
| _pending_ | **The landing page has a Figma file**, built by a plugin at `tools/figma-marks/` rather than pasted as SVG: two measured artboards (1900, 1440) in auto layout, the twelve marks as vectors imported at each board’s own cell size, and the palette and fixed type as named Figma styles. The geometry in `SPECS` was read off the running page at both widths, since the CSS is fluid and nothing between them can be interpolated. `sync-symbols.mjs` regenerates the marks and copy from `src/symbols.js` and `src/content.js` so the file cannot drift. New §13.9; “Not done yet” becomes §13.10 (§13.9, `tools/figma-marks/`) |
| _pending_ | Landing page: the name drops to 66% of the measure with a hairline either side carrying it out to the margins, replacing the full-bleed setting. At full bleed a ten-character name sets near 390px at 1900 and overpowers the marks. The fraction is a token, `--m-name-fill`, so the rules always absorb the difference (§13.8, `src/components/Marks.jsx`, global.css THE MARKS) |
| _pending_ | **The landing page is rebuilt to the reference's measured geometry.** Urvi asked for matthaeusjandl.com followed exactly, so the numbers were read off the live page at 1900px: `#f2f2f2` ground, pure black marks, 6x2 grid of 208px symbols on 16px gaps right-aligned, 24px bio lower-left, the name margin to margin, a 12px lowercase nav spread across the measure with a filled pill, and a `recent work / view all` foot. Those three colours are local to `.marks` like the case studies' are, never on `:root`. The name size is solved from its measured 4.569em rather than set in vw, which had overflowed a phone sideways. §13.8 rewritten (§13.8, §2.1, `src/components/Marks.jsx`, `src/components/Nav.jsx` spread variant, `src/content.js` `marks`, global.css THE MARKS + NAV — SPREAD VARIANT) |
| _pending_ | **The symbol grid is the landing page.** `Marks.jsx` renders the twelve v3 marks in a four-column grid with the bio lower-left and the name across the measure, padded to both margins by a rule on each side; after matthaeusjandl.com. Hover turns a mark `--accent` and names it. Geometry is inlined from a generated `src/symbols.js` so `currentColor` works and no path resolves against BASE_URL. Figtree stands in for the reference's licensed Aeonik Pro. Hero comes off the landing page, since it put the name there a second time at display size; it is untouched and still builds. New §13.8 (§13.8, `src/components/Marks.jsx`, `src/symbols.js`, `src/pages/Home.jsx`, `src/content.js` `marks`, global.css THE MARKS, `tools/symbols/kit-v3.mjs`) |
| _pending_ | **Symbols v3: open rings, two reverts, and a dashed layer from the case study pages.** Co-design's five members become open rings with edge-to-edge links; NGMA and Employee Tool Use revert to v1, the latter scaled to sit inside a dotted containment circle; four of the twelve gain a dashed secondary layer at stroke 9 (the device the case studies already run on: dashed card borders, dashed meanders, dashed axes). Dash counts are fitted to each path's length so circles close without a seam. v2 frozen. §13 gains 13.5 The dashed layer (§13, `tools/symbols/kit-v3.mjs`, `kit-v2.mjs` frozen, `art/symbols/v3/`, `art/symbols/v3.png`) |
| _pending_ | **Twelve project symbols, generated from one primitive kit.** Flat geometric marks for a Jandl-style landing page: a symbol grid over a very large name. Each mark is the STRUCTURE of its project (nesting, filtering, sequence, enclosure), not a prop from its story, after a first attempt at twelve drawn props read as an icon font. Five primitives, 240 artboard, one 14px wall, `currentColor` only, verified at 88/64/48px. v2 adds about a fifth more incident using devices read off Japanese mon: odd folds, interstitial elements, elaborated terminals, a centre counterform, containment rings. v1 frozen for comparison. Nothing is wired into `src/` yet. New §13; Open threads becomes §14 (§13, `tools/symbols/kit.mjs`, `kit-v1.mjs`, `kit-v2.mjs`, `hard3.mjs`, `wrench.mjs`, `draw.mjs`, `art/symbols/v1/`, `art/symbols/v2/`) |
| _pending_ | **The landing page is now the 3D object field.** The same fourteen pixel objects, extruded into voxels by their own silhouette distance so each has a rounded depth, lit and arranged around the name on one WebGL canvas; idle bob and sway, a measured turn and lift on hover with the other thirteen washing out toward the page, and the name in the middle swapping for the project's title. Newsreader and Inter, no Space Grotesk. A first attempt that modelled all fourteen as smooth solids is parked at `/lab/clay`. three.js is code-split so the main chunk is unchanged at 189kB gzipped. New §12.13; §12's routing table rewritten (§12, `tools/three/voxelize.cjs`, `tools/three/shotserver.cjs`, `tools/three/measure.js`, `src/three/voxel.jsx`, `src/three/kit.jsx`, `src/three/objects.jsx`, `src/three/layout.js`, `src/voxels.json`, `src/components/Field.jsx`, `src/components/ObjectSheet.jsx`, `src/components/ClaySheet.jsx`, `src/pages/Home.jsx`, `src/pages/Lab.jsx`, `src/App.jsx`, `src/content.js` `scatter`→`field`, global.css THE FIELD, `package.json` three/fiber + `art:voxels`) |
| _pending_ | Two more landing-page directions on the same fourteen objects, each on a `/lab/*` route beside the room: the **shelf strip**, one long bench you scroll sideways after Sharvari Marathe's zine shelf, and the **scatter**, objects loose on white after aryabhushan.com. The scatter is the first of the three with a phone layout. New §12.11 and §12.12; §12 reorganised so the room is §12.0 (§12, `tools/room/strip.cjs`, `tools/room/scatter.cjs`, `src/components/Shelf.jsx`, `src/components/Scatter.jsx`, `src/pages/Lab.jsx`, `src/App.jsx`, `src/content.js` `scatter`, `src/shelfManifest.json`, `src/scatterManifest.json`, `public/shelf/`, `public/scatter/`, global.css THE SHELF STRIP + THE SCATTER, `package.json` art scripts) |
| _pending_ | The pixel room: a living-room scene with four floating shelves, fourteen 64x64 objects and a figure who waves on hover, live on the landing page above the old hero. Flat white wall, a warm multiply scrim for the hover, a thirteen-frame rigged wave, ambient motion (a swaying plant, a steaming side table, a walking puppy, a swinging lamp, drifting clouds), lamplight, contact shadows, Space Grotesk labels. Supersedes the 48x48 scatter set. New §12; Open threads becomes §13 (§12, `tools/room/` incl. `plants.cjs`, `puppy.cjs`, `lamp.cjs`, `window.cjs`, `sidetable.cjs`, `src/components/Room.jsx`, `src/roomManifest.json`, `public/room/`, global.css THE PIXEL ROOM + `--room-label`, `index.html`, `src/pages/Home.jsx`) |
| _pending_ | Station Navigator figures reworked: the before/after sheet is cropped into two readable halves, four unannotated product screens become cropped, pinned figures with live-text keys, and the sheets move into `art/smarter-nav/` so they can be re-cropped. The renderer now reports what each crop does to the type (§4.13, §9.24) |
| _pending_ | Whole-site audit: `.sm` gets the 12px phone floor it never had, a second `.g-table` that cancelled the Guide's floor is removed, a duplicated `.work-card--text` is removed, `.sm-cards` is sized by its count, and an odd last work card takes the whole row (§4.5, §9.17, §9.23) |
| _pending_ | SMARTER copy drops the forced narrative: no paradoxes, no scene-setting openers, no asides about my own process. The §11e voice rule that asked for scenes is replaced (§11e) |
| _pending_ | Nav §02 drops to six problem cards; the prose stops counting and the §03 figure gains a caption carrying the seventh note (§4.13) |
| _pending_ | Hero pill carries the current title, Product Designer II at the University of Utah (§4.4) |
| _pending_ | No card grid leaves a lone card in its last row: `gridFit` sizes `.sm-ncards` and `.sm-probs` by their count, and the Guide's panel grids stretch an odd last card (§4.13) |
| _pending_ | All three SMARTER tables become drawn shapes: a grouped key map, task-result bars, and numbered cards. The `Table` part and its CSS are removed (§4.13) |
| _pending_ | Section rhythm, label → title and title → lede measured off the published artwork and corrected in both `.cs` and `.sm`; the site was at 62% of the artwork's section rhythm (§4.9, §4.13, §9.22) |
| _pending_ | SMARTER tint bands stop at their dashed frame instead of bleeding into the gutter, and a framed table stops touching its dashes (§4.13) |
| _pending_ | SMARTER copy drops every self-deprecating frame; one `--sm-block` gap replaces five, and `:where()` un-kills four dead margin rules (§4.13, §9.21, §11e) |
| _pending_ | SMARTER section titles take the system's CTA Blue; the h1 and card titles stay black (§4.13) |
| _pending_ | SMARTER pages take TCTD's type and spacing at the section head; `--sm-slab` defined at last, and the label margin raised above `.sm p` (§4.13) |
| _pending_ | SMARTER case studies rebalance to black text, orange highlights and blue tertiary; the Sensor Library card drops its SUS metrics (§4.13, §8.2) |
| _pending_ | Work cards are half width, two to a row, with the art column capped so the picture shrinks rather than the words; the grid opens on Product Design (§4.5) |
| _pending_ | A site-wide "under construction" notice above every page (§4.14), and the browser tab title is English only |
| _pending_ | Card eyebrows are solid rather than translucent, and the project name in them takes the accent (§4.5) |
| _pending_ | Work-card eyebrows carry the product or domain: "Product Design · Guide App · Part 1", with the Guide titles losing the prefix the eyebrow now holds (§4.5, §8.2) |
| _pending_ | The work heading is "Work", not "Selected work", and smaller; the cursor badge follows the accent again (§2.1, §4.5, §4.8) |
| _pending_ | Accent moves from aubergine to muted orchid plum `#8a4a7a`; work cards drop to one paragraph, smaller type and more air (§2.1, §4.5) |
| _pending_ | SMARTER restyled onto TCTD: `.sm` follows `.cs`, orange headings and blue text throughout, and every section's prose is chunked into cards, steps, bars and chips so no page reads as a wall (§4.13, §11e) |
| _pending_ | SMARTER restyled onto the Guide's design language, since superseded (§4.13) |
| _pending_ | Three SMARTER case studies (the Station Navigator, the sensor library, and the EHIE process map) sharing a new `.sm` block on SMARTER's own palette and face. First case studies written rather than transcribed, and the first whose artwork is rendered from live-text design sheets (§2.1, §4.13, §8.3, §9.20, §11e). The empty `smarter-project` card becomes three |
| _pending_ | Work cards lead with an outcome sentence instead of a pair of figures; metrics stay only where a case study measured them, and NGMA gains a prototype link (§4.5, §8.2) |
| _pending_ | Work becomes one large card per project under category tabs, wired up at last: `WorkGrid` renders the panel cards the CSS was already written for, and `projects.js` carries each card's tags and its metrics (§4.5, §8.2) |
| _pending_ | Work section rebuilt after nicolearoberts.com: category tabs (All · Product Design · Visual Design · UX Research) under "Selected work", and one large card per project with eyebrow, tags, case-study metrics and buttons; solid thumbnail covers removed; new `--card-ground` token (§2.1, §4.5) |
| _pending_ | Cursor follower is black (`--cursor`), not the accent |
| _pending_ | Guide Part 2's thumbnail ground is Guide's green, not yellow — the yellow was swallowing the ship's own yellow |
| _pending_ | TCTD and both Guide thumbnails are solid covers in their case study's own colour with a dot texture, to match NGMA's full-bleed thumbnail (§4.5) |
| _pending_ | Accent is deep aubergine `#48005e`, no longer the particle magenta; work cards lose the dashed frame and gain the sparkle ground behind their art and a dotted rule between picture and words (§2.1, §4.5) |
| _pending_ | NGMA: the aside paragraph was printing twice — a raster region had swallowed it (§9.19) — the mockups were soft at 1.44x and now render at a true 2x, and both stand-in faces are re-picked against the export (Bodoni Moda, Figtree) |
| _pending_ | About is a real page built from its own export (§4.12), and the landing page is the hero and the work alone — About, Photography and Contact are routes now, not empty sections in the home scroll (§7.1) |
| _pending_ | NGMA matches the published case study: the title's green fan and yellow asterisk and the pink band under every page heading were missing, and both CTAs — "Full Website Here" and "Full Prototype Here", which is what the export's orphan "Prototype" heading belongs to — were not there at all |
| _pending_ | Responsive pass over the whole site: `.cs` stacked at 760 so 768 still ran multi-column and *clipped* the overflow (§9.15's `overflow: clip`), and every block's fine print fell under 12px on a phone — both fixed, and §9.18 records why the screenshots that seemed to show mobile carnage were lying |
| _pending_ | Fourth case study: the NGMA website redesign — a visual-design piece, so its five page mockups are rendered images and the commentary is live text (§4.11, §11d); Prata stands in for Quiche Display |
| _pending_ | The Guide pages' `overflow-clip-margin` was a `calc()` and so computing to 0 — the tint band was being clipped flush at each row instead of overhanging it (§9.15) |
| _pending_ | Work cards for both Guide parts: Part 1 takes its hero drawing, Part 2 the ship from its pivot section; `.card-art--single` gives an extracted SVG the definite box it needs (§9.15) |
| _pending_ | Both Guide case studies built from their Figma exports: shared `.g` block (§4.10), `dump_pdf_boxes.py` for the layout and `render_case_study_regions.py` for the annotated compositions, WebP raster strategy (§9.14), and §11c for the whole pipeline |
| _pending_ | Site moves to the custom domain `www.urvivarma.com`: base path is now `/`, the 404 shim keeps no repo segment, and `public/CNAME` carries the domain (§7.2, §7.4) |
| _pending_ | Case-study cards: the numbered badge moves into the title row (smaller, centred on the title, equal side insets), card titles drop to 24pt, the tint band no longer reaches over the coral note, and its bleed doubles without scrolling the page |
| _pending_ | Case-study spacing and weight: card shadows lightened to match the export's `drop-shadow`, the hero band overhangs its frame as the artwork has it, and the stat and problem cards take the export's own gaps and insets |
| _pending_ | Case-study type comes from the Figma CSS export: the serif is Roboto Serif (its real face, not `--serif`), body is 24/30 at 0.05em, and the body and pull measures are the artwork's points instead of `ch` |
| _pending_ | Case study copy: three typos the Figma ships are corrected, and §08's reminders card gets labels that match its own artwork instead of the records card's |
| _pending_ | Work cards can carry artwork: `CardThumb.jsx` maps slug → art, and "Filling Cabinets to Fingertips" shows its own hero line art |
| _pending_ | Case study polish against the export: pull quotes take the artwork's measure so the §01 constraint quote is one line again, time-study labels are flush left at every width, and a time value no longer breaks after its range on mobile |
| _pending_ | Case study: dashed frames take the supplied SVG's radius/stroke/shadow, the tint band is one continuous strip again, `.cs-num` is Roboto Slab, per-row gutters and `--cs-k` now derive from the artwork's 1500pt frame, and em dashes are out of the copy |
| _pending_ | First real case study: "Filling Cabinets to Fingertips" built from the Figma PDF, artwork extracted to SVG; `.cs` block and §4.9 added; `Nav inset` fixes the detail-page nav |
| _pending_ | Sub-headline replaced with one sentence; copy column is now short enough that the headline needs no shrink (68px, scale 1.0) |
| _pending_ | Dash frame uses our accent, not the reference's rose; all cards forced to one size with reserved line-space; removed a placeholder note that was rendering as visible card copy |
| _pending_ | Reverted pills to their own 1px dashed accent border — the card `DashFrame` is for cards only; this also restores the particle name's position |
| `28fd08b` | Dashed edges unified into `DashFrame.jsx`, matching the supplied SVG exactly (2px, 10/10, rx 9, `#D6576B`); replaces both the CSS border and the gradient approach |
| `afe616c` | Section titles accent + heading rule; category labels blue at 14px; card is one dashed frame (gradient dashes, wider spacing) containing media and text; scroll cue replaced with sparkle chevrons; palette extracted to lib |
| `0eb3d8c` | Copy pulled back inside the 45% line; San Francisco pill dropped; scroll cue added; section rules removed; card titles/descriptions taken from the reference artwork; ElderEase restored; Guide App split into Part 1 and Part 2 |
| `b6d6bb6` | Copy column widened to 880 so the sub is one line per sentence; eyebrow separators became rules; pills 11px with hover shadow; em dashes removed from copy; work grid to three columns; `nameLeftBound()` unified so align and fit agree |
| `7443d04` | Work grouped into three categories with a two-column card grid; cursor follower with "View" badge and card wave; pill shadows and caps removed; headline no longer crushed (MIN_SCALE 0.92) |
| `2675800` | Columns fitted to one band via `--copy-scale`; CTA row removed; pills restyled to the supplied SVG; backing 5% → 3%; shared `lib/nameMetrics` |
| `2501dd1` | Eyebrow → Strategy; credentials moved into dotted pills in the copy column; sub reduced; name now fills the shared band; crisp `#004CE4` 5% backing behind the letters; overhang loop removed |
| `97871a4` | Real hero copy in (Currently / Previously / MS HCI). Headline reworded to fit the column width budget; §9.8 added |
| `54fbd1f` | Added DESIGN.md, CLAUDE.md, AGENTS.md |
| `0cc76da` | Configured for the `designportfolio` project repo: base path, router basename, 404 shim, FontFace loading |
| `0be7cce` | Self Modern set up self-hosted with Newsreader stand-in; name pinned to the copy column's top so everything shares one band; composition lifted above true centre |
| `c25c3c1` | Hero centred rather than bottom-pinned; name sized to a 210px cap / 70px gap spec; serif broadened |
| `8c37283` | Name aligned to the copy column's optical top and bottom |
| `2ba9c16` | Particle name became `URVI / VARMA`; micro Latin labels removed |
| `9018b24` | Two-column hero, soft shadow removed, project routes wired up |
| `510c45e` | Full-bleed name, soft shadow (later removed), shirorekha-anchored labels |
| `3b1f872` | Name/copy overlap resolved, Latin labels added, UV mark, right-aligned nav |
| `246df23` | Matched the approved hero design: Mukta sparkles, magenta accent |
| `4fc394c` | Initial landing page: particle name hero |

---

## 11b. Case studies

Source PDFs are Figma exports. They are **gitignored** — 18MB each, and nothing
at build time reads them.

`tools/extract_case_study.py` pulls the text out:

```bash
python3 tools/extract_case_study.py "TCTD CASE STUDY.pdf" out/
```

Figma exports text as **`/Type3` fonts** — glyph-drawing procedures with no
`/BaseFont` — so every ordinary check reports "this PDF has no text". It does;
it is recoverable through the `/ToUnicode` CMaps. Two traps, both documented in
the script: strings are literal with **octal escapes** inside `TJ` arrays, and
Figma **switches font subsets mid-block**, so the current font must be tracked
sequentially or later runs decode into convincing-looking garbage.

### The artwork

`tools/extract_case_study_art.py` pulls the line art out as **vector** SVGs,
against a region list in PDF page coordinates:

```bash
python3 tools/extract_case_study_art.py "TCTD CASE STUDY.pdf" \
    src/assets/tctd/ tools/tctd-art-regions.json
```

All 23 of this case study's icons came out that way — nothing was redrawn and
nothing is a screenshot. Three things about the format cost real time and are
worth knowing before touching the script:

1. **Resource scope is per form, not per page.** The icons are not one XObject
   each. `/X7 Do` on the page reaches a form whose own `/Resources` define
   another `/X1`. Resolve names against the page's map and every icon comes out
   as the same filing cabinet — which looks like a plausible result, so it is
   easy to miss.
2. **Nothing is stroked.** Figma outlines its strokes, so the page contains not
   a single `S`; it is 160k curve ops of `f` fills. Do not go looking for
   stroke ops to tell art from text.
3. **Type3 text is in the same soup.** Skipping everything between `BT`/`ET`
   is what keeps captions out of an icon that a region box overlaps.

Regions are matched by **containment**, so a box may overlap its neighbours
without pulling their art in; each SVG is then trimmed to its own art's real
bounding box. To re-cut one, edit `tools/tctd-art-regions.json` and rerun.

The fills are baked in, so the icons are drawn as `<img>` and cannot be
recoloured from CSS. That is the point — see the fidelity rule below.

### Fidelity rule

**Keep the Figma's own colours. Keep its measurements. Do not keep its faces.**

The rule covered faces too until 2026-12-29, when Urvi set one type system
across the whole site ([§2.2](#22-type)). Three halves of it still stand:

| | Still the export's? |
| --- | --- |
| Colour | **Yes.** The artwork's palette lives in `.cs` as block-scoped tokens ([§4.9](#49-case-study--cs)) and is the one documented exception to the palette rule in [§0.3](#03-rules-that-are-not-negotiable) |
| Sizes, line-heights, tracking, measures | **Yes.** All of them, as point values times `k` |
| Faces and weights | **No.** Headings are `--display-cs` (Zodiak) at 500, body is `--body` (Satoshi) at 500 |

The history is worth keeping, because it is what the sizes were read against.
The serif was first swapped for the site's old `--serif`, on the assumption that
the export's face was unavailable. It was not: a later CSS export from the same
Figma file names it as **Roboto Serif**, which is on Google Fonts, so the case
study was set in the real thing. That export also supplied the metrics in
[§4.9](#49-case-study--cs), 24/30 Source Sans at `0.05em` and 28/25 Roboto
Serif at 600, which are transcribed rather than guessed. Those numbers are
still what the page renders; only the faces carrying them changed.

When a new case study arrives, ask for its CSS export before matching type by
eye. Figma's "Copy as CSS" gives family, weight, size, line-height, tracking
and colour per layer, and reading it took an afternoon of eyeballing off this
page. Transcribe the sizes and colours. Ignore the families: they resolve to
the site's three.

One deliberate departure from the export, a substitution rather than a
redesign:

- **Dashed frames are CSS `border-style: dashed`**, not the site's `DashFrame`
  and not the export's exact dash geometry. `DashFrame` paints the site accent
  (`--rule-dash`), which is the wrong colour here.

**Copy departures.** The fidelity rule covers design, not defects. Four
corrections are made against the export, each marked `// FIXED` at its line in
`tctd.js` with what the export said:

| Where | Export | Page |
| --- | --- | --- |
| §01 body | "interdependant" | "interdependent" |
| Journey step 1 | "arrive at 08:3," | "arrive at 08:30," |
| Journey step 5 | "appointment dates. ." | "appointment dates." |
| §08 card 4 labels | the Patient Records card's labels, copy-pasted | "No reminder system / Nothing sent between visits" → "Automated reminders / Confirm or reschedule by reply" |

Em dashes are also out of the copy throughout, which is a house choice rather
than a correction. **Nothing else may be silently "corrected"** while editing
something near it — add a row here if it is.

§08 card 3 (Patient Records) still carries "Unified status system /
Auto-updated, shared legend" as its *after* label, which reads like the same
copy-paste. It is left as the export has it, pending a decision.

## 11c. The Guide case studies

Two pages from one Figma document: `Guide Pt 1.pdf` (a 1805×21344pt frame) and
`guide part 2.pdf` (1805×30981pt). Both are gitignored, like TCTD's.

Their **content column is 1498pt** — the frame is 1805pt wide with 154pt
margins — which is where `.g`'s `--g-k` of `0.7877` comes from
([§4.10](#410-guide-case-studies--g)).

### Getting the layout out, not just the copy

`tools/extract_case_study.py` recovers the copy, exactly as it does for TCTD
([§11b](#11b-case-studies)); it now also records each block's **x**, which is
what makes it possible to tell a left column from a right one.

The new piece is `tools/dump_pdf_boxes.py`, which answers "where is
everything?" — the question you have to answer to rebuild a frame at full
fidelity instead of eyeballing it:

```bash
python3 tools/dump_pdf_boxes.py "Guide Pt 1.pdf" out/boxes.json
```

It emits every filled path as `{colour, bbox}` and every image placement, all
in PDF page coordinates. Two things it gets right that cost time to learn:

1. **A dashed frame is one path, not many.** Figma outlines its strokes, so a
   dashed border arrives as a single filled path with dozens of subpaths and
   *one* `f`. Its bbox is the frame. That is why the whole page's geometry —
   every card, band, gutter and column — falls out of one pass.
2. **Figma masks with `W n`, and it masks constantly.** Half of Part 1's image
   placements are clipped. The dumper therefore reports two rects per image:
   `f`, the `cm` box the bitmap is laid into, and `b`, that box intersected
   with the clipping path in force. Use `b` to decide where something *is*;
   use `f` to place the bitmap and then crop to `b`. Ignore the clip and a
   screenshot comes out with its neighbour's content baked into it — which
   looks plausible, so it is easy to ship.

Colours read straight off the render with `pdftoppm`, not out of the content
stream: Figma writes fills through an ICC colourspace, and a naïve "last three
numbers before `scn`" read reports pure blue for the tint band.

### Getting the pictures out — two tools, and when each is right

| Tool | Use for | Why |
| --- | --- | --- |
| `tools/extract_case_study_images.py` | a panel that really is one picture | Resamples the **original bitmap**, so it is sharper and much smaller |
| `tools/render_case_study_regions.py` | a *composition* — screenshots with vector arrows and annotation boxes drawn over them | Pulling the bitmaps out would drop everything that explains them |

```bash
python3 tools/extract_case_study_images.py "Guide Pt 1.pdf" \
    out/boxes.json src/assets/guide1/ tools/guide1-image-regions.json
python3 tools/render_case_study_regions.py "guide part 2.pdf" \
    src/assets/guide2/ tools/guide2-render-regions.json
```

Both take a `{name: [x0, y0, x1, y1]}` region file in PDF page coordinates, the
same convention as the vector extractor's. Three things about the bitmap one:

- Regions are matched by an image's **centre**, then clipped — not by
  containment (which drops masked screenshots) and not by intersection (which
  drags in the neighbours).
- **Every image carries an `/SMask`**, a separate Flate `DeviceGray` alpha
  plane. It is composited onto white, because the page's ground is white.
- **A panel is often several placements** — a Miro board with photographs and
  video-call thumbnails over it. Compositing them at extraction time is what
  keeps the markup one `<img>` per panel.

`render_case_study_regions.py` needs poppler's `pdftoppm` on PATH
(`brew install poppler`). It renders at 150dpi and clamps to 2200px
([§9.14](#914-raster-strategy-webp-one-format-no-picture)).

The vector extractor is unchanged and did the rest: 24 SVGs for Part 1 and 13
for Part 2, plus five drawings and seven icons Part 2 **shares with Part 1** and
imports from `src/assets/guide1/` rather than duplicating.

### Fidelity rule, and where it was bent

Same rule as TCTD: **keep the Figma colours**, and here the Figma faces too —
both are on Google Fonts, so nothing is standing in.

Two deliberate departures, both documented rather than silent:

- **Dashed frames are CSS `border-style: dashed`.** The browser picks the dash
  length; the export's exact 10/10 geometry has no CSS equivalent. Same call as
  [§11b](#11b-case-studies).
- **Part 2's screen walkthroughs keep their explanatory text inside the
  image.** Those blocks are compositions, and a few of the export's own
  sentences sit *between* the screenshots being explained. Rather than crop
  them out and re-set them — which would have meant guessing at reading order —
  the composition is rendered whole and the sentence rides along inside it.
  Every such figure carries descriptive `alt`. Headings, descriptions, quotes
  and numbered captions are all live text. One quote — "No engagement analytics
  right now" [C1 - 13] — sits *over* the screenshots it belongs to in §1.4's
  fourth item, so it is inside that composition and deliberately not repeated
  as a live card underneath.

### Copy departures

The fidelity rule covers design, not defects. Each correction is marked
`// FIXED` at its line, with what the export said, and the file headers list
them. **Nothing else may be silently "corrected"** — add a row here if it is.

| Where | Export | Page |
| --- | --- | --- |
| Pt 1 competitor header | "LinkedIn Leaning" | "LinkedIn Learning" |
| Pt 1 §2, Pt 2 process | "Lightening Demos" | "Lightning Demos" |
| Pt 2 §1.1 description | "keyworsd" | "keywords" |
| Pt 2 Key Questions | "Fo which content to share" | "For which content to share" |
| Pt 2 §1.4 change 1 | "won't feel feel pressured" | "won't feel pressured" |
| Pt 2 My Role | "Testing Facillitator" | "Testing Facilitator" |
| Pt 2 patient §1.1 legend | "= Patient Quote (C)" | "= Patient Quote (P)" |

Kept as the export has them, because they are voice rather than slips: **"The
Overcome"** as the counterpart to "The Challenge", and **"Sprint Q 1"** spaced
as three words.

Two gaps in the source are surfaced on the page rather than filled in:

- **Both prototype CTAs have no URL.** The export draws "Link to Therapist
  Prototype" and "Link to Patient Prototype" as flat artwork, so the Figma
  prototype links are simply not in the file. They render with the artwork's
  styling and a marked "Link to come" placeholder, and are deliberately not
  `<a>` elements.
- **Two of the three Future Implementation cards have no copy.** All three ship
  the *same* Calendar Integration paragraph, which is a copy-paste in the
  source. The headings are real; the copy is not written yet, and the cards say
  so rather than repeating the paragraph or inventing two more.

## 11d. The NGMA case study

`VD Case Study.pdf` — a 1512 x 26847pt frame, gitignored like the others.

It is a **visual-design** case study and that changes what the page is. The
other three are process write-ups with small components; this one is five
full-page mockups of a redesigned website, with short commentary between them.
So the mockups are **rendered images**, through
`tools/render_case_study_regions.py`:

```bash
MAXW=1700 QUALITY=80 python3 tools/render_case_study_regions.py \
    "VD Case Study.pdf" src/assets/ngma/ tools/ngma-render-regions.json
```

Two reasons they are images rather than markup. They are photographs under
vector type, motifs and pattern bands — the bitmap extractor would pull out the
photographs and drop everything drawn over them. And they are frames of *a
different website*: rebuilding them as live markup would be reproducing the
artefact instead of showing it. Every one carries descriptive `alt`.

`MAXW` and `QUALITY` are overridable per run for exactly this page. The five
mockups render at **2360px** — the page's container is 1180px, so that is a
true 2x and nothing else will do: an earlier pass capped them at 1700 to save
bytes and every mockup was visibly soft on a retina screen at 1.44x. Check the
ratio by measuring, not by looking:

```js
[...document.images].map(i => i.naturalWidth / i.getBoundingClientRect().width)
```

…and measure at the real container width, not in a narrow preview pane, or the
ratio flatters itself. `QUALITY=76` keeps the tallest (7913px) under 1.5MB.

**The motif row and the green chevron are vector, not a crop** — see
[§9.19](#919-a-render-region-that-overlaps-live-text-prints-it-twice).

**The greeked copy stays inside the images.** The mockups' body text is
"Carrot cake jelly beans…" in the artwork — the author's own placeholder. None
of it is repeated as live text.

### Fidelity rule

Same as the others: the artwork's palette is kept, and its colours are also its
content — the Colour Scheme section's seven swatches are live, and each hex is
both the swatch and its caption.

One substitution, and it is the only one:

**Both faces are stand-ins, and both were picked by rendering the export beside
the candidates rather than by name.** The artwork's own type page names Quiche
Display and Articulat CF; both are commercial and neither is installed.

| Artwork | Ours | Why |
| --- | --- | --- |
| Quiche Display | **Bodoni Moda** | The export's hairlines are very thin and its bowls perfectly circular. Prata was the first pick and is visibly heavier with bracketed serifs; Playfair is closer but still more traditional. Bodoni Moda matches the contrast and the circular `o`/`d`/`b`. |
| Articulat CF | **Figtree** | A wide geometric grotesque. Inter was the first pick and is narrower and more neutral. |

The type page *also* names Inter, but that is the face used **inside the
mockups**, not for the case study's commentary — a distinction worth keeping if
these are ever revisited.

**If the real fonts are available, self-host them and delete both stand-ins.**
They are licensed faces the author designed with, so the files may well exist;
`--n-display` and `--n-body` are the only two places to change.

### One thing the export would not give up

The text stream contains a 64pt heading, **"Prototype"**, positioned through a
nested form; the coordinates put it between the Events mockup and the Permanent
Collection one, and a render of that region shows no such heading anywhere.
Rather than place it by guess it is left out, and noted in `ngma.js` and in
[§15](#15-open-threads).

## 11e. The SMARTER case studies

Three pages (`smarter-station-navigator`, `smarter-sensor-library` and
`smarter-ehie-process-map`) sharing `.sm` ([§4.13](#413-smarter-case-studies-sm)).

### They are written, not transcribed

This is the one thing to understand before editing any of them. The other four
case studies are **extractions**: `tools/extract_case_study.py` pulls the copy
out of a finished Figma case-study frame, and §11b's fidelity rule then says
keep the artwork's colours, faces and measurements. There is no such frame for
SMARTER. The sources are the design work itself:

| Page | Source |
| --- | --- |
| Station Navigator | **`art/smarter-nav/`**, in this repository: six sheets, copied in from Urvi's design folder so a figure can be re-cropped without them |
| Sensor library | `~/Desktop/UU/01 SMARTER Product/Design Screens/UPDATED UI SCREENSHOTS/High Fidelity Screens/` (Apr 2026, and the current set), plus `Instrument Tree/04 New Components.svg`, `Flows & IA/Information Architecture.pdf`, `02 User Testing/Testing Report.pdf` and the paper in `04 Papers & Writing/` |
| EHIE process map | `~/Desktop/UU/03 Aim 1 & Aim 4 Process Mapping/Aim 4/BPMN revised/`: nine BPMN files, the plain-language guide, the open-questions register |

Each is read together with the decision record in the design sessions those
folders came out of.

### Length is a constraint on the sensor library, not a target

Urvi, 2026-12-29: "the case study is verbose ... lighter on the words, more on
visual artifacts." The first pass ran 1,655 words of reader-facing sentences
across eleven sections, against 600 to 900 for a portfolio page. It now runs
about 1,210, a 27% cut, with three diagrams added.

The cut was made in this order, and the order matters if it is ever done
again:

1. **Move a claim into something visible.** The three diagrams in §4.13
   each took a paragraph out, and each says its claim better than the
   paragraph did.
2. **Drop the second lede paragraph** wherever it only elaborated the first.
   This is the single biggest change to how the page feels, because it halves
   the block of text under a heading.
3. **Cut card bodies to one clause.** A card is scanned, not read.
4. **Then, and only then, tighten sentences.**

Nothing true was dropped to reach the count, and no figure moved. If a future
pass needs more room, take it from §10, which is the longest section and
the one with no findings in it yet.

**The intake form has no screenshot.** Urvi, same day: "we dont need
screenshots of the whole form." A full-page capture of a long form shows a
long form, and §06 is about three decisions taken inside it, which are in
the text. `intake` is still in `smarterLibArt.js` and on disk; it is the one
figure on the page that was removed rather than never made.

### The sensor library runs the whole process, in order

Urvi's brief on 2026-12-29: the study must show the process and the role
**from formulating formal user requirements out of previously conducted
research, through information architecture, design, testing, redesign, and
the public demo at a conference**, with the testing numbers and the real
impact. Before that rewrite the page opened at the design and closed on open
questions, so four of the six stages were not on it at all.

The eleven sections are that arc. **They are not reorderable**, and §09 only
reads as a redesign because §08 sits directly above it:

| § | Stage | What it rests on |
| --- | --- | --- |
| 01 | The problem | The paper's introduction: metadata scattered across manufacturer sites, datasheets and peer networks |
| 02 | Requirements | Nelson et al., six interviews 7–26 Feb 2025, HITREF content analysis, eight role types. **Not Urvi's study.** Urvi turned it into requirements and a flow per role, which is what the section claims and all it claims |
| 03 | Information architecture | `Information Architecture.pdf`, the five metadata domains, the browse taxonomy in the expert-panel UI doc |
| 04–07 | Design and handover | The high-fidelity screens and the component sheet |
| 08 | Testing | `Testing Report.pdf` |
| 09 | Redesign | The Apr 2026 screens, confirmed by Urvi as the fix |
| 10 | Public demo | ASIC 2026, 5 May 2026, Los Angeles |
| 11 | Impact | Urvi, 2026-12-29: built, internal use only |

**SUS is 90.4, not 90.0.** The AMIA abstract says 90.0; the testing report's
per-participant scores are 90, 100, 85, 90, 92.5 and 85, whose mean is 90.4.
The measured figure wins over the rounded one in the draft.

**§09 is a real before and after, and the evidence is on disk.** The version
the panel tested is `02 User Testing/UI Documentation for Expert Panel
Meeting.pdf`, an annotated walkthrough. It contains no Community tab, no
Contribute control, no Sensor Component field and no Derived / Calculated
label. All four are in the Apr 2026 screens, and each answers a numbered
finding in the testing report. Check that document before adding anything
else to §09's list of changes.

**Tooltips are not in §09.** Panelists asked for in-context definitions and
there is no tooltip artefact in the design folder, so that stays in §11 as
still open. The paper's future-work line agrees.

**The ASIC interviews have no findings yet.** `SMARTER_Interview_Notes.xlsx`
is still the empty template, so §10 gives the method and says plainly that
the analysis is not in. Do not fill it from the panel round: different
population, different questions.

**The panelists stay anonymous.** They are named in the test folder and they
are senior people in the field. Urvi's instruction (2026-12-29) is P5 to P10,
the same rule the EHIE page follows.

**The Desktop paths above have moved once already.** They used to read
`Desktop/High Fidelity Screens/…`, and the folder was reorganised, which broke
every region spec that pointed at it and left the Station Navigator's figures
un-rerenderable until the sheets were copied into `art/`. The two rows that are
still Desktop paths have the same problem waiting for them; copy those sheets
in too the next time either page's figures are touched, and point
`tools/smarter-lib-regions.json` and `tools/smarter-lib-png-regions.json` at
the copies.

### The voice is the Guide's

Urvi's note on 2026-09-25 was that the SMARTER copy read contextless, rigid and
inorganic, and to match the tone of the Guide case studies instead. What that
means in practice, taken off `guide1.js`:

- **Context before decisions.** Say what SMARTER is and who uses it before
  naming its parts. The earlier copy opened on "SMARTER catalogues
  environmental sensors" and went straight into hierarchy; it now says who
  turns up at the page and what they are trying to decide.
- **First person, active.** "A dropdown version came first and did not survive
  review", not "a dropdown was built and rejected". The Guide uses "we" because
  it was a team; these use "I" for design decisions and name the team where the
  record shows one.
- **Never at Urvi's own expense.** This is Urvi's instruction (2026-09-26), on a
  pull quote calling a Grade A SUS score "the least useful number I got that
  day": *"dont be negative and say least useful, you're forcing it. remove such
  connotations from everywhere in all three case studies."* Self-deprecation
  reads as forced, and on a portfolio it argues against the work. A section
  head leads with what the work achieved, so "Two rounds in the lab, and a
  Grade A from the panel" rather than "a number I did not entirely trust", and
  "Three tasks at 100%, and one the testing sent back" rather than "one that
  nobody completed". The **findings stay exactly as measured**, including the
  0% on Contribute: honesty about a result is not negativity, and the rule is
  about how Urvi's own judgement is framed, not about softening data. Watch for
  the tell, which is a clause added only to undercut the sentence before it
  ("which sounds like an excuse and is not", "the least comfortable part of the
  whole thing").
- **Emphasis lives in the data**, as `{ em }` runs that `rich.jsx` turns into
  markup, exactly as the Guide files do it. Bold italic in running prose, bold
  inside a card. One level only.
- **A little warmth is allowed.** The Guide's own copy has jokes in it. "I
  liked it for about a day" is in range; a spec sheet's register is not.
- **No aphorisms standing in for explanation.** "Folding is housekeeping" meant
  nothing to a reader who had not seen the component, and "states live in the
  component name, not in a sheet of near-copies" is a sentence that only parses
  once you already know the answer. Say the thing, then say why it matters.
- **Simple, efficient, clear. Never clever.** This supersedes an earlier rule
  here that asked each section to open with a scene rather than an assertion.
  That rule produced exactly what Urvi then rejected (2026-09-26): *"this kind
  of forced narrative is making the case study weak. dont try to be different
  for the sake of it, it can just be simple, efficient and clear."* The EHIE
  hero was the example, reading "a team who all knew how the work went, and no
  two of them the same way. Nine diagrams so they could finally **disagree
  about the same thing**."

  Four habits to cut on sight, all of them from that earlier rule:

  - **The paradox.** "Disagree about the same thing", "the same failure wearing
    different clothes", "a map of a system that does not exist". An inversion
    is a decoration; say the thing.
  - **The scene-setting opener.** "So I stopped treating...", "Then I
    remembered who had to read them", "Somewhere around the third round of
    screens it stopped being a drawing problem". Sentences that walk up to the
    point instead of making it. Start at the point.
  - **The aside about my own process.** "That rule had a cost I had not
    expected", "I liked it for about a day", "drawn as a loop because that is
    honestly what it is". The reader is here for the work.
  - **The dramatic stake.** "Get it wrong and the team finds out eighteen months
    later, in the data." State the consequence plainly or leave it out.
  - **"X instead of Y", "X rather than Y", "not X but Y".** Urvi, 2026-12-29,
    on *"a flow per role gave the team where the library sits in someone's
    week to argue about instead of a feature list"*: *"language like this
    reads very much like AI. resolve this langiuage, do not say this instead
    of that, this rather than that, just write in simple articulate
    language."* The construction defines a thing by what it is not, so the
    reader carries the rejected alternative through the sentence for nothing.
    Twenty of them came out of the three studies in one pass, which is how
    visible the pattern was once counted. Say what it is and stop. Where the
    contrast genuinely earns its place, split it and let the second sentence
    land: "The panel answers with the station's own parts. No empty state." 

  Warmth is still allowed and context still comes before decisions. What is not
  allowed is a sentence whose job is to sound good. **If a line would survive
  being said flatly to a colleague, keep it; if it only works as writing, cut
  it.** Lead with the result, as ever.

### The fidelity rule, restated for written copy

Because the copy is authored, "fidelity" cannot mean transcription. It means:

**Every fact on these pages comes from a sheet or from the record.** A token, a
measurement, a rejected option, a heuristic cited, a question escalated: each
is traceable. Nothing is added to round out a story.

**No invented figures, anywhere, and only one of the three has earned real
ones.** The sensor library went through three rounds of user testing (the
internal team, a six-person expert panel with SUS, then sensor manufacturers
interviewed at a conference booth), plus a separate internal round on the
intake form. So that study carries a `metrics` row on its work card and two
sections of results, and every number in them is transcribed from the research
rather than rounded or improved. **The 0% on the Contribute task is real and
stays**: it is the finding that mattered most, and softening it would be the
one edit that makes the page dishonest.

The navigation and EHIE studies have had no user testing, so their cards carry
**no `metrics` key** and their closing sections say so on the page. Do not give
them figures until the testing exists. The other numbers on all three pages
measure the *build* (90 sensors, nine diagrams, a 48px row) and say so.

**Gaps are marked, not filled.** Anything that cannot be sourced gets a
`TODO (Urvi)` note at the top of the data file rather than a plausible guess.
The role, team and duration were carried that way until Urvi supplied them on
2026-09-25 (lead product designer, plus some PM work on the SMARTER product
side, a team of seven, four months each). Those values come from Urvi and are
not derivable from this repo, so do not reconcile them against anything in it.
What is still open is the absence of user testing, which is why no work card
carries `metrics`.

### Two rules the EHIE page has that the others do not

**Never say "transcript", and vary what you do say.** The 6 and 20 August
meetings exist in this repo's working notes as transcript files, but to
everyone who was there they were workshops: people at a whiteboard arguing
about how a study should run. The page is written from the human side of that,
and it uses the words that side would use, which are not all the same word.
Across the three pages: workshops, whiteboarding sessions, working sessions,
the room, standing at a whiteboard, back to the drawing board, walking a
colleague through it, sitting with a researcher. Repeating one phrase eight
times is the tell that a writer is find-and-replacing rather than
remembering. Urvi's notes, 2026-09-25.

It generalises: no word on any of these pages should name the source material a
writer read instead of the work actually done.

**No names.** That work involved a real disagreement with real colleagues, and
the resolution of it is on the page. Everyone is referred to by role, and dates
are used where a name would otherwise be needed. This mirrors the rule Urvi set
on the deliverables themselves, where callouts cite dates and never people. It
is why §06 reads as a method rather than as a verdict.

### Artwork

Two kinds, and they are made differently.

**Urvi's own licensed sets**: the fifteen icons and the three hero
illustrations in `src/assets/smarter/`, mapped in `smarterArt.js`. They come
from `Desktop/UU/CLAUDE PROTOTYPE/jehq/ICON SVGS/`, supplied 2026-09-25: the
icons are Streamline Freehand, the same hand-drawn family the Guide case
studies use, and the illustrations are that set's own ILLUSTRATIONS folder.

An earlier version of this block held icons I drew to match. They were close
but not the real thing, and there is no reason to imitate a set Urvi owns. **If
a slot needs a new icon, take it from that folder rather than drawing one.**
`smarterArt.js` records which source file fills each slot, so the mapping
survives a re-copy.

**Both sets came off the pages on 2026-12-29, and that rule with them.** The
icons now come from the locked set in [§13.14](#1314-the-case-study-icons), so
look there first for a new slot, and the hero shows the project's mark (§4.13).
The old files are kept, but nothing imports them and `smarterArt.js` is gone.

Both sets ship as monochrome `fill="black"`, and they render through an `<img>`
which cannot reach `currentColor`, so **colour is baked in on copy**: icons
become Orange `#DC6B01`, illustrations Primary Dark `#0F1419`. If the palette
changes, re-copy from source with the new values. A name missing from the
`icons` map renders nothing at all, silently, and that has happened once.

A section's icon is chosen in the page component, never in the data file, for
the same reason a work card's mark is looked up in `Mark.jsx` rather than
stored in `projects.js`: an icon is markup, not copy.

**Rendered from a real deliverable**: everything else. Two pipelines, and
[§9.20](#920-a-live-text-svg-in-an-img-loses-the-pages-webfonts) explains why
there are two:

| Tool | Spec | For |
| --- | --- | --- |
| `tools/render_svg_sheets.mjs` | `tools/smarter-nav-regions.json`, `smarter-lib-regions.json`, `smarter-ehie-regions.json` | The live-text Figma sheets and the BPMN exports |
| `tools/crop_png_shots.mjs` | `tools/smarter-lib-png-regions.json` | The high-fidelity design PNGs |

`tools/svg_group_boxes.py` prints an approximate bounding box per top-level
`<g id>` of a sheet, which is how the crop boxes were written rather than
eyeballed off a render. The boxes it prints are approximate because it ignores
path data, so pad every one before using it.

**The plain-language guide is shown only at its opening.** Its diagram panes
pan and zoom on interaction and render empty in a headless capture, so a shot
of one of its diagram sections would be a picture of an empty box. The diagrams
themselves are on the page at full fidelity as the `d00`–`d08` renders, and the
guide's side-by-side layout is described in the copy instead.

### Copy departures worth knowing

- The navigation study's §02 list and the sheet below it **share their
  numbering**. Reordering one without the other breaks both.
- The library study's §04 caption says out loud that the comparison screen's
  cells read "Value" because it is the grid's specification rather than a
  filled export. Saying so is better than cropping around it.

---

## 11g. The campus case study

One page, `navigating-campus-spaces`. Built from `.sm`
([§4.13](#413-smarter-case-studies-sm)) rather than from `.cs` or `.g`, plus
four pieces of its own in `campusParts.jsx` under a `c-` prefix.

### It is an extraction, like §11b's four and unlike §11e's three

The whole of it comes out of one file: Urvi's Figma export
`Space Exploration.pdf`, a single frame **1805 x 25993pt**. So §11b's fidelity
rule applies to the content and the order, and **not** to the look. The export
is set in its own faces at its own colours; this site has four faces
([§2.2](#22-type)) and one palette ([§2.1](#21-colour)), and a fifth face is a
hard rule, not a preference. The page reproduces what the document says, in
this site's voice and type.

`pdftotext` is useless on it. Figma writes letter-spaced runs as separate
glyph positions, so the export comes out as "N avigating ca m pus". It was
read visually instead, rendered at 72dpi and sliced into sixteen 1700px
bands.

### The eleven sections are the document's own order

Problem, method, interviews, personas, survey, physical model, visioning, then
the four concept sections. §08 to §11 only read as answers because §01 to §07
put the questions. Reordering them breaks that, the same way §09 of the sensor
library only reads as a redesign directly under §08.

### Whose work it was

Urvi was **Lead Researcher and Writer** on a team of six (two researchers, two
designers, two generalists). The interviews, the survey and the synthesis are
the first person. The wireframed concepts in §08 to §11 are the team's, so
they are "we". `process.steps` in `campus.js` is where the page says which is
which; do not collapse the two into one voice when editing.

### The four pieces that are not in the kit

Each exists because reusing something close would have misstated the data.
The note at the top of `campusParts.jsx` repeats this per component.

| Piece | Why not something existing |
| --- | --- |
| `Bars` | The survey's percentages are magnitudes out of a known denominator, so a bar is honest here. It is **not** honest in the sensor library, which is why that page uses `Specs` instead; see the note on `Specs` in `smarterParts.jsx` |
| `Lists` | "What makes a good space" against "what makes a bad space" is two lists. `Cards` would have turned each into a paragraph |
| `Insights` | A finding plus an attributed line from the transcript. `Probs` has no place for the quote; `Results` has one but drags a completion count in with it |
| `Personas` | Two long profiles with two sub-lists each. Nothing in the kit holds that shape |

`Bars` takes `of` to switch from a percentage to a count out of a stated
denominator. **It scales against the denominator, never against the largest
value in the set.** Scaling to the largest makes every chart's top bar full
width, which reads as "the most" and says nothing about how much.

`.c-insights` is subgrid, for the reason `.sm-probs` is (see the
"SMARTER problem cards line up" row in [§11](#11-changelog)): `margin-top:
auto` bottom-aligns the quote and leaves its TOP edge ragged across the row,
which fixes the wrong half. Only shared row tracks align both edges.

### Figures that are transcribed, not improved

64.2% and 66% keep their decimals because the export has them. The snack pie
labels three slices (41, 37, 11) beside a 4% unspecified and leaves a fourth
unlabelled; **the fourth is given no number**, because reading one off a pie
would be inventing it.

Four plain slips in the source are corrected silently: "UNDEGRAD", "Nospace",
"nagivage", "team team". Nothing else in the wording is changed. The persona
bios are rewritten only far enough to drop pronouns, per the repo's pronoun
rule; no fact in them moves.

### What the page does not claim

The export's overview lists "user testing" among the methods and the document
holds no testing section, so the page's `metas` list the methods it can show:
interviews, survey, affinity mapping, physical modelling, concept wireframes.
**If testing results exist, §05 or a new section is where they go.** Do not
add the word back without them.

### The artwork

Fourteen webp files in `src/assets/campus/`, each a region of the one PDF,
rendered at 144dpi with `pdftoppm -x -y -W -H` and converted with `cwebp`.
The crop coordinates are in page points at 72dpi and are doubled by the
script, which is in the scratchpad rather than the repo; re-cutting one means
re-running that crop at the same page coordinates. **Eyeballing a new region
desynchronises the artwork from the captions**, which name what is in each
panel left to right.

Two of the fourteen are redacted. See [§14c](#14c-the-testudo-redaction).

## 12. The landing-page directions that were not used

**Nothing in this section is in the codebase.** Four landing pages were built
before the symbol grid in [§13](#13-the-project-symbols), each parked on a
`/lab/*` route, and all four were deleted on 2026-12-29 at Urvi's instruction.
The code is in git history. What is kept here is what they taught, because the
lessons outlived the pages and two of them are rules now.

| Direction | What it was | Reference |
| --- | --- | --- |
| The pixel room | A living-room scene: four floating wall shelves, fourteen 64x64 objects in the Apollo 46 palette, and a figure who waved on hover | A Sharvari Marathe zine shelf, plus an Unsplash armchair illustration Urvi sent |
| The shelf strip | The same objects on one long bench, scrolled sideways | The same zine shelf |
| The scatter | The objects loose on white, no furniture | aryabhushan.com |
| The field | The objects extruded into 3D voxels by their own silhouette distance, lit and arranged around the name on one WebGL canvas | aryabhushan.com |

Older changelog rows below point at `§12.0`, `§12.7`, `§12.11`, `§12.13` and
other subsections that this condensation removed. Those rows are kept as the
record of what was built on the day; the sections they name are gone.

Deleting them took out `src/pages/Lab.jsx`, six components, `src/three/`,
three generated manifests, `src/voxels.json`, `tools/room/`, `tools/three/`,
`tools/pixel-art/`, three `public/` sprite folders, the `art:*` scripts, the
`three` / `@react-three/fiber` / `@react-three/drei` dependencies, Space
Grotesk, and about 880 lines of CSS. The Lab chunk was 984kB; the bundle is
now one 577kB file.

### 12.1 Render and look, every time

**This is a rule, and it is why the pixel work existed at all.** Two earlier
landing pages were rejected as looking AI-generated. The cause was not layout:
it was flat two-colour SVG diagrams written as text and never looked at.
**Artwork that is never rendered is reliably mediocre.** Every object in the
pixel set was drawn, rendered, inspected and corrected, usually several times.

Measure as well as look. The checks that caught real defects: a silhouette
must have no nubs, one-pixel strips or holes, and no single colour may cover
much more than half an object, because one dominant colour means the shading
never used its ramp.

### 12.2 Failure modes that raise no error

Kept because each cost real time and none of them throws. If pixel generation
is ever revived, these are the traps:

- **codixel's `rect` is `(x0, y0, x1, y1)` with an exclusive far edge,** not
  `(x, y, w, h)`. Read as width and height it draws small boxes in the wrong
  places.
- **`P.col` mis-parses hex strings.** `P.col('#e8c170')` returns `0xFF080000`.
  Build colours with `P.rgb`.
- **A duplicate `OBJ['name']` assignment.** The last wins, so edits to an
  earlier definition appear to do nothing.
- **Draw order is the whole silhouette.** Hair drawn after the torso becomes a
  cloak; sweets drawn after a rounded jar base spill out of the glass.

### 12.3 What the grid would not allow

One clear subject per object. Three nested dolls did not fit; two did. Below
about 9px half-width a curved profile stops surviving pixel rounding and reads
as a slab.

Everything had to be **front-on, on a common baseline.** A mixed set of
three-quarter and dead-on views reads as a mistake once the objects are lined
up, which is why a concertina document was abandoned: its folds only read at
an angle, and at an angle it broke the rule.

### 12.4 Why the whole direction came out

The objects themselves were never the problem. The scene around them was:
Urvi's verdict on the finished room was "this is all bad, none of it is good",
and specifically that the hand-animated wave "looks very AI". A bitmap face
for the hover labels was tried and made it worse, reading as game UI rather
than as a designer's portfolio.

The replacement went the other way entirely: twelve abstract marks Urvi drew
in Figma, no scene, no colour, no characters. See
[§13](#13-the-project-symbols). **The lesson that carried across is §12.1**,
which is why the marks were measured against that export rather than eyeballed.

## 13. The project symbols

Twelve flat geometric marks, one per project, for a landing page in the manner
of [matthaeusjandl.com](https://www.matthaeusjandl.com): a grid of symbols
above a very large name, with the bio in the lower left. The composition is
borrowed. The marks are not: his are his own drawings, and ours had to be ours.

Generated, not hand-drawn. `tools/symbols/kit-v3.mjs` emits every SVG and a
contact sheet; `kit-v1.mjs` and `kit-v2.mjs` are frozen so the earlier
versions can be regenerated for comparison. Output is checked in at
`art/symbols/v1/`, `v2/` and `v3/`, with `v3.png` as the contact sheet.

### 13.1 The spec

| | |
| --- | --- |
| Artboard | 240 x 240, square, one per mark |
| Live area | 16..224. Nothing exceeds it |
| Construction grid | 8px |
| Wall | **14px**, everywhere, no exceptions |
| Minimum clearance | 14px between any two shapes, and for any counterform |
| Colour | `currentColor` only. No hex in the file |
| Legibility floor | **88px.** Verified at 88, 64 and 48 |

Colour is deliberately absent from the artwork so CSS owns the palette, the one
accent mark and every hover state. Changing which symbol is the accent is a
one-line change in CSS, not a redraw.

### 13.2 The kit is the only vocabulary

Five primitives, plus two that are the same primitive bent:

| Primitive | What it is |
| --- | --- |
| `disc` | filled circle |
| `ring` | annulus. With a thick wall it is also "a disc with a counterform" |
| `bar` | round-capped segment or polyline |
| `arc` | a bar bent along a circle |
| `spiral` | a bar bent along a growing radius |
| `wedge` | annular sector |
| `petal` | a vesica between two radii, from two true circular arcs |
| `dashSeg` `dashArc` `dashCirc` | any of the above at **annotation weight**, 9 rather than 14 |

The module exports nothing else **on purpose**. The constraint is enforced by
the code rather than by discipline, because the first attempt at this set was
twelve bespoke outlines that shared a stroke weight and nothing else, and it
read as an icon font.

`around(count, r, fn)` places a builder at each vertex of an inscribed regular
n-gon. That is the mon drafting step: outer circle, inscribe the polygon, place
on its vertices.

### 13.3 Structure, not props

Each mark is **the structure of its project**, not an object from its story.
The rejected first list was a wrench, a filing cabinet, a ring binder and a
stack of books, which is office supplies and was dull before a line was drawn.

| Project | Structure |
| --- | --- |
| Sensor Station Navigator | three levels, five modules |
| Sensor Library | a field, four pulled clear |
| Research Data Workflow | a fork: one settled, one open |
| Search for Guide | seven narrowed to one |
| Co-Design with Students with ADHD | five equals, no centre |
| Filling Cabinets to Fingertips | a stack compressed |
| PeacePath | a heading, and the path to it |
| Navigating Campus Spaces | a plan, and the way in |
| Employee Tool Use | one hub, unequal use |
| ElderEase | held from below |
| NGMA Mumbai | a rising spiral. **The accent mark** |
| Sugar Rush | a rosette, five-fold |

Urvi accepted on 2026-12-28 that a mark may need a hover to be understood.
That decision is what makes the abstraction possible; without it every mark
collapses back toward depiction.

### 13.4 What the mon research gave

Sources: Felicia Tabing, "Mathematics in Drafting Japanese Crest Designs",
Bridges 2018, and the crests themselves on Wikimedia Commons.

- **Odd folds.** Bilateral symmetry dominates mon; three- and five-fold come
  next; seven-, nine- and eleven-fold are rare. Tabing's stated reason is
  legibility: mon were printed at one to two inches, so a high fold count goes
  indistinct. That is the same constraint as our 88px floor. Every radial mark
  that was 6-fold in v1 is **5-fold** in v2.
- **Detail goes in the gaps.** The Kusuda mon sets kite-shaped swords between
  its five petals. Interstitial elements add density without touching the
  silhouette. This is the single most useful device.
- **Terminals are events.** Arms end in lobes and discs.
- **One more level of nesting.** A ring holds a field; a field holds a cell; a
  cell holds a counterform.
- **A small punched disc dead centre**, over and over.
- **Containment.** A bold outer ring, on some marks and not all: branch
  families marked themselves by ringing the parent crest.

### 13.5 The dashed layer

The case study pages run on dashed line: dashed card borders, a loose dashed
meander around every spot illustration, dashed axes on the positioning matrix.
v3 borrows it as a **secondary layer**, at stroke 9 against the 14 wall, so it
reads as annotation beneath the mark rather than as part of it.

Dash counts are computed from each path's own length, so a dashed circle
closes without a seam and no path ends on a half dash.

**Four of the twelve carry it**, which is the point: an easter egg found on a
second look, not a tic applied to everything.

| Mark | The dashed element | What it says |
| --- | --- | --- |
| Employee Tool Use | containment circle | the bounds of the toolset |
| PeacePath | a heading escaping through the gap | where the path leads |
| Search for Guide | two sieves between the rows | each narrowing is a filter |
| ElderEase | a dome over the cradle | held, and watched over |

Two dashes read as debris rather than as a line. PeacePath's heading needed
three before it stopped looking like a stray mark.

### 13.6 v1 to v2 to v3

v2 is v1 with roughly a fifth more incident and **no silhouette made more
complex**. Three v2 changes were regressions caught by rendering and reverted
or redone:

- The library's four shortlisted items were punched in place and vanished into
  the field. They are now pulled clear of it, so there is a figure and a
  ground.
- The search funnel graded disc sizes within each row. Far too subtle. It is
  7 → 3 → 1 now, all odd.
- The process map's two terminals both became rings, losing the settled versus
  open contrast. The settled branch is a solid disc again.

**v3** keeps v2's construction and changes four things:

- **Co-design's five members are open rings**, not punched discs. The links had
  to be redrawn edge to edge: a centre-to-centre bar crosses the empty middle
  of a hollow ring and reads as a mistake.
- **NGMA reverts to v1**, the bare spiral. The v2 containment ring is gone.
- **Employee Tool Use reverts to v1's six unequal spokes**, scaled down about a
  fifth to clear a dotted containment circle.
- **The dashed layer**, §13.5.

### 13.7 Failure modes that do not raise an error

**A knockout may never extend past its parent.** With `fill-rule="evenodd"`,
the region of a cut-out lying outside the shape it cuts has a crossing count of
one and paints **solid**. An open jaw cut as a capsule knocked out of a disc
grows a spike where the capsule leaves the disc. Where a cut has to reach the
edge, trace the whole silhouette as one outline. Cost: three rebuilds of a mark
that no longer exists. See `tools/symbols/wrench.mjs`.

**Convex and concave arcs on one outline take opposite sweep flags.** A slot
floor traced with the same sweep as the outline's convex arcs bulges the wrong
way and leaves a hook. Only visible above 2x zoom.

**`P.trim`-style auto-cropping breaks a set.** Not applicable here because
every artboard is fixed at 240, which is why it is fixed.

**Screenshots at one size prove nothing.** Six of the twelve first-pass marks
looked acceptable at 190px and failed at 88. Always render the strip.

### 13.8 The landing page

`src/components/Marks.jsx` + the THE MARKS and NAV — SPREAD VARIANT blocks in
`global.css`, with the copy and the symbol-to-project mapping in
`content.marks`. It is the whole landing page: `src/pages/Home.jsx` is a
`.landing` wrapper round `<Nav inset spread />` and `<Marks />`, then the work
section, and nothing else.

**It is built to Urvi's own Figma frame**, not to the reference site. The
first pass followed matthaeusjandl.com's measured geometry; Urvi then redrew
the page in Figma and sent the frame's SVG export, 1900 x 894, on 2026-12-28.
That export is the spec now, and [§13.10](#1310-the-figma-frame) records how
every number below was read out of it. The reference's numbers are gone from
this section because they are no longer what the page is built to.

**The frame was tightened later the same day.** Urvi asked to "increase the
density" and pointed at `Landing · 1903`, a second frame in the same file.
It is not a redraw, it is the same page pulled in: the marks a little
bigger, the rows closer, the intro column narrower so the grid and the name
start further left, and every vertical gap smaller. The right-hand column
below is what the build measures, and the deltas are called out where they
moved.

| | Frame | Here |
| --- | --- | --- |
| Board | 1900 x 894, one screen | `.landing` is `100svh - --banner-h` |
| Banner | `#8a4a7a`, y 0..44 | `.banner`, `--banner-h` |
| Ground | `#f5f5f5`, the full height | `.landing` + `.marks` + `.nav--spread` |
| Nav strip | y 44..94, logo at x 46, pill 70 x 28 r14 at x 1784 | `--m-pad` on `.nav--inset` is 46; pill is `6.8px 15.3px` at r14. **Equidistant, and on every page**: see below |
| Page margin | 64 | `--m-pad` on `.marks` |
| Intro column | **409** wide (was 480), gutter 40 | `--m-intro`, `--m-introgap`; ink reaches 470 against the frame's 470 |
| Measure | **1326** (x 513..1839), was 1252 | `--m-measure`, derived; the frame's grid starts at 511 |
| Symbol | ink **166** tall (was 158), each normalised | `--m-sym`, per-symbol viewBox |
| Row gap | **60** (was 74) | `.marks__rows` gap |
| Row 1 ink | y 100..267 | 99..265 |
| Row 2 ink | y 327..492 | 325..491 |
| Name | Clash Display 550, cap top 573 | cap top 572, size solved from the measure |
| Role line | Satoshi 700, 19.2/24, baseline 731 | same |
| Blurb | Satoshi 400, 19.2/24, baselines 773 and 797 | same |
| Foot | 14px, baseline 852 | same |
| Ink | `#000000` | `--m-ink` |
| Hover colour | one of five, per mark | `--m-hot-*`, see below |

**The grey runs to the bottom edge.** The first build left a white band under
the foot. Urvi drew a red line through it: there is no white on this page
below the banner. The frame confirms it, with the ground rect spanning y 44
to 894. The ground itself is **`#f5f5f5`**, which Urvi set on 2026-12-28; the
frame was drawn at `#f2f2f2` and the lighter value supersedes it. The notice
bar came down the same day ([§4.14](#414-site-notice---banner)), so the
ground now runs the full height of the screen rather than starting at 44.

#### The nav is the site's, and its gaps are equal

Two changes on 2026-12-29, both Urvi's.

**One nav everywhere.** This spread nav was the landing page's variant and
every other page had a right-aligned cluster of small caps. `Nav` still
takes `spread`, and every caller passes it. The plain variant is still
styled and nothing renders it; it is the fallback if the spread nav ever
turns out not to work on a long page, not dead code to delete on sight. The
nav also lost its own `#f5f5f5` background, which `.landing` already paints
and which would band the top of every white page.

**Equidistant, which it could not be before.** `.nav` spread the logo and
the links box to the two ends, the box spread the four links inside itself,
and the logo-to-work gap was a separate `margin-left`. Those gaps depend on
how long the labels are, so no value for that margin could hold them equal.
`display: contents` on `.nav--spread .nav-links` drops the wrapper's box and
promotes the links to children of `.nav`, so one `space-between` across all
five gives one gap five times over. Measured at 1440: **270, 270, 270, 270**.

#### The name's colour follows the cursor

Each letter is its own span with one of the five tints. The letter under the
pointer takes its colour; the letters either side take 45% of theirs, which
is the spill, and it is what stops the effect reading as a flicker when the
cursor crosses the join between two letters.

**Nothing runs on a timer.** The build before this ran a wave along the word
on a loop, staggered by position. Urvi: *"this is like disco lights, that is
not what I want"* and *"the hover should follow cursor"*. A hover answers the
pointer; it does not perform.

The previous letter needs `:has()`, because CSS has no previous-sibling
combinator. Where that is unsupported the spill is one-sided, which is a
smaller failure than the effect not working at all. The heading carries
`aria-label` and the spans are `aria-hidden`, or a ten-span heading is read
out letter by letter.

#### Spare height goes above the grid

On a viewport taller than the 894 the frame was drawn at, the slack has to
land somewhere. It used to fall into the gap the foot's `margin-top: auto`
opened, which left the name floating over a band of nothing; Urvi drew a red
line through it on 2026-12-29. `.marks__rows` takes the `auto` now and the
foot's gap is fixed at 60, so the extra is air under the nav instead.
Measured at 1049 tall: 155px above the grid, the name still 60 off the foot.

**Colour is local to `.marks`**, declared on the block and never on `:root`,
exactly as `.cs`, `.g`, `.n` and `.sm` do with their own palettes. The tokens
and their roles are in [§2.1](#21-colour).

**Each mark has its own hover colour**, not one shared accent, after the
reference Urvi recorded on 2026-12-28. `tint` in `content.marks.items` names
it and a `.marks__item--<tint>` modifier resolves the name to a hex, so no
colour is written in the component. The variable is set on the item, which is
why it reaches the mark and leaves the foot links and the nav pill on the
block's own `--m-hot`.

Three things about the behaviour, all measured off the recording rather than
guessed. **Colour is the only thing that changes**: the hovered mark's ink
pixel count moves by under 1%, which is the cursor, so there is no scale and
no motion. The change is **immediate**, with no intermediate tone in frames
0.19s apart. And the mark **returns to black** when the cursor leaves; the
colour does not stick.

The reference also gives a few of its marks **two** colours at once, one for
the figure and one for a detail. That is not done here. Urvi's marks are
abstract and most are a single element; where they do have a second layer it
is the dashed easter egg ([§13.5](#135-the-dashed-layer)), which is the
obvious thing to tint if two tones are ever wanted.

**The hover names the discipline too.** The label's second line is the
project's `category` from `projects.js`, one of Product Design, UX Research or
Visual Design, read by slug rather than repeated in `content.js` so the two
cannot disagree. Urvi asked for it on 2026-12-28. As the work stands that puts
all six of row 1 under Product Design, the first four of row 2 under UX
Research and the last two under Visual Design, so the rows happen to group by
discipline; nothing enforces that and reordering `items` would break it.

**Geometry is inlined, not fetched.** `src/symbols.js` is a plain map of slug
to inner SVG markup. That is what lets `fill="currentColor"` drive the hover,
and it means no symbol path has to be resolved against `BASE_URL`, which
§7.2 and §9.4 both warn about.

**The Figma file is the source of the artwork now, not the kit.**
`tools/symbols/kit-v3.mjs` drew the marks from a primitive vocabulary and was
the source until 2026-12-28, when Urvi reworked all twelve by hand in Figma.
`tools/symbols/from-figma.mjs` (`npm run symbols:build`) reads the export at
`art/symbols/landing-marks-v4.svg` and writes **both** `src/symbols.js` and
`src/symbolInk.js`. kit-v3.mjs is kept for the history in
[§13.6](#136-v1-to-v2-to-v3); **do not run it**, it would overwrite the new
artwork with the old.

Each mark is emitted with its path data **exactly as Figma wrote it**, in the
export's own 1287 x 458 coordinates, and the mark's ink box becomes its
viewBox. Nothing is translated or scaled, so no arc can be rounded into a
different shape and the stroke widths Urvi set by hand survive untouched.
Four things are rewritten, and each has to be:

| In the export | Emitted as | Why |
| --- | --- | --- |
| `fill="black"` | dropped | the wrapper sets `fill="currentColor"`, which is what lets a mark take its hover colour; a literal black would pin it |
| `stroke="black"` | `currentColor` | same |
| `fill="white"` | `var(--m-paper, #f5f5f5)` | Figma knocks a stroke out from behind a node by painting white over it. White on the grey ground reads as a pale blob, and on hover it would stay white while the mark went colour |
| a stroked path with no `fill` | `fill="none"` added | in the export it inherits `none` from the root `<svg>`; inside our wrapper it would inherit `currentColor` and flood solid |

**Every mark is normalised to the same ink height, not the same box.** The
twelve share a 240 x 240 grid but do not fill it equally: station-navigator's
ink is 208 across, filling-cabinets' is 194 x 203, elderease's is 179 x 171.
Rendered at one cell size they came out at visibly different weights and the
grid read as ragged. `from-figma.mjs` measures each mark's own ink box into
`src/symbolInk.js`; `Marks.jsx` uses that box as the symbol's `viewBox` and
gives every `<svg>` the same height. **The measurement needs a browser**, see
§13.10 for the two traps in it.

**The rows are `space-between`, not a grid.** Once the ink boxes have
different widths a six-column grid leaves the first and last marks short of
the margins. `space-between` puts column 1's ink on the left edge of the
measure and column 6's on the right, which is what the name is sized to match.
The cost is that the two rows' columns do not line up with each other: the
gaps come out 60.3 in row 1 and 54.5 in row 2, drifting up to 19px at column
4. They do not line up in the frame either (up to 16px), because the alignment
that carries the composition is the outer one.

**The name size is solved, not guessed.** "Urvi Varma" in Clash Display at
weight 550 draws **5.55em** of ink, measured in the browser. The measure
divided by that is the size whose ink exactly fills it, which comes out at
225.6px at a 1900 viewport against the frame's 224.1. Its left side bearing is
0.04em and its right is 0.0355em, and `.marks__nameText` carries both as
negative margins so that the **ink**, not the box, reaches both edges. All
four numbers are face-specific: re-measure them if the name or the face
changes. Weight 550 needs the **variable** cut, since the static instances
step by 100. The leading is 0.75 only because the name has no descenders.

**A plain `vw` value cannot work for any of this**, because the page margin is
a clamp and so the measure is not proportional to the viewport. An earlier
pass used `20.4vw`, right at 1900 and a sideways scroll on a 390px phone.

**The vertical is a chain of fixed gaps**, not a flexible stack, because the
frame's rhythm is what makes the page read as one screen. Solved at 1900 x 894
where `.marks` spans 94 to 894: 49 top, row 1 ink 143..301, 74, row 2 ink
375..533, 114, name box 647 with its cap top at 653 and its baseline at 803,
21, foot box 837..856 with its baseline at 852, 38 bottom. The 114 is the
frame's 120 less the 6px the name's leading puts above its cap line, and the
38 is its 42 less the 4px the foot's leading puts below its baseline. Both
offsets come from the faces' own metrics. `.marks__rows` carries
`margin-bottom: auto` so a taller viewport opens the one gap that can absorb
it, between the grid and the name.

**The copy is bottom-aligned with the name**, not set above the grid. The
area left of the marks, x 64..584 and y 143..533, is deliberately empty.
`.marks__intro` carries a `padding-bottom` whose only job is to trim its three
baselines onto the frame's, against the name's shared bottom edge.

**The blurb's line break is a measure, not a `<br>`.** The frame breaks it
after "public services". The role line above sets 479.9 wide in a 480 column
and the blurb's first line is 443; adding "and" takes it to 483. So anything
just under the column breaks it in the same place, and 98% leaves margin
either side. A `ch` measure does **not** work: 24ch of Satoshi is 253px, which
broke it into three lines.

**The nav's spread variant** is a modifier, so no other page is touched. Two
traps. The base `.nav-links a::after` **is the hover underline**, absolutely
positioned and 1px tall; setting only `content` on it drops the arrow out of
flow at the link's bottom-left. Every property it sets has to be undone. And
the pill has to be written `a.nav-pill`, not `.nav-pill`: the link rule is
(0,2,1) and otherwise wins, painting the label black on a black pill. The
pill carries no arrow: the three plain links do. Its label needs
`line-height: 1.2`, because the body's inherited leading made a 12px label a
16px line box, which put the pill at 29.6 and the whole nav strip at 51.6
against the frame's 28 and 50.

**The nav sits on 46 and the marks on 64.** That is the frame, not an
oversight: the logo's left edge is at 46 and the pill's right edge at 1854,
while the copy and the marks start at 64.

**The magnet.** Urvi asked for a magnetic pull from the landing into the work
below. It is CSS, no script: `scroll-snap-type: y proximity` on
`html:has(.landing)`, with `scroll-snap-align: start` and
`scroll-snap-stop: always` on `.landing` and on a zero-height `#work::before`.

**THE SNAP AREA IS A LINE ON THE SECTION'S TOP EDGE, NOT THE SECTION.** The
first build put it on `#work` itself under `mandatory`, reasoning that a snap
area taller than the viewport is "oversized" (CSS Scroll Snap §6.1) and so
cannot trap the scroll. That is true, and it is also why it did nothing: every
position where an oversized area covers the snapport is a valid snap position,
so one pixel into the work section you are already snapped and there is
nothing left to pull against. Measured on the running page at 1440 x 900, a
ten-tick scroll from the top landed at **1000** and stayed there, 100px past
the section's own top. Urvi, 2026-12-29: the work "should go up like a
magnetic effect and stick to the top, i dont want a plain scroll."

A zero-height `::before` cannot be oversized, so it has exactly one snap
position. It is absolutely positioned, so it adds no height and sits on the
border edge rather than after the section's padding.

**`scroll-snap-stop: always` is what makes it a magnet** rather than a
preference. Without it a snap is only consulted where a gesture happens to
end, so a trackpad flick with momentum behind it sails through the join and
the whole thing reads as an ordinary scroll. With it the scroll is required to
stop at the work section's top on the way down and the landing's on the way
up, however hard it was thrown.

**`proximity`, not `mandatory`, now that the area is small.** Under mandatory
a scroll must always come to rest on a snap position, and with the only
positions at 0 and the section's top the page could not be scrolled past its
own second screen at all. Proximity pulls near the join and leaves the rest of
the page alone, which is the behaviour the oversized area was there to buy.

Measured after the change at 1440 x 900: a ten-tick flick from the top stops
at exactly **900**, the section's top; a further flick runs free to the
document end at 1228; scrolling up returns to **0**. **This still breaks if a
footer is ever added after `#work` outside it**; move the sentinel to a
wrapper round both if that happens.

`.landing` also needs `scroll-margin-top: var(--banner-h)`, because the banner
is in the flow above it, so the landing's own top is at 44 rather than 0.
Without it the snap pulls the banner off screen the moment you touch the
wheel. Snapping is switched off entirely under `prefers-reduced-motion`.

**Type is Clash Display and Satoshi**, both from Fontshare, both free. They
were not chosen here: they were **identified** from the frame, see §13.10.
Two `<link>`s, one per family, because the Fontshare CSS API silently returns
only the **first** `f[]` family when several are passed in one request and the
rest fall back to Times. Loaded from the CDN rather than self-hosted: the ITF
Free Font Licence permits use and self-hosting but not redistribution, and
this repo is a public GitHub Pages source.

**Breakpoints.** Below 1100 the copy no longer fits beside the name, so the
block goes above the grid, the grid takes the full measure and the rows wrap;
the grid then carries `margin-top: auto` and `margin-bottom: auto` so it
centres in the slack rather than dumping it all above the foot. Below 620 the
rows go three up, which is where a mark would otherwise fall under the 88px
legibility floor ([§13.1](#131-the-spec)). Below 760 the nav drops back to the
default cluster, because five spread items do not fit a phone. On
`hover: none` every label is permanently on.

**The label is an overlay on desktop and in flow below 1100.** Above 1100 it
is absolutely positioned under the mark, so revealing it reflows nothing and
no row jumps under the cursor; the grid's 114px of bottom padding is what it
hangs into. Below 1100 it becomes an ordinary child of the cell. Nearly every
device that wide is touch, where the labels are on all the time, and an
out-of-flow label is invisible to the flex autos that centre the grid: when
the discipline line was added, the last row's labels sat 22px into the foot
at 390. In flow the cell reserves the room itself, so the collision cannot
happen at any height, and the row gaps can be a plain visual 28 rather than a
figure hand-fitted to the tallest label.

Measured at 1900, 1440, 1100, 820 and 390: no sideways scroll at any of them,
no content overflowing `.marks`, the landing exactly one viewport tall, no
label touching the row below it or the foot, and the mark never falling below
94px.

**Hero came off the landing page.** It carried the sparkle particle name, and
the marks block already ends in the name set large, so the two put Urvi's name
on the page twice at display size. `Hero.jsx` is untouched and still builds.
What left the landing page with it: the three-line headline, the sub, the
credential pills, the sparkle name and the scroll cue. `content.headline`,
`sub`, `eyebrow` and `credentials` are still in `content.js` and are now unused
on the landing page. To restore, put `<Hero />` back in `Home.jsx` and take
the name block out of `Marks.jsx`.

### 13.9 The Figma file

`tools/figma-marks/` is a Figma plugin that draws this page as editable
layers. It exists because the design has to be adjustable by hand, and pasting
an SVG into Figma gives one flat group: no layout, no styles, no editable
text.

**What it draws.** Two artboards, 1900 and 1440, each carrying the banner, the
spread nav and the marks block; a hover-state frame; and the palette as
swatches. Six paint styles (`marks/paper`, `marks/ink`, `marks/hot`,
`marks/rule`, `site/page`, `site/banner`) and six text styles.

**The numbers are measured, not derived.** `SPECS` in `code.js` holds two sets
of constants read off the running page at a 1900 and a 1440 viewport. The CSS
is fluid: the page margin, the gaps and the name are each a `clamp()` or a
fraction of the measure, so a value only means something paired with the width
it was taken at, and there is nothing to interpolate between the two. Change a
token that moves the layout and `SPECS` has to be re-measured by hand. The
sync script does not touch it.

**Three deliberate departures from the DOM.**

- The grid is two explicit rows of six, not one wrapping row. With
  space-between, six columns land on both margins at any cell size; a wrapping
  row only does that when the arithmetic comes out exact, and 6 x 201.625 +
  5 x 16 is exactly 1289.75, which is the worst case for a wrap rule.
- The marks are imported at each board's own cell size rather than placed as
  instances of one 240px master. Figma's SVG importer scales stroke weight and
  dash arrays; resizing afterwards does not, and these marks are mostly
  strokes of 14 to 30 units with four dashed elements on top (§13.5). The same
  reason the README says to resize a mark with the Scale tool, not a drag.
- `currentColor` means nothing to Figma, so it resolves to black on import and
  the hover becomes a separate frame rather than a state.

**The name and the bio get no text style.** Both are sized from the measure,
so they are a different size on each board and one style would describe
neither. Their values sit in `SPECS` beside the width they were measured at.
The two rules either side of the name are set to fill, so they absorb whatever
the name is changed to, which is `--m-name-fill` expressed as auto layout.

**Keeping it in step.** `node tools/figma-marks/sync-symbols.mjs` rewrites the
generated block in `code.js` from `src/symbols.js` and `src/content.js`. It
refuses to write a partial block: every item in `content.marks.items` must
name a symbol that exists, and there must be twelve of them. Run it after any
change to a mark or to landing-page copy, then re-run the plugin.
`tools/figma-marks/README.md` has the install steps and what to adjust first.

### 13.10 The Figma frame

**There are two exports, and they do different jobs.** The page frame below,
1900 x 894, is where the layout came from. A second export of just the twelve
marks, 1287 x 458, arrived later the same day and is the **artwork**: it lives
at `art/symbols/landing-marks-v4.svg` and `tools/symbols/from-figma.mjs`
builds `src/symbols.js` and `src/symbolInk.js` out of it
([§13.8](#138-the-landing-page)). The two agree, which is worth knowing:
the marks' ink heights read out of the artwork export, 159.8, 159.1, 163.7,
166.6, 156.7, 151.5, 157.4, 160.7, 158.1, 165.3, 168.3, 163.9, are the same
numbers the page frame gives, so the artwork can be dropped in without the
layout moving.

Urvi redrew the landing page in Figma and sent the frame's **SVG export**,
1900 x 894, on 2026-12-28. The export is the spec for [§13.8](#138-the-landing-page).
This section is how it was read, because the next person given a Figma export
will have the same problems.

**An SVG export has no type and no strokes in it.** Figma outlines everything:
every glyph and every stroke arrives as a filled path. Nothing says "Clash
Display 550" or "stroke-width 24". What it does give is exact coordinates, and
those are enough to recover both.

**Identifying the faces.** Ratios between a face's own features are intrinsic
to the face and independent of the size it is set at, so they fingerprint it.
Three were measured off the outlined name, `U` width over cap height, whole-name
ink over cap height, and x-height over cap height, then compared against every
candidate rendered in a browser at a known size:

| | `U`/cap | name/cap | x/cap |
| --- | --- | --- | --- |
| **Target (the export)** | **0.9388** | **8.274** | **0.7418** |
| Clash Display 500 | 0.9333 | 8.0815 | 0.7407 |
| Clash Display 600 | 0.9778 | 8.3704 | 0.7481 |
| Chillax 700 | 0.9044 | 8.1324 | 0.7426 |
| Syne 500 | 0.9154 | 7.8462 | 0.7692 |
| Figtree 500 | 0.7872 | 6.8652 | 0.7163 |

Clash Display brackets the target between 500 and 600. Solving on ink width
across the variable axis gives **550 at 224.1px**, which reproduces the
export's 1242.29px of ink to 0.1%. The same method on the body copy, comparing
line width over cap height, gives **Satoshi**: 32.108 against a target of
32.256 at 400, and 33.546 against 33.76 at 700, where Figtree is 4.4% out.
Both lines solve to **19.15px**. The apparent difference in their cap heights
is just Satoshi's weight-dependent cap, not two sizes.

Note what is **not** diagnostic: letter-spacing moves name-over-cap but leaves
`U`-over-cap alone, so a face that matches on one ratio and misses on the
other has been tracked, not misidentified.

**`document.fonts.check()` lies.** It returns true for faces that are not
loaded. The reliable test is to measure the same string in `"Family",
monospace` and then in plain `monospace` and compare the widths. Browsers also
only fetch the weights actually used on the page, so probe at the weight the
page sets.

**The symbols are not at one scale.** Each mark in the frame has been
hand-sized to roughly the same drawn height. Reading the stroke widths out of
the export shows the spread directly: 24.86, 23.67, 25.89, 17.70, 11.60,
10.93, 10.36, 10.13, 5.92, 4.93, where the source kit uses a handful of round
values. Dividing each mark's ink box in the export by its ink box in
`src/symbols.js` gives a per-symbol scale from 0.72 to 0.92, and the heights
that come out of it are 159.8, 159.1, 158.9, 158.1, 161.6, 158.5, 154.3,
156.1, 158.1, 156.5, 156.1, 157.8. That is one target of **158** with about
2px of hand wobble, which is what `--m-sym` is.

The gaps between adjacent ink boxes average 53.75 in row 1 and 53.64 in row 2,
near enough identical, which is what says the intent is space-between on the
ink rather than a column grid.

**Two traps in measuring a symbol's ink box.** `tools/symbols/from-figma.mjs`
hits both:

1. **`getBBox()` is fill geometry only.** Six of the twelve marks are stroked,
   at widths from 7 to 30, so their drawn extent is the geometry box grown by
   half the stroke. Every stroke in the kit is round-capped and round-joined,
   so half the width is the exact overhang on all four sides.
2. **`getBoundingClientRect()` on an SVG element does not include stroke in
   Chrome**, so it cannot be used instead. A first pass that did use it
   under-reported elderease's height by 18 units and its width not at all,
   which showed up as an impossible non-uniform scale against the export:
   0.9246 across and 1.0292 down. Any x and y scale that disagree by more than
   about 1% mean the measurement is wrong, not the drawing.

An earlier attempt to read the marks off a **pixel scan** of the rendered page
failed and is not worth repeating: the run-width filter needed to separate
marks from noise drops the dot-grid symbols entirely, so run indices stop
corresponding to symbol indices and the scales come out anywhere between 0.91
and 1.11. Exact path coordinates are the only reliable source.

**Reading it back.** Every number in §13.8's table was verified against the
running page in a browser at 1900 x 894 on 2026-12-28, by measuring the DOM
rather than by looking at a screenshot (§10). Baselines are not directly
measurable, so they come from the line box plus the face's own
`fontBoundingBoxAscent`, and ink edges from `actualBoundingBoxLeft/Right`,
both off a canvas set to the element's computed font. Everything landed: nav
strip 50 tall, both rows' ink at x 584..1836, row 1 at y 143..301, row 2 at
375..533, name cap top 653, role baseline 731, blurb baselines 773 and 797,
foot baseline 852.

### 13.11 Not done yet

- The landing page has never been seen **on a real device**, only in an
  emulated viewport at 1900, 1440, 1024, 600 and 390.
- The site notice is still `--accent` plum, which is loud against the
  `#f2f2f2` ground the landing page now uses. It was tuned against white.
- The landing page is grey and the work section below it is white, so there
  is a visible band edge at the fold.
- The nav's horizontal padding is 46px (`.nav--inset`) and the marks block's
  is 64px (`.marks`), so at 1900 the `UV` logo sits 18px outside the content
  margin that everything else lines up on. The reference puts its logo on the
  margin. The Figma file reproduces this rather than quietly correcting it.
- `content.headline`, `sub`, `eyebrow` and `credentials` are now unused on the
  landing page; see the note on Hero in §13.8. Either fold them into the marks
  block or accept that they live only on `/about`.
- There is no scroll cue any more, so the work section below the fold has
  nothing pointing at it but the nav.
- The NGMA spiral fills in below about 40px, so it is not usable as a favicon
  as drawn.
- The dashed elements begin to merge at 48px. They are clean at the 88px
  floor, but the dashed layer is the first thing to go if the grid ever has to
  render smaller.
- Employee Tool Use and Co-Design no longer rhyme: v3's dotted circle and open
  rings separate them. The open question is closed.
- Strokes are not expanded to filled paths. Harmless while the files are
  generated, but anyone hand-editing one must not rescale it.

### 13.12 The hover, and the scrawl on the nav

> **REUSING THE SCRAWL ON A NEW ELEMENT (added 2026-12-29, when the work
> filters took it).** Two numbers have to be re-derived, and only one of them
> is obvious.
>
> 1. **The pen width is a ratio of the element's HEIGHT, not a constant.**
>    The nav link is 28px and takes 18px, so the ratio is **0.643**. A 39px
>    filter pill therefore takes **25px**. Copying 18px across would have
>    left the pill looking half-inked.
> 2. **The lane spread is set by the WIDEST element that uses it.** This is
>    the one that bites. `vector-effect: non-scaling-stroke` holds the pen at
>    a width in screen pixels while `preserveAspectRatio="none"` stretches
>    the box, so the eleven lanes spread apart as an element widens and the
>    pen does not spread with them. Coverage is worst at the widest element,
>    never the average. Widest pill is "Product Design" at 173px: a 15.7px
>    lane pitch against a 25px pen still overlaps 1.6x, so it stays solid.
>    The nav's widest is 114px at 1.7x. **Past roughly 275px the lanes gap**,
>    and the fix is more lanes from `tools/scrawl/gen.mjs`, not a fatter pen,
>    which would only round the ends over.
>
> The label inverts by `mix-blend-mode: difference` on a white span, never by
> a second colour transition timed to match. The blend tracks the ink at
> every frame for free; a timed transition has to be kept in step by hand and
> drifts the moment the duration changes. The element must not become a
> stacking context, or the blend sees transparency instead of the page.


Two different things, built six months of passes apart, and the rule that
governs one is wrong for the other.

#### The marks' hover changes colour and nothing else

It changes at once, over 140ms. `Mark.jsx` draws the symbol once, `color`
carries the tint, and the five `--m-hot-*` tokens are the only place a hover
colour is written. That is the whole behaviour, and five builds that tried to
make it scratchy came out.

| | What it did |
| --- | --- |
| Hatch, tile 26 / weight 4.6 | Cut the dotted marks (Search for Guide, Sensor Library) to crumbs. |
| Hatch, 34 / 7.5 | Visible as scribble, but the page showed between the strokes. |
| Hatch, 34 / 18 opaque | Past the gap threshold, so solid. The scribble vanished entirely. |
| Hatch, 34 / 13 + wash | Strokes read, but over a pale rectangle rather than the page. |
| Hatch, two translucent crossing families | Readable as marker strokes. Still the wrong idea. |
| Masked marker stroke | Right in principle. Did not run for Urvi, and came out on 2026-12-28. |

The first five were the same mistake: trying to make the *finished* state look
scratchy. A hatch cannot be both visible as strokes and gapless. Urvi's
recording of the two26.studio nav pill is what showed it. Measured frame by
frame, sampling orange pixels at 20fps: **first ink at 1.05s, solid at 1.35s.**
The scribble is the way the colour arrives, not a texture that stays.

**Two numbers govern a scribble over LINE ART, and neither is guessable.**

*Stroke over lane spacing must stay under 1.* At 0.86 each direction leaves
gaps about a seventh of a lane wide for the next to fill. Above 1 the first
direction closes behind itself, the other three have nothing to do, and the
whole thing reads as a wipe. Two builds died on this.

*Coverage is measured against the ink, not the ink box.* A mark is line work:
a ring 11 units thick inside a 160-unit box. A stroke wide enough to cover the
box swallows that ring in two passes, so a box test passes while the scribble
reads as a wipe, and a stroke thin enough to read leaves specks the box test
cannot see. Three wrong answers came from checking the box.

> **Correction, 2026-12-29.** This section used to say the sixth build "is in
> git." **It is not.** `src/scrawl.js`, `tools/scrawl/`, `src/scribble.js` and
> `ScribbleDefs.jsx` were all created and deleted between commits, so they
> were never committed and `git log --diff-filter=D` finds nothing. The table
> and the two numbers above are the only record. Do not promise a reader that
> code is recoverable without checking that it is.

#### The nav's hover IS a scrawl, since 2026-12-29

Urvi asked for the scratch animation back, in black, on the header's three
plain links. That is the reference's own case: the recording measured above is
a **nav pill**, not a mark. `src/scrawl.js` holds the path, `.nav-scrawl`
holds the paint, `Nav.jsx` puts one SVG behind each plain link's label.

**The reference was read, not guessed at.** The first build worked from the
recording alone and got the construction wrong. Opening two26.studio and
inspecting its own `.stroke-fill` markup settled three things in a minute
that frame-counting never would have:

| | two26 | Why it matters |
| --- | --- | --- |
| Path | six **tall loops** marching left to right | Not horizontal traverses |
| Stroke | `24` on a 36-unit box, so **0.65 of the link's height** | One lane alone nearly fills the pill |
| End state | a **solid** pill, edge to edge | No ground shows through at rest-after-hover |

The first build was five horizontal traverses at an 8px stroke, about a
quarter of the height. It rendered as a pointed lozenge with bare corners and
white slashes through it, which is what Urvi saw. Two separate things were
wrong: **horizontal lanes cannot fill the ends of a pill**, however many you
add, because the pill's curve cuts them short, and **a stroke a quarter of
the height cannot close the gaps** between them.

| | Value | Why |
| --- | --- | --- |
| Path | 11 leaning near-vertical lanes on a 100 x 36 box | A vertical lane covers the full height wherever it lands, the ends included |
| Lean | 0.55 of the lane spacing | What makes the ink arrive **diagonally**: mid-draw the leading edge is a slant, not a straight wipe |
| Overshoot | turns at y -12 and 48, ends at x -12 and 112 | Every turn falls outside the box, so no cap shows as a taper |
| `pathLength` | `100` | Renames the path's length, so the dash array is a percentage and survives any edit to `d` |
| Stroke | `0` to `18px`, `non-scaling-stroke` | **The pen fattens as it travels.** See below; this is the difference between a scratch and a wipe |
| Draw | `stroke-dashoffset` 100 to 0 over **500ms** | What the reference actually takes, observed |
| Ease | `cubic-bezier(0.45, 0, 0.55, 1)` | Quadratic in-out, which is what the reference measures as |

**THE PEN STARTS AT NOTHING. This is the one thing the recording could not
show, and without it everything else is still a wipe.** A build with the
right path, the right stroke and a solid end state still drew as "the colour
coming in from the left", which is what Urvi said when it shipped. Watching
the reference's own `path` element through a `MutationObserver` during a real
hover gave the answer in one run:

| t | `stroke-width` | path drawn |
| --- | --- | --- |
| 16ms | **0px** | 0.9% |
| 264ms | **14px** | 56.9% |
| 481ms | **24px** | 99.8% |
| 498ms | 24px | 100% |

The width runs 0 to full on the same curve as the draw. Early on the ink is a
thin line you can read **as a line**, so the eye sees a pen moving across the
pill; only near the end does it thicken into fill. Hold the width constant
and the very first frame is already a fat blob, and from then on the only
thing changing is how much of the box is covered, which is the definition of
a wipe. Two of the numbers in this table are the design.

**The ease was read off the same run, not picked.** 0.9% drawn at 3% of the
time, 56.9% at 53%, 99.8% at 97%: that is `2t²` / `1-2(1-t)²` to within a
percent, a plain quadratic in-out. A snappier curve was tried first
(`0.33, 0, 0.2, 1`) and it is 83% done by the half-way point, so the pen
vanishes early and the back half is just ink thickening in place, which reads
as a wipe again even with the width ramp in.

**Eleven lanes is set by the widest link, not the narrowest.** The viewBox is
stretched per link and the stroke is not, so the lanes spread as the box gets
wider while the stroke stays 18px. Eleven keeps the spacing under the stroke
out to about 150px, which covers "photography" at 114px with room over. A
narrower link just overlaps more, which costs nothing.

**The geometry is generated, not hand-written and not copied.**
`tools/scrawl/gen.mjs` builds the path from six numbers and `node
tools/scrawl/gen.mjs` reprints it; `src/scrawl.js` carries the output. Edit
the parameters, not the path, or the two fall out of step.

**The marks' "under 1" rule does not transfer, and this is the trap.** That
rule exists because a mark is line art and a box-wide stroke swallows it. A
nav link is not line art; it is a solid box, and the reference fills it solid.
So here the ratio is deliberately far **above** 1 and one direction covers.
Carry either number across and you get the wrong answer in both directions.

**The label inverts itself.** It is painted white under
`mix-blend-mode: difference`, so against the page it resolves to near-black
and against the ink it resolves to white, tracking the stroke exactly as the
stroke is drawn. A timed colour change cannot do this: for the 300ms the ink
takes to cross, part of the label is still over the page, and any single
colour is wrong for one half or the other.

Two things this needs that are not obvious, both found by rendering:

1. **The link must carry the page's own ground as its background.** The blend
   works against the backdrop inside the link's stacking context. With no
   background that backdrop is transparent, difference against nothing leaves
   the label its own white, and all three links vanish into the page. `--bg`
   therefore moves with the page: it is `#f5f5f5` everywhere and `#ffffff`
   under `body:has(.about)`.
2. **The link must clip to its pill**, and it has a lot to clip now that the
   turns sit a third of the box outside it on every side. Without
   `overflow: hidden` the overshoot hangs out as loose ends.

**It also uncovered a bug that had been live for a day.** Below 760px the nav
is supposed to fall back to a right-aligned wrapping cluster, and that media
query sets `flex`, `gap`, `flex-wrap` and `justify-content` on `.nav-links`.
None of them had ever applied: above 760 `.nav-links` is `display: contents`
([§13.8](#138-the-landing-page--marks)) and the query never changed it back,
so the wrapper had no box and every property was ignored. The links were
squeezed as flex items of `.nav` and spilled their boxes, which nothing showed
until `overflow: hidden` clipped "photography" to "photograpl". The query now
restores `display: flex` and gives the links `flex: none`. At 375 nothing is
clipped and there is no horizontal scroll.

Also, and separately: **a mask id has to be unique per instance**, because a
mark can be on the page twice at once, in the landing grid and on a work card.


### 13.13 The scroll-to-top mark

Every case study carries its own symbol, bottom right, as the way back to the
top. Urvi asked for it on 2026-12-29: *"in each case study, add its
corresponding symbol, small floating right bottom as a scroll to top button,
with the same hover effect"*.

`src/components/ToTop.jsx`, mounted once in `src/pages/Project.jsx`, so all
seven case studies get it and none of them has to know about it. It draws the
same `Mark` component the landing grid and the work cards draw, which is the
point: a symbol now appears in three places on the site and there is still
only one copy of its geometry.

**The hover is not re-stated.** `.totop--<tint>` sets `--m-hot` on the same
lines as `.marks__item--<tint>`, and `.totop:hover .totop__mark` is appended
to the one hover-colour block. So the button cannot drift from the grid: a
change to the mark hover changes all three at once.

**No chrome.** No disc, no border, no shadow. Every other mark on the site
sits directly on the page, and giving this one a plate would make it the
odd one out. It reads over the full-bleed figures because they are light.

**It waits for 0.8 of a viewport.** Drawn from the top it would cover the
hero, which is the one screen already carrying the project's artwork, and
offer to scroll the reader to where they already are. While hidden it is
`visibility: hidden`, `tabIndex={-1}` and `aria-hidden`, so it is not a tab
stop nobody can see and it does not eat clicks on what is underneath.

**It is not drawn on a stub.** The button only mounts where a case study
exists; a stub is one screen and there is nothing to go back up to.

| Study | Symbol | Tint |
| --- | --- | --- |
| Station navigator | `station-navigator` | violet |
| Sensor library | `sensor-library` | green |
| EHIE process map | `process-map` | orange |
| Guide, both parts | `guide-search` | pink |
| Filling cabinets | `filling-cabinets` | green |
| NGMA | `ngma-staircase` | pink |

Guide's two parts share one mark, because the landing grid is twelve marks
and the parts are one project. `markFor` is asked for the project's slug
rather than the part's; its `-<number>` fallback would get there anyway, but
the project is the honest question.

### 13.14 The case-study icons

49 icons in the marks' hand, drawn to replace the mixed line icons in the case
studies. Urvi, 2026-12-29: *"the new icon set should match the language of
this. Thick, bold, slightly abstracted."* It took three rounds, and **v3 is
locked**: one drawing of each, picked icon by icon, and closed with *"Use all
A"* on the last four. Change one only when Urvi asks.

**24 of the 49 are on the site**, all on the three SMARTER pages (§4.13).
`tools/gen-smarter-marks.mjs` writes them into `smarterMarks.jsx` from
`art/icons/v3`, so run it after any change to a drawing. The guide and clinic
pages still use their old icons, 46 files, and `tools/icons/map.json` says
which drawing would replace each one.

**In Figma the set is one board, "Case-study icons", and it is final**: the
same 49, with no versions or options left on it. Urvi draws it by running the
plugin. Every earlier board is superseded and can be deleted.

**What makes one belong.** One solid mass, a dashed line, few holes, and an
object you can name. The first two rounds were cleverer and less clear, and
the ones Urvi sent back were the ones you had to work out. A dash means
something: what is unseen, not done yet, or moving. Separate shapes sit about
10 units apart on the 240 grid, because closer than 6.5 they fill in. Judge a
drawing at 34px, not at 240.

**Every dash is drawn, one short line at a time.** `stroke-dasharray` looks
different in Figma and in a browser, because Figma refits the pattern between
each pair of corners. Drawn dashes are the same in both.

| Path | What it is |
| --- | --- |
| `tools/icons/kit-v3.mjs` | draws the set into `art/icons/v3`. `kit-v1` and `kit-v2` are the earlier rounds, frozen |
| `tools/icons/map.json` | each icon's name, where it goes, and the old files it would replace |
| `tools/figma-icons/` | the Figma plugin. Its README has the steps |
| `tools/icons/from-figma.mjs` | turns edits saved from Figma back into SVG |
| `tools/icons/before-after.py` | the sheet of old against new |
| `art/icons/v3-not-picked/` | the B and C drawings of the last four |

Once edits come back from Figma, the Figma file is the source and the kit is
history, as happened with the marks (§13.8).


## 14b. The illustrations

The case studies carry 85 SVGs: big `art-*` scenes, small `icon-*` and
`stat-*` pictograms, and NGMA's motif sheets. They came from five different
sources at five different times, and until 2026-12-29 they carried **24
colours between them, with no two case studies sharing a palette**.

| | colours | what they were |
| --- | --- | --- |
| guide1 | 12 | yellow `#FFB61D`, dark green `#2D6A4F`, terracotta, violet, pure red |
| guide2 | 11 | another violet, a brown, a grey |
| tctd | 3 | teal-green `#2F6454`, rose, pure red |
| ngma | 4 | a third green, a second yellow, a second pink |
| smarter | 2 | near-black and orange |

Not one of them was a site colour. Urvi's ask was that the illustrations stay
where they are but move "into the flavour of the new logos and symbols",
which means collapsing those 24 onto the marks' own palette. They now use
**nine**: the eight in [§2.1](#21-colour) plus white.

### 14b.1 The mapping is by ROLE, not by hue

`tools/illus/recolour.mjs` holds it, `apply.mjs` rewrites the files in place,
and `sheet.mjs` renders before-and-after pairs so the result is judged by
looking. The grouping that matters is not "which hex is nearest" but "what
does this colour DO in the picture", and two places prove it:

- **Two greens, two roles.** `#2F6454` is tctd's *subject*: the cabinet, the
  building, the crowd. It goes to the palette green. `#2D6A4F` is Guide's
  *dashed blob behind the figure*. Mapped by hue it came out louder than the
  thing it sits behind, so it goes to `--illus-blush`. Same family, opposite
  jobs. `#068269` is the same blob in `art-scout`, the only file that uses it.
- **Two files break their own rule.** `guide1/mark-check.svg` and
  `guide2/icon-target.svg` use the blob green as their *subject*, a tick and
  a target. Sent to the background tint they all but vanish on a light
  ground, so `OVERRIDES` keeps them green. These are the only two places in
  85 files where colour alone gets the role wrong.

### 14b.2 The CSS had to move with the artwork

Recolouring the SVGs alone left every case study mismatched: its heading in
the old teal, its artwork in the new green. The per-study tokens carried the
same colours the illustrations did, so the three greens moved too —
`--cs-green`, `--g-green` and `--n-green` are all `#00a860` now, 12 uses
between them.

**The rest of the per-study colour has NOT moved**, and that is the open
piece. `--cs-coral`, `--g-coral`, `--g-plum`, `--g-slate`, `--n-navy`,
`--n-yellow`, `--n-rose`, `--sm-orange` and about sixty other off-palette
values are still in the stylesheet, and NGMA still has raster artwork in its
own teal. Those are text and layout colour rather than illustration, so they
are a bigger decision than this one.

### 14b.3 Marks inside the illustrations

Tried and **not** shipped. A scatter of marks around an illustration reads as
stickers stuck onto it; Urvi's word was "be tasteful". The restrained version
is one mark that *belongs*: several of these scenes already draw abstract dot
patterns inside their dashboard panels, so a real project mark can be the
thing on the screen, at the scale the panel would show it. The preview is in
`art/illus/`. It needs doing per illustration by hand, so it waits on a
decision about which studies get it.

---

## 14c. The Testudo redaction

Three of the screenshots in `Space Exploration.pdf` are captures of a **live
student record** in UMD's Testudo registration portal. They showed a student's
name in two places, their UID, and their residency classification for tuition
purposes. That is a third party's personal data and a student identification
number, and a public portfolio is not a place for either.

`tools/redact_png.mjs` paints opaque rectangles over those fields in the
rendered PNG **before** the webp is made:

```
node tools/redact_png.mjs in.png out.png x,y,w,h,RRGGBB ...
```

Eight rectangles in all: four on `testudo-asis` and eight on `testudo-tobe`,
which shows the record twice. Mid-grey `#9a9a9a`, so the redaction reads as
deliberate rather than as a rendering fault.

**The redaction is destructive on purpose.** It rewrites the pixels, so the
published asset cannot be un-blurred, and a CSS overlay or a blur filter would
not have that property. `campusArt.js` imports the redacted renders, and its
header says so.

**If either image is ever re-cut from the PDF, run the redactor again.** A
fresh crop of the source is unredacted. The two captions in `campus.js` state
that the fields are painted out, so a re-cut that skipped this step would also
make the page's own captions false.

## 14. The debug panel (local only)

Urvi asked for a panel that only opens locally, with controls that change
over time: "give me a controller bar where i can control the thickness of the
stroke". It exists so a value can be dragged and looked at instead of
guessed, edited, rebuilt and looked at.

### 14.1 Adding or removing a control

**Edit `src/debug/controls.js` and nothing else.** It exports one array; the
panel builds itself from it and knows nothing about what any control is for.
One entry is one control:

```js
{
  id: 'scrawl-w',          // unique; also the localStorage key
  label: 'Scrawl stroke',
  css: '--scrawl-w',       // the custom property it sets on <html>
  unit: 'px',
  value: 18,               // THE SHIPPED VALUE. See below.
  min: 0, max: 40, step: 0.5,
  note: 'optional one-liner',
}
```

### 14.2 How it changes anything, and why it changes nothing

Each control writes a CSS custom property on `<html>`, and the stylesheet
reads that property **with the shipped value as its fallback**:

```css
stroke-width: var(--scrawl-w, 18px);
```

So the property is normally not set at all, and the fallback is what renders.
The panel only ever adds an override on top of a stylesheet that is already
complete without it. That is the whole design, and it has two consequences
worth stating:

- **A control's `value` must equal the fallback in `global.css`.** It is the
  "no change" position of the slider, and what Reset returns to. Reset
  *removes* the property rather than setting it back, so afterwards the page
  is byte-for-byte the shipped one.
- **To make a value tunable, give it a custom property with a fallback.** A
  hard-coded `stroke-width: 18px` cannot be driven from here; `var(--x, 18px)`
  can, and renders identically.

Values persist in `localStorage` under `uv-debug`, because the point is to
drag a slider, reload, and still be looking at what you chose. **Copy CSS**
puts the changed declarations on the clipboard, which is how a value that
survives the squint gets back into `global.css`.

### 14.3 Why it cannot reach the live site

Gated twice, and both guards matter:

| Guard | What it stops |
| --- | --- |
| `isLocal()` in `src/main.jsx`, a hostname test | The panel on `www.urvivarma.com`, whatever the build thinks |
| `import()` rather than a static import | The code being in the main bundle at all |

Vite folds `import.meta.env.DEV` to `false` in a production build and splits
the panel into its own chunk, so what ships is the hostname test and a
reference to a file the live site never requests. Verified on the built
output: the main bundle has **no** occurrence of `uv-debug-root`, and the
panel is a separate 2.8kB chunk.

The hostname test, not `DEV` alone, is what lets the panel work under
`npm run preview`, which serves the production build locally. That is the
build the deploy checks run against, so being able to open the panel there
is the point.

**The panel's CSS does ship**, and that is deliberate. The project has one
stylesheet and no `<style>` blocks ([§0.3](#03-hard-rules)), so the rules
live in `global.css` like everything else. They are a few hundred bytes and
match nothing in production. The panel also uses **none of the design
tokens**: it has to stay legible while you are dragging those very tokens
around, and a control that read `--m-ink` could paint itself invisible.

| | |
| --- | --- |
| Toggle | the corner tab, or `alt+D` |
| Files | `src/debug/controls.js`, `DebugPanel.jsx`, `mount.js`; `global.css` THE DEBUG PANEL |

---

## 15. Open threads

### 15.x Three gaps found by audit, 2026-12-29

Urvi supplied five published case-study rubrics and asked what was worth
taking from them. Four were readable (the fifth, mcpmarket, rate-limited
twice). Where they agree, the studies here mostly already comply: decisions
with losing options, a kept dead end, honest figures, a stated role. Three
real gaps came out of it, and all three need Urvi, because filling them
would mean inventing facts, which every one of those rubrics forbids.

1. **NGMA states no role.** It is the only one of the seven with no "My
   Role" block, so a reader cannot tell what Urvi did on it. The copy is
   first person throughout, which reads as solo, but the team size, the
   duration and whether it was commissioned or self-directed are not in any
   source I have.
2. ~~**"Robust" is in two case-study titles.**~~ **CLOSED, 2026-12-29: it
   stays.** Both reviewer rubrics name "robust" a buzzword and it is in both
   Guide titles. Urvi was offered two rewrites and chose to keep it, so this
   is a decision, not an oversight. **Do not quietly take it out**, and do
   not re-raise it: a rubric does not outrank the name a project actually
   went by.
3. **Guide part 1 has no dead end or losing option.** The other six studies
   all have one, and it is the thing the rubrics most consistently reward.
   It needs a real abandoned decision from the project, not a manufactured
   one.


- **Five of twelve project pages are still stubs.** "Filling Cabinets to
  Fingertips", the two Guide parts, the NGMA redesign and the three SMARTER
  studies are the case studies; the rest render a title until their content
  exists. See [§8.3](#83-srccasestudies) for how to add one.
- **The navigation and EHIE studies have had no user testing**, so their work
  cards correctly carry no `metrics` and their closing sections say so. The
  sensor library has been tested three times and does carry figures. See
  [§11e](#11e-the-smarter-case-studies).
- **The library study's comparison screen shows "Value" in its cells**, because
  it is the grid's specification rather than a filled export. Swap in a filled
  one if it turns up.
- **Testing raised a question the library study cannot answer yet**: whether
  making Contribute prominent fixes it, or whether people simply do not expect
  a catalogue to be editable. That needs its own round.
- **`Aim4_Outline_View` is unusable in both its SVG and PNG exports** and is
  therefore missing from the EHIE page's §04. If it is regenerated, it belongs
  there. See [§9.20](#920-a-live-text-svg-in-an-img-loses-the-pages-webfonts).
- **The NGMA export's "Prototype" heading has no findable position** — see
  [§11d](#11d-the-ngma-case-study). If it belongs somewhere, put it back.
- **The two Guide prototype links are missing.** Both CTAs render as marked
  placeholders because the export carries no URL — see
  [§11c](#11c-the-guide-case-studies). Drop the two Figma prototype URLs into
  `guide2.js` `views[].prototype` and make them `<a>`s.
- **Two Future Implementation cards have no copy** — the export repeats the
  Calendar Integration paragraph under all three headings. See
  [§11c](#11c-the-guide-case-studies).
- **Part 1's Business Model Canvas image still reads "Waiting on client to send
  info"** in its Channels cell. It is in the artwork, so it is on the page;
  worth a look before this is shown to anyone.
- **The work card still carries no metadata** (year, role). Nothing needs it
  yet, but the decision is still open — see [§8.2](#82-srcprojectsjs).
- ~~Seven of eleven cards have no artwork.~~ Settled 2026-12-28: every card's
  cover is its mark from the landing grid, so all thirteen have artwork. Six
  still carry a "Coming soon" pill because they have no case study behind
  them — see [§4.5](#45-work--work--work-card).
- **Self Modern is not installed.** Newsreader is standing in, for the site
  only — the case study sets its own serif and is unaffected.
- **No `photography` or `contact` content.** Both are their own routes now and
  render `Stub`. About is built — [§4.12](#412-about--about).
- ~~No photographic images anywhere yet.~~ Settled by the Guide case studies:
  WebP, capped at 2200px, lazy, imported not referenced — see
  [§9.14](#914-raster-strategy-webp-one-format-no-picture).
