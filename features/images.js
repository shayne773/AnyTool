import { download, picker, size } from './ui.js'
import './images.css'

const formats = { jpeg: 'JPEG', png: 'PNG', webp: 'WebP' }
const maxEdge = 16384

function canvas(width, height) {
  if (width > maxEdge || height > maxEdge || width * height > 32_000_000) {
    throw new Error('Choose a size up to 32 megapixels and 16,384 pixels per side.')
  }
  const result = document.createElement('canvas')
  result.width = width
  result.height = height
  return result
}

async function encode(surface, type, quality) {
  const blob = await new Promise(resolve => surface.toBlob(resolve, type, quality))
  if (blob?.type !== type) throw new Error('This browser cannot export that image. Try a smaller size or another format.')
  return blob
}

function thumbnail(img, file) {
  const url = URL.createObjectURL(file)
  img.src = url
  img.decode().catch(() => {}).finally(() => URL.revokeObjectURL(url))
}

export function images(root, id) {
  const compress = id === 'compress'
  const types = compress ? ['image/jpeg', 'image/webp'] : ['image/jpeg', 'image/png', 'image/webp']
  const hint = compress ? 'JPEG or WebP' : 'JPEG, PNG or WebP'
  const section = document.createElement('div')
  section.className = 'image-tools'
  const notice = document.createElement('p')
  notice.setAttribute('role', 'alert')
  notice.hidden = true
  let selection = 0
  let activeImage
  root.addEventListener('dispose', () => {
    selection++
    activeImage?.close()
  })
  const drop = picker(root, { accept: types.join(','), label: 'Choose image', hint }, async ([file]) => {
    if (!file) return
    const request = ++selection
    notice.textContent = 'Opening image…'
    notice.className = 'hint'
    notice.hidden = false
    try {
      if (!types.includes(file.type)) throw new Error(`Choose a ${hint} file.`)
      const bitmap = await createImageBitmap(file)
      if (request !== selection || !root.isConnected) {
        bitmap.close()
        return
      }
      activeImage = bitmap
      const name = file.name.replace(/\.[^.]+$/, '')
      section.innerHTML = `
        <div class="image-info"><div><strong></strong>
          <p class="hint">${bitmap.width} × ${bitmap.height} px · ${size(file.size)}</p>
        </div><button>Change image</button></div>
        <div class="image-options"></div>`
      section.querySelector('strong').textContent = file.name
      section.querySelector('button').onclick = () => {
        bitmap.close()
        section.replaceChildren()
        drop.hidden = false
        drop.querySelector('button').focus()
      }
      const options = section.querySelector('.image-options')
      if (id === 'editor') editor(options, bitmap, file.type, name)
      else transcode(options, bitmap, file, name, compress)
      drop.hidden = true
      notice.hidden = true
    } catch (error) {
      if (request !== selection) return
      activeImage?.close()
      section.replaceChildren()
      notice.className = 'error'
      notice.textContent = error instanceof DOMException ? 'Cannot read this image. Choose a different file.' : error.message
    }
  })
  root.append(notice, section)
}

function transcode(root, bitmap, file, name, compress) {
  const $ = selector => root.querySelector(selector)
  const surface = canvas(bitmap.width, bitmap.height)
  const ctx = surface.getContext('2d')
  const choices = compress ? ['jpeg', 'webp'] : Object.keys(formats)
  root.innerHTML = `
    <div class="image-comparison">
      <figure><img alt="Original"><figcaption>Original · ${size(file.size)}</figcaption></figure>
      <figure><img alt="Output preview"><figcaption aria-live="polite"></figcaption></figure>
    </div>
    <div class="row">
      <label>Output format<select>${choices.map(key => `<option value="image/${key}">${formats[key]}</option>`).join('')}</select></label>
      <label>Background<input type="color" value="#ffffff"></label>
      <label><span>Quality <output></output></span><input type="range" min="1" max="100" value="${compress ? 72 : 90}"></label>
    </div>
    <p class="error" role="alert" hidden></p>
    <button class="primary" disabled>Download</button>`
  const format = $('select')
  format.value = compress ? file.type : file.type === 'image/jpeg' ? 'image/png' : 'image/jpeg'
  const color = $('[type=color]')
  const quality = $('[type=range]')
  const result = $('figure:last-child img')
  const caption = $('figure:last-child figcaption')
  const action = $('button')
  thumbnail($('img'), file)
  let timer
  let generation = 0
  function update() {
    const request = ++generation
    const type = format.value
    color.parentElement.hidden = type !== 'image/jpeg' || file.type === 'image/jpeg'
    quality.parentElement.hidden = type === 'image/png'
    $('output').textContent = quality.value + '%'
    action.disabled = true
    action.textContent = 'Download ' + format.selectedOptions[0].text
    caption.textContent = 'Processing…'
    $('.error').hidden = true
    clearTimeout(timer)
    timer = setTimeout(async () => {
      if (!root.isConnected) return
      try {
        if (type === 'image/jpeg') {
          ctx.fillStyle = color.value
          ctx.fillRect(0, 0, surface.width, surface.height)
        } else {
          ctx.clearRect(0, 0, surface.width, surface.height)
        }
        ctx.drawImage(bitmap, 0, 0)
        const blob = await encode(surface, type, quality.value / 100)
        if (request !== generation || !root.isConnected) return
        thumbnail(result, blob)
        const change = Math.round((blob.size / file.size - 1) * 100)
        caption.textContent = `${size(blob.size)} · ${change > 0 ? '+' : ''}${change}%`
        action.onclick = () => download(blob, `${name}-${compress ? 'compressed' : 'converted'}.${type.slice(6)}`)
        action.disabled = false
      } catch (error) {
        if (request !== generation) return
        caption.textContent = 'Unavailable'
        $('.error').hidden = false
        $('.error').textContent = error.message
      }
    }, 120)
  }
  root.oninput = update
  update()
}

