# Whinzen Ayhon portfolio

A simple glass profile for Whinzen Ayhon. One page, labeled section links, and a deep indigo frosted-glass look.

## Edit content

All copy lives in `src/data/`:

- `profile.ts`: name, intro, education, roles, skills, quote
- `projects.ts`: project cards
- `certs.ts`: 2026 certificates; images live in `public/certs/`
- `events.ts`: 2026 events
- `goals.ts`: goals, program aims, and contact links

## Run locally

```bash
npm install
npm run dev
```

The dev server serves the site at `http://127.0.0.1:5173/2026-portfolio/`.

## Build

```bash
npm run build
```

## GitHub Pages

Pushes to `main` build the static site and deploy it to `https://wynn014.github.io/2026-portfolio/`. The Vite base path is `/2026-portfolio/`.
