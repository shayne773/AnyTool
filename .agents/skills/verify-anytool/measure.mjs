import assert from 'node:assert/strict'

export async function text({ page, button }) {
  await button('Open Text Counter').click()
  const dialog = page.getByRole('dialog')
  const field = dialog.getByRole('textbox', { name: 'Text', exact: true })
  const exclude = dialog.getByRole('checkbox', { name: 'Exclude whitespace' })
  const readings = dialog.getByRole('status')

  async function check(words, characters, lines) {
    const totals = (await readings.innerText()).replace(/\s+/g, ' ').toLowerCase()
    assert.equal(totals, `${words} words ${characters} characters ${lines} lines`)
  }

  async function openText(buffer) {
    const chooser = page.waitForEvent('filechooser')
    await button('Open text file').click()
    await (await chooser).setFiles({ name: 'example.txt', mimeType: 'text/plain', buffer })
  }

  await check(0, 0, 0)
  const message = 'Cafe\u0301 👩🏽‍💻\nTab\tgo'
  await field.fill(message)
  await check(3, 13, 2)
  await exclude.check()
  await check(3, 10, 2)
  const error = dialog.getByText(/Could not read this file/)
  const drop = await page.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File(['%PDF-1.7\n%%EOF'], 'sample.pdf', { type: 'application/pdf' }))
    return data
  })
  await dialog.getByText('Drop a file here').dispatchEvent('drop', { dataTransfer: drop })
  await drop.dispose()
  await error.waitFor()
  assert.equal(await field.inputValue(), message)
  for (const invalid of [Buffer.from([0xc3, 0x28]), Buffer.from('A\0B\0')]) {
    await field.fill(message)
    assert.equal(await error.isVisible(), false)
    await openText(invalid)
    await error.waitFor()
    assert.equal(await field.inputValue(), message)
    await check(3, 10, 2)
  }

  await button('Clear').click()
  assert.equal(await field.inputValue(), '')
  await check(0, 0, 0)
  await exclude.uncheck()
  await openText(Buffer.from('Hello\r\nworld'))
  await readings.getByText('11', { exact: true }).waitFor()
  assert.equal(await field.inputValue(), 'Hello\nworld')
  await check(2, 11, 2)
  assert.equal(await error.isVisible(), false)
}

export async function ruler({ page, button }) {
  await button('Open Unit Converter').click()
  const dialog = page.getByRole('dialog')
  const select = name => dialog.getByRole('combobox', { name, exact: true })
  const amount = dialog.getByRole('spinbutton', { name: 'Value' })
  const result = dialog.getByRole('status', { name: 'Result' })

  async function check(expected, unit) {
    const actual = await result.innerText()
    const [number, symbol] = actual.split(' ')
    assert.equal(symbol, unit)
    assert(Math.abs(Number(number) - expected) <= Math.abs(expected) * 1e-11,
      `Expected ${expected} ${unit}, got ${actual}`)
  }

  async function convert(category, value, from, to, expected) {
    await select('Measurement').selectOption(category)
    await select('From').selectOption(from)
    await select('To').selectOption(to)
    await amount.fill(String(value))
    await check(expected, to)
  }

  await convert('Length', 1, 'mi', 'km', 1.609344)
  await button('Swap units').click()
  assert.equal(await select('From').inputValue(), 'km')
  await check(0.621371192237334, 'mi')
  await convert('Weight', 2.5, 'lb', 'g', 1133.980925)
  await convert('Temperature', 32, '°F', '°C', 0)
  await convert('Temperature', -40, '°C', '°F', -40)
  await convert('Temperature', 273.15, 'K', '°F', 32)
  await convert('Storage', 1000, 'MB', 'GB', 1)
  await amount.fill('')
  assert(await button('Copy result').isDisabled())
  await convert('Storage', 1, 'GiB', 'MB', 1073.741824)
  await button('Copy result').click()
  await button('Copied').waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '1073.741824')
}
