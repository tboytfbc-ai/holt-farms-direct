# Holt Farms Direct

Production site for **Holt Farms** / **Holt Farms Direct** (`holtfarmsdirect.com`).

Holt Farms is the family farm of Paul, Lindsay, and the boys in Laclede County near Richland, Missouri. Holt Farms Direct sells and fulfills the beef.

## Stack

- Vite + React + TypeScript
- Cloudflare Pages Functions and D1
- Stripe Checkout for card and US bank account payments
- Order emails go through the Google Apps Script relay for `sales@holtfarmsdirect.com`
- Static build: `npm run build` → publish `dist`

## Local development

```bash
npm install
npx wrangler d1 migrations apply holt-farms-direct --local
npm run build
npx wrangler pages dev dist
```

Copy `.dev.vars` locally with `ADMIN_PASSWORD` and `SESSION_SECRET`. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to test checkout. If the Stripe secret is missing, the order form falls back to a request and says payment will be arranged later.

The public catalog reads `/api/catalog` and falls back to the bundled defaults if D1 is unavailable.

The Pages project binds D1 database `holt-farms-direct` (`7d7826db-9f4b-4389-85d4-fd253b6e9e95`) as `DB`. Apply remote migrations with `npx wrangler d1 migrations apply holt-farms-direct --remote` after authenticating Wrangler. Set `ADMIN_PASSWORD`, `SESSION_SECRET`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET` on the Pages project before admin login and checkout can run in production.

Product cards show the Holt Farms butcher sticker until a real photo is set. In admin, paste an image URL on a package to show that photo. Leave the field blank to keep the photo-free card.

## Production build

```bash
npm run build
```

## Contact

- Email: `sales@holtfarmsdirect.com`
- Phone: `(573) 691-9187`
