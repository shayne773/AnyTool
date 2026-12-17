# Batch processing

## Sub-features

- Shared settings for several input files
- Per-file errors and a ZIP containing the successful outputs
- Unique filenames, reset and invalidation after a settings change

## How to get to it (user POV)

Open Image Converter, Image Compressor, File Converter or JSON Formatter. Select multiple files together, choose settings and press Process files. Review the rows and press Download ZIP.

## Driving it with Playwright

Run `npm run verify -- batch`. The helper creates local fixtures and opens each downloaded ZIP.

- Convert a PNG and a JPEG with the same base name alongside a broken PNG. Check the error, both filenames, dimensions and sampled colors. Switch output formats and verify the previous archive disappears. Choose Change files to return to the picker.
- Compress two detailed JPEGs. Check both outputs shrink and retain their colors and dimensions.
- Convert two CSV files to JSON. Check the leading zeros and quoted comma survive.
- Minify two JSON files. Compare their exact text, including a large integer.

Inspect `batch.zip` and `batch-mobile-dark.zip` for the traces. The downloaded archives have numbered filenames ending in `-anytool.zip`.

## Gotchas

The tests use multi-selection in the file picker. Actual compression depends on the input image and browser encoder.
