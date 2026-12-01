// Renders figures/*.html to figures/*.png (1000 px wide, about 290 dpi at
// column width) with headless Edge.   node docs/ieee-paper/render-figures.mjs
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

// height in px for a 1000 px wide render: viewBox height x 1000/320 for the SVGs
const figs = {
  'fig1-architecture': 1044,
  'fig2-phases': 625,
  'fig3-pipeline': 844,
  'fig4-selection': 488,
  'fig5-screens-gd': 826,
  'fig6-screens-work': 826,
}

for (const [name, h] of Object.entries(figs)) {
  const src = pathToFileURL(join(here, 'figures', `${name}.html`)).href
  const out = join(here, 'figures', `${name}.png`)
  execFileSync(edge, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', `--window-size=1000,${h}`, `--screenshot=${out}`, src,
  ], { stdio: 'ignore', timeout: 60000 })
  console.log('png:', out)
}
