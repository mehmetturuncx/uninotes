---
name: UniNotes
description: Frameless panoramic typographic library tiles in archival bookcloth and warm parchment over deep espresso ink.
colors:
  banker-emerald: "#1e5b42"
  banker-emerald-hover: "#246b4e"
  emerald-mist: "#cfe5dc"
  bookcloth-copper: "#a44822"
  bookcloth-copper-hover: "#b65229"
  copper-blush: "#f8e6de"
  buckram-slate: "#223548"
  buckram-slate-hover: "#294057"
  slate-frost: "#cedbe8"
  catalog-brass: "#d8973c"
  amber-wakeup: "#8a5614"
  archival-crimson: "#7f2323"
  espresso-canvas: "#141210"
  walnut-panel: "#1f1b17"
  walnut-border: "#3e352c"
  warm-parchment: "#efe7da"
  warm-parchment-hover: "#f6f0e6"
  parchment-vellum: "#e5dbca"
  parchment-ink: "#161412"
  parchment-umber: "#4c433a"
  ivory-ink: "#f5efe6"
  sandstone-ink: "#cbbba6"
  muted-taupe: "#9c8d7b"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "4.75rem"
    fontWeight: 300
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "3.65rem"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "1.8rem"
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0em"
  mono-data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
    fontFeature: "tnum"
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.banker-emerald}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
  button-primary-hover:
    backgroundColor: "{colors.banker-emerald-hover}"
  button-copper-toggle:
    backgroundColor: "{colors.bookcloth-copper}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "20px 24px"
  button-parchment-secondary:
    backgroundColor: "{colors.warm-parchment}"
    textColor: "{colors.parchment-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  button-parchment-secondary-hover:
    backgroundColor: "{colors.warm-parchment-hover}"
  button-destructive:
    backgroundColor: "{colors.archival-crimson}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 20px"
  input-search-command:
    backgroundColor: "{colors.walnut-panel}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "20px 16px"
  input-field:
    backgroundColor: "{colors.espresso-canvas}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
  nav-panorama-pivot:
    backgroundColor: "{colors.espresso-canvas}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.none}"
    padding: "0px 0px 4px 0px"
  chip-filter:
    backgroundColor: "{colors.walnut-panel}"
    textColor: "{colors.sandstone-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 14px"
  chip-filter-active:
    backgroundColor: "{colors.warm-parchment}"
    textColor: "{colors.parchment-ink}"
  tile-document-emerald:
    backgroundColor: "{colors.banker-emerald}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "24px"
  tile-document-copper:
    backgroundColor: "{colors.bookcloth-copper}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "24px"
  tile-document-parchment:
    backgroundColor: "{colors.warm-parchment}"
    textColor: "{colors.parchment-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "24px"
  card-summary-parchment:
    backgroundColor: "{colors.warm-parchment}"
    textColor: "{colors.parchment-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "28px"
---

# Design System: UniNotes

## Overview

**Creative North Star: "The Panoramic Bookcloth Vault"**

UniNotes pairs panoramic digital tile typography with the tactile materiality of an academic reading room. Over a deep espresso canvas (`#141210`), oversized light-weight lowercase headings form horizontal navigation shelves while flat, razor-square (`0px` radius) color-field tiles in banker emerald, burnt bookcloth copper, midnight buckram slate, and warm parchment house lecture PDFs, handwritten notebook photos, and cached AI study summaries.

The interface rejects campus-portal left sidebars, dense administrative tables, rounded cards, drop shadows, glass blurs, bevels, and uppercase pre-heading eyebrows. Hierarchy comes from typographic scale contrast, asymmetric 12-column tile spans, crisp `2px` perimeter borders, and state-driven bookcloth bindings that communicate medium and asynchronous OCR pipeline status at a glance.

