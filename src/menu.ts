import { menuSound, wake } from './audio'

const paths = {
  play: 'M6 4L19 12 6 20Z',
  new: 'M12 4V20M4 12H20',
  game: 'M3 3H17L21 7V21H3ZM7 3V10H16V3M7 21V14H17V21M13 5V8',
  help: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM9 9A3 3 0 1 1 13 12Q12 12.5 12 14M12 17V17.3',
  settings: 'M5 3V9M5 14V21M12 3V14M12 19V21M19 3V6M19 11V21M3 9H7V14H3ZM10 14H14V19H10ZM17 6H21V11H17Z',
  home: 'M2 11L12 3 22 11M5 9V21H10V14H14V21H19V9',
  tests: 'M8 3H16M10 3V10L3 20Q3 21 5 21H19Q21 21 21 20L14 10V3M7 15H17',
  continue: 'M3 10A9 9 0 1 1 4 17M3 4V10H9M11 8V16L17 12Z',
}
type Fn = () => void
export type Choice = [name: string, action: Fn, detail?: string, disabled?: boolean, icon?: keyof typeof paths]
type Page = {
  title: string
  summary?: string
  info?: string
  actions: Choice[]
  back?: Fn
  selected?: number
}
const el = (id: string) => document.getElementById(id)!
let columns: HTMLButtonElement[][] = [[], []]
let column = 0, row = 0, parent = 0
let back: Fn | undefined
let root: Page | undefined
let nested = false

function select(side: number, index: number, focus = false) {
  const buttons = columns[side]
  if (!buttons.length) return
  const n = (index + buttons.length) % buttons.length
  if (buttons[n].disabled) return
  if (focus && (column !== side || row !== n)) menuSound('move')
  column = side
  row = n
  columns.forEach((list, s) => list.forEach((b, i) => {
    const on = s === column && row === i
    b.classList.toggle('active', on)
    b.classList.toggle('parent', nested && s === 0 && parent === i && !on)
    b.tabIndex = on ? 0 : -1
  }))
  const b = buttons[n]
  if (focus) b.focus({ preventScroll: true })
  if (side === 1) {
    const list = el('actions')
    const y = b.offsetTop
    if (y < list.scrollTop) list.scrollTop = y
    if (y + b.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = y + b.offsetHeight - list.clientHeight
  }
}
function build(side: number, items: Choice[]) {
  const host = el(side ? 'actions' : 'options')
  host.replaceChildren()
  host.scrollTop = 0
  columns[side] = items.map(([name, action, detail, disabled, icon], index) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.disabled = !!disabled
    b.tabIndex = -1
    if (icon) b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[icon] + '"/></svg>'
    if (detail) {
      const note = document.createElement('span')
      note.className = 'detail'
      note.textContent = detail
      b.append(note)
    }
    b.append(document.createTextNode(name))
    b.onpointermove = (e) => {
      if (!b.disabled && e.pointerType === 'mouse' && (side !== column || index !== row)) {
        menuSound('move')
        select(side, index)
      }
    }
    b.onfocus = () => select(side, index)
    b.onclick = () => {
      wake()
      menuSound(icon === 'play' || name === 'Volver' || name === 'Cancelar' ? 'back' : 'select')
      if (!side) parent = index
      b.blur()
      action()
    }
    host.append(b)
    return b
  })
}

function paint(page?: Page) {
  el('menu').classList.toggle('nested', nested)
  el('details').hidden = !page
  el('heading').textContent = page?.title ?? ''
  el('summary').textContent = page?.summary ?? ''
  el('info').textContent = page?.info ?? ''
  el('info').scrollTop = 0
  build(1, page?.actions ?? [])
  back = nested ? page?.back ?? closePage : page?.back
  el('back').hidden = !back
  el('back').innerHTML = (!nested && back ? 'Salir de pausa' : 'Volver') + ' <kbd>Esc</kbd>'
  const index = columns[1].findIndex(b => !b.disabled)
  if (nested && index >= 0) select(1, page?.selected ?? index)
  else select(0, parent)
}
export function showMenu(items: Choice[], pause?: Page, initial = 0) {
  el('menu').hidden = false
  el('menu').classList.toggle('paused', !!pause)
  parent = initial
  root = pause
  nested = false
  build(0, items)
  paint(root)
}
export function closePage() {
  nested = false
  paint(root)
}
export function page(data: Page) {
  nested = true
  paint(data)
}
export function dialog(data: Page, exit: Fn) {
  showMenu([['Menú principal', exit, '', false, 'home']], { title: '', actions: [] })
  page({ ...data, back: exit })
}
function accept() { columns[column][row]?.click() }
function cancel() {
  if (!back) return
  wake()
  menuSound('back')
  back()
}
el('accept').onclick = accept
el('back').onclick = cancel
el('menu').oncontextmenu = e => { e.preventDefault(); cancel() }
export function navigate(k: string) {
  if (k === 'escape' || k === 'backspace' || k === 'p') return cancel()
  if (k === 'enter' || k === ' ' || k === 'e') return accept()
  if (k === 'arrowleft' || k === 'a') return select(0, parent, true)
  if (k === 'arrowright' || k === 'd') {
    const n = columns[1].findIndex(b => !b.disabled)
    if (n >= 0) select(1, n, true)
    return
  }
  const dir = k === 'arrowdown' || k === 's' ? 1 : k === 'arrowup' || k === 'w' ? -1 : 0
  if (!dir) return
  const list = columns[column]
  for (let i = 1; i <= list.length; i++) {
    const n = (row + i * dir + list.length) % list.length
    if (!list[n].disabled) return select(column, n, true)
  }
}
