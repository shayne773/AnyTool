---
name: verify-anytool
description: Use Playwright to verify AnyTool's library, nine tools, downloads and mobile layouts in Chromium.
---

# Verify AnyTool

## Launch

From the AnyTool repository root, use Node 24 and run `npm ci` to install the app and Playwright. The helper uses `CHROMIUM_PATH`, then `/usr/bin/chromium`, then Playwright's Chromium. Install the latter with `npx playwright install chromium` if needed.

Run `npm run verify`. The helper launches the production build on a fresh loopback port. Each journey starts in a fresh browser context. There is no account, database or seed step. Never rebuild dist during a run.

## Doctor

The helper reads the root page from its own Vite server, checks the page title, prints the URL and waits for the Open Image Converter button. If that fails, check the build and browser installation before driving the UI. An HTTP response alone is insufficient.

## Drive

Read [the feature map](features/README.md). Supply one or more journey names to the helper to narrow the run. Use the UI controls, even for setup. Never use a shared browser profile or seed local storage.

## Evidence

Keep the printed `.verification/anytool-*/` directory. Each journey saves a Playwright trace ZIP, final PNG, accessibility snapshot and any downloads. Review the exit code and `report.json` for status, errors and download counts. Check persistence after reload. Report the failed step and skipped coverage on errors.

## Cleanup

The helper closes its own browser contexts, browser and preview server on exit. It retains the evidence. Do not terminate other development servers.

## Helpers

`npm run verify -- search qr` builds and runs just search and QR generation. With a current build, run `node .agents/skills/verify-anytool/verify.mjs` directly to skip rebuilding. Omit arguments for the full suite. Keep the helper and feature map together when following pstack's maintain-verification-skill.
