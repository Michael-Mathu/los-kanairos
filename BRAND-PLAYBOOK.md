# Los Kanairos — Brand & Web Playbook

How the best headwear, football and luxury brands sell, and what Los Kanairos takes from each. This is the thinking behind the website in this folder.

---

## 1. Positioning in one line

**Nairobi, worn like a crown.**
Los Kanairos makes numbered, structured fitted caps that let people carry Kanairo on their heads, with the same pride a New Yorker wears an NY or a Parisian wears a monogram.

- **Category:** premium fitted headwear (a 59FIFTY-style silhouette, own brand).
- **Feeling:** youth, excellence, pride in being African, Kenyan and Nairobian. Exclusive, never snobby.
- **Enemy:** generic merch and cheap imports. Every Los Kanairos piece is numbered, limited, and has a story.

---

## 2. What the leaders do

| Brand | What they get right | What we take |
|---|---|---|
| **New Era** | The cap as a *crown*: their "We Who Reign" campaign set kings and queens beside today's cultural figures, and "We Reign As One" sold city pride through the letters on the front. | City letters on the front (NBO) = civic pride. We localise the crown idea fully: *Taji* is Swahili for crown, and the drop lands on Jamhuri Day. |
| **Corteiz (London)** | Scarcity as architecture: password-gated drops shared minutes before release, guerrilla pop-ups announced by GPS coordinates, little paid advertising, "moments" instead of ads. | **The List** (members-only early access), a public countdown, coordinates everywhere (1°17′S 36°49′E), and a firm *no restocks* rule. |
| **Daily Paper (Amsterdam)** | African heritage as the whole brand, not a theme. Every campaign celebrates heritage and community rather than the garment. Founders' own roots are the authenticity. | The story leads and the product follows. Each colourway is named plainly for its colours, and its story ties those colours to the city: navy and pink is Nairobi after dark, green and gold is Karura Forest, black and red are two of the flag's colours. |
| **Nike / Adidas** | One bold product hero, big condensed type, colourway pickers that recolour the page, "By You" customisation. Football kits sell belonging to a city. | Condensed caps headlines, and eight colour dots that recolour the entire hero and deal a new photo onto the deck. |
| **Louis Vuitton / Hermès** | Restraint. Huge whitespace, one object per frame, tone-on-tone monograms, craft told through close-ups. Prices stated plainly and without apology. | Bone-and-ink palette, tone-on-tone wordmark behind the cap, the "Made like an heirloom" craft story, a spec sheet. |
| **Apple** | The product turns as you scroll, with one idea per screen; specs come last, after desire. | In *The Crown* section, a camera zooms into the photo, one detail per step: the raised NBO, the roundel, the visor, the crown. |
| **Supreme / Aimé Leon Dore / Kith** | Weekly-drop rhythm, a recognisable box logo, editorial photography of real neighbourhoods. | Two marks used with discipline (NBO + blackletter), and the neighbourhood marquee: Eastlands to Karen. |

