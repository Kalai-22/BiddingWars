# Bidding Wars - Cricket's Craziest Auction Ride

A high-performance, real-time IPL Mega Auction simulator built with Next.js, React, and TypeScript.

![Bidding Wars](public/bidding-wars-logo.jpg)

## Features

- **Live Dynamic Auctioneer Engine:** Real-time bidding interface with incremental raise options and direct exact-amount bidding (₹ Cr).
- **Comprehensive Franchise Management:** Full live budget and squad tracking across all 10 IPL franchises (CSK, MI, RCB, KKR, DC, PBKS, RR, SRH, GT, LSG) with automated purse deductions and overseas quota constraints.
- **RTM (Right-To-Match) Cards:** Franchise-specific RTM card allocations, usage tracking, and automated validation during live bidding.
- **Pre-Auction Customizer:** Configure starting purse limits, squad boundaries, max overseas players, retention toggles, and RTM card limits.
- **Player Retention Search & Assign:** Search any player from the 269-player pool, specify custom retained amounts, and assign them directly to franchise squads before or during the auction.
- **Excel Spreadsheet View:** Interactive player database table with instant filtering by set, role, nationality, and acquisition status.
- **NLE Shortcut Presets Manager:** Switch between standard, marquee, Indian core, or custom user-created auction pool presets.
- **Sold Players List & Correlative Editor:** Mid-auction editor to modify sold amounts, winning franchises, or acquisition types with immediate correlative updates across all team purses, squads, and tickers.
- **Unsold Excel Export & Accelerated Round:** Download full formatted `.xlsx` spreadsheets of all unsold lots and re-auction them in an accelerated round with a single click.
- **Scrolling News Ticker & Overlays:** Real-time right-to-left scrolling ticker highlighting latest acquisitions and celebratory sold animations.
- **Full Light & Dark Theme:** Responsive, broadcast-grade theme design with high-contrast squad modal cards.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, Turbopack)
- **UI:** React 19, CSS Modules
- **Language:** TypeScript
- **Spreadsheet Engine:** SheetJS (`xlsx`)
- **Icons:** Custom SVG vector icons

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm run start
```