Motion and browser chrome inhabit the same physical world. Tiles respond with a 3D perspective lift on hover and a subtle press-tilt on click (`180ms cubic-bezier(0.16, 1, 0.3, 1)`), folder and reader views slide horizontally (`260ms`), and queued OCR badges breathe quietly (`1.8s`)—all disabled under `prefers-reduced-motion: reduce`. Text selection highlights in banker emerald, the text caret and focus ring glow in catalog brass, and thin scrollbars recede into dark walnut.

**Key Characteristics:**
- **Zero-Radius Color-Field Geometry:** Universal `0px` corners across tiles, inputs, chips, modals, and badges, paired with flat bookcloth fills and zero shadows.
- **Lowercase Panoramic Wayfinding:** Light-weight (`300`), tightly tracked (`-0.04em`) lowercase Bricolage Grotesque pivot strips replace nested sidebar trees.
- **Semantic Bookcloth Coding:** Tile colors encode pipeline state and medium—emerald for AI-summarized or lead PDFs, copper for handwritten photos, slate for queued OCR jobs, parchment for standard PDFs, and crimson for failed extractions.
- **Warm Parchment Study Desk:** Side-by-side reader pairing a dark document viewport on the left with a high-contrast warm parchment (`#efe7da`) AI summary and OCR sheet on the right.
- **Tactile 3D Tile Kinematics:** Perspective press-tilt (`scale(0.988) rotateX(1.6deg)`) and subtle `currentColor` geometric corner textures deliver physical feedback without shadows.

## Colors

The palette balances nocturnal espresso and walnut shelving against saturated archival bookcloth bindings and a bright warm parchment study sheet.

### Primary
- **Banker Emerald** (`banker-emerald`, `#1e5b42`): Primary CTAs, AI-summarized or lead PDF tiles, vault wordmark badge, admin role pill, active upload frame, input focus border, and text selection highlight.
- **Banker Emerald Hover** (`banker-emerald-hover`, `#246b4e`): Pointer hover state on primary emerald buttons and emerald document tiles.
- **Emerald Mist** (`emerald-mist`, `#cfe5dc`): Hue-tinted secondary ink, sub-captions, and metadata on Banker Emerald surfaces.

### Secondary
- **Bookcloth Copper** (`bookcloth-copper`, `#a44822`): Photographed handwritten notebook tiles, active close-upload toggle tile, and entry-gate OCR capability tile.
- **Bookcloth Copper Hover** (`bookcloth-copper-hover`, `#b65229`): Pointer hover state on copper notebook image tiles.
- **Copper Blush** (`copper-blush`, `#f8e6de`): Hue-tinted secondary excerpt and metadata ink on Bookcloth Copper surfaces.

### Tertiary
- **Buckram Slate** (`buckram-slate`, `#223548`): Queued (`PENDING`) and active (`PROCESSING`) OCR tiles, document lock toggle button, session-expired banner, and used-invite filter state.
- **Buckram Slate Hover** (`buckram-slate-hover`, `#294057`): Pointer hover state on slate OCR queue tiles and lock controls.
- **Slate Frost** (`slate-frost`, `#cedbe8`): Hue-tinted secondary ink on Buckram Slate surfaces.
- **Catalog Brass** (`catalog-brass`, `#d8973c`): Global `2px` focus-visible outline, input caret, focal search icon and active search border, active breadcrumb node, drag-active dropzone border, and admin invite controls.
- **Amber Wakeup** (`amber-wakeup`, `#8a5614`): Cold-start server wake-up banner alerting students to 30–50 second cloud spin-up delays.
- **Archival Crimson** (`archival-crimson`, `#7f2323`): `FAILED` OCR tiles, permanent delete buttons, destructive confirmation dialog `2px` border, and error alerts.

