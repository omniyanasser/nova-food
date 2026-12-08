# NOVA SUSHI — website

Next.js 16 (App Router) site for NOVA SUSHI, New Cairo. Every page is prerendered to static HTML for SEO.

## Pages
- `/` home: hero, two ways to order, featured dishes, gallery, location and map
- `/menu` full menu with categories, add-ons, add-to-order
- `/build` interactive build-your-own poke bowl (adds the bowl to the same order)

Orders go into one shared cart. Checkout sends the order to the restaurant's WhatsApp (`contact` in `data/restaurant.json`).

## Editing content
| What | Where |
|---|---|
| Restaurant info, phone, hours | `data/restaurant.json` |
| Categories | `data/categories.json` |
| Menu items and prices | `data/items.json` |
| Add-ons | `data/addons.json` |
| Dish photos | `public/images/menu/<name>.jpg`, matching each item's `imageUrl` |
| Domain, delivery fee, bowl prices | `lib/config.ts` |

A dish without a photo file shows a styled placeholder. Add the file with the same name as its `imageUrl` and it appears on the next build.

Regenerate the favicon and social image after changing the logo: `node scripts/make-icons.mjs`

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Before going live
1. Set the real domain in `lib/config.ts` (`SITE_URL`). It is used for the sitemap, canonical URLs and Google structured data.
2. Check the delivery fee and bowl prices in `lib/config.ts`.
3. Deploy (for example to Vercel), then add the site in Google Search Console and submit `/sitemap.xml`.
4. Create or claim the Google Business Profile with the same name, address and phone.
