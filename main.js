import '@fontsource-variable/inter/index.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { artwork, drawWave, icon } from './graphics.js'
import { tools } from './tools.js'
import './features/workspace.css'

const $ = selector => document.querySelector(selector)
const library = $('#library')
const search = $('#search')
const dialog = $('dialog')
const all = 'All Tools'
const categories = [all, 'Favorites', 'Recent', 'Images', 'Files', 'Text', 'Utilities']
const byId = new Map(tools.map(tool => [tool.id, tool]))
const recentLimit = 6
let category = all
const accents = { Orange: '#ff5917', Gold: '#ffc044', Mint: '#45d8ac', Blue: '#61acff', Violet: '#bb91ff', Rose: '#ff7897' }

function knownIds(ids) {
  return Array.isArray(ids) ? [...new Set(ids)].filter(id => byId.has(id)) : []
}

function loadPreferences() {
  let stored
  try {
    stored = JSON.parse(localStorage.getItem('anytool'))
  } catch {
    // Missing or inaccessible storage falls back to in-memory preferences.
  }
  return {
    theme: stored?.theme === 'light' ? 'light' : 'dark',
    accent: /^#[a-f0-9]{6}$/i.test(stored?.accent) ? stored.accent : accents.Orange,
    view: stored?.view === 'list' ? 'list' : 'grid',
    favorites: knownIds(stored?.favorites),
    recent: knownIds(stored?.recent).slice(0, recentLimit),
  }
}

const preferences = loadPreferences()
const favorites = new Set(preferences.favorites)
function save() {
  preferences.favorites = [...favorites]
  try {
    localStorage.setItem('anytool', JSON.stringify(preferences))
  } catch {
    // Keep controls usable when browser storage is disabled.
  }
}

document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon))
drawWave($('#wave'))

function updateClock() {
  $('time').textContent = new Date().toTimeString().slice(0, 8)
}
updateClock()
setInterval(updateClock, 1000)

function applyTheme() {
  const dark = preferences.theme === 'dark'
  document.documentElement.dataset.theme = preferences.theme
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon')
  $('#theme').title = dark ? 'Use light mode' : 'Use dark mode'
  $('#theme').setAttribute('aria-label', $('#theme').title)
}
applyTheme()
$('#theme').onclick = () => {
  preferences.theme = preferences.theme === 'dark' ? 'light' : 'dark'
  applyTheme()
  save()
}

const custom = $('#custom-accent')
function applyAccent(hex) {
  preferences.accent = hex
  custom.value = hex
  const style = document.documentElement.style
  style.setProperty('--accent', hex)
  // Keep primary text legible even when a user picks a very dark color.
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const c = parseInt(pair, 16) / 255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  })
  const luminance = .2126 * r + .7152 * g + .0722 * b
  const light = luminance > .179
  style.setProperty('--on-accent', light ? '#000' : '#fff')
  style.setProperty('--signal', light ? hex : 'color-mix(in srgb, var(--accent), white 48%)')
  style.setProperty('--paper-accent', luminance > .55 ? 'color-mix(in srgb, var(--accent), black 38%)' : hex)
  for (const swatch of $('#swatches').children) {
    swatch.setAttribute('aria-pressed', swatch.value === hex)
  }
}
for (const [name, hex] of Object.entries(accents)) {
  const swatch = document.createElement('button')
  swatch.title = name
  swatch.setAttribute('aria-label', name)
  swatch.value = hex
  swatch.style.setProperty('--color', hex)
  swatch.onclick = () => {
    applyAccent(hex)
    save()
  }
  $('#swatches').append(swatch)
}
custom.oninput = () => applyAccent(custom.value)
custom.onchange = save
applyAccent(preferences.accent)

function applyView() {
  library.dataset.view = preferences.view
  for (const button of $('#views').children) {
    button.setAttribute('aria-pressed', button.dataset.view === library.dataset.view)
  }
}
applyView()
$('#views').onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  preferences.view = button.dataset.view
  applyView()
  save()
}

for (const label of categories) {
  const button = document.createElement('button')
  button.innerHTML = (label === 'Favorites' ? icon('star') : '') + label
  button.onclick = () => {
    category = label
    render()
  }
  $('#filters').append(button)
}

function categoryTools() {
  if (category === all) return tools
  if (category === 'Recent') return preferences.recent.map(id => byId.get(id))
  if (category === 'Favorites') return tools.filter(tool => favorites.has(tool.id))
  return tools.filter(tool => tool.category === category)
}

function render() {
  for (const button of $('#filters').children) {
    button.setAttribute('aria-pressed', category === button.textContent)
  }
  $('#clear').hidden = !search.value
  $('#recent-actions').hidden = category !== 'Recent' || !preferences.recent.length
  $('[role="search"] kbd').hidden = !!search.value
  const terms = search.value.trim().toLowerCase().split(/\s+/)
  const matches = categoryTools().filter(tool => {
    const text = [tool.name, tool.category, tool.summary, tool.input, tool.output, tool.details].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })

  $('#results').textContent = `${matches.length} tools in ${category}`
  $('#empty').hidden = matches.length > 0
  if (!matches.length) {
    let title = 'No matching tools'
    let hint = 'Try another format or category.'
    if (category === 'Favorites' && !favorites.size) {
      title = 'No favorites yet'
      hint = 'Select the star on a tool to save it here.'
    } else if (category === 'Recent' && !preferences.recent.length) {
      title = 'No recent tools'
      hint = 'Open a tool to see it here. Your last six tools stay on this device.'
    }
    $('#empty h2').textContent = title
    $('#empty p').textContent = hint
  }

  library.innerHTML = matches.map(tool => `
    <article>
      <button class="open" data-id="${tool.id}" aria-label="Open ${tool.name}" aria-haspopup="dialog">
        ${artwork(tool.id)}
        <span class="copy"><strong>${tool.name}</strong><span>${tool.summary}</span></span>
        ${icon('arrow')}
      </button>
      <button class="favorite" data-id="${tool.id}" aria-label="Favorite ${tool.name}" aria-pressed="${favorites.has(tool.id)}">
        ${icon('star')}
      </button>
    </article>`).join('')
}

