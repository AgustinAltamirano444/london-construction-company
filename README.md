# London Construction Company: Website Concept

A website concept by DOBAA Studios for London Construction Company (Toms-Arbel Ltd), a design and build contractor at 3 Parkinson House, Frampton Park Road, London E9 7PH. The company has no website today; its Google listing links to Instagram.

One page: Hero, At a glance, About, Services, Our Work (filterable gallery with project lightbox), Why Choose Us, Process (with real stage-by-stage photos), Reviews, CTA band and Contact (phone, WhatsApp, address, hours, click-to-load Google map, enquiry form). A call / WhatsApp / quote bar appears on phones.

Stack: Vite + TypeScript, no framework, same as `prospect1/` and `west-georgia-construction/`. All content is static HTML for SEO; small TS modules add the interactions.

## Run locally

From this folder:

```powershell
npm run dev
```

Dev server: http://localhost:5183 (inside the `dobaa` repo, Vite and TypeScript come from the parent `node_modules`; elsewhere run `npm install` first).

```powershell
npm run build
```

```powershell
npm run preview
```

`build` type-checks and writes a static site to `dist/` (preview on http://localhost:4183). Upload `dist/` to any static host.

**Netlify:** import the GitHub repo; `netlify.toml` already sets the build command (`npm run build`), the publish folder (`dist`) and Node 22. For Netlify Drop, drag the `dist` folder, not the project folder.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | All page content, SEO metadata, Open Graph and JSON-LD (`HomeAndConstructionBusiness`) |
| `src/styles.css` | Design system (charcoal, warm off-white, stone, bronze; Instrument Serif + Inter) and responsive layout |
| `src/main.ts` | Header, mobile menu, nav highlighting, reveals, services preview, gallery filters, lightbox (keyboard, swipe, focus trap), reviews slider, map loader |
| `src/content.ts` | Project texts and photo lists for the lightbox, verified review excerpts, contact constants |
| `src/form.ts` | Enquiry form validation (UK phone numbers), submission, WhatsApp fallback |
| `src/images.json` | Image sizes, written by the optimiser |
| `scripts/optimise_images.py` | Builds responsive WebP files (480–1600 px) in `public/img/` and `public/og-image.jpg` from the originals |
| `vite.config.ts` | Expands `data-img="key"` in `index.html` into `src`, `srcset`, `width`, `height` |
| `research/` | Research notes (`NOTES.md`), the original Instagram photos (`ig/full/`) and contact sheets |

## Still to connect before launch

1. **Enquiry form: `VITE_FORM_ENDPOINT`.** Copy `.env.example` to `.env` and set a URL that accepts `POST` JSON `{ name, email, phone, projectType, message }` and returns 2xx (PHP mailer, serverless function, Formspree, CRM webhook). Until then the form validates every field, says clearly that nothing was sent, and offers a **Send by WhatsApp** button that opens WhatsApp with the enquiry pre-written. It never shows a fake success message. A honeypot field catches basic spam; add server-side validation and rate limiting on the endpoint.
2. **Email address.** No public email was found, so none is shown. Add one to the contact section and footer if the company wants it.
3. **Domain and SEO.** Remove `<meta name="robots" content="noindex, nofollow">`, allow crawling in `public/robots.txt`, then add a canonical URL, `og:url`, absolute `og:image` URL and a sitemap. Update the Google Business Profile website field to the new domain.
4. **Photo permission.** Every photo comes from the company's public Instagram. Get the owner's written OK (and ideally the original full-resolution files) before launch. Re-run `npm run images` after replacing files in `research/ig/full/`.
5. **Privacy notice.** The form collects personal data. Add a short privacy notice page (UK GDPR) and link it beside the form.

## Facts used, and where they come from

See `research/NOTES.md` for full detail. Everything on the site is from the company's public Google Maps listing, its Instagram captions or its Google reviews:

- Name, address, phone, opening hours, 4.9 rating from 65 reviews (checked 7 December 2026; update the figure as it changes).
- Sacha Toms-Arbel leads the projects (named in reviews); Toms-Arbel Ltd is the name on Google Maps.
- Services: each one is backed by an Instagram project or by reviews (full refurbishments, kitchens, bathrooms, structural work, extensions and lofts, basements, gardens, joinery and plastering, commercial fit-outs).
- Project descriptions paraphrase the company's own captions. Each lightbox links to the original post.
- Testimonials are word-for-word excerpts of real Google reviews, with names shortened to first name and initial.

**Deliberately not stated** because they could not be verified: insurance, trade-body memberships or accreditations, guarantees, years in business, project counts, awards, prices or timescales. Add them only with evidence from the company.
