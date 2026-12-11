# Envizon Studio website

The Envizon Studio site (envizon.in): a static multi-page site built with Vite, animated with GSAP, Lenis and Swiper.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in dist/
npm run preview    # serve dist/ locally
```

## Pages

Each route in `routes.json` is a page folder with its own `index.html` (`/` is the root `index.html`):
Home, Work, Solutions (plus six service pages), Approach, Company, Ideas, Careers, Contact, Newsletter
and Privacy. `/design-system` is a developer reference (noindex): live tokens with contrast values,
type roles, spacing, eases, intro beats, component samples and every motion module with its hooks.

## Code

- `src/main.js` starts the modules on every page.
- `src/modules/*.js`: one file per interactive component: page transition, smooth scroll, reveals,
  theme switching, logo wall, rotating words, image trail, horizontal scroll, stacking cards, radial
  cards, follower, carousels, filters, contact form validation, feature pills, directional hover,
  marquees, text sweeps, mobile nav, footer parallax and the intro.
- `src/modules/preloader.js` and `preloader-timeline.js`: the card-fan intro on every full page load
  (3.8 s the first time in a tab session, 2.6 s after that, a static frame under reduced motion, none
  when arriving through the page transition). Click or any key skips it. `/?intro-at=2.2` freezes
  it on a given second for design review.
- `vite.config.js` injects the intro's no-flash cover, the brand fonts and `public/brand/envizon.css`
  into every page's `<head>`.
- `public/brand/envizon.css`: brand layer (yellow scale, warm neutrals, themes, Bricolage Grotesque
  headings, Montserrat body). Fonts are self-hosted in `public/brand/fonts/` (SIL OFL).
- The contact and newsletter forms validate input but do not submit anywhere yet.

## Deploy (Vercel)

`vercel.json` sets the Vite build (`npm ci`, `npm run build`, output `dist`), clean URLs and
long-term caching for hashed assets. Import the GitHub repository in Vercel; no settings are needed.

The site is sent with `X-Robots-Tag: noindex, nofollow` so search engines skip it while content
is being finished. Remove that header from `vercel.json` when the site is ready to be indexed.

## Still to do

- Replace the images and videos still loaded from a third-party image CDN with Envizon's own media.
- Publish Envizon's privacy policy text on `/privacy`.
- Wire the contact and newsletter forms to a real endpoint.
