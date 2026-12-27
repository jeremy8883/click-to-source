// Runs in the page. Alt shows what's under the pointer; Alt+click opens a
// menu of the JSX tags around it.
import { elementsOf, fiberOf, rowsFor, type Fiber, type Row } from './tree.ts'
import { styles } from './styles.ts'

// Filled in by the plugin when it serves this module.
const root: string = '__ROOT__'
const base: string = '__BASE__'

interface Menu {
  rows: Row[]
  selected: number
  list: HTMLElement
}

let shadow: ShadowRoot | undefined
let menu: Menu | undefined
let hovered: Element | undefined

const layer = (): ShadowRoot => {
  if (shadow) return shadow
  const host = document.createElement('click-to-source')
  document.documentElement.append(host)
  shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = styles
  shadow.append(style)
  return shadow
}

const isOurs = (event: Event): boolean =>
  shadow !== undefined && event.composedPath().includes(shadow.host)

const relative = (fileName: string): string =>
  fileName.startsWith(`${root}/`) ? fileName.slice(root.length + 1) : fileName

const location = (row: Row): string =>
  `${relative(row.source.fileName)}:${row.source.lineNumber}`

// Highlighting

const clearHighlight = (): void => {
  shadow?.querySelectorAll('.box').forEach(box => box.remove())
}

const highlight = (elements: Element[], label: string | undefined): void => {
  clearHighlight()
  const s = layer()
  elements.forEach((element, i) => {
    const rect = element.getBoundingClientRect()
    const box = document.createElement('div')
    box.className = 'box'
    box.style.left = `${rect.left}px`
    box.style.top = `${rect.top}px`
    box.style.width = `${rect.width}px`
    box.style.height = `${rect.height}px`
    if (label && i === 0) {
      const tag = document.createElement('span')
      tag.className = 'box-label'
      tag.textContent = label
      box.append(tag)
    }
    s.append(box)
  })
}

const highlightRow = (row: Row): void => {
  highlight(elementsOf(row.fiber), `<${row.name}>`)
}

// The menu

const closeMenu = (): void => {
  menu?.list.parentElement?.remove()
  menu = undefined
  hovered = undefined
  clearHighlight()
}

const select = (index: number): void => {
  if (!menu) return
  menu.selected = Math.max(0, Math.min(menu.rows.length - 1, index))
  menu.list.querySelectorAll('.row').forEach((el, i) => {
    el.classList.toggle('selected', i === menu?.selected)
  })
  menu.list.children[menu.selected]?.scrollIntoView({ block: 'nearest' })
  const row = menu.rows[menu.selected]
  if (row) highlightRow(row)
}

const open = (row: Row): void => {
  const { fileName, lineNumber, columnNumber } = row.source
  const file = encodeURIComponent(`${fileName}:${lineNumber}:${columnNumber}`)
  void fetch(`${base}__open-in-editor?file=${file}`)
  closeMenu()
}

const copy = (row: Row): void => {
  void navigator.clipboard?.writeText(location(row))
  closeMenu()
}

const rowElement = (row: Row, index: number): HTMLElement => {
  const el = document.createElement('div')
  el.className = 'row'
  el.title = `${relative(row.source.fileName)}:${row.source.lineNumber}:${row.source.columnNumber}`
  const name = document.createElement('span')
  name.className = 'name'
  name.textContent = `<${row.name}>`
  const where = document.createElement('span')
  where.className = 'where'
  const file = row.source.fileName.split('/').pop() ?? row.source.fileName
  where.textContent = `${file}:${row.source.lineNumber}`
  el.append(name, where)
  el.addEventListener('mouseenter', () => select(index))
  el.addEventListener('click', () => open(row))
  return el
}

// Below the clicked element if the menu fits there, else above it, else
// wherever it fits best, so the menu doesn't cover what was clicked.
const place = (panel: HTMLElement, target: DOMRect): void => {
  const margin = 8
  const { width, height } = panel.getBoundingClientRect()
  const below = target.bottom + margin
  const above = target.top - margin - height
  const top =
    below + height <= window.innerHeight - margin
      ? below
      : above >= margin
        ? above
        : window.innerHeight - margin - height
  const left = Math.min(target.left, window.innerWidth - margin - width)
  panel.style.left = `${Math.max(margin, left)}px`
  panel.style.top = `${Math.max(margin, top)}px`
}

const openMenu = (fiber: Fiber, target: DOMRect): void => {
  closeMenu()
  const rows = rowsFor(fiber)
  const panel = document.createElement('div')
  panel.className = 'menu'
  const list = document.createElement('div')
  list.className = 'list'
  const hint = document.createElement('div')
  hint.className = 'hint'
  if (rows.length === 0) {
    hint.textContent = 'No source found for this element.'
  } else {
    list.append(...rows.map(rowElement))
    hint.textContent = '↑↓ move · Enter open · C copy path · Esc close'
  }
  panel.append(list, hint)
  layer().append(panel)
  menu = { rows, selected: rows.length - 1, list }
  place(panel, target)
  select(rows.length - 1)
}

// Events. All are listened for in the capture phase, so the app never sees
// an Alt+click, or the keys the menu uses.

const swallow = (event: Event): void => {
  event.preventDefault()
  event.stopImmediatePropagation()
}

const onPointerMove = (event: PointerEvent): void => {
  if (menu || !event.altKey) {
    if (hovered && !menu) {
      hovered = undefined
      clearHighlight()
    }
    return
  }
  const target = event.target
  if (!(target instanceof Element) || target === hovered || isOurs(event)) {
    return
  }
  hovered = target
  highlight([target], undefined)
}

const onPress = (event: MouseEvent): void => {
  if (isOurs(event)) return
  if (event.altKey) {
    swallow(event)
    return
  }
  if (menu && event.type === 'pointerdown') closeMenu()
}

const onClick = (event: MouseEvent): void => {
  if (!event.altKey || isOurs(event)) return
  swallow(event)
  if (!(event.target instanceof Element)) return
  const fiber = fiberOf(event.target)
  if (fiber) openMenu(fiber, event.target.getBoundingClientRect())
}

const onKeyDown = (event: KeyboardEvent): void => {
  if (!menu) return
  const row = menu.rows[menu.selected]
  if (event.key === 'Escape') closeMenu()
  else if (event.key === 'ArrowUp') select(menu.selected - 1)
  else if (event.key === 'ArrowDown') select(menu.selected + 1)
  else if (event.key === 'Enter' && row) open(row)
  else if (event.key.toLowerCase() === 'c' && row) copy(row)
  else return
  swallow(event)
}

const onKeyUp = (event: KeyboardEvent): void => {
  if (event.key === 'Alt' && hovered && !menu) {
    hovered = undefined
    clearHighlight()
  }
}

// The page moved under a fixed highlight: draw it again.
const onScroll = (): void => {
  const row = menu?.rows[menu.selected]
  if (row) highlightRow(row)
  else if (hovered) highlight([hovered], undefined)
}

window.addEventListener('pointermove', onPointerMove, true)
for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) {
  window.addEventListener(type, onPress as EventListener, true)
}
window.addEventListener('click', onClick, true)
window.addEventListener('auxclick', onPress, true)
window.addEventListener('keydown', onKeyDown, true)
window.addEventListener('keyup', onKeyUp, true)
window.addEventListener('scroll', onScroll, true)
window.addEventListener('resize', onScroll)
