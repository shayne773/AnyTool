import assert from 'node:assert/strict'
import { unzipSync } from 'fflate'
import { fixture, checkDownload } from './images.mjs'

export async function batch({ page, button, save }) {
  const dialog = page.getByRole('dialog')
  const format = dialog.getByLabel('Output format')

  async function choose(tool, label, files) {
    if (await dialog.isVisible()) await button('Close').click()
    await button('Open ' + tool).click()
    const pending = page.waitForEvent('filechooser')
    await button(label).click()
    const chooser = await pending
    assert(chooser.isMultiple())
    await chooser.setFiles(files)
    await button('Process files').waitFor()
    assert(await button('Download ZIP').isHidden())
  }

  async function processFiles(names) {
    await button('Process files').click()
    const archive = await save('Download ZIP')
    assert.equal(archive.name, 'anytool.zip')
    const files = unzipSync(archive.bytes)
    assert.deepEqual(Object.keys(files).sort(), [...names].sort())
    return names.map(name => ({ name, bytes: Buffer.from(files[name]) }))
  }

  const png = await fixture(page, 'png')
  const jpg = await fixture(page, 'jpeg')
  const broken = { ...png, name: 'broken.png', buffer: Buffer.from('broken') }
  const rgb = [[255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 255]]
  const yellow = [255, 255, 0, 255]
  await choose('Image Converter', 'Choose image', [png, broken, jpg])
  await format.selectOption({ label: 'JPEG' })
  await dialog.getByLabel('Background').fill('#ff00ff')
  const [first, second] = await processFiles(['tiles-converted.jpeg', 'tiles-converted (2).jpeg'])
  await dialog.getByText(/Cannot read this image/i).waitFor()
  await checkDownload(page, first, 'tiles-converted.jpeg', 192, 128, [...rgb, [255, 0, 255, 255]])
  await checkDownload(page, second, 'tiles-converted (2).jpeg', 192, 128, [...rgb, yellow])
  await format.selectOption({ label: 'PNG' })
  assert(await button('Download ZIP').isHidden())
  assert(await button('Process files').isEnabled())
  await button('Change files').click()
  await button('Choose image').waitFor()
  assert(await dialog.getByText('broken.png').isHidden())

  await choose('Image Compressor', 'Choose image', [jpg, { ...jpg, name: 'copy.jpeg' }])
  await format.selectOption({ label: 'JPEG' })
  const compressed = await processFiles(['tiles-compressed.jpeg', 'copy-compressed.jpeg'])
  for (const file of compressed) {
    assert(file.bytes.length < jpg.buffer.length)
    await checkDownload(page, file, file.name, 192, 128, [...rgb, yellow])
  }

  const text = (name, value) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(value) })
  await choose('File Converter', 'Choose file', [
    text('codes.csv', 'code\n007'), text('people.csv', 'name\n"Lee, Ada"'),
  ])
  const [codes, people] = await processFiles(['codes-converted.json', 'people-converted.json'])
  assert.deepEqual(JSON.parse(codes.bytes.toString()), [{ code: '007' }])
  assert.deepEqual(JSON.parse(people.bytes.toString()), [{ name: 'Lee, Ada' }])

  await choose('JSON Formatter', 'Choose file', [
    text('orders.json', '{ "id": 9007199254740993 }'), text('colors.json', '[ "red", "blue" ]'),
  ])
  await dialog.getByLabel('Indentation').selectOption({ label: 'Minify' })
  const [orders, colors] = await processFiles(['orders-converted.json', 'colors-converted.json'])
  assert.equal(orders.bytes.toString(), '{"id":9007199254740993}')
  assert.equal(colors.bytes.toString(), '["red","blue"]')
}
