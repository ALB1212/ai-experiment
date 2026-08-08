# Part 1 — Product Plan: Tic-Tac-Toe

**Owner:** Alexa · **Status:** Draft for review · **Date:** 2026-08-08

---

## 1. What we're building

A tic-tac-toe game you play in a web browser, built as a **PWA** (Progressive
Web App). In practice that means three things a normal website doesn't do:

- **It installs.** You can add it to your phone's home screen. It gets its own
  icon and opens full-screen, with no browser address bar — it looks and feels
  like a normal app.
- **It works offline.** After the first visit, the game is stored on the device.
  Airplane mode, dead zone, no wifi — it still plays.
- **There's nothing to download from an app store.** It's a web address. You
  share a link; anyone who opens it can play, and install it if they want to.

Two people play on one device, taking turns passing it back and forth.

## 2. Why

This is a small, complete, self-contained project — a real thing that ships and
that you can hand someone. It has a clear finish line, no ongoing costs, and no
accounts, servers, or user data to manage.

## 3. Goals

| # | Goal | How we know we hit it |
|---|------|-----------------------|
| G1 | A game that's actually pleasant to play | A full game is playable on a phone with no mistaps, lag, or confusion about whose turn it is |
| G2 | Installs and runs offline | Added to a phone home screen, opens full-screen, plays in airplane mode |
| G3 | Shareable | A single link anyone can open on any modern phone or computer |
| G4 | Costs nothing to run | Free hosting, no server, no database, no recurring bill |

## 4. Non-goals

Explicitly **not** in this version. Each is a possible follow-up, not a gap:

- **Playing against the computer.** Deferred — see §9.
- **Online multiplayer** (two people, two devices, over the internet). This one
  is a different project, not a feature: it needs a server, which means hosting
  costs and something to maintain.
- **Accounts, logins, or profiles.** Nobody signs in.
- **Leaderboards, history, or stats** beyond a running score for the current
  session on the current device.
- **App Store / Play Store listings.** It installs directly from the web.
- **Larger boards** (4×4, etc.) or rule variants.

## 5. Requirements

Priority: **Must** = not shippable without it. **Should** = ship without it only
if something goes wrong. **Could** = nice, cut freely.

### 5.1 Gameplay

| ID | Requirement | Priority |
|----|-------------|----------|
| R1 | A 3×3 grid. Tapping an empty square places the current player's mark. | Must |
| R2 | X always goes first. Turns alternate X → O → X. | Must |
| R3 | The screen always states whose turn it is, in words. | Must |
| R4 | Tapping a square that's already taken does nothing — no mark, no turn change, no error popup. | Must |
| R5 | Three in a row (any of the 8 lines) ends the game and declares the winner. | Must |
| R6 | The three winning squares are visually highlighted, so you can see *why* it was won. | Must |
| R7 | A full board with no line ends the game as a draw. | Must |
| R8 | Once a game has ended, further taps on the board do nothing. | Must |
| R9 | A **New game** control clears the board and starts over with X. | Must |
| R10 | An **Undo** control takes back the last move, repeatedly, to the start of the game. | Should |

### 5.2 Score

| ID | Requirement | Priority |
|----|-------------|----------|
| R11 | A running tally for the session: X wins, O wins, draws. | Should |
| R12 | The tally survives closing and reopening the app on that device. | Should |
| R13 | A **Reset score** control clears the tally back to zero. | Should |

> The tally lives on the device, in that browser. It doesn't sync between your
> phone and your laptop, and clearing browser data clears it. Called out here so
> it isn't a surprise later.

### 5.3 Install & offline

| ID | Requirement | Priority |
|----|-------------|----------|
| R14 | Can be added to a phone home screen with a proper name and icon. | Must |
| R15 | Launched from the home screen, it opens full-screen — no address bar. | Must |
| R16 | After one visit, it fully loads and plays with no internet connection. | Must |
| R17 | When a new version is published, an already-installed copy picks it up on next launch. | Should |

### 5.4 Usability & accessibility

| ID | Requirement | Priority |
|----|-------------|----------|
| R18 | Works one-handed on a phone; squares are large enough to tap reliably. | Must |
| R19 | Fits the screen without scrolling or pinch-zooming, phone or desktop. | Must |
| R20 | Fully playable with a keyboard, not just touch or mouse. | Should |
| R21 | A screen reader announces whose turn it is and the result of the game. | Should |
| R22 | Follows the device's light/dark setting. | Could |

### 5.5 Compatibility

| ID | Requirement | Priority |
|----|-------------|----------|
| R23 | Works on current Chrome, Safari, Edge, and Firefox — phone and desktop. | Must |
| R24 | Loads quickly on a phone connection. | Must |

## 6. Definition of done

Ship when every **Must** is met and demonstrated:

1. A full game — X wins, O wins, and a draw — played end to end on a real phone.
2. The link opens on a phone that has never seen it before, and the game is
   playable within seconds.
3. It's installed to a home screen and plays with the device in airplane mode.
4. Every **Must** requirement above is checked off individually.

## 7. Milestones

Sequential. Each ends with something you can look at and react to.

| # | Milestone | What you can see at the end |
|---|-----------|-----------------------------|
| M1 | Playable game | Open a link on your computer, play a real game start to finish. Unstyled — it will look plain. |
| M2 | Looks and feels right | The finished visual design: colors, the winning-line highlight, phone layout, light/dark. |
| M3 | Installable & offline | Add to your home screen from a real URL and play it in airplane mode. |
| M4 | Live and shared | The permanent link, plus a short "how to install it" note you can send with it. |

## 8. Risks & dependencies

| Risk | Impact | What we do about it |
|------|--------|---------------------|
| **A one-time GitHub setting must be switched on by hand** to publish the site. Only the repo owner can do it. | Blocks M4 entirely; nothing goes live. | It's about a 30-second click. I'll give you the exact steps, and we do it at M3 so it isn't discovered at the finish line. |
| **iPhones don't offer to install apps for you.** Android and desktop Chrome show an "Install" prompt; iOS Safari requires Share → Add to Home Screen manually. | Nobody on iOS installs it, because they don't know they can. | Not fixable — it's an Apple platform rule. We write the one-line instruction into the app itself and into the share note. |
| **Score is per-device** (§5.2). | Someone expects their tally to follow them between devices. | Documented as a non-goal. Changing it requires accounts and a server. |
| **Offline needs one online visit first.** | Someone opens the link for the first time with no signal and gets nothing. | Inherent to the web. Worth knowing, not worth solving. |

## 9. Open decisions

Neither blocks starting. Both are cheap to add later, and the build is
structured so that adding them doesn't mean rework.

1. **Play against the computer?** Currently out of scope. If you want it, the
   natural version is two difficulties — one that makes mistakes so it's
   winnable, and one that's mathematically unbeatable (tic-tac-toe is a solved
   game; perfect play always draws at best). Best added after M2.
2. **What's it called, and what does the icon look like?** Currently
   "Tic-Tac-Toe" with a simple grid mark. This is the name and icon that sit on
   your home screen, so it's worth a minute of your opinion. Needed by M3.

---

*Part 2 (the technical plan) covers how this gets built. You don't need to read
it — but it's there if you want to see what's under each milestone.*
