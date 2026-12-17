import { PDFDocument } from 'pdf-lib'
import { download, picker, size } from './ui.js'
import './pdf.css'

const pages = count => `${count} ${count === 1 ? 'page' : 'pages'}`

export function pdf(root) {
  const documents = []
  root.innerHTML = `
    <fieldset class="pdf-files">
      <div class="pdf-picker"></div>
      <p class="error" role="alert" hidden></p>
      <ol aria-label="Document order" hidden></ol>
      <p class="hint" role="status"></p>
      <button class="primary" disabled>Merge &amp; download PDF</button>
    </fieldset>`
  const fields = root.querySelector('fieldset')
  const list = fields.querySelector('ol')
  const summary = fields.querySelector('[role="status"]')
  const error = fields.querySelector('[role="alert"]')
  const merge = fields.querySelector('.primary')

  function render() {
    list.hidden = !documents.length
    list.replaceChildren()
    let total = 0
    documents.forEach(({ name, bytes, doc }, index) => {
      const row = document.createElement('li')
      row.innerHTML = `
        <span class="pdf-position">${index + 1}</span>
        <div><strong></strong><span class="hint">${pages(doc.getPageCount())} · ${size(bytes)}</span></div>
        <button title="Move up">↑</button>
        <button title="Move down">↓</button>
        <button title="Remove">×</button>`
      row.querySelector('strong').textContent = name
      const [up, down, remove] = row.querySelectorAll('button')
      up.disabled = index === 0
      down.disabled = index === documents.length - 1
      for (const [button, offset] of [[up, -1], [down, 1], [remove, 0]]) {
        button.setAttribute('aria-label', `${button.title} · ${name}`)
        button.onclick = () => {
          const [item] = documents.splice(index, 1)
          const position = index + offset
          if (button !== remove) documents.splice(position, 0, item)
          render()
          const next = list.children[position] || list.lastElementChild
          const sameAction = next?.querySelector(`[title="${button.title}"]:enabled`)
          const focus = sameAction || next?.querySelector('button:enabled') || fields.querySelector('button:enabled')
          focus?.focus()
        }
      }
      list.append(row)
      total += doc.getPageCount()
    })
    merge.disabled = documents.length < 2
    summary.textContent = documents.length
      ? `${documents.length} ${documents.length === 1 ? 'file' : 'files'} · ${pages(total)}${merge.disabled ? ' · Add another PDF to merge.' : ''}`
      : 'Choose at least two PDFs. Pages will follow the document order shown here.'
  }

  picker(fields.querySelector('.pdf-picker'), {
    accept: 'application/pdf,.pdf',
    multiple: true,
    label: 'Add PDFs',
    hint: 'PDF files without password protection',
  }, async files => {
    if (fields.disabled) return
    fields.disabled = true
    error.hidden = true
    const skipped = []
    for (const file of files) {
      if (!root.isConnected) return
      summary.textContent = `Reading ${file.name}…`
      try {
        const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false })
        if (doc.getPageCount()) documents.push({ name: file.name, bytes: file.size, doc })
        else skipped.push(file.name)
      } catch {
        skipped.push(file.name)
      }
    }
    if (skipped.length) {
      error.textContent = `Could not read ${skipped.join(', ')}. Choose unlocked PDFs with at least one page.`
      error.hidden = false
    }
    fields.disabled = false
    render()
  })

  merge.onclick = async () => {
    fields.disabled = true
    error.hidden = true
    summary.textContent = 'Combining pages…'
    try {
      const output = await PDFDocument.create()
      for (const { doc } of documents) {
        if (!root.isConnected) return
        const copies = await output.copyPages(doc, doc.getPageIndices())
        for (const page of copies) output.addPage(page)
      }
      const file = new Blob([await output.save()], { type: 'application/pdf' })
      if (!root.isConnected) return
      download(file, 'merged.pdf')
      summary.textContent = `merged.pdf · ${pages(output.getPageCount())} · ${size(file.size)}`
    } catch {
      error.textContent = 'Unable to combine these PDFs. Try smaller files or replace damaged documents.'
      error.hidden = false
      render()
    } finally {
      fields.disabled = false
    }
  }
  render()
}
