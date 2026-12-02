# Los Kanairos — Hyperreal cap mockups

**Status (2 Dec 2026):** the eight three-quarter renders you supplied are live across the site. This brief covers what they set as the design, how the site uses them, and what to shoot next.

---

## 1. What the renders set as the design

The renders are now the reference for the product. The site copy and the spec list match them:

| Part | Spec |
|---|---|
| Crown | Structured six-panel, high front |
| Front | **NBO**, raised 3D embroidery, a contrast edge on most colourways |
| Left side | **The roundel**: a circular patch, crown-coloured, with a ring and the blackletter "los ka nai ros" |
| Visor | Pre-curved, multi-row stitching |
| Top | Covered button, embroidered eyelets |

These earlier ideas are **not** in the renders, so they are no longer on the site:
- the flat visor
- the green (Kijani) undervisor
- the gold seal sticker on the visor
- "254" embroidered on the back

Any of them can come back in a later shoot if you want them on the real cap.

---

## 2. How the site uses the files

Each image goes into `assets/mockups/` as `<colourway>-<view>.<png|jpg|webp>`. Then run:

```powershell
python tools/build_manifest.py
```

| File | Where it shows |
|---|---|
| `<cw>-34` ✅ *(all eight supplied)* | Hero photo deck, Drop 001 panel, the craft section's zoom camera, the product sheet, the bag |
| `<cw>-hero` | Optional. Used in place of `-34` if there is no `-34` |
| `<cw>-side` or `<cw>-back` | Drop 001 panel: the image that appears on hover |
| `<cw>-front`, `-side`, `-back`, `-under`, `-top` | Product sheet: one view button per file. The buttons appear once a colourway has two or more views. |
| `<cw>-lifestyle`, `-lifestyle2`… | Collected in the manifest, ready for a lookbook section |

Colourways, in site order, named by colour: `maroon`, `navy`, `green`, `black`, `tan`, `blue`, `red`, `olive`.

A colourway with no image at all falls back to a studio render from the 3D engine. That model is off-spec (flat visor, no roundel), so it is only a safety net.

**The craft zoom points** are set in the 1200 × 896 frame of the current renders (`data-focus` in `index.html`). New `-34` renders should keep the same framing: cap centred, front facing left, roundel on the right of the frame. Otherwise the zoom points need updating.

---

## 3. What to shoot next (per colourway, in priority order)

Keep **the same workbench set, light and lens** as the current renders, so everything looks like one shoot.

| File | Angle | Why |
|---|---|---|
| `-side` | Left side, roundel centred | The second-most-asked detail. It also turns on the hover swap in Drop 001. |
| `-front` | Straight on, NBO centred | Lets people read the raised NBO properly in the product sheet |
| `-back` | Back: closure or fitted band, size label | Shows the back is finished. Adds a third view to the sheet. |
| `-under` | Looking up under the visor | Shows the undervisor colour and the numbered label (Nº 001–254) |
| `-lifestyle*.jpg` | Worn, in Nairobi | 4:5 or 3:4, at least 2000 px tall. Use real people from the city for launch. |

