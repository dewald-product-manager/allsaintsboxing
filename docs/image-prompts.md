# Image prompt document

This document lists every place on the All Saints Boxing website that shows an image. For each place it gives the file name, the shape the layout needs and a prompt to generate the image.

Two rules apply to every image:

1. **One look.** Every image is shot in one of four looks. All four use the same light, finish and colours (see "The look").
2. **Each image appears once.** Each place has its own file. No photo appears in two places, and no product photo also appears on a page.

Some places must show real people or the real gym. Never generate those (see "Real photos only").

---

## How to add an image

1. Generate the image in the shape given. The long edge must be at least **2800 px**, and 4000 px or more is better.
2. Save it as a JPG or PNG with the **exact file name** in the table, for example `index-classes.jpg`.
3. Put the new originals in one folder and run `npm run images -- <folder>`. The script writes AVIF and WebP files at up to five widths (480, 900, 1400, 2000 and 2800 px) into `public/images/` and records them in `src/data/images.json`. For `sil-red-*` files it also makes the cut-out version that the home hero needs. Every build re-checks this, so a photo is never shown larger or heavier than the screen needs.
4. Copy the originals into `brand-source/photos/`. The script never enlarges an image, so a sharper version can't be recovered later.
5. Before you publish, check that the set looks like one shoot. Run `node scripts/contact-sheet.mjs public/images sheet.png` and look at `sheet.png`. If one image is brighter, warmer or more colourful than the rest, regenerate it.

**Status key**

| Status | Meaning |
|---|---|
| **Keep** | It already fits the look. Don't change it. |
| **Replace** | Generate a new image in the look. The current one stays on the site until the new one arrives. |
| **New** | This place repeats an image today. It needs its own file. The site shows the old image until the new file exists and the page is pointed at it. |
| **Real** | It must be a real photo. Don't generate it. |
| **Done** | The new image is on the site. |
| **Done, low-res** | The new image is on the site, but it's below 2800 px. Generate it again at full size, then re-run the steps above. |

---

## The look

### House block (paste after every prompt)

> Editorial boxing photograph for a premium, minimal boxing gym brand, in the spirit of a high-end sportswear campaign. Full-frame camera, 85 mm lens, f/2.8. One hard light source; everything it doesn't touch falls to deep black. Rich blacks that keep their detail, warm natural skin tones, a slightly matte finish and fine film grain. Colour comes only from the set: blood red (#B3121B to #E10600), misty teal (#A9C4C6 to #24474F) or warm gold highlights on leather and skin (#C9A45C). No daylight, no white or pale backgrounds, no blue sky, no coloured light other than red or teal. No text, no watermark, no visible brand logos on gloves, clothing or equipment, no borders, no vignette that fades to grey.

### The four looks

Each prompt below names its look. Paste the look's block, then the house block.

**A. Red silhouette.** Used for the home hero and the closing "Show up. Every time." band on every inner page.

> Studio photograph. A seamless, saturated red backdrop lit evenly from behind: #E10600 at the centre, falling to #8A0A10 at the edges. The person is a pure black silhouette with crisp edges and no light on the front. Gloves, wraps and hair read clearly in outline. No floor visible. The figure faces right. At least 12% of the frame is empty above the head.

**B. Teal mist silhouette.** Used for full-width photo bands between sections, the runs section and the confirmation page.

