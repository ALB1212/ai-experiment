# Tic-Tac-Toe

A two-player, pass-and-play tic-tac-toe game that installs as a Progressive
Web App: add it to a phone home screen, and it plays fully offline. No
backend, no accounts — everything lives in the browser.

See [`docs/01-product-plan.md`](docs/01-product-plan.md) for what this does
and doesn't do, and [`docs/02-technical-plan.md`](docs/02-technical-plan.md)
for how it's built.

## Development

```sh
npm install
npm run dev       # http://localhost:5173/ai-experiment/
npm run test       # unit tests for the game logic
npm run build       # production build to dist/
npm run preview     # serve the production build locally
```

## Deploying

Pushes to `main` (or this project's working branch) run
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): install,
test, build, then publish to the `gh-pages` branch, which GitHub Pages
serves.

**One-time setup required before the first deploy will work:** in this
repo's GitHub settings, go to **Settings → Pages** and set **Source** to
**"Deploy from a branch"**, then pick the `gh-pages` branch (`/` root). This
can't be done from a workflow or from code — it's a manual toggle in the
GitHub UI, once, ever. The `gh-pages` branch is created automatically the
first time the deploy workflow runs, so this step has to happen *after*
that first run.

## Preview deployments

Every pull request gets its own live preview, built and deployed by
[`.github/workflows/pr-preview.yml`](.github/workflows/pr-preview.yml):
install, test, build (with the base path pointed at the PR's own
subfolder), then publish to `gh-pages` under `pr-preview/pr-<number>/`.
The workflow comments the preview URL on the PR and updates it on every
new push; closing the PR removes the preview automatically.

## Installing on a phone

Once deployed, open the Pages URL on a phone:

- **Android / Chrome:** a browser prompt offers to install it. Or use the
  browser menu → "Add to Home screen" / "Install app".
- **iPhone / Safari:** tap the Share icon, then "Add to Home Screen" — iOS
  doesn't show an automatic install prompt, so this step is manual. The app
  shows a one-time reminder of this on first visit.

Launched from the home screen icon, it opens full-screen with no browser
address bar, and plays with no internet connection after the first visit.
