# Dear 2027

**Plan a little. Grow a little. Live a lot.**

A warm, cozy, mobile-first Progressive Web App (PWA) designed as your personal Life Operating System for **December 25, 2026 — December 31, 2027**.

All data—including tasks, time logs, focus timer sessions, daily journals, moods, SSC CGL study records, software goals, hobby memories, and compressed photographs—is stored locally on your device in **IndexedDB** using Dexie.js. No backend server, no paid APIs, no login, and no subscriptions required.

---

## Features

- **Home / Today Dashboard:** Daily quote (built-in, offline), day tag & streak-safe rest day toggle, circular progress indicator, category-grouped tasks, manual time entries, timestamp-accurate background Focus Timer, mood selector (Energized / Calm / Tired / Low), auto-saving journal with prompts, and daily hobby memories with photos.
- **Calendar & Yearly Heatmap:** Full range from Dec 25, 2026 to Dec 31, 2027 with a GitHub-style consistency heatmap, day-tag indicators, current & best streaks, and transparent streak-safe rules.
- **2027 Vision & Plan:** Editable goal cards for **Health & Vitality**, **Hygiene & Grooming**, **SSC CGL Preparation** (with dedicated study & mock error-log tracker), **Software Side Backup** (including the example Indoor Navigation portfolio project), and **Personal Hobbies & Joy** split into *What I’m Doing* and *What I’ve Done*.
- **Reusable Task Templates:** Preloaded with *Standard Study Day*, *Sunday Reset & Mock*, and *Light Exam / Recovery Day*. Fully editable with automatic duplicate prevention.
- **Memory Gallery:** Client-side compressed photo uploads and direct camera capture stored offline in IndexedDB, with category and monthly filters.
- **Monthly Summary:** Real-data task stats, category-wise time breakdown, consistency percentage, mood bar chart (Recharts), monthly photo strip, and editable monthly reflections.
- **Settings & Data Backup:** One-tap full **JSON Export & Import** (including base64 photo data, validation, and replace confirmation), PWA install prompt & instructions, storage overview, and safe reset option.

---

## 1. Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

---

## 2. Build Production Version

```bash
npm run build
```

This runs TypeScript type-checking (`tsc -b`) and outputs the static production bundle to `dist/`. You can preview it locally with:

```bash
npm run preview
```

---

## 3. Deploy on Cloudflare Pages (Free)

1. Push this project to a GitHub repository.
2. Log in to Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and configure:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.

---

## 4. Deploy on GitHub Pages (Free)

Because `vite.config.ts` uses `base: './'` and all PWA/icon paths are relative (`./manifest.json`, `./sw.js`, `./icons/...`), the app works seamlessly on GitHub Pages subpaths like `https://<username>.github.io/dear-2027/`.

Option A — GitHub Actions (recommended):
1. Push the repository to GitHub.
2. In your repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Add a `.github/workflows/deploy.yml` workflow that runs `npm ci`, `npm run build`, and deploys `dist/` with `actions/deploy-pages@v4`.

Option B — Manual `dist/` deploy:
1. Run `npm run build`.
2. Deploy the contents of `dist/` to the `gh-pages` branch.

---

## 5. Deploy on Vercel (Free)

1. Push this project to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Vercel auto-detects Vite:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.

---

## 6. Install the PWA on Your Phone

- **Android (Chrome / Edge):** Open your deployed URL, tap the menu (⋮) → **Install app** (or tap *Install App Now* inside **Settings**).
- **iPhone / iPad (Safari):** Open your deployed URL, tap **Share** → **Add to Home Screen**.

Once loaded once, **Dear 2027** works completely offline.

---

## 7. Export and Restore Backups

- Open the **Settings** tab.
- **Export:** Tap **Export Full Backup (JSON)** to download a complete snapshot containing all tasks, time logs, templates, day tags, journals, moods, study logs, software goals, hobby entries, monthly reflections, settings, and compressed photographs.
- **Restore:** Tap **Import Backup (JSON)**, select your previously exported file, review the summary, and confirm **Replace & Restore**.

Keep a backup copy in your Google Drive or phone storage periodically for total peace of mind throughout 2027.
