const symbols = {
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  collapse: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.4h8"/>',
  moon: '<path d="M20.8 14a9 9 0 0 1-11-11 9.1 9.1 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  star: '<path d="m12 2 3.1 6.45 7.1 1.02-5.15 5.02 1.22 7.04L12 18.2l-6.27 3.33 1.22-7.04L1.8 9.47l7.1-1.02Z"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
}

export function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`
}

// Each tool has a two-ink pictogram on the same 48-unit grid.
const pictograms = {
  image: `<rect x="3" y="6" width="34" height="29" rx="4"/>
    <circle class="ink" cx="13" cy="15" r="3.5"/>
    <path d="m4 30 9-8 5 4 9-10 10 10"/>
    <path class="accent" d="M20 35h24l-5-5m-7 12H8l5 5" transform="translate(0 -2)"/>`,
  qr: `<path d="M5 5h14v14H5zM29 5h14v14H29zM5 29h14v14H5z"/>
    <path fill="currentColor" stroke="none" d="M10 10h4v4h-4zM34 10h4v4h-4zM10 34h4v4h-4z"/>
    <path class="ink" d="M27 27h7v7h-7zm12 0h5v5h-5zm-12 12h5v5h-5zm10-3h7v8h-8v-5h1z"/>`,
  editor: `<path d="M10 3v31a4 4 0 0 0 4 4h31M3 10h20M38 25v20"/>
    <path class="accent" d="m19 29 1-7L37 5a3 3 0 0 1 4 0l2 2a3 3 0 0 1 0 4L26 28zM33 9l6 6"/>`,
  file: `<path d="M23 44H9a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h16l11 11v7M24 5v11h11"/>
    <path class="accent" d="M18 29h26l-5-5m5 14H18l5 5"/>`,
  pdf: `<path d="M14 35H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h21v8"/>
    <path d="M14 15a3 3 0 0 1 3-3h15l10 10v19a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3zM31 13v10h10"/>
    <path class="accent" d="M22 32h12m-6-6v12"/>`,
  text: `<path d="M4 13V6h29v7M18.5 7v30m-8 0h13"/>
    <path class="accent" d="M29 29h16m-18 8h16M34 23l-4 20m12-20-4 20"/>`,
  compress: `<path d="M4 16V5h11M33 5h11v11M4 32v11h11m18 0h11V32"/>
    <path class="accent" d="m11 12 9 9m-9 0h9v-9m17 24-9-9m0 9v-9h9"/>`,
  json: `<path d="M15 5c-6 0-6 3-6 8s0 11-6 11c6 0 6 6 6 11s0 8 6 8M33 5c6 0 6 3 6 8s0 11 6 11c-6 0-6 6-6 11s0 8-6 8"/>
    <path class="accent" d="M18 16h12m-12 8h8m-8 8h12"/>`,
  ruler: `<path d="M3 32 32 3l13 13-29 29z"/>
    <path class="accent" d="m10 26 5 5m1-11 3 3m3-9 5 5m1-11 3 3"/>`,
}

export function artwork(id) {
  return `<svg class="art" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">${pictograms[id]}</svg>`
}

// Each trace follows the same signal with a small phase offset.
export function drawWave(svg) {
  svg.innerHTML = `<defs>
    <linearGradient id="signal">
      <stop stop-color="var(--signal)" stop-opacity="0"/>
      <stop offset=".28" stop-color="var(--signal)"/>
      <stop offset=".64" stop-color="color-mix(in srgb, var(--signal), white 24%)"/>
      <stop offset=".88" stop-color="var(--signal)"/>
      <stop offset="1" stop-color="var(--signal)" stop-opacity=".3"/>
    </linearGradient>
  </defs>
  <g stroke="url(#signal)" stroke-width="1.15" fill="none">${'<path/>'.repeat(38)}</g>`
  const traces = [...svg.querySelectorAll('path')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let pulse = 0
  let last = 0
  let frame
  let visible = false
  function draw(phase) {
    traces.forEach((path, i) => {
      const t = i / (traces.length - 1)
      const bend = 35 * Math.sin(Math.PI * t)
      const y = (14 + pulse * 34) * Math.sin(phase + t * 3)
      const x = (10 + pulse * 24) * Math.cos(phase - t * 2)
      path.setAttribute('d', `M0 116
        C95 116 108 ${46 + 113*t - y} ${177 + 25*t} ${85 + 58*t}
        S${285 + bend + x} ${297 - 355*t + y} ${404 - 60*t + x} ${118 - 41*t - y}
        S${535 + bend - x} ${59 + 170*t + y} 665 ${130 - 54*t}`)
    })
  }
  function animate(now) {
    if (now - last >= 1000 / 30) {
      pulse *= Math.exp((last - now) / 340)
      draw(now / 1350)
      last = now
    }
    frame = requestAnimationFrame(animate)
  }
  function sync() {
    cancelAnimationFrame(frame)
    pulse = 0
    if (reduced.matches) draw(0)
    else if (visible && !document.hidden && !document.querySelector('dialog[open]')) {
      last = performance.now()
      frame = requestAnimationFrame(animate)
    }
  }
  draw(0)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(svg)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  new MutationObserver(sync).observe(document.querySelector('dialog'), { attributes: true, attributeFilter: ['open'] })
  svg.parentElement.addEventListener('pointermove', () => { pulse = Math.max(.6, pulse) })
  document.querySelector('#search').addEventListener('input', () => { pulse = 1 })
  document.addEventListener('pointerdown', () => { pulse = 1 })
}
