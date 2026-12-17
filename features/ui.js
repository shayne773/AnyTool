export function size(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`
}

export function download(blob, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function copyButton(button, getText) {
  const label = button.textContent
  let timer
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(getText())
      button.textContent = 'Copied'
    } catch {
      button.textContent = 'Select and copy manually'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { button.textContent = label }, 2000)
  }
}

export function picker(root, { accept, multiple = false, label = 'Choose file', hint }, onFiles) {
  const area = document.createElement('div')
  area.className = 'picker'
  area.innerHTML = `
    <input type="file" hidden>
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
      <path stroke="var(--accent)" d="M12 15V3M7 8l5-5 5 5"/>
    </svg>
    <span><strong>Drop ${multiple ? 'files' : 'a file'} here</strong><span class="hint"></span></span>
    <button type="button"></button>
    <span class="error" role="alert"></span>`
  const input = area.querySelector('input')
  input.accept = accept
  input.multiple = multiple
  area.querySelector('.hint').textContent = hint || ''
  const button = area.querySelector('button')
  button.textContent = label
  area.onclick = event => {
    if (event.target !== input && !button.matches(':disabled')) input.click()
  }
  const error = area.querySelector('.error')
  function choose(files) {
    if (!files.length) return
    error.textContent = ''
    if (!multiple && files.length > 1) {
      error.textContent = 'Please choose one file at a time.'
      return
    }
    onFiles(files)
  }
  input.onchange = () => {
    const files = Array.from(input.files)
    input.value = ''
    choose(files)
  }
  area.ondragover = event => {
    event.preventDefault()
    area.classList.add('dragging')
  }
  area.ondragleave = () => area.classList.remove('dragging')
  area.ondrop = event => {
    event.preventDefault()
    area.classList.remove('dragging')
    choose(Array.from(event.dataTransfer.files))
  }
  root.append(area)
  return area
}
