# All Saints Boxing Academy design assets

The brand range in one place: the logo in every colourway, the palette, the icons, the business card, the letterhead,
the invoice, the quote and the email signatures. Everything is drawn from the academy's own logo, the colours of its
website and its typeface, Archivo, and is rebuilt with one command (see the end).

**The logo.** The academy's logo is metallic artwork: gold and silver gradients over clean vector shapes, with a
traced picture of a glove. It is kept as it is, as the full-colour logo for screens. For print, embroidery, small
sizes and light grounds there is now a flat logo, drawn from the same vector shapes with one solid colour each. Its
glove is the logo's own clean outline with the cuff and the thumb drawn in, not the traced picture, and where the glove
and the letters overlap the star, a small gap keeps the shapes apart, so the flat logo also works in one colour.

| Folder | What is in it | Use it for |
|---|---|---|
| `logo/` | The full logo (`allsaints-logo-*`) and the emblem alone (`allsaints-mark-*`): `fullcolour` (the metallic original), `gold-bone` (flat, for ink and dark grounds), `gold-ink` (flat, for white and light grounds), and one colour: `gold`, `ink`, `white` and `black`. Each as SVG, PDF and a 2400 px PNG on transparent. | The metallic logo on screens, on ink or dark photographs. The flat ones for anything printed, stitched, cut or engraved, and on white. Send printers, signwriters and embroiderers the flat PDF or SVG. |
| `palette/` | `palette.pdf` and `palette.png`: each colour with its hex, RGB and where it goes. | Briefing printers, signwriters and other designers. |
| `favicon/` | The website's own icons, copied as they are: `favicon.ico` (16, 32 and 48 px), `icon.png` and `apple-icon.png`, the home-screen icons at 192 and 512 px (`icon-*` and the Android `maskable-*`), and the app-store icons (`ios-app-store-1024.png`, `android-*`). | Any platform that asks for an icon. They are made by `scripts/build-icons.mjs`. |
| `stationery/` | The business card: `business-card-allsaints.html`, the PDF with bleed, and each side as SVG with the text as outlines. `business-cards-print.pdf` and `business-cards-a4.pdf`. `letterhead.html` and `letterhead.pdf`. `invoice.html` and `quote.html`. `email-signature-allsaints.html`. `fonts/`. | Printing, letters, quotes and invoices, everyday mail. |
| `email-signatures/` | `index.html`: both signatures as they will look, with a copy button and the steps for each mail app. `img/` holds the signature picture. | Installing the signatures. |
| `preview/` | `card-front.png`, `card-back.png` (1080 x 600, cut to size), `letterhead.png` (1240 x 1754), `signature.png`, `logo.png` and `mark.png` (2400 x 1350, the metallic logo on ink). | The studio's portfolio. |

The metallic SVGs are the academy's own files (`public/brand/logo-full.svg` and `logo-mark.svg`) with their
gradients and soft shadow. Their PDFs leave the shadow out, so a printer still gets pure vector. Gradients print as
printed colour, not as metal: for print, use the flat logo, or ask the printer to run the gold parts in gold foil.
The BOXING lettering in the source artwork is traced, with slightly uneven edges that show only when it is very large.

## Colour

| Name | Hex | Use |
|---|---|---|
| Ink | `#0A0A0B` | The ground: the website, the business card and every dark surface. On paper, the type. |
| Gold | `#C9A45C` | The one accent: the star and ALL SAINTS in the logo, a label, a rule, a button. Not for small type on white. |
| Bone | `#ECE8DF` | Type on ink, and the silver parts of the logo when it is printed flat. |
| Red | `#B3121B` | The sparring marker on the timetable. Small and rare, never a ground. |
| Coal | `#121214` | Bands and panels one step up from ink. |
| Steel | `#1D1E21` | Raised panels and fields on the website. |
| Grey | `#9B968D` | Quiet type and labels on ink. |
| Light gold | `#E3C486` | Gold on hover and in highlights. Screen only. |
| Mist | `#A9C4C6` | The cool teal of the photographs, and one quiet page ground. |

