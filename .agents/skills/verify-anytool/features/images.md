# Image tools

Convert, crop or compress an image in the browser and download the result.

## Sub-features

- Converter format selection, transparency and JPEG backgrounds
- Editor rotation, flips, pointer, preset and numeric crops, linked dimensions and size limits
- Compressor quality and resulting file size
- Recovery after selecting an unsupported GIF or corrupt image

## How to get to it (user POV)

Open Image Converter, Image Editor or Image Compressor from All Tools or Images. Choose an image with the file picker or drop a file onto the picker. Adjust the settings, then download the image.

## Driving it with Playwright

Preconditions: A current build, a fresh browser context per journey and Chromium with canvas support. The helper creates the source images locally.

- **Convert.** Run `node .agents/skills/verify-anytool/verify.mjs image`. Choose a transparent PNG and set a magenta JPEG background. The JPEG fills the transparent quadrant, WebP preserves it, and changing to a JPEG input enables PNG output.
- **Edit.** Run `node .agents/skills/verify-anytool/verify.mjs editor`. Drag across the central half of the image and expect a 96 × 64 selection. Reset and confirm oversized dimensions show an error. Reset, rotate, crop to a square, flip on both axes and resize to 64 pixels. Check the downloaded square's colors. Reset again and crop the right half by coordinates. Expect a 96 × 128 image.
- **Compress.** Run `node .agents/skills/verify-anytool/verify.mjs compress`. Reduce JPEG quality and check the copy is smaller than the source with the same dimensions and recognizable colors. Raise quality to maximum and expect a larger download.
- **Evidence.** Each journey first tries a GIF and a corrupt file, checks the error and retries with a valid file. Inspect the journey's trace ZIP, PNG and accessibility snapshot. The helper decodes downloaded bytes for image size and color checks.

## Gotchas

JPEG and WebP can shift colors slightly. The detailed stripe on the JPEG fixture makes the quality change measurable. Small or already compressed images can grow when re-encoded. The journeys use the file picker and a mouse for drag selection on both profiles. Touch gestures and file drops are untested in the image tools.
