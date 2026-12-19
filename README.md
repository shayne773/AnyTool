# AnyTool

AnyTool brings nine utilities into one searchable browser window. Search for a task or format, open a card and work with your files on your device. Download or copy your result before closing the tool.

## Using the library

- Press `/` to search or `?` for keyboard shortcuts. Use **Full screen** to fill the browser window. Press `Esc` once to leave full screen and again to close the tool.
- Star a tool for **Favorites** or open **Recent** to find the last six distinct tools you opened. **Clear recent** removes that list and keeps your favorites.
- The library starts in dark mode. Use the sun or moon to change themes and the colored circle to choose a preset or custom accent. The waveform responds to typing in search and moving the pointer over the display. Your device’s reduced motion setting turns off the animation and button travel.
- The browser saves the theme, accent, layout, favorites and recent tool IDs locally. Recent history contains no filenames, file contents or typed text.

## Processing several files

In **Image Converter**, **Image Compressor**, **File Converter** or **JSON Formatter**, select or drop multiple files at once. Choose settings for the whole batch, then select **Process files**. For tables, use one conversion direction and delimiter per batch.

Check each row for errors. **Download ZIP** saves the successful outputs in `anytool.zip`. Files with the same output name receive numbered suffixes. Changing a setting clears the previous results so you can process the same files again. The archive is built in browser memory, so split very large jobs into smaller batches.

## Available tools

| Tool | What you can do |
| --- | --- |
| Image Converter | Convert PNG, JPEG and WebP images. Pick a background for transparent areas when saving as JPEG. |
| QR Code Generator | Turn text or a URL into a QR code, choose pixel size and error correction, then download PNG or SVG. |
| Image Editor | Drag or enter a crop, select an aspect ratio, rotate, flip and resize. Save a copy in the original format. |
| File Converter | Convert CSV or TSV to JSON and back. Choose the delimiter and preview the first four rows. |
| PDF Merger | Add unlocked PDFs, check page counts, reorder or remove documents and download one PDF. |
| Text Counter | Paste text or open a UTF-8 text file. Count words, characters and lines with optional whitespace exclusion. |
| Image Compressor | Adjust JPEG or WebP quality and compare output size and appearance with the original. |
| JSON Formatter | Validate JSON, choose indentation or minify, then copy or download the result. |
| Unit Converter | Convert length, weight, temperature and storage. Swap units or copy the value. |

## File handling

- Image tools export a single frame without the original metadata. Output is limited to 32 megapixels and 16,384 pixels per side. Browser support for WebP encoding varies.
- CSV input needs unique, nonempty column names. Values remain strings. For JSON to CSV, supply an array of flat objects. Missing values and nulls produce empty cells.
- PDF merging copies pages. Bookmarks, document metadata and interactive forms may not carry over.

## More tools to explore

| Category | Ideas |
| --- | --- |
| Documents | Convert Markdown to HTML, turn images into a PDF, export PDF pages as images |
| PDF editing | Split pages, reorder pages, rotate scans |
| Images | Compress to a target size, remove location metadata, add watermarks, extract a color palette |
| Files | Batch rename, create and extract ZIP archives, compare file checksums |
| QR codes | Read a code from an image, create Wi-Fi and contact cards |
| Text | Compare two texts, count words, change case, remove duplicate lines |
| Developer tools | Encode and decode URLs, convert timestamps |
| Audio and video | Trim clips, extract audio, convert between WAV and MP3 |
| Measurements | Convert time zones, volume and speed |

## Development

Use Node.js 24 and npm. If you use nvm, run `nvm use` in the project root to select the version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173. The catalog lives in `tools.js`, the icons and waveform in `graphics.js`, and the library controls in `main.js`. Tool implementations in `features/` load when a tool opens. No API keys or database are required.

Run `npm run build` to generate the static site in `dist/`. Run `npm run preview` to serve that build locally.

## Browser verification

Run `npm run verify` to build the site and test the library and all nine tools in Chromium. If Chromium isn't available at `/usr/bin/chromium`, run `npx playwright install chromium` once or set `CHROMIUM_PATH` to your browser executable.

The tool checks use a desktop viewport and an emulated phone in dark mode. They generate local test files, check the downloaded results and save screenshots, traces and a JSON report in `.verification/`. To run a subset, use a command like `npm run verify -- image qr`. See the [verification map](.agents/skills/verify-anytool/features/README.md) for all checks.