### Neutral
- **Espresso Canvas** (`espresso-canvas`, `#141210`): Root page background, form input fill, reader back-button fill, and scrollbar track.
- **Walnut Panel** (`walnut-panel`, `#1f1b17`): Elevated dark containers including the entry-gate form card, focal search shell, inline drawers, reader top bar, skeleton tiles, and modal dialogs.
- **Walnut Border** (`walnut-border`, `#3e352c`): Structural `1px` dividers and `2px` container borders on dark walnut surfaces.
- **Warm Parchment** (`warm-parchment`, `#efe7da`): Standard read-ready PDF tiles, Reader Workspace AI summary sheet, active filter chips, active drawer toggles, and batch copy buttons.
- **Warm Parchment Hover** (`warm-parchment-hover`, `#f6f0e6`): Pointer hover state on parchment tiles and parchment secondary buttons.
- **Parchment Vellum** (`parchment-vellum`, `#e5dbca`): Recessed bands inside the parchment study sheet for the 3-tab switcher, OCR text block, and technical hash footer.
- **Parchment Ink** (`parchment-ink`, `#161412`): Primary dark ink on Warm Parchment tiles, active chips, and summary prose.
- **Parchment Umber** (`parchment-umber`, `#4c433a`): Secondary copy, labels, and footer metadata on parchment surfaces.
- **Ivory Ink** (`ivory-ink`, `#f5efe6`): Primary light ink across espresso, walnut, emerald, copper, slate, and crimson surfaces.
- **Sandstone Ink** (`sandstone-ink`, `#cbbba6`): Secondary descriptions, field labels, modal copy, and unselected filter labels on dark surfaces.
- **Muted Taupe** (`muted-taupe`, `#9c8d7b`): Tertiary metadata, result counts, keyboard hints, and helper captions on dark surfaces.

### Named Rules
**The State-Coded Binding Rule.** Document tile fills encode pipeline status and file medium in strict priority order—Archival Crimson (`#7f2323`) for `FAILED` OCR, Buckram Slate (`#223548`) for `PENDING` or `PROCESSING` jobs, Bookcloth Copper (`#a44822`) for photographed notes, Banker Emerald (`#1e5b42`) for AI-summarized or lead PDFs, and Warm Parchment (`#efe7da`) for standard completed PDFs.

**The Tinted Sub-Ink Rule.** Secondary text and inline badges on colored tiles always use that surface's hue-tinted ink (`#cfe5dc` on emerald, `#f8e6de` on copper, `#cedbe8` on slate, `#4c433a` on parchment)—never neutral gray.

**The Brass Signal Rule.** Catalog Brass (`#d8973c`) is reserved strictly for focus outlines, text carets, active search and dropzone borders, current breadcrumb location, and administrator invite controls—never as a document tile fill.

## Typography

**Display Font:** Bricolage Grotesque (self-hosted variable WOFF2 `300–700`, with `system-ui, -apple-system, sans-serif` fallback)
**Body Font:** Bricolage Grotesque (self-hosted variable WOFF2 `300–700`, with `system-ui, -apple-system, sans-serif` fallback)
**Label/Mono Font:** JetBrains Mono (self-hosted variable WOFF2 `400–600`, with `ui-monospace, monospace` fallback and `tabular-nums`)

**Character:** Bricolage Grotesque carries architectural calm when set light (`300`) and oversized in lowercase, then sharpens into legible `600`-weight Turkish UI labels at compact sizes, while JetBrains Mono aligns file metrics and hashes.

### Hierarchy
- **Display** (`300`, `3rem` mobile to `4.75rem` desktop, `0.95` line-height, `-0.04em` tracking): Lowercase `uninotes` vault wordmark on the entry gate.
- **Headline** (`300`, `2.1rem` to `3.65rem` active and `1.5rem` to `2.9rem` inactive pivots, `1.0` line-height, `-0.04em` tracking): Panoramic folder pivot strip and entry-gate login or register pivots (`1.5rem` to `2.25rem`).
- **Title** (`300`, `1.35rem`–`1.8rem` on document tiles and `1.5rem`–`2.25rem` on drawers, empty states, modals, and focal search queries, `1.15` line-height, `-0.025em` tracking): Primary content headings.
- **Body** (`400`, `0.9375rem` on AI summaries and lead capability tiles, `0.875rem` on compact excerpts and alerts, `1rem` on form fields, `1.625` line-height): Prose constrained to a `60ch`–`68ch` reading measure.
- **Label** (`600`, `0.875rem` primary controls and `0.75rem` compact utility buttons and field labels, `1.4` line-height): Buttons, filter chips, field labels, study-sheet tabs, and status indicators.
- **Mono Data** (`600` for badges and invite codes, `400` for counts, `0.75rem` metadata and `1rem` with `0.05em` tracking for invite codes, `1.35` line-height, `tabular-nums`): MIME badges, byte sizes, dates, SHA-256 prefixes, 6-character hex invite codes, and keyboard hints.