The website's rule is a black canvas, bone text and one gold accent, with red and teal coming in with the photographs.
On paper the page is white and ink does the reading: quiet type is ink at 70 % (`#545454`) and 60 % (`#6C6C6D`), the
strengths the website gives ink type. The hex values are screen colours (RGB): ask the printer to match them to their
CMYK profile and send a proof, and to print the ink grounds as a rich black.

## Type

- **Archivo** (Regular, Medium and SemiBold) for everything you read.
- **Archivo Condensed Heavy** for names and titles, in capitals, the way the website sets its headlines (Archivo at
  62 % width and weight 860).

Archivo is the website's only typeface, free under the SIL Open Font License (`stationery/fonts/OFL-Archivo.txt`).
`stationery/fonts/Archivo-Variable.woff2` is a copy of the variable font the website ships (every weight and width);
the other files are fixed cuts of it, made by the build so that PDFs carry real fonts. The `.woff2` files are what the
HTML files use; the `.ttf` files are the same fonts to install on a computer (select them, right-click, Install). They
hold the Latin letters with accents, not every script.

## Business card

90 x 50 mm with 3 mm bleed, so each PDF page is 96 x 56 mm. Both sides are ink. Page 1 is the front (the flat logo
alone, gold and bone), page 2 the back (the name, the line, the emblem small in the corner and the details). All type
sits at least 5 mm inside the cut, and the SVGs carry the text as outlines, so no fonts are needed to print them.

- `business-cards-print.pdf` is for a print shop: each side on its own page with crop marks, and the trim and bleed set in the file.
- `business-cards-a4.pdf` prints ten to a sheet: a sheet of fronts and a sheet of backs. Print a test on plain paper at actual size (100 %), double-sided and turning on the long edge, and hold it to the light to check the backs line up. Then print on card of 350 gsm or more and cut on the marks.
- Both sides are a full flood of ink. Ask for a rich black and a proof; on uncoated card it prints soft and deep.
- The academy publishes no email address and its coaches are named without their own numbers, so there is one card, for the academy. To add a person, add them in `tools/design-assets.py` once the website publishes their details.

## Letterhead, invoice and quote

- `letterhead.pdf` is the blank A4 sheet for printing. To write a letter, open `letterhead.html` in Chrome or Edge, click the grey hints and type, then press **Print or save as PDF** (margins None, Background graphics on). The small marks in the left margin show the folds for a DL envelope and the punch.
- `invoice.html` and `quote.html` work the same way. The lines and the total add up as you type, and the browser keeps the page on that computer until you press **New invoice** or **New quote**.
- The **Payment details** box is empty on purpose. Type the bank details into it in the browser when you send one; they stay on that computer only. No bank details are kept in any of these files.

## Email signatures

There are two, both for the academy. Open `email-signatures/index.html` to copy them.

- **Text only** works everywhere straight away.
- **With the emblem** shows the emblem as a picture from `https://allsaintsboxing.co.za/brand/email/allsaints-emblem.png`. The picture is in the website's
  `public/brand/email/` folder, so it is published with the website. **It works only once the website is live at
  allsaintsboxing.co.za**: that domain does not serve the site yet. Until then, use the text-only one.
- No header change is needed for the picture: files under `/brand/` skip the website's worker (`wrangler.jsonc`) and
  nothing on the site sends a `Cross-Origin-Resource-Policy` header. If one is ever added for every page, give
  `/brand/email/*` its own rule in `public/_headers` that first detaches the inherited header and then sets
  `Cross-Origin-Resource-Policy: cross-origin`.

## Rebuilding

```
python tools/design-assets.py
```

It needs Python with Pillow, PyMuPDF, fontTools (with brotli), skia-pathops and Playwright, and Microsoft Edge. The
brand, the academy and the signature hosting are the constants at the top of `tools/design-assets.py`: change them
there and rebuild, and every file follows. It also rewrites the signature picture in `public/brand/email/`. It reads
Archivo from the website's build folder (`.next/`) when it is there, and otherwise from the copy in
`stationery/fonts/`.

A Word letterhead is not included: python-docx was not installed when the range was built. Install it and add one if
the academy wants to write letters in Word.

Design work by Krafted.
