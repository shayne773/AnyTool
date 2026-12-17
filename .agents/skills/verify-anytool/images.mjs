import assert from 'node:assert/strict'

const red = [255, 0, 0, 255]
const green = [0, 255, 0, 255]
const blue = [0, 0, 255, 255]
const clear = [0, 0, 0, 0]
const yellow = [255, 255, 0, 255]

export async function fixture(page, type) {
  const url = await page.evaluate(type => {
    const canvas = document.createElement('canvas')
    canvas.width = 192
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    for (const [x, y, color] of [[0, 0, 'red'], [96, 0, 'lime'], [0, 64, 'blue']]) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, 96, 64)
    }
    if (type === 'jpeg') {
      ctx.fillStyle = 'yellow'
      ctx.fillRect(96, 64, 96, 64)
      // The detailed strip gives the compressor something to discard away from sample points.
      for (let y = 48; y < 80; y++) {
        for (let x = 0; x < 192; x++) {
          ctx.fillStyle = (x + y) % 2 ? 'white' : 'black'
          ctx.fillRect(x, y, 1, 1)
        }
      }
    }
    return canvas.toDataURL('image/' + type, 1)
  }, type)
  return { name: 'tiles.' + type, mimeType: 'image/' + type, buffer: Buffer.from(url.split(',')[1], 'base64') }
}

async function start(page, button, title, type) {
  await button('Open ' + title).click()
  const file = await fixture(page, type)
  const choose = async payload => {
    const pending = page.waitForEvent('filechooser')
    await button('Choose image').click()
    await (await pending).setFiles(payload)
  }
  await choose({ name: 'unsupported.gif', mimeType: 'image/gif',
    buffer: Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==', 'base64') })
  await page.getByRole('alert').filter({ hasText: /Choose a JPEG/ }).waitFor()
  await choose({ ...file, buffer: Buffer.from('corrupted image') })
  await page.getByRole('alert').filter({ hasText: /cannot read/i }).waitFor()
  assert.equal(await page.getByRole('button', { name: /^Download/ }).count(), 0)
  await choose(file)
  await button('Change image').waitFor()
  assert.equal(await page.getByRole('alert').filter({ hasText: /cannot read/i }).count(), 0)
  return file
}

export async function checkDownload(page, file, expectedName, width, height, colors) {
  assert.equal(file.name, expectedName)
  const ext = expectedName.split('.').at(-1)
  const signature = { jpeg: 'ffd8ff', png: '89504e470d0a1a0a', webp: '52494646' }[ext]
  assert.equal(file.bytes.subarray(0, signature.length / 2).toString('hex'), signature)
  if (ext === 'webp') assert.equal(file.bytes.subarray(8, 12).toString(), 'WEBP')

  const decoded = await page.evaluate(async base64 => {
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes]))
    const { width, height } = bitmap
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close()
    const pixels = [[1, 1], [3, 1], [1, 3], [3, 3]].map(([x, y]) =>
      [...ctx.getImageData(x * width / 4, y * height / 4, 1, 1).data])
    return { width, height, pixels }
  }, file.bytes.toString('base64'))
  assert.deepEqual([decoded.width, decoded.height], [width, height])
  for (const [i, pixel] of decoded.pixels.entries()) {
    const tolerance = file.name === 'tiles-edited.png' ? 0 : 12
    assert(pixel.every((channel, j) => Math.abs(channel - colors[i][j]) <= tolerance),
      `${file.name} sample ${i} expected ${colors[i]}, got ${pixel}`)
  }
}

export async function image({ page, button, save }) {
  await start(page, button, 'Image Converter', 'png')
  await page.getByLabel('Background').fill('#ff00ff')
  await checkDownload(page, await save('Download JPEG'), 'tiles-converted.jpeg', 192, 128,
    [red, green, blue, [255, 0, 255, 255]])
  await page.getByLabel('Output format').selectOption({ label: 'WebP' })
  await checkDownload(page, await save('Download WebP'), 'tiles-converted.webp', 192, 128,
    [red, green, blue, clear])
  await button('Change image').click()
  await page.locator('input[type=file]').setInputFiles(await fixture(page, 'jpeg'))
  await checkDownload(page, await save('Download PNG'), 'tiles-converted.png', 192, 128,
    [red, green, blue, yellow])
}

export async function editor({ page, button, save }) {
  await start(page, button, 'Image Editor', 'png')
  const width = page.getByLabel('Width (px)')
  const height = page.getByLabel('Height (px)')
  const canvas = page.getByLabel('Image crop preview')
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 4)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 3 / 4, box.y + box.height * 3 / 4, { steps: 5 })
  await page.mouse.up()
  assert.equal(await width.inputValue(), '96')
  assert.equal(await height.inputValue(), '64')
  await button('Reset edits').click()
  await width.fill('9000')
  await button('Download PNG').click()
  await page.getByRole('alert').filter({ hasText: /32 megapixels/ }).waitFor()
  await button('Reset edits').click()
  await button('Rotate 90°').click()
  assert.equal(await width.inputValue(), '128')
  assert.equal(await height.inputValue(), '192')
  await page.getByRole('combobox', { name: 'Crop' }).selectOption({ label: '1:1' })
  await button('Flip horizontal').click()
  await button('Flip vertical').click()
  await width.fill('64')
  assert.equal(await height.inputValue(), '64')
  await checkDownload(page, await save('Download PNG'), 'tiles-edited.png', 64, 64,
    [green, clear, red, blue])
  await button('Reset edits').click()
  await page.getByText('Crop coordinates').click()
  await page.getByLabel('Crop width').fill('96')
  await page.getByLabel('Crop width').press('Tab')
  await page.getByLabel('Left', { exact: true }).fill('96')
  await page.getByLabel('Left', { exact: true }).press('Tab')
  await checkDownload(page, await save('Download PNG'), 'tiles-edited.png', 96, 128,
    [green, green, clear, clear])
}

export async function compress({ page, button, save }) {
  const original = await start(page, button, 'Image Compressor', 'jpeg')
  const quality = page.getByRole('slider')
  await quality.press('Home')
  await quality.press('PageUp')
  await quality.press('PageUp')
  await quality.press('PageUp')
  const small = await save('Download JPEG')
  assert(small.bytes.length < original.buffer.length, 'Compression did not reduce the detailed JPEG')
  await checkDownload(page, small, 'tiles-compressed.jpeg', 192, 128, [red, green, blue, yellow])
  await quality.press('End')
  const large = await save('Download JPEG')
  assert(large.bytes.length > small.bytes.length, 'Changing JPEG quality should affect the downloaded bytes')
}
