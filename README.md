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

Copy `.dev.vars` locally with `SESSION_SECRET`. Optional: `ADMIN_PASSWORD` for password fallback, and `ADMIN_EMAILS` as a comma-separated allowlist. If `ADMIN_EMAILS` is unset, the defaults are `sales@holtfarmsdirect.com` and `tboytfbc@gmail.com`. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to test checkout. If the Stripe secret is missing, the order form falls back to a request and says payment will be arranged later.

The public catalog reads `/api/catalog` and falls back to the bundled defaults if D1 is unavailable.

The Pages project binds D1 database `holt-farms-direct` (`7d7826db-9f4b-4389-85d4-fd253b6e9e95`) as `DB`. Apply remote migrations with `npx wrangler d1 migrations apply holt-farms-direct --remote` after authenticating Wrangler. Admin sign-in uses an emailed link. Set `SESSION_SECRET` on the Pages project. `ADMIN_EMAILS` can override the default allowlist. `ADMIN_PASSWORD` is optional and only enables the password fallback. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` before checkout can run in production.

Product cards show the package photo when one is set, with the caption “Example of package size. Actual cuts and packaging may vary.” If a product has no photo, the card falls back to the Holt Farms butcher sticker. In admin, paste an image URL to change a photo, or leave the field blank to use the sticker card.

## Production build

```bash
npm run build
```

## Contact

- Email: `sales@holtfarmsdirect.com`
- Phone: `(573) 691-9187`
