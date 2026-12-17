import assert from 'node:assert/strict'
import jsQR from 'jsqr'

// Rasterize both downloads independently of the generator's preview canvas.
async function decode(page, bytes, mime, width) {
  const pixels = await page.evaluate(async ({ url, width }) => {
    const image = new Image()
    image.src = url
    await image.decode()
    if (image.naturalWidth !== width || image.naturalHeight !== width) {
      throw new Error('Wrong QR export dimensions')
    }
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = width
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, width, width).data
    const parts = []
    for (let i = 0; i < data.length; i += 8192) {
      parts.push(String.fromCharCode(...data.subarray(i, i + 8192)))
    }
    return btoa(parts.join(''))
  }, { url: 'data:' + mime + ';base64,' + bytes.toString('base64'), width })
  return jsQR(new Uint8ClampedArray(Buffer.from(pixels, 'base64')), width, width)?.data
}

export async function qr({ page, button, save }) {
  await button('Open QR Code Generator').click()
  const input = page.getByLabel('Link or text')
  await input.fill('   ')
  assert(await button('Download PNG').isDisabled())
  await input.fill('x'.repeat(7100))
  await page.getByText(/Too much data/).waitFor()
  assert(await button('Download SVG').isDisabled())
  await page.getByLabel('Error correction').selectOption('H')
  const link = 'https://example.org/?q=a&v=2'
  await input.fill(link)
  const png = await save('Download PNG')
  assert.equal(png.name, 'qr-code.png')
  assert.equal(png.bytes.toString('ascii', 1, 4), 'PNG')
  assert.equal(await decode(page, png.bytes, 'image/png', 512), link)
  const message = 'Test café 你好'
  await page.getByLabel('Size (px)').selectOption({label:'256'})
  await input.fill(message)
  const svg = await save('Download SVG')
  assert.equal(svg.name, 'qr-code.svg')
  assert.match(svg.bytes.toString(), /^<svg /)
  assert.equal(await decode(page, svg.bytes, 'image/svg+xml', 256), message)
}
