# Abdullah Mustafa — portfolio

Next.js 16 (App Router), TypeScript, no UI libraries. The scroll animation is a
small dependency-free engine in `lib/scroll-engine.ts`.

- Desktop: pinned sections are drawn on a 1208×720 frame and scaled to fit any screen.
- Phones (< 900px) and `prefers-reduced-motion`: a static, stacked layout.
- Fonts (Inter, Inter Display, DejaVu Sans Mono) are bundled in `app/fonts`, so builds don't need network.

## Before you push

1. `lib/site.ts` — replace the placeholder email; check the LinkedIn URL.
2. Put your resume at `public/resume.pdf`.
3. The BlackHole card links nothing, but your `BlaackHole` GitHub repo is public while its README says it must stay private until the provisional patent is filed. Make it private first.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build check
```

## Push to GitHub

You already have repos called `portfolio` and `portfolio-v2`, so this uses `portfolio-v3`.

Option A, with the GitHub CLI (`gh auth login` once):

```bash
cd abdullah-portfolio
git init -b main
git add .
git commit -m "Portfolio: scroll-driven site"
gh repo create portfolio-v3 --public --source . --remote origin --push
```

Option B, plain git: first create an **empty** repo named `portfolio-v3` at
https://github.com/new (no README, no .gitignore), then:

```bash
cd abdullah-portfolio
git init -b main
git add .
git commit -m "Portfolio: scroll-driven site"
git remote add origin https://github.com/AbdullahMustafa7/portfolio-v3.git
git push -u origin main
```

Later changes:

```bash
git add .
git commit -m "Describe the change"
git push
```

## Deploy on Vercel

1. https://vercel.com/new → Import `AbdullahMustafa7/portfolio-v3` → Deploy (no settings to change).
2. Every `git push` to `main` redeploys automatically.

Or from the terminal: `npx vercel` (first time), then `npx vercel --prod`.

## Custom domain

Vercel → project → Settings → Domains → add your domain, then copy the DNS
records it shows into your registrar (Namecheap / name.com). Update `email` in
`lib/site.ts` once mail forwarding is set up.

## Where things are

| File | What it holds |
| --- | --- |
| `lib/site.ts` | name, email, GitHub, LinkedIn, resume path |
| `components/Portfolio.tsx` | all section content (copy, projects, papers) |
| `lib/scroll-engine.ts` | scroll animations, theme flips, clock |
| `app/globals.css` | styles, including the static/mobile layout |
| `public/images/` | project screenshots and figures |
| `next.config.mjs` | security headers |
