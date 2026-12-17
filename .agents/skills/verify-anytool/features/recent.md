# Recent tools

## Sub-features

- Six most recently opened tools, ordered by last use
- Search, persistence, clearing and independent favorites

## How to get to it (user POV)

Select Recent next to Favorites. Open a tool, close it and return to Recent. Use Clear recent to remove the history.

## Driving it with Playwright

Run `npm run verify -- recent`. Start with empty history. Favorite a tool and open seven tools. Reload and check that only the newest six appear. Reopen one and confirm it moves to the top without a duplicate. Search for PDF, clear the query, then clear recent history. Reload and check that Favorites still contains the original tool. Open three tools and check control spacing at several viewport widths.

Review `recent.zip`, `recent-mobile-dark.zip` and the matching PNG and text snapshots.

## Gotchas

Persistence requires browser storage. Search applies within the selected category. Clearing recent history removes all entries even if search hides some of them.
