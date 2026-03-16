# شهد — SHAHED

> A private self-care companion — built as an Eid 2026 gift.  
> **Cloud Engineering Project by ARS**

---

## What Is This?

SHAHED is a **Progressive Web App (PWA)** — think of it as a website that behaves like a real iPhone/Android app:

- Installs to your home screen with an Arabic icon (شهد)
- Works **100% offline** after first load — no internet needed
- Stores all data privately on the device (no server, no cloud)
- Opens full-screen with no browser bar — feels like a native app

---

## Features

| Screen | What it does |
|--------|-------------|
| 🌅 **Today** | Daily rotating quote, heart note, Islamic reminder, mood selector, streak tracker, routine summary |
| ✅ **Routine** | AM/PM self-care checklist (Face, Hair, Nails, Outfit) with add/edit/delete |
| ✈️ **Places** | Dream destinations with fully editable travel plans + Google Maps links |
| ⚙️ **Settings** | Name, language (EN/AR/NL), dark mode, export/import data, privacy screen |
| 🌙 **Eid Surprise** | Triple-tap the moon icon on Today screen |

---

## Offline PWA — How It Works

```
First Visit (needs internet)
  → Browser downloads all app files
  → Service Worker caches EVERYTHING (HTML, CSS, JS, fonts, icons)
  → IndexedDB stores all user data on device

Every Visit After (no internet needed)
  → Service Worker serves from cache instantly
  → App loads in <1 second with zero network
  → User data persists in IndexedDB
  → Daily quotes rotate by date (no API needed)
```

**What gets cached:**
- All app code (JavaScript, CSS)
- Google Fonts (Cormorant, Jost, Amiri)
- All icons and images
- App pages (Today, Routine, Places, Settings)

**What stays on device (never leaves):**
- Your name and settings
- Mood entries
- Routine items and completion state
- Streak data
- Destinations and travel plans

---

## Mac Setup — Step by Step

### Prerequisites (one-time)

Open **Terminal** (Cmd+Space → type "Terminal" → Enter)

```bash
# 1. Check if Node.js is installed
node --version

# If you see "command not found", install Node.js:
# Go to https://nodejs.org → download the LTS version → install it
# Then close and reopen Terminal

# 2. Check if Git is installed
git --version

# If not installed, macOS will prompt you to install Xcode Command Line Tools
# Click "Install" in the popup
```

### Running the App Locally

```bash
# 1. Unzip the project (if you downloaded the zip)
# Double-click shahed.zip in Finder — it creates a "shahed" folder

# 2. Open Terminal and navigate to the project
cd ~/Downloads/shahed
# (adjust path if you put it somewhere else)

# 3. Install dependencies (only needed once)
npm install

# 4. Start the development server
npm run dev

# 5. Open in browser
# Visit: http://localhost:3000
```

> **Note:** In development mode, the service worker (offline caching) is disabled.  
> To test full offline PWA behavior:
> ```bash
> npm run build
> npm start
> # Then visit http://localhost:3000
> ```

### Stop the server
Press `Ctrl + C` in Terminal

---

## GitHub — Push Your Project

```bash
# 1. Navigate to project folder in Terminal
cd ~/Downloads/shahed

# 2. Initialize git
git init
git add .
git commit -m "feat: SHAHED PWA — Eid 2026 gift"

# 3. Create a new repo on GitHub
# → Go to github.com → Sign in → Click "+" → "New repository"
# → Name it: shahed
# → Keep it Public or Private (your choice)
# → Do NOT add README or .gitignore (we have them)
# → Click "Create repository"

# 4. Copy the commands GitHub shows you, they look like:
git remote add origin https://github.com/YOUR_USERNAME/shahed.git
git branch -M main
git push -u origin main

# 5. Your code is now on GitHub! ✓
```

---

## Vercel — Deploy to the Web

### Option A: Vercel Dashboard (Easiest — recommended)

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **"Add New Project"**
3. Find and import your `shahed` repository
4. Vercel auto-detects **Next.js** — no configuration needed
5. Click **"Deploy"**
6. Wait ~60 seconds → your app is live at `https://shahed-xxx.vercel.app`

Every time you `git push`, Vercel automatically redeploys. 🚀

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from project folder
cd ~/Downloads/shahed
vercel

