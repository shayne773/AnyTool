import Papa from 'papaparse'
import { copyButton, download, picker } from './ui.js'
import { batch } from './batch.js'
import './data.css'

function parseCSV(source, delimiter) {
  const { data, errors } = Papa.parse(source.replace(/\n$/, ''), { delimiter })
  if (errors.length) throw new Error(errors[0].message)
  const [columns, ...rows] = data
  if (!columns?.length || columns.some(key => !key.trim())) throw new Error('Give each column a name in the first row.')
  if (new Set(columns).size !== columns.length) throw new Error('Each column name must be unique.')
  if (!rows.length) throw new Error('Add a data row below the column names.')
  const badRow = rows.findIndex(row => row.length !== columns.length)
  if (badRow >= 0) throw new Error(`Row ${badRow + 2} has ${rows[badRow].length} fields. Expected ${columns.length}.`)
  const records = rows.map(row => Object.fromEntries(columns.map((key, i) => [key, row[i]])))
  return { columns, rows, output: JSON.stringify(records, null, 2) }
}

function parseRecords(source, delimiter) {
  const records = JSON.parse(source, (_, value, context) => {
    // Preserve the source digits of numbers outside JavaScript's safe range.
    if (typeof value === 'number' && context?.source) return context.source
    return value
  })
  if (!Array.isArray(records) || !records.length) throw new Error('Enter a JSON array containing at least one object.')
  const keys = new Set()
  records.forEach((record, i) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error(`Item ${i + 1} must be an object.`)
    for (const [key, value] of Object.entries(record)) {
      if (!key.trim()) throw new Error('Field names cannot be empty.')
      if (value !== null && typeof value === 'object') throw new Error(`Item ${i + 1} contains nested data. Choose a flat table.`)
      keys.add(key)
    }
  })
  if (!keys.size) throw new Error('Add at least one field to the objects.')
  const columns = [...keys]
  const rows = records.map(record => columns.map(key => Object.hasOwn(record, key) ? record[key] ?? '' : ''))
  return { columns, rows, output: Papa.unparse([columns, ...rows], { delimiter }) }
}

function previewTable(container, { columns, rows }) {
  const table = document.createElement('table')
  const caption = table.createCaption()
  caption.textContent = `${rows.length} row${rows.length === 1 ? '' : 's'} · ${columns.length} column${columns.length === 1 ? '' : 's'}`
  if (rows.length > 4) caption.textContent += ' · first 4 rows shown'
  for (const [index, cells] of [columns, ...rows.slice(0, 4)].entries()) {
    const row = table.insertRow()
    for (const value of cells) {
      const cell = document.createElement(index ? 'td' : 'th')
      cell.textContent = value
      row.append(cell)
    }
  }
  container.replaceChildren(table)
}

// Reflow tokens only. Parsing and serializing the value could round numbers or reorder keys.
function formatJSON(source, indent) {
  JSON.parse(source)
  const tokens = source.match(/"(?:[^"\\]|\\.)*"|[^\s"{}\[\],:]+|\S/g)
  if (!indent) return tokens.join('')
  let level = 0
  return tokens.map((token, index) => {
    if (token === ':') return ': '
    if (token === '{' || token === '[') {
      if (['}', ']'].includes(tokens[index + 1])) return token
      return token + '\n' + indent.repeat(++level)
    }
    if (token === '}' || token === ']') {
      if (['{', '['].includes(tokens[index - 1])) return token
      return '\n' + indent.repeat(--level) + token
    }
    return token === ',' ? ',\n' + indent.repeat(level) : token
  }).join('')
}

export function file(root) {
  root.innerHTML = `
    <div class="row">
      <label>Conversion
        <select name="direction">
          <option value="csv">CSV to JSON</option>
          <option value="json">JSON to CSV</option>
        </select>
      </label>
      <label>CSV delimiter
        <select name="delimiter">
          <option value=",">Comma</option><option value=";">Semicolon</option>
          <option value="tab">Tab</option><option value="|">Pipe</option>
        </select>
      </label>
    </div>`
  const direction = root.querySelector('[name=direction]')
  const delimiter = root.querySelector('[name=delimiter]')
  dataWorkspace(root, {
    accept: '.csv,.json,.tsv',
    onFile(name) {
      direction.value = /\.json$/i.test(name) ? 'json' : 'csv'
      if (/\.tsv$/i.test(name)) delimiter.value = 'tab'
      else if (/\.csv$/i.test(name) && delimiter.value === 'tab') delimiter.value = ','
    },
    settings() {
      const csv = direction.value === 'csv'
      const separator = delimiter.value === 'tab' ? '\t' : delimiter.value
      return {
        input: csv ? 'CSV' : 'JSON',
        placeholder: csv ? `name${separator}score\nAda${separator}42` : '[{"name":"Ada","score":42}]',
        note: csv ? 'The first row sets the field names. All values stay as text.' : 'Use an array of flat objects. Missing and null values become empty cells.',
        output: csv ? 'json' : delimiter.value === 'tab' ? 'tsv' : 'csv',
        convert: source => csv ? parseCSV(source, separator) : parseRecords(source, separator),
      }
    },
  })
}