### Named Rules
**The Lowercase Panorama Rule.** Vault identity, panoramic folder pivots, login or register switches, empty states, modal titles, and study-sheet headings use `300`-weight lowercase Bricolage Grotesque (`-0.025em` to `-0.04em` tracking), while user-authored document titles keep natural casing at `300` weight.

**The Zero-Eyebrow Rule.** Never place small uppercase kickers, section counters, or category eyebrows above a heading; headings speak directly while metadata anchors the bottom strip.

**The Tabular Metadata Rule.** File sizes, MIME badges, dates, SHA-256 digests, keyboard shortcut pills, and 6-character invite codes always render in JetBrains Mono with `tabular-nums`—never use monospace for body prose.

## Layout

UniNotes uses a frameless full-canvas shell with zero left sidebar. Authenticated screens center inside a `1440px` container (`1400px` on the split entry gate) with horizontal gutters of `20px` mobile, `36px`–`40px` tablet, and `48px`–`56px` desktop across `640px`, `768px`, and `1024px` breakpoints.

- **Entry Panorama:** A 12-column desktop split (`48px` column gap) pairing a 7-column vault thesis and 2-column capability matrix (`168px` min-height) on the left with a 5-column walnut authentication card (`20px`–`32px` padding) on the right; mobile stacks the form immediately beneath the wordmark.
- **Panoramic Header & Inline Sheets:** Stacks a top utility bar, a breadcrumb and folder-action shelf, and a full-width horizontal folder pivot strip (`28px`–`44px` gaps) masked on the right edge (`88%` to `100%` alpha fade) to signal off-screen shelves. Folder, upload, and admin tools expand inline as 12-column walnut sheets.
- **Asymmetric Document Grid:** A 12-column desktop grid (`16px` gap) alternating `6-3-3` and `3-3-6` spans (`7-5` or `5-7` for 2- or 4-item remainders, `12` for single items), collapsing to 2 columns at `640px` and 1 column on mobile. Wide tiles (`236px` min-height) reveal a 2-line OCR excerpt and date; compact tiles (`216px` min-height) show title, icons, MIME badge, byte size, and status. Subfolders sit above in a 2-to-5 column shelf (`12px` gap, `108px` min-height).
- **Reader Workspace:** Replaces the grid with a 12-column (`20px` gap) side-by-side desk: a 7-column dark document viewer (`540px` mobile, `720px` desktop min-height) beside a 5-column Warm Parchment study sheet.

## Elevation & Depth

The system is strictly flat: zero `box-shadow`, zero text shadows, zero `backdrop-filter` blur, and zero bevels appear at rest or on hover. Depth comes exclusively from stepped tonal contrast (`#141210` Espresso Canvas to `#1f1b17` Walnut Panel to `#efe7da` Warm Parchment), crisp `1px` and `2px` solid perimeter borders, and 3D perspective tile kinematics.

### Named Rules
**The Zero-Shadow Rule.** Never apply `box-shadow`, `drop-shadow`, glow halos, or `backdrop-filter` blur to separate layers, modals, or toasts; separate surfaces strictly with solid tonal contrast and `1px`–`2px` solid borders.

**The Tactile Perspective Tilt Rule.** Interactive tiles and primary tile buttons express physical contact via 3D perspective transforms (`perspective(900px) translateY(-2px)` on hover and `scale(0.988) rotateX(1.6deg)` on active press over `180ms cubic-bezier(0.16, 1, 0.3, 1)`), resetting to `none` under `prefers-reduced-motion: reduce`.

