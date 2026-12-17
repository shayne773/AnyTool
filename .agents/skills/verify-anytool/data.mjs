import assert from 'node:assert/strict'

async function choose(page, button, name, text) {
  const opened = page.waitForEvent('filechooser')
  await button('Choose file').click()
  const chooser = await opened
  await chooser.setFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(text) })
}

async function rejected(page, message) {
  await page.getByRole('alert').filter({ hasText: message }).waitFor()
  assert.equal(await page.getByRole('button', { name: /^Download / }).count(), 0)
  assert.equal(await page.getByRole('textbox', { name: / output$/ }).count(), 0)
}

export async function file({ page, button, save }) {
  await button('Open File Converter').click()
  const csv = page.getByRole('textbox', { name: 'CSV input' })
  await csv.fill('name,name\nAda,Lee')
  await rejected(page, /unique/i)
  await csv.fill('name,code\nAda')
  await rejected(page, /fields/i)

  await choose(page, button, 'people.csv', 'name,code\r\n"Lee, Ada",007\r\nZoë,"a""b"\r\n')
  await page.getByRole('cell', { name: 'Lee, Ada' }).waitFor()
  assert.deepEqual(await page.getByRole('columnheader').allTextContents(), ['name', 'code'])
  const result = await save('Download JSON')
  assert.match(result.name, /\.json$/i)
  assert.deepEqual(JSON.parse(result.bytes.toString()), [
    { name: 'Lee, Ada', code: '007' }, { name: 'Zoë', code: 'a"b' },
  ])

  await page.getByRole('combobox', { name: 'Conversion' }).selectOption({ label: 'JSON to CSV' })
  const records = page.getByRole('textbox', { name: 'JSON input' })
  await records.fill('[{"nested":[1]}]')
  await rejected(page, /nested/i)
  await records.fill('[{"name":"A;B","code":null},{"name":"Zoë","count":42}]')
  const delimiter = page.getByRole('combobox', { name: 'CSV delimiter' })
  await delimiter.selectOption({ label: 'Semicolon' })
  const separated = await save('Download CSV')
  assert.match(separated.name, /\.csv$/i)
  assert.equal(separated.bytes.toString().replaceAll('\r\n', '\n'), 'name;code;count\n"A;B";;\nZoë;;42')
  await delimiter.selectOption({ label: 'Tab' })
  const tabbed = await save('Download TSV')
  assert.match(tabbed.name, /\.tsv$/i)
  assert.equal(tabbed.bytes.toString().replaceAll('\r\n', '\n'), 'name\tcode\tcount\nA;B\t\t\nZoë\t\t42')
}

export async function json({ page, button, save }) {
  await button('Open JSON Formatter').click()
  const input = page.getByRole('textbox', { name: 'JSON input' })
  const output = page.getByRole('textbox', { name: 'JSON output' })
  const indent = page.getByRole('combobox', { name: 'Indentation' })
  await input.fill('{"valid":true}')
  assert.equal(await output.inputValue(), '{\n  "valid": true\n}')
  await input.fill('{"invalid":}')
  await rejected(page, /./)
  await choose(page, button, 'notes.txt', 'hello')
  await rejected(page, /extension/i)

  const compact = '{"id":9007199254740993,"data":["a, b",{}]}'
  await choose(page, button, 'input.json', compact)
  await output.waitFor()
  await indent.selectOption({ label: '4 spaces' })
  const pretty = '{\n    "id": 9007199254740993,\n    "data": [\n        "a, b",\n        {}\n    ]\n}'
  assert.equal(await output.inputValue(), pretty)
  await button('Copy result').click()
  await button('Copied').waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), pretty)
  await indent.selectOption({ label: 'Minify' })
  assert.equal(await output.inputValue(), compact)
  const result = await save('Download JSON')
  assert.match(result.name, /\.json$/i)
  assert.equal(result.bytes.toString(), compact)
}
