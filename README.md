# SubTrack — Privacy-First Subscription Manager

> Track all your subscriptions without linking your bank account. Works globally, runs locally.

---

## Strategy

**Option C (base)** — "Global Bobby": Cross-platform, manual, privacy-first
**Option A (layered in)** — Email import: Paste receipt emails to detect subscriptions without OAuth

---

## MVP Features

| Feature | Status |
|---------|--------|
| Manual subscription entry | ✅ |
| Auto-suggest from 35+ popular services | ✅ |
| Dashboard with monthly/yearly totals | ✅ |
| Upcoming renewals (next 30 days) | ✅ |
| Free trial tracking + alerts | ✅ |
| Category breakdown + analytics | ✅ |
| Multi-currency (18 currencies) | ✅ |
| Email paste import (no OAuth) | ✅ |
| Export/Import JSON | ✅ |
| 100% local storage — no server | ✅ |
| Web (React + Vite) | ✅ |
| iOS + Android (Expo React Native) | ✅ |

---

## Project Structure

```
subscriptionmanager/
├── apps/
│   ├── web/       → React + Vite + Tailwind (deploy to Vercel/Netlify)
│   └── mobile/    → Expo React Native (iOS + Android)
└── packages/
    └── core/      → Shared types & utilities
```

---

## Quick Start

### Web App

```bash
cd apps/web
npm install
npm run dev
# → http://localhost:5173
```

**Deploy to Vercel (free):**
```bash
npm install -g vercel
cd apps/web && npm run build
vercel --prod
```

### Mobile App (iOS + Android)

```bash
cd apps/mobile
npm install
npm run start
# → Scan QR code with Expo Go app (iOS/Android)
```

**iOS (TestFlight):** `npm run build:ios` via EAS
**Android (APK):** `npm run build:android` via EAS

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web frontend | React 18 + TypeScript + Vite |
| Styling (web) | Tailwind CSS v3 |
| Mobile | Expo SDK 51 + React Native |
| State | Zustand + localStorage / AsyncStorage |
| Navigation (web) | React Router v6 |
| Navigation (mobile) | Expo Router (file-based) |
| Icons (web) | Lucide React |
| Icons (mobile) | @expo/vector-icons |

---

## Design

- Clean white cards with subtle shadows
- Indigo (#6366F1) primary accent
- Color-coded service avatars (initials-based)
- Monarch-inspired sidebar layout (web)
- Bobby-inspired bottom tabs (mobile)
- No clutter, consistent 4px spacing grid

---

## Sharing on Reddit

For the web app, deploy to Vercel:
1. `cd apps/web && npm install && npm run build`
2. Push to GitHub
3. Connect to Vercel → auto-deploys on every push

For mobile, share via **Expo Go**:
1. `cd apps/mobile && npm install && npx expo start`
2. Share the QR code or `exp.host/@yourname/subtrack` link

---

## Roadmap (Post-MVP)

- [ ] Gmail/Outlook OAuth integration (full Option A)
- [ ] Push notifications for renewals
- [ ] Price increase detection
- [ ] Step-by-step cancellation guides
- [ ] Family/shared accounts
- [ ] Dark mode
- [ ] Native iOS/Android app store releases
