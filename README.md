# Holt Farms Direct

Production marketing site for **Holt Farms** / **Holt Farms Direct** (`holtfarmsdirect.com`).

Holt Farms is the family farm of Paul, Lindsay, and the boys in Laclede County near Richland, Missouri. Holt Farms Direct sells and fulfills the beef packages.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Inquiry form posts to the Google Apps Script relay for `sales@holtfarmsdirect.com`
- Static build: `npm run build` → publish `dist`

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The `dist/` folder is the static production output.

## Deploy to Cloudflare Pages

1. Create a Pages project from this repository.
2. Confirm build settings: command `npm run build`, publish directory `dist`.
3. Point `holtfarmsdirect.com` at the Pages project.

The inquiry form posts to the default Google Apps Script relay. Set `VITE_EMAIL_RELAY_URL` only if you need to override that default relay URL.

## Contact

- Email: `sales@holtfarmsdirect.com`
- Phone: `(573) 691-9187`