# Follow the prompts:
# Set up project? → Y
# Which scope? → your account
# Link to existing project? → N
# Project name: shahed
# Directory: ./
# Override settings? → N

# Your app is live! URL shown in terminal.
```

---

## Install on iPhone

1. **Open Safari** on your iPhone (must be Safari, not Chrome)
2. Go to your Vercel URL (e.g. `https://shahed-xxx.vercel.app`)
3. Wait for the page to fully load
4. Tap the **Share button** (the box with an arrow pointing up ↑)
5. Scroll down and tap **"Add to Home Screen"**
6. The name shows as **شهد** (Arabic)
7. Tap **"Add"** in the top right
8. The app icon appears on your home screen!

**After installing:**
- Opens full-screen (no browser bar)
- Works completely offline
- Behaves like a real app

---

## Install on Android

1. Open **Chrome** on your Android phone
2. Go to your Vercel URL
3. Tap the **⋮ menu** (three dots, top right)
4. Tap **"Add to Home screen"** or **"Install app"**
5. Tap **"Add"**
6. App appears on home screen as شهد

---

## Project Structure

```
shahed/
├── public/
│   ├── manifest.json          ← PWA config (Arabic name: شهد)
│   └── icons/                 ← App icons (all sizes)
├── src/
│   ├── app/
│   │   ├── layout.tsx         ← Root HTML, fonts, PWA meta tags
│   │   ├── page.tsx           ← Entry point
│   │   └── globals.css        ← Design system + RTL Arabic support
│   ├── components/
│   │   ├── AppShell.tsx       ← Bottom navigation + screen router
│   │   ├── screens/
│   │   │   ├── TodayScreen.tsx     ← Daily content
│   │   │   ├── RoutineScreen.tsx   ← AM/PM routine
│   │   │   ├── PlacesScreen.tsx    ← Travel planning
│   │   │   └── SettingsScreen.tsx  ← App settings
│   │   └── ui/
│   │       └── EidSurpriseModal.tsx ← Hidden Eid gift
│   └── lib/
│       ├── db.ts              ← IndexedDB storage (all data)
│       └── quotes.ts          ← 230+ quotes (EN/AR/NL) + rotation
├── next.config.js             ← Next.js + PWA + offline caching
├── tailwind.config.js         ← Design tokens + colors
├── vercel.json                ← Deployment headers
└── .gitignore
```

---

## Tech Stack (Cloud Engineering Reference)

| Technology | Why |
|-----------|-----|
| **Next.js 14** | React framework, static generation, code splitting |
| **TypeScript** | Type safety, better DX |
| **TailwindCSS** | Utility-first CSS, mobile-first responsive |
| **next-pwa** | Workbox service worker generation, offline caching |
| **idb** | IndexedDB wrapper — all user data stored client-side |
| **Google Fonts** | Cormorant Garamond (display), Jost (body), Amiri (Arabic) |
| **Vercel** | Zero-config CI/CD, edge CDN, auto HTTPS |
| **GitHub** | Source control, triggers Vercel auto-deploys |

**PWA Key Concepts:**
- `manifest.json` — tells the browser this is an installable app (name, icons, colors)
- `service-worker.js` — background script that intercepts network requests and serves cached responses offline
- `IndexedDB` — browser's built-in database, stores structured data locally, persists between sessions
- `Cache-first strategy` — static assets (JS, CSS, fonts) always served from cache for instant loads
- `Network-first strategy` — pages try network first, fall back to cache if offline

---

## Troubleshooting

| Problem | Solution |
|---------|---------|
| `npm install` fails | Make sure Node.js v18+ is installed: `node --version` |
| App doesn't work offline | Must use `npm run build && npm start`, not `npm run dev` |
| Icons not showing on iPhone | Clear Safari cache, re-add to home screen |
| Arabic text looks wrong | Make sure fonts loaded on first visit (needs internet once) |
| Can't push to GitHub | Run `git config --global user.email "you@email.com"` first |

---

## Privacy

- ✅ Zero server calls for core functionality
- ✅ No accounts, no login, no tracking
- ✅ No analytics, no cookies, no fingerprinting  
- ✅ All data in IndexedDB — your device only
- ✅ Export your data anytime (Settings → Export)
- ✅ Full delete (Settings → Reset App)

---

*Built with love by ARS for Shahed — Eid Mubarak 2026 🌙*

*"Some ideas are better when they're built."*
