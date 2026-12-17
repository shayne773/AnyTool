import { download, size } from './ui.js'
import './batch.css'

function entryName(name, used) {
  const safe = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^[. ]+/, '')
  const dot = safe.lastIndexOf('.')
  let candidate = safe
  for (let i = 2; used.has(candidate.toLowerCase()); i++) {
    candidate = safe.slice(0, dot) + ' (' + i + ')' + safe.slice(dot)
  }
  used.add(candidate.toLowerCase())
  return candidate
}

export function batch(root, files, convert, changeFiles) {
  const panel = document.createElement('div')
  panel.className = 'batch'
  panel.innerHTML = `
    <div class="batch-header">
      <strong>${files.length} files</strong>
      <button>Change files</button>
    </div>
    <ol aria-label="Batch files"></ol>
    <p class="hint" role="status"></p>
    <div class="row">
      <button class="primary">Process files</button>
      <button class="primary" hidden>Download ZIP</button>
    </div>`
  root.append(panel)
  const [change, start, save] = panel.querySelectorAll('button')
  const status = panel.querySelector('[role=status]')
  const list = panel.querySelector('ol')
  const results = files.map(file => {
    const row = document.createElement('li')
    row.innerHTML = '<strong></strong><span class="hint"></span>'
    row.firstChild.textContent = file.name
    list.append(row)
    return row.lastChild
  })
  let revision = 0
  function reset() {
    revision++
    start.hidden = start.disabled = false
    save.hidden = true
    save.onclick = null
    status.textContent = 'Apply these settings to all files and download the results as a ZIP.'
    results.forEach((result, i) => {
      result.textContent = size(files[i].size)
      result.className = 'hint'
    })
  }
  change.onclick = () => {
    panel.remove()
    changeFiles()
  }
  start.onclick = async () => {
    reset()
    start.disabled = true
    const current = revision
    const stale = () => current !== revision || !panel.isConnected
    const entries = Object.create(null)
    const used = new Set()
    for (const [i, file] of files.entries()) {
      status.textContent = `Processing ${i + 1} of ${files.length}…`
      const result = results[i]
      result.textContent = 'Processing…'
      try {
        const { blob, name } = await convert(file)
        if (stale()) return
        const bytes = new Uint8Array(await blob.arrayBuffer())
        if (stale()) return
        const key = entryName(name, used)
        entries[key] = bytes
        result.textContent = key + ' · ' + size(blob.size)
      } catch (error) {
        if (stale()) return
        result.className = 'error'
        result.textContent = error.message
      }
    }
    if (!used.size) {
      status.textContent = 'No files processed. Check the errors above.'
      start.disabled = false
      return
    }
    try {
      status.textContent = 'Preparing ZIP…'
      const { zipSync } = await import('fflate')
      if (stale()) return
      const archive = new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' })
      status.textContent = `${used.size} of ${files.length} files ready · ${size(archive.size)}`
      start.hidden = true
      save.hidden = false
      save.onclick = () => download(archive, 'anytool.zip')
    } catch {
      if (stale()) return
      status.textContent = 'Could not create the ZIP. Try fewer files or reload the page.'
      start.disabled = false
    }
  }
  reset()
  return reset
}
