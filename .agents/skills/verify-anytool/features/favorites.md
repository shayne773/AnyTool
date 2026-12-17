# Favorites

Save a tool for quick access across reloads.

## Sub-features

- Add and remove with either control
- Filter and retain favorites

## How to get to it (user POV)

Use the star on a card or the favorites button in the tool dialog. Open Favorites to see saved tools.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs favorites`
- **Actions and results.** Star Image Converter, reload and choose Favorites. Only that card remains. Remove it from the dialog and close it to see No favorites yet. Reset, add it from the dialog, close it and unstar the card. Reload and confirm Favorites is empty.
- **Evidence.** Inspect `favorites.zip` for the interaction sequence and `favorites.png` and `favorites.txt` for the final state.

## Gotchas

The storage check requires persistent site storage across reloads in the same browser context.
