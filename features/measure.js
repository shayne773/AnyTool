import { picker, copyButton } from './ui.js'
import './measure.css'

const words = Intl.Segmenter && new Intl.Segmenter(undefined, { granularity: 'word' })
const characters = Intl.Segmenter && new Intl.Segmenter(undefined, { granularity: 'grapheme' })

function count(value, excludeWhitespace) {
  const lines = value ? value.split('\n').length : 0
  if (!words) {
    const letters = excludeWhitespace ? value.replace(/\s+/gu, '') : value
    return [value.match(/[\p{L}\p{N}]+/gu)?.length ?? 0, Array.from(letters).length, lines]
  }
  let wordCount = 0
  let characterCount = 0
  for (const part of words.segment(value)) {
    if (part.isWordLike) wordCount++
  }
  for (const part of characters.segment(value)) {
    if (!excludeWhitespace || !/^\s+$/u.test(part.segment)) characterCount++
  }
  return [wordCount, characterCount, lines]
}

export function text(root) {
  root.innerHTML = `
    <div class="measure-display counts" role="status" aria-atomic="true">
      <div><strong>0</strong> Words</div>
      <div><strong>0</strong> Characters</div>
      <div><strong>0</strong> Lines</div>
    </div>
    <label>Text<textarea rows="7" placeholder="Type or paste text here…"></textarea></label>
    <div class="counter-controls">
      <label><input type="checkbox"> Exclude whitespace</label>
      <button type="button">Clear</button>
    </div>
    <div class="text-import"></div>
    <p class="error" role="alert" hidden></p>`

  const field = root.querySelector('textarea')
  const exclude = root.querySelector('input')
  const clear = root.querySelector('button')
  const error = root.querySelector('.error')
  const readings = root.querySelectorAll('.counts strong')
  let revision = 0

  function update() {
    const totals = count(field.value, exclude.checked)
    readings.forEach((reading, i) => reading.textContent = totals[i].toLocaleString())
    clear.disabled = !field.value
  }

  function updateText() {
    revision++
    error.hidden = true
    update()
  }
  field.oninput = updateText
  exclude.onchange = update
  clear.onclick = () => {
    field.value = ''
    updateText()
    field.focus()
  }
  update()

  picker(root.querySelector('.text-import'), {
    accept: '.txt,text/plain', label: 'Open text file', hint: 'UTF-8 .txt · Replaces the text above',
  }, async ([file]) => {
    const request = ++revision
    try {
      if (file.type !== 'text/plain' && !/\.txt$/i.test(file.name)) throw new Error('Unsupported file type')
      const value = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (request !== revision || !root.isConnected) return
      if (value.includes('\0')) throw new Error('Binary data in text file')
      field.value = value
      updateText()
    } catch {
      if (request !== revision) return
      error.textContent = 'Could not read this file. Choose a UTF-8 .txt file.'
      error.hidden = false
    }
  })
}

// [display name, size in base units, reading at base zero]
const units = {
  Length: {
    m: ['Meters', 1], ft: ['Feet', 0.3048], mm: ['Millimeters', 0.001],
    cm: ['Centimeters', 0.01], km: ['Kilometers', 1000], in: ['Inches', 0.0254],
    yd: ['Yards', 0.9144], mi: ['Miles', 1609.344],
  },
  Weight: {
    kg: ['Kilograms', 1], lb: ['Pounds', 0.45359237], mg: ['Milligrams', 1e-6],
    g: ['Grams', 0.001], oz: ['Ounces', 0.028349523125], t: ['Metric tons', 1000],
  },
  Temperature: {
    '°C': ['Celsius', 1], '°F': ['Fahrenheit', 5 / 9, 32], K: ['Kelvin', 1, 273.15],
  },
  Storage: {
    MB: ['Megabytes', 1e6], GB: ['Gigabytes', 1e9], bit: ['Bits', 1 / 8],
    B: ['Bytes', 1], kB: ['Kilobytes', 1e3], TB: ['Terabytes', 1e12],
    KiB: ['Kibibytes', 1024], MiB: ['Mebibytes', 1024 ** 2],
    GiB: ['Gibibytes', 1024 ** 3], TiB: ['Tebibytes', 1024 ** 4],
  },
}

function convert(value, [, source, offset = 0], [, target, shift = 0]) {
  const result = (value - offset) * (source / target) + shift
  if (Math.abs(result) <= Number.EPSILON * Math.abs(shift)) return 0
  return Number(result.toPrecision(12))
}

export function ruler(root) {
  root.innerHTML = `
    <div class="row">
      <label>Measurement<select name="measurement"></select></label>
      <label>Value<input type="number" step="any" value="1"></label>
    </div>
    <div class="unit-pair">
      <label>From<select name="from"></select></label>
      <button type="button" aria-label="Swap units" title="Swap units">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 7h18l-4-4M21 17H3l4 4"/>
        </svg>
      </button>
      <label>To<select name="to"></select></label>
    </div>
    <div class="measure-display unit-reading">
      <span>Result</span>
      <output aria-label="Result"></output>
    </div>
    <button type="button" class="primary">Copy result</button>`
  const [measurement, from, to] = root.querySelectorAll('select')
  const input = root.querySelector('input')
  const output = root.querySelector('output')
  const copy = root.querySelector('.primary')
  let result = ''

  function update() {
    const group = units[measurement.value]
    const value = convert(input.valueAsNumber, group[from.value], group[to.value])
    result = Number.isFinite(value) ? String(value) : ''
    output.value = result ? `${result} ${to.value}` : input.value ? 'Out of range' : '—'
    copy.disabled = !result
  }

  function populate() {
    const group = units[measurement.value]
    for (const select of [from, to]) {
      select.replaceChildren()
      for (const [symbol, [name]] of Object.entries(group)) {
        select.add(new Option(`${name} (${symbol})`, symbol))
      }
    }
    to.selectedIndex = 1
    update()
  }

  for (const name of Object.keys(units)) measurement.add(new Option(name, name))
  measurement.onchange = populate
  input.oninput = from.onchange = to.onchange = update
  root.querySelector('.unit-pair button').onclick = () => {
    const source = from.value
    from.value = to.value
    to.value = source
    update()
  }
  copyButton(copy, () => result)
  populate()
}
