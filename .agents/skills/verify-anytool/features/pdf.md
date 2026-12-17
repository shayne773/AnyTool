# PDF merger

Combine PDFs into one download while keeping each document's pages in order.

## Sub-features

- Reject a corrupt file and keep the valid selection.
- Add, remove and reorder documents, with a running page count.
- Download the merged PDF and check its page sequence.

## How to get to it (user POV)

Open PDF Merger from All Tools, the Files category or search results. Select Add PDFs to choose documents, or drop them into the file area.

## Driving it with Playwright

Preconditions: A current build and a fresh browser context. The journey generates its own PDFs in memory.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs pdf`
- **Actions and results.** Choose a two-page body and a corrupt PDF. Only the body appears in the list and merging stays disabled. Add a draft and a cover, remove the draft, then move the cover up. Expect two files and three pages.
- **Download.** Choose Merge & download PDF. Open `merged.pdf` with pdf-lib and check that the page sizes in points are 300 × 450, 400 × 600 and 600 × 400, in that order.
- **Evidence.** Inspect `pdf.zip` for the interaction sequence and `pdf.png` and `pdf.txt` for the final state.

## Gotchas

The corrupt file has a PDF extension and MIME type but invalid contents. The journey uses the file chooser. It does not cover drag and drop or encrypted documents.
