# Simpbook Website

**Your business ledger. Now speaks your language.**

This repository contains the client-side marketing and interactive product preview website for **Simpbook**, a planned voice-assisted digital bookkeeping and customer *khata* app for small businesses, shopkeepers, and local merchants (Android Version 1 — Coming Soon).

> **Scope note:** This repository is a static front-end website built for product demonstration. It does **not** include the Android mobile application, a backend server, cloud database, authentication, live microphone voice recognition, or real cloud synchronization.

## What's Included

- **Hero (`HeroSection` + `HeroPhone3D`)**: Minimalist 3D titanium smartphone showcase with cursor-responsive tilt, subtle idle motion, a looping sample voice-to-ledger demonstration, and an automatic 2D fallback when WebGL is unavailable.
- **Interactive Product Showcase (`ProductShowcase` + `ShowcasePhone3D`)**: Switch between a 3D rotatable device preview and an interactive Touch UI across 6 sample screens — *Home*, *Customers*, *Khata*, *Add Entry*, *Voice*, and *History* — powered by client-side sample merchant data.
- **Editorial Feature Walkthrough (`FeaturesSection`)**: Dedicated sections illustrating Customer Khata, Weekly Collections & Receivables, the 3-step bookkeeping flow (*Add customers*, *Record transactions*, *Stay in control*), and Transaction History.
- **Voice Assistant Preview (`VoiceAssistantSection`)**: Interactive preset voice scenarios in **English**, **हिन्दी (Hindi / Hinglish)**, and **తెలుగు (Telugu)** showing how spoken phrases map to structured *udhaar* and payment entries (uses scripted sample phrases; does not request microphone access).
- **Multilingual Comparison (`LanguageSection`)**: Side-by-side comparison of sample phrases, replies, and ledger previews in English, Telugu, and Hindi.
- **Offline & Sync Simulation (`OfflineSecuritySection`)**: Interactive client-side simulation showing how transactions can be queued while offline and synced once connectivity returns.
- **FAQ, Coming Soon & Info Modals (`FaqSection`, `FinalCtaSection`, `Footer`, `InfoModal`)**: Product FAQs, Android Version 1 "Coming Soon" announcement (no waitlist or Early Access forms), and draft Privacy Notice, Terms of Use, and Contact modals.
- **Light & Dark Themes**: Pure white light mode and deep black dark mode with cobalt accents, persisted locally via the `simpbook-theme` key in `localStorage` and synchronized across DOM components, Three.js lighting, and dynamic 2D canvas textures.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **3D Engine**: Three.js (`HeroPhone3D`, `ShowcasePhone3D` with procedural PBR titanium chassis and HiDPI 2D canvas screen textures)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Motion & Icons**: Motion (`motion/react`), GSAP (scroll reveals), Lucide React

## Project Structure

```text
├── index.html                  # HTML entry, metadata, Google Fonts, theme bootstrap
├── package.json                # Project scripts and dependencies
├── vite.config.ts              # Vite configuration & static asset copy plugin
├── tsconfig.json               # TypeScript compiler configuration
└── src/
    ├── App.tsx                 # Root layout, theme persistence, section composition, modals
    ├── main.tsx                # React DOM mount
    ├── index.css               # Tailwind v4 imports, typography, theme tokens
    ├── assets/images/          # Editorial photography
    ├── data/simpbookData.ts    # Reconciled sample customers, ledger entries, voice samples, FAQs
    ├── three/                  # Three.js titanium phone geometry, studio lighting, 2D screen painters
    ├── utils/scrollRig.ts      # Compositor-only scroll reveal helpers
    └── components/             # Mounted page sections, interactive UI, and 3D canvas wrappers
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ or [Bun](https://bun.sh/) 1.1+

### Installation

```bash
npm install
# or: bun install
```

### Local Development

```bash
npm run dev
# or: bun run dev
```

The development server runs at `http://localhost:3000`.

### Environment Variables

No `.env` file is required. The website runs entirely in the browser and requires no API keys or server-side secrets.

- Never commit `.env` or `.env.*` files containing real credentials.
- Never place private API keys or backend secrets inside `VITE_*` variables, as Vite bundles them into client-side JavaScript.

### Type Checking & Production Build

```bash
# TypeScript check
npm run lint

# Production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

## Implementation & Privacy Notes

- All ledger balances, customer records, voice phrases, and offline sync states on this website are client-side sample data for demonstration only and reset on page reload.
- The website does not collect personal form submissions, does not request microphone permissions, and stores only the user's light/dark theme preference (`simpbook-theme`) in browser `localStorage`.
- Refer to `SECURITY.md` for security contact details.
