# Search and filters

Find tools by format and narrow the results by category.

## Sub-features

- Format search and category selection
- Clear, reset and empty results

## How to get to it (user POV)

Click the search box or press `/` outside an input. Use the category buttons below the display.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs search`
- **Actions and results.** Press `/` and enter `png`. QR Code Generator appears. Select Images and it disappears while Image Editor stays. Clear search to see Image Compressor. Type an unmatched value and choose Show all tools to restore the catalog. Enter `pdf` and press Escape to clear it.
- **Evidence.** Inspect `search.zip` for the interaction sequence and `search.png` and `search.txt` for the final state.

## Gotchas

Clearing a query preserves the category. Show all tools resets both.