> Studio photograph. A seamless misty teal backdrop with a light haze, brightest (#A9C4C6) behind the figure and falling to #24474F at the edges. The person is a near-black silhouette with a faint rim of light along the shoulders and arms. The body's outline reads clearly. Quiet, still, focused.

**C. Black room.** Used for programme photos, home page panels, galleries and page headers. Real training moments, lit like a film still.

> A dark boxing gym: a black-painted brick wall and worn leather heavy bags fading into black. One hard key light from high on the left lights the subject from the side, so half the face is in shadow. Sweat catches the light, and leather picks up warm gold highlights. At least 40% of the frame is near-black. Shot during real training, not posed for the camera.

**D. Product studio.** Used for every shop photo. See "Product images".

### What breaks the look

Leave these out of every image:

- daylight and windows
- white, beige or pastel backgrounds
- blue or purple skies
- coloured light other than red or teal
- busy commercial gyms
- MMA gear
- visible brand logos
- smiling-at-camera stock poses

### Rules for people

- **Correct boxing only:** wrapped hands, chin down, hands up, a real boxing stance. No MMA gloves, kicks or grappling.
- **Cast the people who train in Pretoria:** Black, white, Indian and coloured South Africans, men and women, mostly 18 to 45, plus juniors where noted.
- **Never present a generated person as a real member, coach or fighter.** Don't use one for a coach portrait, the fighter section, reviews or the About story.
- **Juniors:** plain clothing, a safe distance from any contact, joyful but focused.

---

## Repeats on the site today

All of these are fixed except the closing bands, which still use `sil-red-guard`.

| Image | Where it repeats | Fix |
|---|---|---|
| `sil-red-guard` | The closing band on 8 inner pages | One `band-*` image per page (8 files) |
| Programme main photos | "Find your way in" on the home page shows each programme's main photo again | One `index-*` image per programme (6 files) |
| `kid-raise` | Home juniors panel and the Juniors page main photo | `juniors-hero` for the Juniors page |
| `pads-brick` | Private coaching main photo and the Focus Mitts product | `private-hero`, and a studio product photo |
| `bag-backlit` | Private coaching detail and the Bag Mitts product | `private-detail`, and a studio product photo |
| `real-class` | The home "room" section and the Classes detail | `classes-detail` |
| `real-sparring` | The home "room" section and the Sparring detail | `sparring-detail` |
| `juniors-guard`, `gloves-yellow`, `glove-yellow-blur` | Lifestyle photos used as product photos | Studio product photos |

---

## Site images, page by page

Shapes are width:height. Where the layout crops differently on phones, the safe area says where the subject must sit.

### Home page

| Place | File | Shape | Look | Status |
|---|---|---|---|---|
| Hero | `sil-red-punch` | 3:2 | A | Done |
| "Boxing. Nothing else." | `jab-studio` | 3:2, subject in the right half | C | Keep |
| "Find your way in": Classes | `index-classes` | 4:5 | C | Done with a supplied photo (two women at the heavy bags; see brand-source/originals/index-photos-3-process.mjs). |
| "Find your way in": Juniors | `index-juniors` | 4:5 | C | Done (supplied photo, see brand-source/originals/index-photos-3-process.mjs; earlier ones are in brand-source/replaced) |
| "Find your way in": Women | `index-women` | 4:5 | C | Done (supplied photo, see brand-source/originals/index-photos-2-process.mjs; the generated one is in brand-source/replaced) |
| "Find your way in": Private coaching | `index-private` | 4:5 | C | Done with a supplied stock photo (a boxer at a red bag in a hazy gym). The prompt below can still replace it with a clearer one-to-one moment. |
| "Find your way in": Sparring | `index-sparring` | 4:5 | C | Done (supplied photo, see brand-source/originals/index-photos-2-process.mjs; the generated one is in brand-source/replaced) |
| "Find your way in": Runs | `index-runs` | 4:5 | B | Done (supplied photo, see brand-source/originals/index-photos-3-process.mjs; the generated one is in brand-source/replaced) |
| "The room" (3 photos) | `real-ring`, `real-class`, `real-sparring` | 3:4, 4:3, 3:4 | Real | Graded and enlarged for now (scripts/grade-room.mjs). Reshoot at 2800px+, then re-run the grade. |
| "The All Saints app" | none | No photo: the section draws a phone preview | – | – |
| "Ready to commit?" | `victory-raise` | Wide, on pure black; the bottom of the frame sits under the text. | Supplied: a faceted bronze boxer, arms up, with a gold glow added (brand-source/originals/victory-raise-process.mjs). Replaced `dawn-raise`, which stays in public/images. | Done |

**Prompts**

- **`sil-red-punch`** (A): A boxer throwing a straight jab with the lead arm fully extended, waist-up to knee-up, placed slightly left of centre with empty red space in front of the glove. 3:2, 4200 × 2800 px.
- **`index-classes`** (C): A boxing class in progress on the gym floor. In front and sharp, a white woman in her early thirties, hair tied back, black sports top, red wraps and black gloves, in her stance throwing a jab, eyes forward, focused. Behind her, four or five boxers of mixed ages and backgrounds in rows doing the same drill, softer and falling into darkness, heavy bags hanging at the edges of the room. She is centred, chest-up to waist-up, her face in the upper-middle third. 4:5, 2800 × 3500 px.
- **`index-juniors`** (C): A 10 to 12-year-old in a plain black T-shirt and red gloves in a proud guard, looking past the camera, a small smile held back, chest-up, subject centred. 4:5.
- **`index-women`** (C): A woman with braided hair wrapping her hands with black wraps, head slightly down, concentrating, light catching her knuckles and cheekbone, chest-up, subject centred. 4:5.
- **`index-private`** (C): One-to-one coaching in an empty gym after hours. A boxer in a black vest and red gloves listens, gloves up, while the coach, seen from behind over the shoulder and soft in the foreground, holds up one black focus mitt and shows the angle of a hook with the other hand. Only the two of them lit; the rest of the room falls to black. The boxer is sharp, chest-up, face in the upper-middle third. 4:5, 2800 × 3500 px.
- **`index-sparring`** (C): Two boxers in black headgear touching gloves before a round, seen from ringside through out-of-focus ropes, both faces half in shadow. 4:5.
- **`index-runs`** (B): A lone runner in a black hoodie mid-stride, side view, a full silhouette against teal mist, the ground a black line at the bottom. 4:5.
- **`dawn-raise`** (first light): Write this one as an original scene, not a copy of any film frame, actor, costume or location. A lone boxer at the top of long stone terrace steps in Pretoria at first light, seen from far below and behind, both arms raised with wrapped fists, a black hoodie pushed back, breath visible in the cold air. The sky grades from deep teal-black at the top to warm amber at the horizon. The figure is a crisp black silhouette just above the centre against the brightest part of the sky. The steps fall to pure black in the bottom third. Wide 3:2, 4200 × 2800 px. This is the only image allowed a warm sky.

### Programme pages

Each programme page has:

- **A main photo:** the right half of the screen on desktop, and the top of the page on phones. It's always 4:5, with the face in the upper-middle third.
- **A detail photo:** 4:3, beside the class times.
- **A closing band:** look A, listed under "Closing bands".

| Page | Place | File | Shape | Look | Status |
|---|---|---|---|---|---|
| Classes | Main photo | `pads-ring` | 4:5 | C | Replace: a full class set up on the floor |
| Classes | Detail | `classes-detail` | 4:3 | C | Done |
| Classes | Runs section | `run-group` | 21:9 on desktop, 4:3 on phones. The bottom 20% must be solid black ground. | B | Done |
| Juniors | Main photo | `juniors-hero` | 4:5 | C | Done |
| Juniors | Detail | `juniors-pads` | 4:3 | C | Done |
| Women | Main photo | `woman-dark-guard` | 4:5 | C | Keep |
| Women | Pair, left | `woman-ropes-wraps` | 4:5 | C | Keep |
| Women | Pair, right | `women-pair-2` | 4:5 | C | Done |
| Women | Detail | `woman-red-punch` | 4:3 | A/C | Keep |
| Private coaching | Main photo | `private-hero` | 4:5 | C | Replace (low-res, 1122 px, and a better moment) |
| Private coaching | Detail | `private-detail` | 4:3 | C | Done |
| Sparring | Main photo | `bout` | 4:5 | C | Done, low-res (1122 px) |
| Sparring | Detail | `sparring-detail` | 4:3 | C | Done, low-res (1448 px) |

**Prompts** (all look C, except `run-group`)

- **`pads-ring`**: A boxing class set up and under way, seen from a high corner of the room: eight to ten boxers in pairs across the floor, one of each pair holding black focus mitts, the other throwing combinations, heavy bags along the brick wall, the ring's ropes in the far background. The nearest pair is sharp: a white woman in a black sports top throwing a straight right into her partner's mitts. Men and women, Black, white, Indian and coloured South Africans. One hard light over the floor, the edges of the room in black. Her face in the upper-middle third. 4:5, 2800 × 3500 px. (A different woman and angle from `index-classes`, so the two never read as the same photo.)
- **`classes-detail`**: A row of boxers on the gym floor in stance, shot low from the side so they recede into darkness, the nearest one sharp, the rest soft. 4:3.
- **`run-group`** (B): Five runners in black kit cresting a low ridge at dusk, side view, spaced out, each a crisp silhouette against teal mist. The ridge is a solid black band across the bottom 20% of the frame. Wide 21:9, 5600 × 2400 px, with the runners in the middle third so a 4:3 crop still holds them.
- **`juniors-hero`**: A 12-year-old girl in a plain black T-shirt and red gloves in her stance, chin down, eyes up at the camera, determined, a dark gym behind her. 4:5.
- **`juniors-pads`**: A 10 to 12-year-old in a plain white T-shirt and red gloves hitting a focus mitt held low by an adult coach whose face is out of frame. 4:3.
- **`women-pair-2`**: A woman in a black sports top and black gloves resting her forearms on the top rope of a ring between rounds, breathing hard, looking into the camera, a dark gym behind her. 4:5.
- **`private-hero`**: One-to-one pad work inside the ring, seen from the corner post: the boxer, sharp and facing the camera at three-quarters, lands a left hook on the coach's raised mitt; the coach is side-on and half out of frame, face turned away. Sweat catches a single hard light from above, the ropes run soft across the foreground, the gym behind is black. The boxer's face in the upper-middle third. 4:5, at least 2800 × 3500 px.
- **`private-detail`**: A coach's hands wrapping a boxer's hand with black wraps, a close-up, the light raking across the knuckles. 4:3.
- **`bout`**: Two amateur boxers in red and black headgear exchanging punches, shot through the ropes from ringside, hard overhead ring light, sweat spray in the beam. 4:5.
- **`sparring-detail`**: A boxer sitting on the ring stool between rounds, headgear on, a coach's hand on their shoulder giving instructions, the coach's face out of frame. 4:3.

### Other pages

| Page | Place | File | Shape | Look | Status |
|---|---|---|---|---|---|
| About | Main photo (words sit over the dark bottom third) | `bags-guard` | 16:9, the bottom third near-black | C | Done |
| About | Band | `sil-teal-guard` | 21:9 | B | Keep |
| Your first session | Band | `first-session-band` | 21:9 (4:3 on phones, subject centred) | B | Done |
| Membership | Band | `sil-teal-hips` | 21:9 | B | Done (new version) |
| Application received | Background | `sil-teal-flex` | 3:2 | B | Keep |
| Shop | Header | `speedbag` | 3:2, subject in the right third | C | Generated, but not used: the shop header has no photo now. Keep it for a later banner. |
| Page not found | Background (dimmed) | `hero-ring` | 16:9 | C | Keep |

**Prompts**

- **`bags-guard`** (C): A woman in a black training top holding a high guard between two heavy bags, her eyes just visible over her gloves, the subject in the right half, the lower third falling to black. 16:9, 4200 × 2360 px.
- **`first-session-band`** (B): A beginner's first stance: a boxer in silhouette with wrapped hands and no gloves, feet set, hands up, a coach's silhouette beside them adjusting their elbow. Wide 21:9, with both figures in the middle third.
- **`speedbag`** (C): A worn black leather speed bag mid-swing with slight motion blur, one hard spotlight from above left, a red heavy bag out of focus behind, the subject in the right third. 3:2.

### Closing bands ("Show up. Every time.")

Not generated yet. Every inner page ends with this band, and all of them show `sil-red-guard` today. Each page gets its own red silhouette in look A, so the series reads as one set without any image repeating. The site flips each image and places it on the right, so the figure must **face right** in the original.

| Page | File | Pose |
|---|---|---|
| About | `band-about` | Standing tall in a high guard, chin tucked |
| Your first session | `band-first-session` | Pulling a hand wrap tight with their teeth |
| Membership | `band-membership` | Mid-skip with a speed rope, the rope a blurred arc |
| Classes | `band-classes` | A lead hook, hips turned |
| Juniors | `band-juniors` | A junior boxer, about 11, in a proud guard |
| Women | `band-women` | A woman with a ponytail throwing a straight right |
| Private coaching | `band-private` | A boxer hitting a mitt held by a coach (two figures) |
| Sparring | `band-sparring` | Two boxers touching gloves (two figures) |

**Prompt for every band** (A): `[pose from the table]`, waist-up to knee-up, placed slightly left of centre with empty red space in front. 3:2, 4200 × 2800 px.

---

## Product images

Every product photo must look like it came from **the same shoot**: one set, one light and one camera angle for the whole range. The shop shows each one in a 4:5 card.

### Studio block (paste after every product prompt, instead of the house block)

> Product photograph on a seamless charcoal background (#141416) with a soft circular pool of light behind the product, falling to near-black at the edges. One large soft key light from the upper left at 45°, plus a thin warm gold rim light (#C9A45C) from behind on the right that traces the product's edge. The camera is 15° above the product, 85 mm lens, f/8, everything sharp. The product is centred and fills about 62% of the frame height, with a soft contact shadow beneath it. No props, no hands, no text, no visible brand logos. Colours true to life. 4:5, 2800 × 3500 px.

### One pose per category

| Category | Pose |
|---|---|
| Gloves | A pair standing upright on their cuffs, angled 20° toward each other, palms facing the camera |
| Protection | A single item, three-quarter front view |
| Equipment | Laid or coiled neatly, seen three-quarter from above |
| Apparel | Folded square and shot from directly above, or on an invisible mannequin, front view |
| Supplements | The tub or pouch front-on, with a small, neat mound of the powder beside it |

### Product prompts

The site currently shows the old photo where the table lists one. If there's no old photo, the product has no photo today.

| Product | File | Replaces | Prompt (then add the studio block) | Status |
|---|---|---|---|---|
| Training Gloves | `product-training-gloves` | `gloves-yellow` | A pair of 14 oz black leather boxing training gloves with hook-and-loop wrist straps and a subtle gold stitch line | Done |
| Sparring Gloves 16oz | `product-sparring-gloves-16oz` | `glove-yellow-blur` | A pair of 16 oz lace-up sparring gloves in matt black leather with white laces, thicker padding over the knuckles | Done |
| Junior Gloves | `product-junior-gloves` | `juniors-guard` | A pair of small 8 oz junior gloves in red with black hook-and-loop straps, sized for a child | Done |
| Bag Mitts | `product-bag-mitts` | `bag-backlit` | A pair of thin black leather bag mitts with a short wrist strap and minimal padding | Done |
| Hand Wraps 4.5m | `product-hand-wraps` | `shop-wraps` | Two rolled black cotton hand wraps, one partly unrolled in a loose S-curve showing the thumb loop | Done |
| Mouthguard | `product-mouthguard` | – | A clear boil-and-bite mouthguard beside its black ventilated case, the case open | Done |
| Sparring Headgear | `product-headgear` | `shop-headgear` | Black leather sparring headgear with cheek protection and a lace-up back | Done |
| Groin Guard | `product-groin-guard` | – | A black padded groin protector with a wide adjustable waist strap | Done |
| Speed Rope | `product-speed-rope` | `shop-rope` | A black coated steel speed rope with slim matt black handles, coiled in a loose figure of eight | Done |
| Focus Mitts | `product-focus-mitts` | `pads-brick` | A pair of curved black leather focus mitts with a red target circle, one standing, one leaning against it | Done |
| All Saints Training Tee | `product-all-saints-tee` | – | A heavyweight black cotton T-shirt, folded square, a small plain gold mark area on the chest | To do |
| All Saints Hoodie | `product-all-saints-hoodie` | `shop-hoodie` | A heavyweight black fleece hoodie, folded with the hood forward, a small plain gold mark area on the chest | To do |
| Training Shorts | `product-training-shorts` | – | Black lightweight boxing shorts with a wide elastic waistband, laid flat from above | To do |
| All Saints Cap | `product-all-saints-cap` | – | A black six-panel cap with a curved brim, three-quarter front view, a small plain gold mark area on the front | To do |
| Whey Protein 2kg | `product-whey-protein-2kg` | `shop-whey` | A matt black 2 kg tub with a plain label area, a small mound of off-white powder and a black scoop beside it | Done, low-res (1122 px) |
| Creatine 500g | `product-creatine-500g` | `shop-creatine` | A matt black 500 g pouch, standing, a small mound of fine white powder beside it | Done, low-res (1122 px) |
| Pre-Workout | `product-pre-workout` | – | A matt black tub with a plain label area, a small mound of red powder beside it | Done, low-res (1122 px) |
| Electrolytes | `product-electrolytes` | – | A matt black resealable pouch, standing, a clear glass of pale drink beside it | Done, low-res (1122 px) |
| Pre-Workout, second flavour | `product-pre-workout-2` | – | The same tub in the Mango + Calamansi flavour | Done, low-res (1122 px) |
| BCAA | `product-bcaa` | – | The tub front-on, a small mound of the powder beside it | Done, low-res (1122 px) |

**The supplement photos need a second pass.** All six are 1122 × 1402 px; generate them again at 2800 × 3500 px. Some have printed callout text around the product, which the rest of the set doesn't have; ask for a plain set. The pre-workout labels read "PERFOMAANCE BLEND", which is misspelt. The flavours shown on the site come from these photos (Strawberry Cream whey, Pineapple Guava creatine, Blood Orange + Yuzu and Mango + Calamansi pre-workout, Peach + Lime Salt electrolytes, Dragonfruit + Lychee BCAA), so change `src/data/products.ts` if the real stock differs.

**Labels and marks.** Image generators draw labels and logos badly. Leave label areas plain, then add the real product label or the All Saints mark in an image editor.

**Use product photos honestly.** A generated image may only stand in until the real stock arrives, and it must match what is sold: colour, size, closure and logo. Before launch, reshoot every product in this set from real stock. A shopper who receives something different from the photo can return it, and Google Merchant listings can be suspended.

**Optional detail shot.** You can add a close-up for each product page in the same set, such as the stitching, the inside of a glove or the fabric texture. Name it `product-<slug>-detail`. Product photos wire themselves in: once `product-<slug>` is processed it replaces the current photo everywhere in the shop. Add `product-<slug>-2`, `-3` or `-4` for more angles: the product page shows them all, and the shop grid fades to the second one on hover.

---

## Real photos only

Never generate these:

- **Coach portraits** (About page and the home page's "Your corner"): `coach-vusi`, supplied, cut to 4:5 (Coach Rayyaan still to come). Head and shoulders in look C, against the gym's own wall, for any replacements.
- **The fighter spotlight** (About page).
- **"The room"** (home page): `real-ring`, `real-class`, `real-sparring`.
- **The gym door and sign**, for Google Business Profile and the Contact page.

**How to shoot them**

- Use a modern phone or camera at full resolution (12 MP or more).
- Shoot in landscape and in portrait.
- Turn off the gym's mixed lights where you can and use one strong lamp from the side, so the photos match look C.
- Get each person's photo consent through their application, and written parental consent for juniors.

**Shot list**

- The ring with two members on pads
- The 04:30 class from the back of the room
- Friday sparring
- A coach wrapping a member's hands
- The 18:00 run leaving the gym
- The gym door and its sign

---

## Images no longer used

These files are in `public/images/` but no page shows them. Delete them once you're happy with the set:

- `heels-glove` and `kid-raise` (the home juniors and women panels were replaced by the app section)
- `speedbag` (see "Other pages")
- `woman-ring-gloves` and `woman-light-guard` (replaced)

- `bag-red`
- `brick-gym`
- `bw-portrait`
- `bw-woman`
- `fight-night`
- `sil-teal-raise`
- `sil-teal-stance`
- `woman-red-guard`
- `woman-red-jab`
- `wraps-pink`
- `wraps-woman`