## Shapes

Every element enforces a universal `0px` corner radius—buttons, inputs, selects, chips, badges, toasts, modals, and `8px` custom scrollbars all meet at crisp 90-degree corners.

Borders are always full-perimeter—never one-sided accent bars. Structural panels, inputs, focal search bars, and confirmation modals use `2px` solid borders; compact utility buttons, filter chips, breadcrumbs, and toasts use `1px` solid borders; internal tile metadata strips use a `1px` `currentColor` divider at `15%` opacity. Dashed `2px` borders appear solely on the file upload dropzone.

Flat color-field tiles carry subtle top-right geometric textures (`96px`–`144px` wide at `10%`–`20%` opacity) rendered from `currentColor`: vertical pinstripes (`1px` line every `7px`) on emerald tiles, radial dot matrices (`1.25px` dots on a `9px` grid) on copper and slate tiles, and `-45deg` diagonal slashes (`1.25px` every `8px`) on parchment and crimson tiles.

## Components

Components feel architectural, tactile, and direct—built from flat bookcloth blocks, crisp `2px` frames, and `1.75`-stroke inline SVG line icons (`14px`–`24px`).

### Buttons
- **Shape:** Strictly square (`0px` radius).
- **Primary (`button-primary`):** Banker Emerald (`#1e5b42`) fill with Ivory Ink (`#f5efe6`) `600`-weight label and `16px 24px` padding, typically pairing a left-aligned label with a right-aligned `20px` icon.
- **Hover / Focus / Active:** Hover shifts to `#246b4e` and lifts `-2px`; active tilts `scale(0.988) rotateX(1.6deg)`; focus-visible renders a `2px` solid Catalog Brass (`#d8973c`) outline at `2px` offset; disabled dims to `50%`–`60%` opacity.
- **Secondary / Toggle / Destructive:** Copper Upload-Close Tile (`#a44822`, `20px 24px` padding, `300` lowercase title) closes the active upload sheet; Parchment Secondary (`#efe7da` shifting to `#f6f0e6` with `#161412` ink) handles batch copy and search resets; Archival Crimson (`#7f2323`) handles permanent deletion; Dark Utility (`#1f1b17` or `#141210` with `1px` `#3e352c` border) handles header and reader actions.

### Chips
- **Style:** `0px` radius, `1px` solid border, `6px 14px` padding, `0.875rem` label text.
- **State:** Unselected catalog filter chips sit on dark walnut with Sandstone Ink (`#cbbba6`) text, brightening to `#f5efe6` on hover; selected chips invert to Warm Parchment (`#efe7da`) with `600`-weight Parchment Ink (`#161412`). Admin invite filters highlight in Banker Emerald, Buckram Slate, or Warm Parchment.

### Cards / Containers
- **Corner Style:** `0px` radius across all tiles, drawers, and modals.
- **Background:** Document tiles resolve dynamically to `#1e5b42`, `#a44822`, `#efe7da`, `#223548`, or `#7f2323`; structural drawers and modals use Walnut Panel (`#1f1b17`).
- **Shadow Strategy:** None (`box-shadow: none`); see Elevation & Depth.
- **Border:** Document tiles are borderless outside with a `1px` `15%`-opacity `currentColor` metadata divider inside; inline drawers and modals carry `2px` solid borders (`#3e352c` neutral, `#1e5b42` upload, `#d8973c` admin, `#7f2323` destructive).
- **Internal Padding:** `24px` on document and capability tiles, `16px` on subfolder tiles, and `24px`–`32px` on forms, drawers, and modals.

