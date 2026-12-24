# Store assets: style guide and ChatGPT prompts

This guide covers the images the store still needs, how to make them in ChatGPT, and where to put them. There are four kinds:

1. The store hero: products and apparel in one composition.
2. Banners: one for each theme (Gear, Guards, Nutrition, Apparel) and one for each of the seven apparel ranges.
3. The gear figure: a boxer in full kit, with areas you can tap to open headgear, mouthguards, gloves, wraps and groin guards.
4. The garment photographs. These are the model shots the apparel mockups are built on.

Until each file exists, the site shows a placeholder in its place: a collage, a drawn figure or a drawn garment. You can add the files one at a time, in any order.

---

## How the apparel mockups work

The site does not use one photo for each design. It uses **one photograph for each garment and colour** (for example "tee, black") and lays the design on its print area in the browser. That is why:

- swiping changes the design while the person, the shirt and the background stay exactly still;
- switching from tee to hoodie only changes the photograph;
- 8 photographs (4 garments × 2 colours) cover all 90 designs. Adding a design later costs nothing.

The artwork in the Master Collection stays the source for printing. The site uses trimmed web copies made by `scripts/import-apparel.mjs`. Never hand those web copies to a printer.

**Every garment carries the All Saints mark.** The site places the official mark (`public/brand/logo-mark.svg`) on the sleeve of tees and hoodies and on the leg of shorts. Leave it out of the photographs: an AI copy of a logo is never exact.

---

## The look

The store uses the site's house look (see `docs/image-prompts.md`): dark, spotlit, gold on charcoal, with red and teal only as light.

