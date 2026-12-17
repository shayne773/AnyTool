# AnyTool

AnyTool is a planned collection of everyday utilities in one browser window. The goal is to make tasks like shrinking a photo, converting a spreadsheet, or sharing a link as a QR code quick enough to do without opening a separate app.

**Current status** — The library lets you search by task or file type, filter by category, and preview nine proposed tools. The tools themselves are still planned. The library stores favorites, light or dark mode, and the grid or list preference in your browser.

Press `/` to search, `?` for keyboard shortcuts, or `Esc` to close a preview or clear the search.

## Proposed first release

- [ ] **QR code generator** — Paste a URL or text, preview the code, and download a PNG or SVG.
- [ ] **Image converter** — Convert between JPEG, PNG, and WebP. Preview file size and choose a background when exporting transparent images to JPEG.
- [ ] **Image editor** — Crop, rotate, flip, and resize photos while preserving the aspect ratio by default.
- [ ] **Data file converter** — Convert CSV to JSON and back. Preview column names and rows before saving.

## More tools to explore

| Category | Ideas |
| --- | --- |
| Documents | Convert Markdown to HTML, turn images into a PDF, export PDF pages as images |
| PDF editing | Merge files, split pages, reorder pages, rotate scans |
| Images | Compress to a target size, remove location metadata, add watermarks, extract a color palette |
| Files | Batch rename, create and extract ZIP archives, compare file checksums |
| QR codes | Read a code from an image, create Wi-Fi and contact cards |
| Text | Compare two texts, count words, change case, remove duplicate lines |
| Developer tools | Format and validate JSON, encode and decode URLs, convert timestamps |
| Audio and video | Trim clips, extract audio, convert between WAV and MP3 |
| Measurements | Convert units of length, weight, temperature, and storage |

## Interface goals

Find a tool by task or file type. For example, searching for `PNG` should show tools that can open or export PNG files. Each tool should support keyboard navigation and offer a file picker alongside drag and drop.

Show a preview before export and save results as new files so originals stay intact. Process files on the device whenever possible. If a tool needs an upload, explain what will be sent and ask first.

## Development

Use Node.js 24 and npm. If you use nvm, run `nvm use` in the project root to select the version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173. The catalog lives in `tools.js`, the icons and waveform in `graphics.js`, and the library controls in `main.js`. No API keys or database are required.

Run `npm run build` to generate the static site in `dist/`. Run `npm run preview` to serve that build locally.
