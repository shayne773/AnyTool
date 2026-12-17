# View and theme

Choose how to browse the tool collection.

## Sub-features

- Grid and list layouts
- Dark and light modes
- Phone viewport

## How to get to it (user POV)

Select a view beside the filters or the theme control at the top of the page.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs preferences`
- **Actions and results.** Select List view and Use dark mode. Reload. Expect wider rows and a dark background. Switch to light and grid to restore the original appearance. Resize to 390 pixels and check for horizontal overflow.
- **Evidence.** Inspect `preferences.zip` for the interaction sequence and `preferences.png` and `preferences.txt` for the final state.

## Gotchas

The desktop width comparison requires multiple columns in grid view.
