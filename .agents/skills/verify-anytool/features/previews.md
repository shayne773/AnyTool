# Previews and shortcuts

Open a tool or discover keyboard controls.

## Sub-features

- Tool dialog and focus restoration
- Keyboard help and dismissal

## How to get to it (user POV)

Select a card, select Keyboard shortcuts, or press `?` outside search.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs previews`
- **Actions and results.** Open QR Code Generator and look for Download SVG. Escape restores focus to the card. Open keyboard help from the button, close it with Close, reopen with `?` and dismiss via the backdrop.
- **Evidence.** Inspect `previews.zip` for the interaction sequence and `previews.png` and `previews.txt` for the final state.

## Gotchas

Keyboard help is hidden on narrow screens. The download buttons stay disabled until a code is ready.
