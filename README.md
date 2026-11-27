# Postwise — Social Media Dashboard

An original social media management dashboard, written from scratch in
React 19 + TypeScript + Vite + Tailwind CSS v4. All code, copy, and demo
content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel whose partial
title was "Social Media Dashboard". Only the partial title was visible —
Facebook's login wall blocked watching the video itself — so this is
**not a frame-by-frame copy**. It is a faithful interpretation of that
kind of dashboard (a social media management dashboard) rebuilt in a
clean modern house style under the original brand name "Postwise".

## What it does

- **Accounts overview** — Instagram, X (Twitter), LinkedIn and TikTok,
  each with followers, growth this week, engagement rate and a hand-drawn
  SVG sparkline. The totals row sums followers live:
  48,200 + 31,800 + 21,500 + 67,400 = **168,900** (verified by script).
- **Stats row** — total followers, scheduled count, published this week
  and average engagement rate (4.0%), all recomputed live.
- **Scheduled posts queue** — 8 demo scheduled posts with platform,
  text, date/time and status. Each has a working **Publish now** button
  that moves it to the Published list and updates the counts live;
  posts can also be **deleted** or **edited** (edit pre-fills the
  composer).
- **Engagement chart** — hand-drawn SVG bar + line chart of engagement
  (likes + comments + shares) genuinely aggregated from 30 days of demo
  data. A **7 days / 30 days** toggle re-aggregates genuinely
  (7-day total 17,869; 30-day total 60,563 — verified by script).
- **Best-time-to-post heatmap** — 7 days × 4 time slots, coloured by
  engagement level (low / medium / high). Clicking a cell selects it
  and shows the best-time detail, e.g. "Tuesday 18:00 — High, 4.2% avg
  engagement". The selection persists in `localStorage`.
- **Compose-post form** — multi-select platform picker, text area with
  a **live character count** and per-platform limit indicator
  (X 280, Instagram 2,200, LinkedIn 3,000, TikTok 2,200), with a
  warning when the text exceeds the tightest selected limit, plus
  date/time inputs. Submitting adds a real post to the scheduled queue;
  submitting while editing saves the changes in place.
- **Mentions / inbox** — 7 demo mentions with author, platform, text
  and time. Each has a working **reply box**: sending a reply appends
  it under the mention and marks it Replied. Filters by platform and
  by replied / unreplied, with live counts.
- **Bilingual EN / عربي** — full language toggle (saved in
  `localStorage` under `social-media-lang`); switches the whole UI to
  Arabic with RTL layout.
- **Reset demo data** — restores the original demo state.

Queue changes, published posts, replies and the heatmap pick persist
in `localStorage` (keys prefixed `social-media-`); changes are stored
only in the visitor's own browser — nothing is sent anywhere.

## Demo data

All accounts, posts, mentions and figures are **fictional sample data**
for a made-up brand ("Postwise"), covering 29 October – 1 December
2026. The footer labels the page as demo data.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
