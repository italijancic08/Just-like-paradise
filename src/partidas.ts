import type { Chapter } from './portadas'

// Se conservan las claves del juego para abrir partidas de versiones previas.
const keys = {
  prologo: 'paradise.prologo.1',
  fishing: 'paradise.pesca.v1',
  gear: 'paradise.equipate.v1',
  lab: 'paradise.labfees.v1',
  scratch: 'paradise.scratch.v1',
  unwanted: 'paradise.unwanted.v1',
  pipework: 'paradise.pipework.v1',
}
const order = Object.keys(keys) as Chapter[]
const last = 'paradise.actual.v1'
const slotKey = (n: number) => 'paradise.manual.v1.' + n
type Records = Partial<Record<Chapter, string>>
type Slot = { chapter: Chapter; name: string; date: string; records: Records }

function readStore() {
  const records: Records = {}
  try {
    for (const id of order) {
      const value = localStorage.getItem(keys[id])
      if (value !== null) records[id] = value
    }
  } catch {}
  return records
}
let records = readStore()
function lastChapter() {
  try {
    const id = localStorage.getItem(last) as Chapter
    if (order.includes(id) && records[id]) return id
  } catch {}
  return order.slice().reverse().find(id => records[id] !== undefined)
}
let current = lastChapter()
export let temporary = false
export const active = () => current
export const checkpoint = (id: Chapter) => records[id] ?? null
export function write(id: Chapter, value: string) {
  records[id] = value
  current = id
  try {
    localStorage.setItem(keys[id], value)
    localStorage.setItem(last, id)
  } catch {
    temporary = true
  }
}

export function slot(n: number): Slot | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(slotKey(n)) ?? 'null')
    if (!data || !order.includes(data.chapter) || !data.records?.[data.chapter] ||
        typeof data.name !== 'string' || typeof data.date !== 'string') return
    for (const id of order) {
      const v = data.records[id]
      if (v !== undefined && (typeof v !== 'string' || JSON.parse(v) === null)) return
    }
    return data as Slot
  } catch { return }
}

export function store(n: number, name: string) {
  if (!current) return false
  const date = new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
  try {
    localStorage.setItem(slotKey(n), JSON.stringify({ chapter: current, records, name, date }))
    return true
  } catch { return false }
}

// Se cambia únicamente el autoguardado. Las ranuras manuales y los ajustes quedan intactos.
function persist(data: Records, chapter?: Chapter) {
  for (const id of order) {
    const value = data[id]
    if (value === undefined) localStorage.removeItem(keys[id])
    else localStorage.setItem(keys[id], value)
  }
  if (chapter) localStorage.setItem(last, chapter)
  else localStorage.removeItem(last)
}
export function restore(data?: Slot) {
  const next = { ...data?.records }
  try {
    persist(next, data?.chapter)
    temporary = false
  } catch {
    try { persist(records, current) } catch {}
    if (current) return false
    temporary = true
  }
  records = next
  current = data?.chapter
  return true
}
