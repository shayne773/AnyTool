# QR Code Generator

## Sub-features

- Live preview, size and error correction controls
- Handling blank and oversized input
- PNG and SVG downloads

## How to get to it (user POV)

Open QR Code Generator from All Tools or Utilities. Enter a URL or message, adjust size and error correction, then choose a download format.

## Driving it with Playwright

Run `npm run verify -- qr`. Enter whitespace, then 7,100 characters and check that downloads remain disabled. Choose High error correction. Download a URL as a 512-pixel PNG and multilingual text as a 256-pixel SVG. The helper rasterizes each download, checks dimensions and uses jsQR to compare the decoded content with the input.

Inspect `qr.zip` and `qr-mobile-dark.zip` for the actions and their matching screenshots and accessibility snapshots for the final states.

## Gotchas

The preview refreshes after a short delay. Wait for download buttons to become enabled. A successful digital decode does not measure how reliably a printed code scans.