| | |
|---|---|
| Ground | Seamless charcoal, #141416 at the edges, a soft pool of light behind the subject |
| Key light | One large soft light from the upper left, 45° |
| Rim light | A thin warm gold rim (#C9A45C) from behind on the right |
| Accents | Blood red (#B3121B to #E10600) or misty teal (#A9C4C6 to #24474F), only as light or backdrop, never both in one image |
| Finish | Matte, rich blacks that keep their detail, fine film grain, true-to-life colour |
| Never | Daylight, white or pastel grounds, purple or blue light, visible brand logos, text, watermarks, borders, props that aren't boxing |

### Studio block (paste after every prompt in this guide)

> Editorial studio photograph for a premium, minimal boxing gym brand, in the spirit of a high-end sportswear campaign. Seamless charcoal background (#141416) with a soft circular pool of light behind the subject, falling to near-black at the edges. One large soft key light from the upper left at 45°, plus a thin warm gold rim light (#C9A45C) from behind on the right. Full-frame camera, 85 mm lens. Rich blacks that keep their detail, warm natural skin tones, matte finish, fine film grain. No daylight, no white or pale background, no coloured light except where asked, no text, no watermark, no visible brand logos, no borders.

### People

- Correct boxing only: wrapped hands, chin down, hands up, a real stance. No MMA gear.
- Cast the people who train in Pretoria: Black, white, Indian and coloured South Africans, men and women, mostly 18 to 45.
- Generated people are models, never presented as members, coaches or fighters. Never use AI to alter a photo of a real member.

### Using ChatGPT

1. Start a new chat for each set (the hero, the banners, the garment photographs), so the look carries through the set.
2. Attach the reference files named in each prompt. Say "Use the attached images as reference for the products only; match the look described below."
3. Ask for the shape and size given. If ChatGPT can't make that size, ask for the largest it can, in the same shape.
4. After the first image you like, keep using that chat and say "Same lighting, same ground, same camera" for the rest.

---

## 1. Store hero

| File | Shape | Size | Where |
|---|---|---|---|
| `store-hero.jpg` | 16:9 | 3840 × 2160 | The top of `/store/` |

The page title and the search sit over the **left 40%**, so keep that side dark and empty. The composition sits in the right 60%. On phones the image is cropped to the centre-right, so keep the main subject between 50% and 85% across.

**Attach:** the gloves photo, the whey tub photo, a screenshot of a tee mockup from the site, and the gold logo (`brand-source/all-saints-boxing-clean.png`) as a colour reference only.

> A striking still-life composition for a boxing store: a pair of red leather boxing gloves hanging by their laces from above, a folded black heavyweight tee with a bold graphic print, a bone-coloured hoodie draped over a low black plinth, a rolled pair of red hand wraps, a black mouthguard case and a matte black supplement tub. Arranged as one sculptural group on stepped black plinths of different heights, like a luxury fashion window display. The group sits in the right 60% of the frame; the left 40% falls to plain deep charcoal, empty. A single beam of light from high above catches the gloves and the tee print, with a faint red glow on the back wall behind the group. Clean, premium, confident. 16:9, 3840 × 2160 px.

Then paste the studio block.

---

## 2. Banners

Banners sit at the top of each section, with the name and a link over the **left third**. Keep that side dark. Shape 16:9 at 3200 × 1800. On phones they are cropped to 4:3 around the centre, so keep the subject in the middle 70%.

### Theme banners

| File | Prompt |
|---|---|
| `banner-gear.jpg` | A boxer's hands in red leather training gloves, one glove resting on top of a stacked pair of black focus mitts, a coil of red hand wraps beside them on a black wooden bench. Close, low angle, the gloves catch warm gold light. Subject in the right two-thirds. |
| `banner-guards.jpg` | Black leather sparring headgear on a matte black stand, three-quarter front view, a black mouthguard in its open case and a black groin guard set beside it on a stepped plinth. A cool teal haze on the wall behind. Subject in the right two-thirds. |
| `banner-nutrition.jpg` | Three matte black supplement tubs of different heights with blank labels, a black shaker bottle and a small neat mound of white powder on a black stone slab. Fine droplets on the shaker catch the gold rim light. Subject in the right two-thirds. |
| `banner-apparel.jpg` | A model from the waist up in a black heavyweight tee with a bold graphic print, wrapped hands resting on the top rope of a boxing ring, looking down. A second tee in bone colour hangs folded over the rope beside them. Subject in the right two-thirds. |

Then paste the studio block. For the apparel banner, attach two or three designs from the collection and say: "Print the attached artwork on the tees exactly as given; do not redraw or add to it."

### Range banners

Each range banner shows the range's own world, so it reads before you see a design. **Attach three designs from that range** as style references.

| File | Range | Art direction | Prompt |
|---|---|---|---|
| `banner-core.jpg` | All Saints Core | Typography with small effects | A black heavyweight tee laid perfectly flat, seen from directly above, the attached typography design printed in cream and gold across the chest. Beside it a folded bone tee with a dark print. Precise, quiet, luxurious, like a tailor's table. |
| `banner-corner-culture.jpg` | Corner Culture | Editorial illustration | A model in the boxing ring corner, sitting on the stool between rounds, wearing a bone tee printed with the attached cut-paper illustration. Red light from behind, a towel over one shoulder. |
| `banner-motion-theory.jpg` | Motion Theory | Minimal athletic | A model mid-step in light footwork on a clean pale-grey floor that fades into charcoal, wearing a bone tee printed with the attached minimal line design. Motion blur on the trailing foot only. Lime and lilac accents only in the print. |
| `banner-everyday-fighters.jpg` | Everyday Fighters | Monochrome realism | A model on an early-morning city street in Pretoria, jacaranda trees soft in the background, wearing a bone tee printed with the attached monochrome figure. Gym bag over one shoulder, wrapped hands. Low warm light, the street falling into shadow. |
| `banner-old-school-rituals.jpg` | Old School Rituals | Vintage sporting | A wooden locker-room bench with a bone tee folded on it, printed with the attached vintage illustration, beside old leather gloves, a roll of cloth wraps and a tin bucket. Warm tungsten light, aged wood. |
| `banner-street-revolution.jpg` | Street Revolution | Graffiti streetwear | A model leaning against a dark wall with faded graffiti, wearing a black tee printed with the attached graffiti design, gloves slung over one shoulder by their laces. Red light raking across the wall. |
| `banner-immortal-rounds.jpg` | Immortal Rounds | Collectible fight posters | A black tee with the attached design ("The Will to Rise") framed behind glass on a dark wall like a collectible poster, a single gallery light above it. |

Then paste the studio block. Keep the generated people as anonymous models.

**Immortal Rounds:** only IR-08 "The Will to Rise" is on the site. The other 13 designs show real boxers' likenesses, quotations or the Rocky films. They stay on hold until the rights are cleared (see the Master Collection's printing guide). Don't use them in banners.

---

## 3. Gear figure

| File | Shape | Size |
|---|---|---|
| `gear-figure.jpg` | 3:4 | 2400 × 3200 |

The figure on the store page links each area of the body to its kit. It needs one boxer, front on, in full kit, centred, head to knees.

> Front-facing studio portrait of a boxer in full sparring kit, standing square to the camera in a relaxed guard: black leather headgear with cheek protection, a black mouthguard visible between slightly parted lips, red leather boxing gloves held up at chin height either side of the face, red hand wraps visible at the wrists below the glove cuffs, a black groin guard worn over black boxing shorts, bare torso or a fitted black tank top. Framed from the top of the head to just below the knees, centred, with even space either side. The figure is lit clearly from the front left so every piece of kit reads; the background is plain deep charcoal. 3:4, 2400 × 3200 px.

Then paste the studio block.

After it's on the site, the tap areas need moving onto the real photo. They're listed as percentages in `src/data/store.ts` (`gearSpots`). Send the photo and I'll measure them, or open the photo in any editor and read off where the head, mouth, each glove, the wrists and the groin sit, as a percentage of the width and height.

**On the site now.** The gym's own studio image of a model in full kit (supplied 24 December 2026). It shows every piece the points link to.

- Original: `brand-source/originals/gear-figure-source.jpg` (5440 × 4096). The steps that made the site's version are in `brand-source/originals/gear-figure-process.mjs`.
- Processing: a 3:4 window centred on the figure, with room added above his head (his hair fades in where the original's top edge was). His thighs fade into the page's ink below the gloves, and the blacks are lifted to the page's ink (#0a0a0b), so no rectangle shows around him. The result is `brand-source/photos/gear-figure.jpg` (1800 × 2400).
- The points (`gearSpots` in `src/data/store.ts`) sit on the headgear, the mouthguard, the wrap on the left of the photo, the cup of the groin guard and the glove on the right of the photo.
- He is a model, not a member or coach, and the site doesn't present him as one.
- The stock photo it replaced (Unsplash `sszNzx2Zik0` by Uyannah Nicholas), as it was processed for the site, is kept at `brand-source/replaced/gear-figure-unsplash.jpg`.

---

## 4. Garment photographs

These matter most. Every design on the site appears on these photographs, so **all of them must show the same model, the same pose, the same light and the same background.** The only thing that changes is the garment.

| File | Garment | Framing |
|---|---|---|
| `tee-black.jpg` / `tee-bone.jpg` | Heavyweight crew-neck tee | Top of the head to the hips |
| `hoodie-black.jpg` / `hoodie-bone.jpg` | Pullover hoodie, hood down, front pocket | Top of the head to the hips |
| `cap-black.jpg` / `cap-bone.jpg` | Six-panel cap, curved peak, worn facing forward | Head and shoulders |
| `shorts-black.jpg` / `shorts-bone.jpg` | Boxing shorts with a wide elastic waistband | Waist to the knees |

Shape 4:5, 2400 × 3000 px. Black is a soft black (#1C1C1F); bone is a warm off-white (#E4DDCF).

**What the print needs:** the area where the design goes must be **blank, flat, front-on and evenly lit**. On tees and hoodies that's the centre of the chest; on caps the front panel; on shorts the left leg. No logos, no seams, no folds and no hands crossing it. Shadows from the light can fall across it; that's what makes the print look real.

### Step 1. The master shot

Make this one first and don't move on until it's right. Every other shot is an edit of it.

> Catalogue fashion photograph of a fit South African model in their late twenties, standing straight and square to the camera, arms relaxed by their sides and slightly away from the body, shoulders level, chin level, calm neutral expression, looking just past the camera. Wearing a plain black heavyweight cotton crew-neck tee (#1C1C1F), boxy fit, with no print, no logo and no label. The chest of the tee is smooth and flat, with no folds across it. Black trousers. Framed from the top of the head to the hips, centred. 4:5, 2400 × 3000 px.

Then paste the studio block.

### Step 2. The other garments

Stay in the same chat, attach the master shot, and edit it one garment at a time:

> Edit the attached photograph. Change only the clothing to [a plain bone-coloured heavyweight cotton crew-neck tee (#E4DDCF)]. Keep the model, face, hair, pose, arms, framing, camera, lighting, shadows and background exactly the same. No print, no logo, no label. The chest stays smooth and flat.

Swap the part in brackets for each garment:

- `a plain black pullover hoodie (#1C1C1F), hood down and resting flat behind the neck, a kangaroo pocket at the front, ribbed cuffs and hem`
- `a plain bone-coloured pullover hoodie (#E4DDCF), hood down…` (as above)
- For caps, ask for a new framing of the same model: `Show the same model from the chest up, wearing a plain black six-panel cotton twill cap with a curved peak, facing straight forward. Keep the face, light and background the same. No logo on the cap.`
- For shorts: `Show the same model from the waist to the knees, wearing plain black boxing shorts with a wide elastic waistband, the left leg smooth and flat facing the camera. Bare legs, same light and background. No logo.`

If an edit changes the face, the light or the background, regenerate it. Consistency is the point.

### Step 3. Put them on the site

1. Save the eight files with the exact names above in `brand-source/apparel-photos/`.
2. Run `node scripts/make-garment-bases.mjs --from brand-source/apparel-photos`.
3. Each garment's print area and mark position are set in `src/data/apparel.ts` (`print` and `mark`, as percentages of the photo's width and height). Measure where the chest panel sits on the new photos and update them, or send the photos and I'll do it.

Later garments (jackets, track trousers) follow the same steps. Add them to `garments` in `src/data/apparel.ts` with their own print area.

---

## Adding the other images

1. Put the hero, banner and figure files in one folder and run `npm run images -- <folder>`. Copy the originals into `brand-source/photos/`.
2. The site picks each one up by its name on the next build: `store-hero`, `banner-<theme>`, `banner-<range>`, `gear-figure`.
3. Check that the set looks like one shoot: `node scripts/contact-sheet.mjs public/images sheet.png`.

## Adding designs

1. Add the artwork to the Master Collection and its row to `00 - Artwork Index.csv`.
2. Run `node scripts/import-apparel.mjs "<path to the Master Collection>"`.
3. The design appears on its range, on all four garments, at the next build.