### Inputs / Fields
- **Style:** Text, password, number, and select fields use Espresso Canvas (`#141210`), `2px` solid walnut borders (`14px 16px` padding), and `1rem` Ivory Ink (`#f5efe6`). The focal Search Command Bar uses Walnut Panel (`#1f1b17`), `20px` vertical padding, `1.5rem` `300`-weight text, a `24px` Catalog Brass search icon, and a tabular keyboard shortcut pill.
- **Focus:** Standard inputs shift their `2px` border to Banker Emerald (`#1e5b42`); invite-code fields and the focal search bar shift their `2px` border to Catalog Brass (`#d8973c`).
- **Error / Disabled:** Validation and API errors appear in square Archival Crimson (`#7f2323`) blocks; disabled controls dim to `50%`–`60%` opacity.

### Navigation
- **Panoramic Pivot Strip:** Horizontal baseline-aligned strip of `300`-weight lowercase Bricolage Grotesque headings (`3.65rem` active in `#f5efe6`, `2.9rem` inactive siblings brightening to `#cbbba6` on hover) with hidden scrollbars and a right-edge alpha fade mask.
- **Breadcrumb & Shelf Bar:** Compact bar above the panorama strip pairing an `üst raf` parent button with a lowercase chevron trail highlighting the active folder in `600`-weight Catalog Brass (`#d8973c`).
- **Study Sheet Tabs:** 3-column grid (`AI Özet`, `Okunan Metin`, `Raf & Kilit`) on Parchment Vellum (`#e5dbca`) whose active tab merges seamlessly into the Warm Parchment (`#efe7da`) body.

### Warm Parchment Study & AI Summary Sheet
The signature 5-column reader panel sets study tools on Warm Parchment (`#efe7da`) with Parchment Ink (`#161412`), pairing the 3-tab vellum switcher and scrollable body (`24px`–`28px` padding) with a Parchment Vellum (`#e5dbca`) SHA-256 technical footer. AI summary bullets sit inside recessed warm vellum blocks (`14px` padding, `1px` border) led by `8px × 8px` solid Banker Emerald (`#1e5b42`) squares, topped by an emerald cache-status badge (`Önbellekten Anında` vs. `Yeni Üretildi`) and clipboard copy button.

## Do's and Don'ts

### Do:
- **Do** enforce `0px` corner radius (`rounded.none`) across every tile, button, input, chip, badge, modal, and scrollbar.
- **Do** set panoramic pivots, vault identity, empty states, and drawer or modal headings in `300`-weight lowercase Bricolage Grotesque (`-0.025em` to `-0.04em` tracking) with zero pre-heading eyebrows.
- **Do** assign document tile colors strictly from the State-Coded Binding Rule (`#7f2323` failed, `#223548` queued, `#a44822` image, `#1e5b42` summarized or lead PDF, `#efe7da` standard PDF) with matching hue-tinted sub-ink.
- **Do** frame inputs, focal search bars, inline management drawers, and confirmation modals with full-perimeter `2px` solid borders shifting to `#1e5b42` or `#d8973c` on focus.
- **Do** format MIME badges, byte sizes, dates, SHA-256 hashes, 6-character invite codes, and keyboard hints in JetBrains Mono with `tabular-nums`.
- **Do** pair 3D perspective tile hover and press transitions (`180ms cubic-bezier(0.16, 1, 0.3, 1)`) with a complete `prefers-reduced-motion: reduce` reset.

### Don't:
- **Don't** introduce left-sidebar folder trees, multi-column file tables, or floating dropdown menus where panoramic lowercase pivots and inline walnut drawers belong.
- **Don't** apply `box-shadow`, `drop-shadow`, `backdrop-filter` blur, rounded corners, or one-sided accent borders to any tile, alert, or summary block.
- **Don't** use CSS gradients for button fills, hero backdrops, or gradient text—reserve CSS gradients strictly for flat `currentColor` corner motifs and the horizontal panorama edge mask.
- **Don't** place small uppercase kickers, category eyebrows, or `01`–`03` section counters above headings.
- **Don't** render secondary text on emerald, copper, slate, or parchment tiles in neutral gray—always use the surface's hue-tinted sub-ink token.
- **Don't** substitute Unicode glyphs or emoji for interface icons; use `1.75`-stroke inline SVG line icons throughout.
