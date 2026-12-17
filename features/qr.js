import QRCode from 'qrcode'
import { artwork } from '../graphics.js'
import { download } from './ui.js'
import './qr.css'

export function qr(root) {
  root.innerHTML = `
    <div class="qr-layout">
      <div class="qr-controls">
        <label>Link or text
          <textarea rows="4" placeholder="https://example.com" spellcheck="false"></textarea>
        </label>
        <div class="row">
          <label>Size (px)
            <select name="pixels">
              <option>256</option><option selected>512</option><option>1024</option><option>2048</option>
            </select>
          </label>
          <label>Error correction
            <select name="level">
              <option value="L">Low</option><option value="M" selected>Medium</option>
              <option value="Q">Quartile</option><option value="H">High</option>
            </select>
          </label>
        </div>
        <p class="hint">Higher correction makes a code easier to scan if part of it gets damaged.</p>
      </div>
      <div class="panel qr-preview">
        <div>${artwork('qr')}<span>Enter text to preview</span></div>
        <canvas hidden aria-label="Generated QR code"></canvas>
        <span class="hint" role="status"></span>
      </div>
    </div>
    <div class="row">
      <button disabled>Download SVG</button>
      <button disabled class="primary">Download PNG</button>
    </div>`
  const input = root.querySelector('textarea')
  const canvas = root.querySelector('canvas')
  const placeholder = root.querySelector('.qr-preview div')
  const status = root.querySelector('[role=status]')
  const [svg, png] = root.querySelectorAll('button')
  const options = () => ({
    width: Number(root.querySelector('[name=pixels]').value),
    errorCorrectionLevel: root.querySelector('[name=level]').value,
    margin: 4,
  })
  let timer
  function refresh() {
    clearTimeout(timer)
    svg.disabled = png.disabled = canvas.hidden = true
    placeholder.hidden = false
    status.textContent = ''
    if (!input.value.trim()) return
    timer = setTimeout(async () => {
      const settings = options()
      try {
        if (input.value.length > 7089) throw new RangeError()
        await QRCode.toCanvas(canvas, input.value, settings)
        status.textContent = `${canvas.width} × ${canvas.height} px`
        placeholder.hidden = true
        svg.disabled = png.disabled = canvas.hidden = false
      } catch {
        placeholder.hidden = true
        status.textContent = 'Too much data for this code. Shorten the text or lower error correction.'
      }
    }, 140)
  }
  root.addEventListener('dispose', () => clearTimeout(timer))
  input.oninput = refresh
  root.querySelectorAll('select').forEach(select => select.onchange = refresh)
  png.onclick = () => canvas.toBlob(blob => {
    if (blob) download(blob, 'qr-code.png')
    else status.textContent = 'PNG export failed. Try a smaller size.'
  })
  svg.onclick = async () => {
    const source = await QRCode.toString(input.value, { ...options(), type: 'svg' })
    download(new Blob([source], { type: 'image/svg+xml' }), 'qr-code.svg')
  }
}