export function json(root) {
  root.innerHTML = `
    <label>Indentation
      <select name="indent">
        <option value="2">2 spaces</option><option value="4">4 spaces</option>
        <option value="tab">Tab</option><option value="0">Minify</option>
      </select>
    </label>`
  const indent = root.querySelector('[name=indent]')
  dataWorkspace(root, {
    accept: '.json',
    settings() {
      const gap = indent.value === 'tab' ? '\t' : ' '.repeat(Number(indent.value))
      return {
        input: 'JSON', placeholder: '{"name":"Ada","score":42}', output: 'json',
        note: 'Paste JSON to validate and format it as you type.',
        convert: source => ({ output: formatJSON(source, gap) }),
      }
    },
  })
}

function dataWorkspace(root, { accept, onFile, settings }) {
  root.insertAdjacentHTML('beforeend', `
    <div class="data-picker"></div>
    <label><span id="source-label"></span>
      <textarea class="data-source" aria-labelledby="source-label" rows="5" spellcheck="false"></textarea>
      <span class="hint"></span>
    </label>
    <p class="error" role="alert" hidden></p>
    <div class="data-preview" hidden></div>
    <label class="data-result" hidden><span></span>
      <textarea readonly rows="5" spellcheck="false"></textarea>
    </label>
    <div class="row data-actions" hidden>
      <button>Copy result</button><button class="primary">Download</button>
    </div>`)
  const find = selector => root.querySelector(selector)
  const source = find('.data-source')
  const error = find('.error')
  const preview = find('.data-preview')
  const result = find('.data-result')
  const output = result.querySelector('textarea')
  const actions = find('.data-actions')
  const save = actions.querySelector('.primary')
  let name = 'result'
  let revision = 0
  let resetBatch

  function reset() {
    preview.hidden = result.hidden = actions.hidden = error.hidden = true
    save.onclick = null
    output.value = ''
    preview.replaceChildren()
    source.removeAttribute('aria-invalid')
  }
  function showError(message) {
    error.hidden = false
    error.textContent = message
  }
  function render() {
    if (resetBatch) return resetBatch()
    reset()
    const config = settings()
    find('#source-label').textContent = config.input + ' input'
    source.placeholder = config.placeholder
    find('.data-source + .hint').textContent = config.note
    if (!source.value.trim()) return
    try {
      const converted = config.convert(source.value)
      if (converted.columns) {
        previewTable(preview, converted)
        preview.hidden = false
      }
      output.value = converted.output
      const ext = config.output
      result.querySelector('span').textContent = ext.toUpperCase() + ' output'
      save.textContent = 'Download ' + ext.toUpperCase()
      save.onclick = () => {
        const type = { csv: 'text/csv', tsv: 'text/tab-separated-values', json: 'application/json' }[ext]
        download(new Blob([converted.output], { type }), name + '.' + ext)
      }
      result.hidden = actions.hidden = false
    } catch (err) {
      source.setAttribute('aria-invalid', 'true')
      showError(err.message)
    }
  }
  const extensions = accept.split(',')
  const supported = file => extensions.some(ext => file.name.toLowerCase().endsWith(ext))
  const outputName = file => file.name.replace(/\.[^.]+$/, '') + '-converted'
  async function read(file) {
    if (!supported(file)) throw new Error('Choose a file with one of these extensions: ' + extensions.join(', '))
    let text
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
    } catch {
      throw new Error('Could not read this file. Choose a UTF-8 text file.')
    }
    if (!text.trim()) throw new Error('This file is empty.')
    return text.replace(/\r\n?/g, '\n')
  }
  async function convert(file) {
    const config = settings()
    const text = await read(file)
    if ((config.input === 'JSON') !== /\.json$/i.test(file.name)) {
      throw new Error('Choose a conversion that matches this file type.')
    }
    const { output } = config.convert(text)
    return { blob: new Blob([output]), name: outputName(file) + '.' + config.output }
  }
  const drop = find('.data-picker')
  picker(drop, {
    accept, multiple: true, hint: extensions.join(' · ') + ' · Select one or more files, or paste below',
  }, async files => {
    const request = ++revision
    reset()
    if (files.length > 1) {
      const first = files.find(supported)
      if (first) onFile?.(first.name)
      drop.hidden = source.parentElement.hidden = true
      resetBatch = batch(root, files, convert, () => {
        resetBatch = null
        drop.hidden = source.parentElement.hidden = false
        render()
        drop.querySelector('button').focus()
      })
      return
    }
    const [file] = files
    try {
      const text = await read(file)
      if (request !== revision) return
      name = outputName(file)
      onFile?.(file.name)
      source.value = text
      render()
    } catch (error) {
      if (request === revision) showError(error.message)
    }
  })
  copyButton(actions.querySelector('button'), () => output.value)
  source.oninput = () => {
    revision++
    render()
  }
  root.querySelectorAll('select').forEach(select => select.onchange = render)
  render()
}
