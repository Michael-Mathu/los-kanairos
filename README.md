# Los Kanairos — website (v3, "Taji")

A one-page flagship for Los Kanairos. It covers:

- a full-bleed hero: a giant NAIROBI with a photo deck of the caps under it, in eight colourways
- Drop 001 — Taji, which scrolls sideways on desktop, one photographed colourway per panel
- the craft story (a camera that zooms into the photo), the Drop 001 kanga and the two marks
- the city, The List and a full-screen menu

**Live:** https://los-kanairos.vercel.app (Vercel project `los-kanairos`; every push to `main` on GitHub deploys automatically).

The brand thinking is in [BRAND-PLAYBOOK.md](BRAND-PLAYBOOK.md). What the renders set as the design, and what to shoot next, is in [MOCKUP-BRIEF.md](MOCKUP-BRIEF.md).

## Run it

Any static server works. From this folder:

```powershell
python -m http.server 5173
```

Then open http://localhost:5173. Double-clicking `index.html` should also work, since there are no modules or fetches, but the local server is the tested path. The page needs an internet connection for the fonts and for the GSAP and Lenis CDNs. Three.js loads only if a colourway has no photo.

## Real renders and photos

The product imagery is your renders in `assets/mockups/`: one `<colourway>-34.webp` per colourway, now. They drive the hero deck, the Drop 001 panels, the craft zoom, the product sheet and the bag. Add more views (`-front`, `-side`, `-back`, `-under`, `-lifestyle`) with the same naming, then run the script below. The product sheet shows view buttons as soon as a colourway has two or more views. The full list is in [MOCKUP-BRIEF.md](MOCKUP-BRIEF.md).

```powershell
python tools/build_manifest.py
```

## What's where

| Path | What it is |
|---|---|
| `index.html` | All sections and copy. The logo sprite and the topographic lines are injected between the `LK:SPRITE` and `LK:TOPO` markers. |
| `css/styles.css` | The design system and every section. Condensed Archivo caps with Instrument Serif italics, colour-blocked grounds. Breakpoints at 1100 / 900 / 520. |
| `js/cap.js` | The procedural 3D cap (Three.js r158). It is now only a fallback: `main.js` loads it on demand for a colourway with no photo. It still models the earlier design (flat visor, wordmark side), so treat it as a safety net and dev tool, not product imagery. |
| `js/main.js` | Site behaviour. `PRODUCTS` at the top is the single list of colourways: the hero dots, Drop 001 panels, sheet and bag are all generated from it. Also: the intro count, the hero photo deck and scroll motion (GSAP + Lenis), the sideways Drop 001 track, the craft zoom camera and the kanga generator. Also the custom cursor, header tone, menu, product sheet, bag, countdown, Nairobi clock, KES/USD and The List form. |
| `assets/mockups/` | Your renders (eight `-34.webp` files so far), plus the generated `manifest.js`. |
| `assets/mockup-kit/` | Every colourway's NBO front and roundel side patch, as 3000 px transparent PNGs and colour-baked SVGs, for mockups and the factory. |
| `assets/art/topo-symbol.svg` | The topographic contour lines used across the site. |
| `assets/logo/` | `nbo.svg`, `wordmark.svg` and `sprite.svg`: layered vectors traced from your artwork. |
| `assets/source/` | Your original JPGs. |
| `tools/extract_logos.py` | Re-traces the logos and re-injects the sprite. Rerun it after replacing `index.html`. |
| `tools/make_art.py` | Regenerates the topo lines and the mockup kit, and re-injects the topo symbol. |
| `tools/build_manifest.py` | Scans `assets/mockups/` and writes `manifest.js`. |
| `tools/cap-lab.html` | A test bench for the 3D cap: every colourway and every camera view. |

The Python tools need `pip install pillow numpy opencv-python-headless`.

## Recolouring the logos

Every `<svg><use href="#lk-nbo"/></svg>` or `#lk-wordmark` reads three CSS variables:

```css
.my-mark { --lk-line: #120f0f; --lk-fill: #ffffff; --lk-ka: #e6048a; }
```

`--lk-line` is the outline, `--lk-fill` the letter faces and `--lk-ka` the hand-drawn "ka".

## Adding a colourway

1. Save its render as `assets/mockups/<id>-34.webp`, then run `python tools/build_manifest.py`.
2. `js/main.js` → `PRODUCTS`: add an entry with name, gloss, swatch colours, hero ground, card colours, note and story. The swatch dot, the Drop 001 panel, the sheet and the bag appear by themselves.
3. Optional: `KANGA` in `js/main.js` for a kanga palette, and `KITS` in `tools/make_art.py` for its mockup kit (`python tools/make_art.py`).

## Not wired up yet

- **The List form** saves to the visitor's browser only (`localStorage`). Connect it to a CRM or the WhatsApp Business API before launch; see the comment in `js/main.js`.
- **Bag and checkout** are front-end only. Checkout stays disabled until the countdown hits zero.
- **Social links** in the footer point to `#`.
- **Working copy, not yet signed off:**
  - prices
  - specs
  - delivery times
  - the drop date
  - the KES/USD rate (129)
  - KES 7,500 for every colourway
  - the kanga packaging

  The footer flags this.
