# Whinzen Ayhon portfolio

Portfolio of Whinzen Ayhon, with a 3D model of the home lab, the Arch Linux workspaces, and the projects behind them. Every page has its own address, and Next or a swipe moves between them.

## Edit content

All copy lives in `src/data/`:

- `profile.ts`: name, intro, education, roles, skills, quote
- `projects.ts`: the four main projects and their stories
- `cards.ts`: cards in All projects
- `workspaces.ts`: Arch workspaces; images live in `public/shots/`
- `diagrams.ts`: architecture diagrams
- `sections.ts`: tabs and the order of the Next button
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

## Hosting

Pushes to `main` update both sites:

- Vercel, the main address: https://whinzenayhon.vercel.app/
- GitHub Pages: https://wynn014.github.io/2026-portfolio/

The Vite base path is `/` on Vercel and `/2026-portfolio/` everywhere else.

## Full system architecture

One map of the whole homelab and Arch workstation: the network and Tailscale mesh, the Arch Linux laptop with its 10 workspaces, the TrueNAS SCALE server and its services, the 22 n8n workflows, the 17 AI fleet bots, the Redmi Note phone, GitHub, and Google Drive.

![Full System Architecture Diagram](assets/Full_System_Architecture_Diagram.png)
