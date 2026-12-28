# Holt Farms Direct

Production marketing site for **Holt Farms** / **Holt Farms Direct** (`holtfarmsdirect.com`).

Holt Farms is the family farm of Paul, Lindsay, and the boys in Laclede County near Richland, Missouri. Holt Farms Direct sells and fulfills the beef packages.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Netlify Forms (`holt-farms-inquiry`)
- `netlify.toml` build: `npm run build` → publish `dist`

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

## Deploy to Netlify

1. Create a new site from this repository, or drag the `dist/` folder onto Netlify Drop after `npm run build`.
2. Confirm build settings: command `npm run build`, publish directory `dist`.
3. Enable **Forms → Enable form detection**, then redeploy.
4. Add a form notification to `sales@holtfarmsdirect.com`.
5. Point `holtfarmsdirect.com` at the Netlify site.

Optional: set `VITE_EMAIL_RELAY_URL` if you want the inquiry form to also POST a JSON copy to your own relay. Leave it unset to use Netlify Forms only.

## Contact

- Email: `sales@holtfarmsdirect.com`
- Phone: `(573) 691-9187`
