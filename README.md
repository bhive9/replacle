# Replacle

**Replacle** is a four-letter word ladder game. You're given a start word and a target word — reach the target by changing exactly one letter at a time, with every rung a real four-letter word:

```
COLD → CORD → CARD → WARD → WARM
```

The app runs three modes on the same ladder mechanic:

| Mode | What it is |
| --- | --- |
| **Letter Hop** | Solo play. Every day-style puzzle asks "Can you go from COLD to WARM?" with a par to beat. Three difficulties, hints, and replaying an earlier rung rewinds the ladder. |
| **Pass and play** | Two players share one device. Turn timer, alternating history — the start word sits centred, player 1's rungs on the left, player 2's on the right. Run out the 30-second clock and your opponent wins. |
| **Play remote** | Two players, two devices. One creates a room, shares the code or invite link, and the ladder syncs live while each player takes their turn. |

## Screenshots

| | |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Letter Hop](docs/screenshots/letter-hop.png) |
| **Home** — pick a mode | **Letter Hop** — solo puzzle with par, hints and move history |
| ![Pass and play](docs/screenshots/pass-and-play.png) | ![Play remote](docs/screenshots/remote.png) |
| **Pass and play** — shared device, turn clock, alternating history | **Play remote** — room-based versus with live sync |

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Word data (dictionary and starting words) ships in `public/data/`, so no external services are needed to play locally.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` / `npm start` | Production build and serve |
| `npm run lint` | ESLint |
| `npm test` | Jest unit/component tests |
| `npm run test:e2e` | Playwright end-to-end tests |

## Tech

- [Next.js](https://nextjs.org) (App Router, Turbopack) + React 19
- [MUI](https://mui.com) with a custom light-only design system (navy primary, flat letter tiles, hairline surfaces) — tokens live in `src/theme.ts` and `src/app/globals.css`
- Jest + React Testing Library for unit/component tests, Playwright for e2e
- Remote games sync through a server-side game store exposed over Next.js route handlers (`src/app/api/remote/...`); local games persist state server-side too (`src/app/api/local/...`)

## Project layout

```
src/app/            Routes: home, letter-hop, local & remote games, APIs
src/components/     Game board, tiles, history, input, header, brand
src/hooks/          Solo and remote game state
src/lib/            Game rules, puzzle generation, word diffing
__tests__/          Jest suites
e2e/                Playwright specs
```