$('#clear-recent').onclick = () => {
  preferences.recent = []
  save()
  render()
  $('#filters [aria-pressed="true"]').focus()
}

function rememberTool(id) {
  if (preferences.recent[0] === id) return
  preferences.recent = [id, ...preferences.recent.filter(other => other !== id)].slice(0, recentLimit)
  save()
  if (category === 'Recent') render()
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
  save()
  render()
}

const openImage = async (root, id) => (await import('./features/images.js')).images(root, id)
const workspaces = {
  image: openImage,
  editor: openImage,
  compress: openImage,
  qr: async root => (await import('./features/qr.js')).qr(root),
  pdf: async root => (await import('./features/pdf.js')).pdf(root),
  file: async root => (await import('./features/data.js')).file(root),
  json: async root => (await import('./features/data.js')).json(root),
  ruler: async root => (await import('./features/measure.js')).ruler(root),
  text: async root => (await import('./features/measure.js')).text(root),
}

async function showTool(tool) {
  dialog.classList.add('tool-dialog')
  $('#content').innerHTML = `
    <div class="tool-heading">
      ${artwork(tool.id)}
      <div><p class="label">${tool.category}</p><h2 id="dialog-title">${tool.name}</h2></div>
      <button class="key tool-star">${icon('star')}</button>
      <button class="key expand" title="Full screen" aria-label="Full screen">${icon('expand')}</button>
    </div>
    <div class="workspace" aria-busy="true"></div>`
  const expand = $('.expand')
  expand.onclick = () => {
    const full = dialog.classList.toggle('expanded')
    expand.innerHTML = icon(full ? 'collapse' : 'expand')
    expand.title = full ? 'Exit full screen' : 'Full screen'
    expand.setAttribute('aria-label', expand.title)
  }
  const star = $('.tool-star')
  function updateStar() {
    const saved = favorites.has(tool.id)
    star.title = saved ? 'Remove from favorites' : 'Add to favorites'
    star.setAttribute('aria-label', star.title)
    star.setAttribute('aria-pressed', saved)
  }
  updateStar()
  star.onclick = () => {
    toggleFavorite(tool.id)
    updateStar()
  }

  const root = $('.workspace')
  // A stray click outside the tool must not discard entered text or files.
  const markEdited = () => { dialog.dataset.edited = 'true' }
  root.addEventListener('input', markEdited)
  root.addEventListener('drop', markEdited)
  dialog.onclose = () => {
    if (dialog.open) return
    delete dialog.dataset.edited
    dialog.classList.remove('tool-dialog', 'expanded')
    root.dispatchEvent(new Event('dispose'))
    $('#content').replaceChildren()
    dialog.onclose = null
    const trigger = $(`.open[data-id="${tool.id}"]`) || $('#filters [aria-pressed="true"]')
    trigger.focus()
  }
  dialog.showModal()
  dialog.scrollTop = 0
  try {
    await workspaces[tool.id](root, tool.id)
    if (root.isConnected && dialog.open) rememberTool(tool.id)
  } catch (error) {
    console.error(error)
    root.textContent = 'This tool could not load. Close it and try again, or reload the page.'
  } finally {
    root.removeAttribute('aria-busy')
  }
}

library.onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  const id = button.dataset.id
  if (button.classList.contains('open')) {
    showTool(byId.get(id))
  } else {
    const index = [...library.children].indexOf(button.parentElement)
    toggleFavorite(id)
    const next = library.children[index] || library.lastElementChild
    if (next) next.querySelector('.favorite').focus({ preventScroll: true })
    else $('#empty button').focus()
  }
}

search.oninput = render
$('#clear').onclick = () => {
  search.value = ''
  search.focus()
  render()
}
$('#empty button').onclick = () => {
  category = all
  $('#clear').click()
}

$('#help').onclick = () => {
  $('#content').innerHTML = `
    <h2 id="dialog-title">Keyboard shortcuts</h2>
    <dl>
      <div><dt>Focus search</dt><dd><kbd>/</kbd></dd></div>
      <div><dt>Show shortcuts</dt><dd><kbd>?</kbd></dd></div>
      <div><dt>Move between controls</dt><dd><kbd>Tab</kbd></dd></div>
      <div><dt>Close a dialog or clear search</dt><dd><kbd>Esc</kbd></dd></div>
    </dl>`
  dialog.showModal()
}
$('.close').onclick = () => dialog.close()
dialog.oncancel = event => {
  if (!dialog.classList.contains('expanded')) return
  event.preventDefault()
  $('.expand').click()
}
dialog.onclick = event => {
  if (event.target !== dialog || dialog.dataset.edited) return
  const { left, right, top, bottom } = dialog.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close()
}
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey || dialog.open || $('#palette').matches(':popover-open')) return
  if (event.key === 'Escape' && search.value) $('#clear').click()
  if (event.target === search) return
  if (event.key === '/') {
    event.preventDefault()
    search.focus()
  }
  if (event.key === '?') $('#help').click()
})
render()