Sources: [Highsnobiety, New Era "We Who Reign"](https://www.highsnobiety.com/p/new-era-we-who-reign-campaign/) · [Hypebeast, "We Reign As One"](https://hypebeast.com/2019/4/new-era-mlb-we-reign-as-one-video) · [Complex, Corteiz](https://www.complex.com/style/corteiz-streetwear-everything-to-know) · [The Star, Corteiz (Jan 2026)](https://thestar.com.my/lifestyle/style/2026/01/18/the-rise-of-a-streetwear-cult-brand-built-on-scarcity-spectacle-and-grit) · [Hypebeast, Corteiz Tokyo (May 2026)](https://hypebeast.com/2026/5/corteiz-tokyo-pop-up-may-2026-announcement-info) · [The Impression, Daily Paper](https://theimpression.com/daily-paper-a-case-study-in-cutting-through-and-values-based-communication) · [Complex, Daily Paper](https://www.complex.com/style/daily-paper-from-africa-to-the-world) · [Kenya Times, Nairobi street style 2026](https://thekenyatimes.com/lifestyle/nairobi-street-style2026/) · [Citizen Digital, Nairobi youth and identity](https://citizen.digital/article/layers-of-self-how-nairobis-youth-are-wearing-identity-out-loud-n363620)

**The gap:** Nairobi's 2026 streetwear coverage is about apparel and upcycling. No one owns *premium Nairobi headwear*. That lane is open.

---

## 3. The system we built

**Marks** (vectorised from the original artwork, recolourable by CSS):
- **NBO**: the city's call sign, the front of the cap, the favicon, the nav.
- **Los Kanairos** blackletter with the hand-drawn *ka*: the signature, used large and tone-on-tone, and in full colour in the lockups.
- Lockup: NBO | rule | wordmark, exactly as in the original artwork.

**Colour**
| Name | Hex | Use |
|---|---|---|
| Maroon | `#871014` | Lead colour, hero, The List |
| Navy | `#21366f` | The Navy & pink ground, the city section |
| Rose | `#e6048a` | One sharp accent: the *ka*, the sun, live dots |
| Bone | `#f6f1e7` | Luxury ground, type on dark |
| Ink | `#120f0f` | Type, the craft section, footer |
| Green (kijani) | `#0f5c33` | The Green & gold ground, and the kanga |
| Gold | `#c9a14f` | Kanga details, the Green and Olive accents |

**Type:** Archivo (Google Fonts, variable) at 62% width and black weight for headlines (sport heritage), 112% for small labels and 100% for reading. **Instrument Serif italic** cuts into the headlines for one or two words (*Taji*, *heirloom*, *speaks*). It adds the editorial, art-house voice, a move borrowed from Lando Norris's site. The blackletter only ever appears as the logo, never as a font.

**Voice:** short, proud, specific. Swahili and Sheng used naturally and translated once (*Kanairo ni yetu*: Nairobi is ours). No hype words, no exclamation marks.

**Colourways and hero grounds (v3, from your eight renders).** Each colourway gets its own full-bleed ground in the hero:

| Colourway | Cap | Hero ground |
|---|---|---|
| **Maroon** *& white* | maroon crown, white NBO | maroon |
| **Navy** *& pink* | navy crown, pink NBO | navy |
| **Green** *& gold* | forest-green crown, gold NBO | deep green |
| **Black** *& red* | black crown, red NBO | bone, with ink type |
| **Tan** *& brown* | tan crown, brown NBO | deep brown |
| **Blue** *& orange* | royal-blue crown, orange NBO | orange, with ink type |
| **Red** *& white* | red crown, white NBO | ink |
| **Olive** *& cream* | olive crown, cream NBO | deep olive |

Eight loud, proud grounds, one per click. Each colourway is named for its crown colour, with the letter colour as the italic second half, so the name always matches the cap. Swahili lives in the stories (*kijani na dhahabu*, *nyeusi na nyekundu*), not in the names.

### Art direction, v2 (what we took from Lando Norris, and what we made ours)
| His site | Ours |
|---|---|
| Topographic contour lines behind everything | Contour lines generated from a terrain field seeded with **1795**, Nairobi's altitude in metres |
| One neon accent (lime) | One accent: **rose**, plus gold on the Kijani green kanga section |
| Heavy grotesk + serif italic in the same headline | Archivo 62% black + Instrument Serif italic |
| Hand-drawn scribbles and signature | The scribbled "pick yours" arrow, and the wordmark's hand-drawn *ka* as the signature |
| Huge name, cut-out portrait overlapping it | Giant **NAIROBI** always in front and fully legible, a fanned deck of cap photos tucked under it, letters spreading apart on scroll |
| "Next race" card, fixed bottom-left | "Next drop" card with a live countdown |
| Minimal header: store pill, small logo, square menu | Shop and Bag pills, NBO centred, clock, KES/USD, square menu |
| Horizontal galleries | Drop 001 scrolls sideways, one photographed colourway per panel, its giant name above |

### The kanga (proposal)
Kangas carry a *jina*, a message in the border. Every Los Kanairos drop gets its own kanga, and every cap ships wrapped in it. Drop 001's jina: **"Penye nia pana njia"** ("Where there is a will, there is a way"). The site generates the design in each colourway. It doubles as packaging, a giveaway for The List and a merch item, and it puts East African craft into the unboxing. Needs a supplier quote before it is promised publicly.

---

## 4. The exclusivity mechanics (on the site now)

1. **254 per colourway**, numbered 001–254, one for every digit of the country code.
2. **Drop 001 — Taji** releases on **Jamhuri Day, 12.12, at 12:12 EAT**.
3. **The List** gets the link 30 minutes early (11:42 EAT), with a size held at checkout.
4. **No restocks**, said plainly and often.
5. **The roundel:** the Los Kanairos patch on the side of every cap, the brand's signature in thread.

*Removed in v3 because they are not on the rendered cap:* the gold visor seal, the Kijani undervisor and "254" on the back. Bring any of them back with the manufacturer if you want them.

---

## 5. Social playbook (first 30 days)

- **Countdown grid:** 9 posts, 9 days to 12.12, each one a single detail of the cap (the raised NBO, the roundel, the visor stitching, the numbered label), then all eight colourways in the last post.
- **"Where's your mtaa?"**: short videos of people wearing the cap in their neighbourhood, name and estate on screen. Feeds the marquee on the site.
- **Coordinates drops:** like Corteiz's GPS pop-ups, a pop-up announced as a pin drop (Kenyatta Avenue, a Westlands rooftop, a matatu).
- **Matatu collab:** one nganya painted maroon with the NBO mark for launch week.
- **Diaspora angle:** "+254, wherever you are" content aimed at Kenyans in London, Dallas, Dubai, Toronto; the USD toggle is already on the site.
- **WhatsApp first:** The List collects WhatsApp numbers because that is where Kenya actually reads messages.

---

## 6. Next steps

1. **More angles.** The eight three-quarter renders are live. Next: side (roundel), front, back, under, and lifestyle in Nairobi. Shot list and prompts are in [MOCKUP-BRIEF.md](MOCKUP-BRIEF.md). Drop files into `assets/mockups/` and the site picks them up.
2. **Strike-offs from the manufacturer** for both marks, matched to the hex values in the brief.
3. **Kanga supplier quote:** printed cotton, about 1.1 × 1.6 m, one design per drop.
4. **Commerce backend:** Shopify (with an M-PESA app) or a custom checkout, plus The List into a CRM or the WhatsApp Business API.
5. **Confirm the details on the site:** prices (KES 7,500 each), specs, delivery promises, the drop date and the kanga. They are working copy until you sign them off.
