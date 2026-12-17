# Text Counter and Unit Converter

Count words, characters and lines as you type or import a file. Convert a value and copy its numeric result.

## Sub-features

- Live counts, Unicode characters, the whitespace option, clear and UTF-8 file import
- Length, weight, temperature, decimal and binary storage, unit swapping and copying

## How to get to it (user POV)

Open Text Counter from All Tools or Text. Open Unit Converter from All Tools or Utilities. Both tools also appear in search and can be starred.

## Driving it with Playwright

Preconditions: Build the current app. Use the verification helper with a fresh Chromium context and clipboard access.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs text ruler`
- **Text.** Enter a decomposed accented word, a combined emoji and two words on a second line. Excluding whitespace changes 13 characters to 10 while retaining three words and two lines. Drop a PDF, then import malformed UTF-8 and text containing null bytes. Confirm the message and counts stay intact after each error. Clear, include whitespace again and open a two-line text file. Expect two words and 11 characters.
- **Units.** Convert a mile to kilometers and swap to check the inverse. Convert pounds to grams and check freezing and negative temperatures. Verify 1,000 MB equals 1 GB. Clear the value and check copying is unavailable. Convert 1 GiB to MB and confirm the clipboard contains `1073.741824`.
- **Evidence.** Review `text.zip` and `ruler.zip` for actions. Each journey saves a PNG and an accessibility snapshot with the same base name.

## Gotchas

The text journey expects a browser with Unicode grapheme segmentation. A CRLF line break becomes one newline in the editor. Swap changes the unit direction while keeping the entered value. Copy result writes the number without a unit.
