---
name: verify-anytool
description: Drive AnyTool's browser library with Playwright to verify search, previews, favorites, and appearance when browser verification is requested.
---

# Verify AnyTool

## Launch

From the AnyTool repository root, use Node 24 and run `npm ci` if the app dependencies are missing. This cloud image supplies Playwright and Chromium. Elsewhere install Playwright for the helper with `npm install --prefix .agents/skills/verify-anytool --no-save --package-lock=false playwright@1.62.1` and run `.agents/skills/verify-anytool/node_modules/.bin/playwright install chromium`. Set `CHROMIUM_PATH` to use a specific local browser.

Run `npm run build`, then `node .agents/skills/verify-anytool/verify.mjs`. The helper launches the production build on a fresh loopback port. Each journey starts in a fresh browser context. There is no account, database or seed step. Never rebuild dist during a run.

## Doctor

The helper reads the root page from its own Vite server, checks the page title, prints the URL and waits for the Preview Image Converter button. If that fails, check the build and browser installation before driving the UI. An HTTP response alone is insufficient.

## Drive

Read [the feature map](features/README.md). Supply one or more journey names to the helper to narrow the run. Use the UI controls, even for setup. Never use a shared browser profile or seed local storage.

## Evidence

Keep the printed `.verification/anytool-*/` directory. Each named journey writes a Playwright trace ZIP showing the actions and DOM, a final PNG, and an accessibility snapshot. Check the exit code and inspect the evidence. For persistence, check the result after reload. Report the failed step and skipped coverage on errors. These checks cover the library, not conversion or export.

## Cleanup

The helper closes its own browser contexts, browser and preview server on exit. It retains the evidence. Do not terminate other development servers.

## Helpers

`node .agents/skills/verify-anytool/verify.mjs search` runs just search. Omit arguments to run all four journeys. Keep the helper and feature map together when following pstack's maintain-verification-skill.