function editor(root, bitmap, type, name) {
  const $ = selector => root.querySelector(selector)
  root.innerHTML = `
    <div class="image-stage"><div class="image-bounds">
      <canvas aria-label="Image crop preview"></canvas>
      <div class="image-crop"></div>
    </div></div>
    <div class="row">
      <label>Crop<select>
        <option value="0">Free</option>
        <option value="1">1:1</option>
        <option value="1.3333333333333333">4:3</option>
        <option value="1.7777777777777777">16:9</option>
        <option value="0.8">4:5</option>
        <option value="0.5625">9:16</option>
      </select></label>
      <button class="turn">Rotate 90°</button>
      <button class="flip-x">Flip horizontal</button>
      <button class="flip-y">Flip vertical</button>
    </div>
    <details>
      <summary>Crop coordinates</summary>
      <div class="image-coordinates">
        ${['Left','Top','Crop width','Crop height'].map(label => `<label>${label}<input type="number" required></label>`).join('')}
      </div>
    </details>
    <p class="hint">Drag to select a crop, or drag the selection to move it.</p>
    <div class="row">
      <label>Width (px)<input class="width" type="number" min="1" max="${maxEdge}" required></label>
      <label>Height (px)<input class="height" type="number" min="1" max="${maxEdge}" required></label>
      <label class="image-lock"><input type="checkbox" checked> Lock ratio</label>
    </div>
    <p class="error" role="alert" hidden></p>
    <div class="row">
      <button class="reset">Reset edits</button>
      <button class="primary">Download ${formats[type.slice(6)]}</button>
    </div>`

  const bounds = $('.image-bounds')
  const preview = $('canvas')
  const selection = $('.image-crop')
  const preset = $('select')
  const fields = [...root.querySelectorAll('details input')]
  const width = $('.width')
  const height = $('.height')
  const lock = $('[type=checkbox]')
  const action = $('.primary')
  let turns, flipX, flipY, source, crop
  let drag

  // Crop coordinates and flips are in the rotated image's pixel space.
  function draw(target, rect) {
    const ctx = target.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.scale(target.width / rect.w, target.height / rect.h)
    ctx.translate(source.w / 2 - rect.x, source.h / 2 - rect.y)
    ctx.scale(flipX, flipY)
    ctx.rotate(turns * Math.PI / 2)
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2)
  }

  function refresh() {
    const scale = Math.min(1, 1280 / source.w, 540 / source.h)
    preview.width = Math.max(1, Math.round(source.w * scale))
    preview.height = Math.max(1, Math.round(source.h * scale))
    bounds.style.width = Math.min(640, 270 * source.w / source.h) + 'px'
    draw(preview, source)
    updateCrop(crop, false)
  }

  function updateCrop(next, resize = true) {
    crop = next
    selection.style.left = 100 * crop.x / source.w + '%'
    selection.style.top = 100 * crop.y / source.h + '%'
    selection.style.width = 100 * crop.w / source.w + '%'
    selection.style.height = 100 * crop.h / source.h + '%'
    selection.classList.toggle('move', crop.w !== source.w || crop.h !== source.h)
    const limits = [source.w - crop.w, source.h - crop.h, source.w - crop.x, source.h - crop.y]
    fields.forEach((field, i) => {
      field.min = i < 2 ? 0 : 1
      field.max = limits[i]
      field.value = [crop.x, crop.y, crop.w, crop.h][i]
    })
    if (resize) {
      width.value = crop.w
      height.value = crop.h
    }
    $('.error').hidden = true
  }

  function reset() {
    turns = 0
    flipX = flipY = 1
    source = { x: 0, y: 0, w: bitmap.width, h: bitmap.height }
    crop = { ...source }
    width.value = source.w
    height.value = source.h
    preset.value = '0'
    lock.checked = true
    refresh()
  }

  $('.reset').onclick = reset
  $('.turn').onclick = () => {
    turns = (turns + 1) % 4
    const { x, y, w, h } = crop
    crop = { x: source.h - y - h, y: x, w: h, h: w }
    source = { x: 0, y: 0, w: source.h, h: source.w }
    const oldX = flipX
    flipX = flipY
    flipY = oldX
    const oldWidth = width.value
    width.value = height.value
    height.value = oldWidth
    if (crop.w !== crop.h) preset.value = '0'
    refresh()
  }
  $('.flip-x').onclick = () => {
    flipX *= -1
    crop.x = source.w - crop.x - crop.w
    refresh()
  }
  $('.flip-y').onclick = () => {
    flipY *= -1
    crop.y = source.h - crop.y - crop.h
    refresh()
  }
  preset.onchange = () => {
    const ratio = Number(preset.value)
    if (!ratio) return updateCrop({ ...source })
    const w = Math.max(1, Math.round(Math.min(source.w, source.h * ratio)))
    const h = Math.max(1, Math.round(Math.min(source.h, source.w / ratio)))
    updateCrop({ x: Math.floor((source.w - w) / 2), y: Math.floor((source.h - h) / 2), w, h })
  }
  fields.forEach((field, i) => {
    field.onchange = () => {
      if (!field.validity.valid) return updateCrop(crop, false)
      if (i >= 2) preset.value = '0'
      const key = ['x', 'y', 'w', 'h'][i]
      updateCrop({ ...crop, [key]: field.valueAsNumber }, i >= 2)
    }
  })

  const clamp = (value, max) => Math.max(0, Math.min(value, max))
  function point(event) {
    const rect = bounds.getBoundingClientRect()
    return {
      x: clamp(Math.round((event.clientX - rect.left) / rect.width * source.w), source.w),
      y: clamp(Math.round((event.clientY - rect.top) / rect.height * source.h), source.h),
    }
  }
  bounds.onpointerdown = event => {
    if (event.button !== 0 || !event.isPrimary) return
    bounds.setPointerCapture(event.pointerId)
    const move = event.target === selection && selection.classList.contains('move')
    drag = { start: point(event), previous: crop, move }
  }
  bounds.onlostpointercapture = () => { drag = null }
  bounds.onpointermove = event => {
    if (!drag || !event.isPrimary) return
    const { start, previous, move } = drag
    const { x, y } = point(event)
    if (move) {
      updateCrop({
        ...previous,
        x: clamp(previous.x + x - start.x, source.w - previous.w),
        y: clamp(previous.y + y - start.y, source.h - previous.h),
      }, false)
    } else if (x !== start.x && y !== start.y) {
      preset.value = '0'
      updateCrop({
        x: Math.min(x, start.x), y: Math.min(y, start.y),
        w: Math.abs(x - start.x), h: Math.abs(y - start.y),
      })
    }
  }

  width.oninput = () => {
    if (lock.checked && width.validity.valid) height.value = Math.max(1, Math.round(width.value * crop.h / crop.w))
  }
  height.oninput = () => {
    if (lock.checked && height.validity.valid) width.value = Math.max(1, Math.round(height.value * crop.w / crop.h))
  }
  lock.onchange = width.oninput
  action.onclick = async () => {
    if (!width.reportValidity() || !height.reportValidity()) return
    $('.error').hidden = true
    action.disabled = true
    try {
      const output = canvas(width.valueAsNumber, height.valueAsNumber)
      draw(output, crop)
      const blob = await encode(output, type, .94)
      if (root.isConnected) download(blob, name + '-edited.' + type.slice(6))
    } catch (error) {
      $('.error').hidden = false
      $('.error').textContent = error.message
    } finally {
      action.disabled = false
    }
  }
  reset()
}
