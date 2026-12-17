import assert from 'node:assert/strict'
import { PDFDocument } from 'pdf-lib'

async function fixture(name, ...sizes) {
  const document = await PDFDocument.create()
  for (const dimensions of sizes) document.addPage(dimensions)
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await document.save()) }
}

export async function pdf({ page, button, save }) {
  await button('Open PDF Merger').click()
  const dialog = page.getByRole('dialog')
  const merge = 'Merge & download PDF'
  const rows = dialog.getByRole('list', { name: 'Document order' }).getByRole('listitem')
  async function add(...files) {
    const chooser = page.waitForEvent('filechooser')
    await button('Add PDFs').click()
    await (await chooser).setFiles(files)
  }

  const body = await fixture('body.pdf', [400, 600], [600, 400])
  const broken = { name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('invalid') }
  await add(body, broken)
  await dialog.getByRole('alert').filter({ hasText: 'broken.pdf' }).waitFor()
  assert.equal(await rows.count(), 1)
  assert(await button(merge).isDisabled())

  await add(await fixture('draft.pdf', [500, 500]), await fixture('cover.pdf', [300, 450]))
  await dialog.getByText('3 files · 4 pages', { exact: true }).waitFor()
  await button('Remove · draft.pdf').click()
  await button('Move up · cover.pdf').click()
  assert.match(await rows.first().innerText(), /cover\.pdf/)
  assert(await button('Move up · cover.pdf').isDisabled())
  assert(await button('Move down · body.pdf').isDisabled())
  await dialog.getByText('2 files · 3 pages', { exact: true }).waitFor()

  const { bytes, name } = await save(merge)
  assert.equal(name, 'merged.pdf')
  const merged = await PDFDocument.load(bytes)
  const dimensions = merged.getPages().map(page => [page.getWidth(), page.getHeight()])
  assert.deepEqual(dimensions, [[300, 450], [400, 600], [600, 400]])
  await dialog.getByText(/merged\.pdf · 3 pages/).waitFor()
}
