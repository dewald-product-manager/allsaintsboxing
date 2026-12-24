# All Saints Boxing Academy website

Brand site, online membership application and shop for All Saints Boxing Academy, a pure boxing gym in Lynnwood, Pretoria.

- **Site:** Next.js 16 (App Router) static export, React 19, Tailwind CSS 4. One font family (Archivo, variable width).
- **Hosting:** a Cloudflare Worker serves the built `out/` folder and handles the three forms.
- **Email:** forms are delivered with [Resend](https://resend.com).

## Run it

```sh
npm install
npm run dev        # http://localhost:3000. Forms can't send here: there's no Worker in dev.
npm run preview    # build, then run the real Worker locally on http://localhost:8787
npm run deploy     # build and deploy to Cloudflare
```

After `npm run build`, restart `wrangler dev`; it doesn't pick up a rebuilt `out/` folder.

## Configure email (once)

1. Verify the sending domain in Resend.
2. Set the inbox that receives applications, orders and messages: `CONTACT_TO_EMAIL` in `wrangler.jsonc`.
3. Add the secrets. **Never commit them.**

   ```sh
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put RESEND_FROM_EMAIL   # e.g. All Saints Boxing <website@allsaintsboxing.co.za>
   npx wrangler secret put EFT_DETAILS         # bank details sent to customers who pay by EFT
   ```

For local preview, copy `.dev.vars.example` to `.dev.vars` (it's gitignored).

Until `CONTACT_TO_EMAIL` is set, the forms reply "Online forms aren't switched on yet".

## Where things live

| What | File |
|---|---|
| Gym facts, hours, plans, packages, FAQs, coaches | `src/data/site.ts` |
| Programme pages (classes, juniors, women, private, sparring) | `src/data/programmes.ts` |
| Shop catalog, prices, delivery fee | `src/data/products.ts` |
| Membership agreement, indemnity, code of conduct | `src/data/legal.ts` |
| Application, checkout and contact handling | `worker/index.ts` |
| Colours, type, motion | `src/app/globals.css` |

The Worker imports the same catalog as the site and recalculates every order total itself; prices sent by the browser are ignored.

## Pages

`/` · `/boxing-classes-pretoria/` · `/kids-boxing-pretoria/` · `/womens-boxing-pretoria/` · `/private-boxing-coaching-pretoria/` · `/sparring/` · `/membership/` · `/apply/` · `/first-session/` · `/about/` · `/contact/` · `/shop/` and `/shop/<category>/<product>/` · `/checkout/` · `/terms/` · `/privacy/` · `/credits/`

The URLs and titles target what people in Pretoria search for (for example "boxing gym pretoria east", "boxing classes pretoria", "kids boxing", "private boxing coach", "boxing gloves south africa"). Every page has one keyword H1, a canonical URL, breadcrumbs and JSON-LD (`ExerciseGym`, `Service`, `Product`, `BreadcrumbList`). `sitemap.xml` and `robots.txt` are generated at build.

## Images

Photos live in `public/images` as `<name>-sm.webp` (900px) and `<name>-lg.webp` (2000px). To add or replace one, put the original (JPG/PNG/WebP) in a folder and run:

```sh
npm run images -- path/to/folder
```

Files named `sil-red-*` also get a `-cut.webp` cut-out, used to put the boxer in front of the giant type on the home page. `docs/image-prompts.md` has prompts for generating more images in the house style. `node scripts/contact-sheet.mjs public/images sheet.jpg` makes a contact sheet of everything.

## Before launch: information needed from the gym

Anything marked `TODO` in the code is still a placeholder.

- [ ] Street address, phone, WhatsApp number, email and social links (`src/data/site.ts`): they switch on the footer, contact page and map details
- [ ] The domain (`site.url`), and the same name, address and phone on the Google Business Profile
- [ ] The vector logo (the site uses a type-only version of it for now)
- [ ] Coach portraits and short bios, and Coach Rayyaan's role
- [ ] Consent from Nhlakanipho Phungula and the academy for the fighter feature (`fighterSpotlight.enabled`)
- [ ] Real shop stock: brands, prices, sizes, photos, and the courier fee
- [ ] Bank details for EFT orders (`EFT_DETAILS` secret)
- [ ] An attorney's review of `src/data/legal.ts` and `/privacy/`, including the Information Officer's name
- [ ] Coaches to check the programme descriptions in `src/data/programmes.ts`
- [ ] Licences for the photos supplied by the gym (Unsplash photos are credited on `/credits/`)

## Notes

- **Windows builds:** Next.js 16.5 writes some prefetch files into the wrong folders on Windows. `scripts/fix-export-segments.mjs` runs after every build to fix them; on macOS and Linux it does nothing.
- **Card payments** aren't connected. Checkout offers EFT or pay-on-collection. PayFast or Yoco can be added to the Worker once the gym has merchant credentials.
- **Content Security Policy:** scripts are allowed `'unsafe-inline'` because Next's static export uses inline bootstrap scripts. A hash-based policy, like the one on the Paramount site, would tighten this.
