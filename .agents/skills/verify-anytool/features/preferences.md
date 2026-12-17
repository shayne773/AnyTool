# View and theme

Choose how to browse the tool collection.

## Sub-features

- Grid and list layouts
- Dark and light modes, accent colors and motion preferences
- Full screen and focus controls
- Phone viewport

## How to get to it (user POV)

Select a view beside the filters or the theme control at the top of the page. Use the colored circle to change the accent. The expand button next to a tool’s star fills the window.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs preferences appearance`
- **Preferences.** Select List view and Use light mode. Reload. Expect wider rows and a light background. Switch to dark and grid to restore the original appearance. Resize to 390 pixels and check for horizontal overflow.
- **Appearance.** Check the press movement of a filter button, then type in search and observe the waveform. Emulate reduced motion and confirm the signal stops. Choose Mint and a custom color. Reload and check the logo color. Enter text in QR Code Generator, expand and restore using the button and Escape, and check the text survives. Restore Orange and select Mint.
- **Evidence.** Review the `preferences` and `appearance` traces and screenshots. The editor and QR journeys also save screenshots ending in `-full.png`.

## Gotchas

The desktop width comparison requires multiple columns in grid view.
