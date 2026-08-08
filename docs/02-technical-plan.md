# Part 2 — Technical Plan: Tic-Tac-Toe PWA

Implementation spec for [Part 1](./01-product-plan.md). Requirement IDs (R1–R24)
refer to §5 of that document.

## Context

`ALB1212/ai-experiment` is an empty repository — no commits, no history. This is
a greenfield build on branch `claude/tic-tac-toe-pwa-plan-7h2c9b`.

**Stack:** Vite + TypeScript, no UI framework. The game is nine cells and one
array; a framework's reconciliation buys nothing and costs bundle size, build
complexity, and a dependency tree to keep patched.

**Architecture:** entirely client-side. No backend, no API, no database. The only
persistence is `localStorage` for the score tally (R11–R13).

## Files

```
index.html                  app shell + board markup
src/main.ts                 wiring: DOM <-> game state
src/game.ts                 pure game logic (no DOM)
src/game.test.ts            unit tests
src/style.css               layout, theming, marks
public/icon-192.png         PWA icons
public/icon-512.png
public/icon-maskable-512.png
vite.config.ts              base path + VitePWA config
tsconfig.json
package.json
.github/workflows/deploy.yml
README.md
.gitignore
```

## M1 — Playable game

### Scaffold

```
npm create vite@latest . -- --template vanilla-ts
npm i -D vite-plugin-pwa vitest
```

Strip the starter boilerplate (counter demo, logos, default CSS).

### `src/game.ts` — pure logic

DOM-free and fully testable. Exported surface:

```ts
export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];              // length 9, row-major, index 0..8
export type Status =
  | { kind: 'playing'; turn: Player }
  | { kind: 'win'; winner: Player; line: [number, number, number] }
  | { kind: 'draw' };

export const WIN_LINES: [number, number, number][];   // the 8 lines
export function newBoard(): Board;
export function getStatus(board: Board): Status;
export function applyMove(board: Board, i: number): Board;
```

Three decisions worth stating, because they're what keep the rest simple:

- **State is only the board array.** Whose turn it is, and whether the game is
  over, are *derived* from it (`getStatus`), never stored alongside it. Stored
  duplicates of derived state are the standard source of "it says it's X's turn
  but it placed an O" bugs. X first (R2), so
  `turn = filledCount % 2 === 0 ? 'X' : 'O'`.
- **`applyMove` returns a new board and never mutates.** Undo (R10) becomes a
  `Board[]` history stack in `main.ts` with a `pop()` — no inverse-move logic.
- **`applyMove` is a no-op on an occupied cell or a finished game**, which is
  R4 and R8 enforced in one place rather than in every click path.
- **`getStatus` returns the winning `line`**, so the UI can highlight exactly
  those three cells (R6) without recomputing the win.

### `src/main.ts` + `index.html`

- Board is a `<div role="grid">` of nine `<button>` cells. Buttons rather than
  divs give keyboard operation (R20) and screen-reader semantics (R21) for free,
  instead of reimplementing focus and Enter/Space handling.
- Each cell carries an `aria-label` refreshed on render — `"Row 2, column 3,
  empty"` / `"…, X"`.
- Status line in an `aria-live="polite"` region so turn changes and the final
  result are announced (R3, R21).
- One delegated `click` listener on the grid container, not nine listeners.
- Single `render(board)` driven off state — no partial DOM mutation paths.
- Controls: **New game** (R9), **Undo** (R10), score tally + **Reset score**
  (R11–R13), read/written to `localStorage` under `ttt.scores`, wrapped in
  try/catch (Safari private mode throws on write).

## M2 — Design

`src/style.css`:

- `aspect-ratio: 1` grid, sized in `clamp()` against viewport units, with a
  `max-width` cap so it doesn't sprawl on desktop. Fits without scrolling (R19).
- Cells ≥ 48px touch targets; `touch-action: manipulation` to remove the mobile
  double-tap-zoom delay (R18).
- X and O as styled text glyphs — no images, no icon font, nothing to load.
- Winning line: `.win` class on the three cells, short animation, guarded by
  `@media (prefers-reduced-motion: reduce)` (R6).
- `@media (prefers-color-scheme: dark)` for R22.

## M3 — PWA

`vite.config.ts` — the part most likely to break silently:

```ts
base: '/ai-experiment/'
```

GitHub Pages serves project sites from a subpath. Get this wrong and assets
404, or the service worker refuses to register with no visible error.

`VitePWA` with `registerType: 'autoUpdate'` (R17) and a manifest:

- `name` / `short_name`: "Tic-Tac-Toe"
- `start_url: '/ai-experiment/'`, `scope: '/ai-experiment/'` — must match `base`
- `display: 'standalone'` (R15), `orientation: 'portrait'`
- `background_color` / `theme_color` matching the CSS ground
- icons at 192 and 512, plus a 512 marked `"purpose": "maskable"` with padded
  safe-zone artwork so Android doesn't crop it (R14)

Workbox precaches the entire build output, so offline (R16) needs no
hand-written service worker. Icons: generate flat-color PNGs of the grid mark
via a one-off `sharp` script, commit the results to `public/`.

`index.html` also needs `<meta name="theme-color">` and
`<meta name="viewport" content="width=device-width, initial-scale=1,
viewport-fit=cover">`.

**iOS caveat (Part 1 §8):** Safari fires no install prompt. Add a dismissible
one-line hint — "Share → Add to Home Screen" — shown only on iOS and only when
not already running standalone (`navigator.standalone` /
`display-mode: standalone`).

## M4 — Deploy

`.github/workflows/deploy.yml`, on push to the default branch:

checkout → `actions/setup-node@v4` (node 22, npm cache) → `npm ci` →
`npm run test` → `npm run build` → `actions/upload-pages-artifact@v3`
(`path: dist`) → `actions/deploy-pages@v4`.
Permissions `pages: write`, `id-token: write`; concurrency group `pages`.

**Manual prerequisite:** repo **Settings → Pages → Source = "GitHub Actions"**.
This cannot be set from code or from this session — the first deploy fails
without it. Do it during M3.

## Tests

`src/game.test.ts`, Vitest against `game.ts` only — no DOM harness:

- all 8 win lines detected, for both players (R5)
- full board, no line → draw (R7)
- move on an occupied cell rejected (R4)
- move after a win rejected (R8)
- turn alternates X → O → X (R2)
- `applyMove` does not mutate its input

`"test": "vitest run"` in package.json; wired into CI above so a broken build
can't deploy.

## Verification

1. `npm run test` — green.
2. `npm run dev` → `http://localhost:5173/ai-experiment/`:
   - play an X win, an O win, and a draw; check status text and the highlighted
     line
   - click an occupied cell, and any cell after a win — nothing happens
   - Undo steps back one move at a time to an empty board; New game clears the
     board but keeps the tally; Reset score zeroes it
   - tally survives a page reload
   - tab through cells, activate with Enter and Space
3. `npm run build && npm run preview`, in Chrome DevTools:
   - Application → Manifest: no errors, icons render, `start_url` correct
   - Application → Service Workers: activated
   - Network → Offline, reload — still loads and plays
   - Lighthouse: installable
4. After deploy: open the Pages URL on a phone, Add to Home Screen, launch from
   the icon (full-screen, no address bar), then airplane mode and play.

## Deferred

No AI opponent, no online multiplayer, no accounts or backend (Part 1 §4).
`game.ts` leaves room for the first of these: `applyMove` being pure and
`getStatus` being total means minimax bolts on as a separate module with no
changes to existing logic.
