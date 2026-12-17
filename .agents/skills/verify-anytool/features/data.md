# Data conversion and JSON formatting

Convert tables between CSV and JSON or validate, format and copy JSON.

## Sub-features

- File Converter previews headers and cells, checks rows and exports JSON, CSV or TSV.
- JSON Formatter validates input, changes indentation, copies formatted text and downloads minified JSON.

## How to get to it (user POV)

Open File Converter under Files or JSON Formatter under Text. Either tool accepts pasted text, a file selected through Choose file, or a file dropped onto the picker.

## Driving it with Playwright

Preconditions: A current build, fresh browser contexts and clipboard access.

- **Run.** `node .agents/skills/verify-anytool/verify.mjs file json`
- **File Converter.** Enter duplicate headers and a short row. Each should show an error without an export. Choose a CSV file containing quoted punctuation, an accented name and a leading zero. Check the column headings and read the downloaded JSON. Switch to JSON to CSV, reject nested data, then export flat records. Check semicolon quoting and tab delimiters, including empty cells for missing or null values.
- **JSON Formatter.** Enter valid JSON, then break its syntax and confirm the previous result disappears. Choose an unsupported text file, then a JSON file with a large integer and punctuation inside a string. Check four-space indentation against the clipboard and compare the minified download with the original compact text.
- **Evidence.** Inspect `file.zip` and `json.zip` for the user actions and their matching PNG and text snapshots for the final states. Both journeys check the downloaded bytes and file extensions.

## Gotchas

CSV values remain strings. JSON input for a table must be a nonempty array of flat objects. The journeys use file selection and text entry. They do not cover dropping files onto the picker.
