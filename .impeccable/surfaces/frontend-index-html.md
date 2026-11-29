---
version: 1
slug: "frontend-index-html"
primary_target: "frontend/index.html"
related_targets: ["frontend/src/App.tsx"]
---

# Surface Brief — UniNotes Web (`frontend/`)

- **Scope:** Full authenticated shared-vault web application (`frontend/`) plus its direct Login / Invite-Code Registration entry gate.
- **Mode:** Operate
- **Audience & Job:** Turkish university students retrieving, uploading, organizing, previewing, and AI-summarizing shared PDF and handwritten-photo lecture notes; Admin user generating single/batch invite codes and moderating locked items.
- **Constraints:** Preserve every backend capability (`/auth`, `/folders` infinite hierarchy + cycle guard + Recursive CTE delete with Admin `?force=true`, `/documents` upload/dedup/search/proxy-view/summarize/lock/move/delete, `/admin/invites`, Render cold-start wake-up feedback); zero invented statistics or testimonials; zero bureaucratic left-sidebar + table portal layout.

## Direction contract

THESIS: UniNotes operates as a frameless typographic library panorama where oversized lowercase folder pivots and a bare command-scale search bar drive flat library-colored document tiles, refusing the bureaucratic left-sidebar-and-table government/campus portal scaffold.

OWN-WORLD: Sharp-cornered (`0px` radius), zero-bevel flat color-field tiles in banker emerald (`#1E5B42`), burnt bookcloth copper (`#A44822`), midnight buckram slate (`#223548`), and warm parchment (`#EFE7DA`) set against deep espresso ink (`#141210`) with light-weight (`300`) oversized lowercase Bricolage Grotesque typography, subtle SVG dot-matrix/pinstripe/slash corner textures, crisp 2px full-border inputs, and 3D tile press-tilt feedback.

STORY: Arriving at the entry gate or inside the vault, the student immediately grasps that handwritten photos and PDFs are searchable and summarizable in one shared archive, types into the focal search line or pivots across panoramic folder headings, and opens any note into a side-by-side reader and cached AI summary sheet.

FIRST VIEWPORT: Unauthenticated visitors see a split typographic panorama pairing oversized lowercase `uninotes` vault identity and live capability tiles on the left with a crisp square-edged Login / Invite-Code Registration form (`#auth-submit-btn`) on the right; authenticated students see oversized lowercase folder pivot headings across the top, a full-width prominent typographic search bar (`#vault-search-input`) with upload/admin action tiles immediately below, and an asymmetric grid of color-coded lecture note tiles filling the canvas.

FORM: Panoramic Typographic Library Tiles (`digital-design-canon-metro-typographic-tiles`, challenger 5 in bolder reroll round 2, material-translated to library bookcloth and parchment palette per user brief; `seed:6a921b061d1dcacd`).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
