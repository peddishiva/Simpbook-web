# Simpbook

**Your business ledger. Now speaks your language.**

Simpbook is an interactive 3D marketing and product showcase website for a voice-powered digital bookkeeping and customer *khata* application built for small businesses, shopkeepers, and local merchants.

## Overview

The website demonstrates how merchants can record credit (*udhaar*) and payment transactions naturally in **English**, **తెలుగు (Telugu)**, and **हिन्दी (Hindi)**, inspect real-time customer balances, and manage accounts offline with automatic cloud sync visualization.

## Key Features

- **Interactive 3D Hero Stage**: Realistic Three.js smartphone model with cursor parallax, drag rotation, floating notification plaques, and a live simulated voice-to-ledger demonstration with replay controls.
- **360° Product Showcase**: Interactive 3D and touch-UI switcher across 6 live screens — Home Dashboard, Customer List, Customer Khata, Add Transaction, Voice Assistant, and Transaction History.
- **Step-by-Step 3D Workflow**: Synchronized 3D mobile views and floating status plaques across the three merchant onboarding steps (*Add customers*, *Record transactions*, *Stay in control*).
- **Offline-First & Sync Visualization**: Interactive online/offline toggle demonstrating local device queue persistence and animated optical-fiber cloud synchronization.
- **Multilingual Voice Preview**: Interactive sample switcher comparing spoken and mixed-language (*Hinglish* / *Tenglish*) entries in English, Telugu, and Hindi.
- **Light & Dark Themes**: Persistent warm ivory light mode and deep charcoal dark mode synchronized across DOM styling, Three.js lighting, and dynamic 2D canvas textures.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **3D Engine**: Three.js (procedural PBR smartphone chassis, Canvas 2D HiDPI dynamic screen textures, studio softbox lighting)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations & Icons**: Motion (`motion/react`), Lucide React

## Project Structure

```text
├── index.html                  # HTML entry, metadata, fonts, theme bootstrap
├── package.json                # Project scripts and dependencies
├── vite.config.ts              # Vite configuration & static image copy plugin
├── tsconfig.json               # TypeScript compiler configuration
├── .env.example                # Safe environment variable guidance
├── .gitignore                  # Git exclusion rules
└── src/
    ├── App.tsx                 # Root layout, theme persistence, modal state
    ├── main.tsx                # React DOM mount
    ├── index.css               # Tailwind v4 imports, typography, ledger backgrounds
    ├── assets/images/          # Editorial merchant photography
    ├── data/simpbookData.ts    # Showcase ledger records, voice samples, FAQs
    ├── three/                  # Three.js phone model, WebGL studio utils, 2D painters
    └── components/             # Page sections, UI mockups, and 3D scene wrappers
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ or [Bun](https://bun.sh/) 1.1+

### Installation

```bash
# Using Bun (recommended, matches bun.lock)
bun install

# Or using npm
npm install
```

### Local Development

```bash
bun run dev
# or: npm run dev
```

The development server runs at `http://localhost:3000`.

### Environment Variables

See `.env.example` for details. Simpbook currently runs entirely in the browser and requires no private API keys or server-side secrets.

- Never commit `.env` or `.env.*` files containing real credentials.
- Never place private API keys or backend secrets inside `VITE_*` variables, as Vite bundles them into client-side JavaScript.

### Type Checking & Production Build

```bash
# TypeScript check
bun run lint

# Production build (outputs to dist/)
bun run build

# Preview production build locally
bun run preview
```

## Security & Implementation Notes

- All voice demonstrations, customer balances, and Early Access signup forms on this site run client-side as interactive product previews. Connecting a real Early Access form endpoint requires wiring the form handlers in `src/components/FinalCtaSection.tsx` and `src/components/InfoModal.tsx` to your backend API.
- Refer to `SECURITY.md` for vulnerability reporting instructions.