Size: 2400 × 1792 px (the same 4:3 as the current renders), WebP, under 400 KB each. [Squoosh](https://squoosh.app) does this in a browser.

---

## 4. Prompts (for the extra angles)

### Base prompt (fill in the brackets)

> Ultra-realistic product photograph of a premium structured six-panel baseball cap with a pre-curved visor, resting on a worn dark wooden workbench in a dim artisan workshop, tools softly out of focus behind, warm window light from the upper left. **[ANGLE]**. Crown and visor in **[CROWN]** cotton twill, crisp panel seams, multi-row stitching on the visor, embroidered eyelets, covered top button. Front: raised 3D embroidery of the attached "NBO" logo in **[FRONT]**, matching the reference letterforms exactly. Left side: a round embroidered patch in the crown colour with a **[RING]** ring and the attached blackletter "los ka nai ros" in **[WORD]**. 85 mm, f/4, shallow depth of field, tack-sharp embroidery, luxury streetwear campaign.
>
> Avoid: extra text, misspelled letters, other brand logos, watermarks, mesh trucker panels, flat visor.

**[ANGLE]** options:
- "left side view, the round patch centred and facing camera"
- "straight-on front view, NBO centred"
- "back view, closure visible"
- "low angle looking up under the visor"

| Colourway | [CROWN] | [FRONT] | [RING] / [WORD] |
|---|---|---|---|
| **Maroon & white** | deep maroon | white | white / white |
| **Navy & pink** | midnight navy | hot pink with a white edge | pink / white with a pink "ka" |
| **Green & gold** | forest green | gold with a white edge | gold / white with a gold "ka" |
| **Black & red** | charcoal black | red with a white edge | grey / off-white |
| **Tan & brown** | sand tan | chocolate brown | brown / brown |
| **Blue & orange** | royal blue | orange with a white edge | orange / orange |
| **Red & white** | fire red | white with a black edge | white / white |
| **Olive & cream** | olive | cream with a gold edge | gold / gold |

Attach the matching kit files (section 6) as references. AI tools still bend blackletter, so for final product shots put the **exact** kit artwork on in Photoshop (section 5).

### Lifestyle (moodboards and pitch only)

> Editorial street portrait, Nairobi CBD at golden hour, a young Kenyan wearing a **[CROWN]** structured cap with raised **[FRONT]** "NBO" embroidery, a painted matatu blurred behind, 35 mm film grain, warm light, confident, unposed, luxury streetwear campaign.

---

## 5. Putting the exact logo on in Photoshop

1. Place `assets/mockup-kit/<cw>-front-nbo.png` over the front panels.
2. **Edit → Transform → Warp** to wrap it onto the crown's curve, following the centre seam.
3. Layer style:
   - **Bevel & Emboss**: Inner Bevel, Smooth, depth 80–120%, size 2–4 px
   - a small **Drop Shadow**: distance 2 px, size 4 px, 35%
   - a satin-stitch **Pattern Overlay** at low opacity
4. Duplicate the crown, desaturate it, and clip it to the logo on **Soft Light** at 40–60%, so the logo takes the fabric's light.
5. Put `<cw>-side-roundel.png` on the left side panel. Warp it slightly to follow the panel, and give it a 1 px bevel so it reads as a stitched-on patch.

---

## 6. The kit (`assets/mockup-kit/`)

For each colourway there are 3000 px transparent PNGs, plus colour-baked SVGs in `svg/` for the factory's digitiser:
- `<cw>-front-nbo`: the front mark in that colourway's letter and edge colours
- `<cw>-side-roundel`: the side patch (disc, ring and wordmark)

The colours were picked by eye from the renders. To change one, or add a colourway, edit `KITS` in `tools/make_art.py`, then run:

```powershell
python tools/make_art.py
```

Kit files from the earlier, pre-render design (flat-wordmark side, Mawingu) are in `_superseded/`.

**For the manufacturer:** send the SVGs and ask them to match each colour to their thread chart. Approve colours on the strike-off (the embroidery test), not on screen.

---

## 7. Other routes, if you need more images fast

- **A. AI + exact composite** (days). The way the current renders were made. Use the prompts above, then section 5.
- **B. Photoshop mockup packs** (a weekend). Search Creative Market or Envato for "structured curved cap mockup PSD", then drop the kit into the smart objects.
- **C. Samples + a Nairobi shoot** (2–4 weeks). Ask for strike-offs of both marks, then one pre-production cap per colourway. Shoot the studio set and the city:
  - Kenyatta Avenue
  - a matatu stage
  - Uhuru Park with the skyline
  - an Eastlands rooftop at golden hour

  **This is what should be on the site for 12.12.**
- **D. A 3D artist** (1–3 weeks). One photoreal model in Blender or KeyShot, then every future colourway is a re-render. Send them `svg/` and this brief.
