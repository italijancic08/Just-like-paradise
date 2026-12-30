import { muted, musicMuted, fx } from './audio'

// Logotipos vectoriales. Cada emisora transmite únicamente su propia grabación.
const stations = [
  { id:'emotion', name:'Emotion', art:`
    <path fill="#fff" opacity=".12" d="M0 0H100V23L0 77Z"/>
    <g transform="rotate(-10 50 50)" stroke="#3b132f" stroke-width="3" stroke-linejoin="round" paint-order="stroke" fill="#fff" font-family="Arial,sans-serif" font-style="italic" font-weight="900" font-size="22">
      <text x="4" y="58">e</text><text x="39" y="58" textLength="56" lengthAdjust="spacingAndGlyphs">otion</text>
      <path fill="#f53658" d="M29 65C25 61 10 49 20 42Q25 38 29 45Q35 37 40 43C46 51 33 62 29 65Z"/>
      <path fill="none" stroke="#fff1d9" stroke-width="1.8" d="M21 53L23 47L27 54L34 46L33 55"/>
    </g>`},
  { id:'flash', name:'Flash FM', art:`
    <defs><linearGradient id="neon"><stop stop-color="#ffdf65"/><stop offset="1" stop-color="#ff37c5"/></linearGradient></defs>
    <g fill="url(#neon)" stroke="#25142f" stroke-linejoin="round" stroke-width="5" paint-order="stroke">
      <text x="5" y="63" font-family="Arial,sans-serif" font-weight="1000" font-size="34" textLength="90" lengthAdjust="spacingAndGlyphs">FLA H</text>
      <path d="M77 21L48 52H63L50 82L80 46H68Z" fill="#fa509a"/>
    </g><text x="80" y="79" fill="#25142f" font-size="12" font-family="Title">FM</text>`},
  {id:'cocoteo', name:'Cocoteo', art:`
    <circle cx="50" cy="48" r="34" fill="#ff7546"/><circle cx="50" cy="48" r="29" fill="#ffce59"/>
    <path fill="#162638" d="M34 80Q46 55 46 32Q33 32 25 42Q25 30 39 27Q25 21 18 24Q27 13 44 23Q45 12 61 9L51 24Q66 15 78 29Q66 26 54 31Q66 32 67 45L50 33Q51 63 44 82Z"/>
    <g transform="rotate(-9 50 52)" font-family="Title" stroke="#121731" stroke-width="5" paint-order="stroke" fill="#fff7c5">
    <text x="5" y="62" font-size="31" textLength="90" lengthAdjust="spacingAndGlyphs">COCOTEO</text></g>
    <path d="M14 74L89 62L30 76Z" fill="#fc4b6d"/>`},
]
const folder = location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname) ? './public/' : './'
const key='paradise.radio.v3'
let selected=1, off=false
try {
  const saved = localStorage.getItem(key)
  if (saved !== null && Number.isInteger(+saved) && stations[+saved]) selected = +saved
  off = localStorage.getItem(key + '.off') === '1'
} catch {}
let driving = false,
  banner = 0,
  retry = 0,
  wheelAt = 0
const channels = stations.map(({id},i)=>{
  const audio = new Audio()
  audio.preload='none'
  audio.loop=true
  let fallback=false
  const channel={audio,failed:false}
  audio.onerror=()=>{
    if(fallback){
      channel.failed=true
      if(driving && selected===i && !off) get('.playing strong').textContent=stations[i].name+' · Sin señal'
      return
    }
    fallback=true
    audio.src=folder+'radio/'+id+'.mp3'
    if(driving && selected===i)sync()
  }
  return channel
})
function sync(){
  const {audio:a,failed}=channels[selected]
  if(!driving || off || document.hidden || muted || musicMuted || failed){
    a.pause()
    return
  }
  if(!a.src)a.src=folder+'radios/'+stations[selected].id+'.mp3'
  if (a.paused) {
    a.volume = 0
    retry = 1
    void a.play().catch(() => {})
  }
}
const panel = document.createElement('section')
panel.id = 'carRadio'
panel.hidden = true
panel.setAttribute('aria-label', 'Radio del vehículo')
panel.innerHTML = `
  <div class="stations">
    <button class="previous" aria-label="Emisora anterior"><span>Vehículo<br><b>Radio</b></span><kbd>R</kbd></button>
    <div class="tiles"></div>
    <button class="next" aria-label="Emisora siguiente"></button>
    <button class="power"><kbd>T</kbd><span></span></button>
  </div>
  <div class="tuner"><span>[</span><i></i><span>]</span></div>
  <div class="playing"><strong></strong></div>`
const host = document.getElementById('game') ?? document.body
host.append(panel)
const get = (s: string) => panel.querySelector<HTMLElement>(s)!
const wrap = (n: number) => (n + stations.length) % stations.length
const tiles = stations.map((_, i) => {
  const el = document.createElement('button')
  el.onclick = () => tune(i - 1)
  get('.tiles').append(el)
  return el
})
get('.previous').onclick = () => tune(-1)
get('.next').onclick = () => tune(1)
get('.power').onclick = toggle
panel.onpointerdown = (e) => e.preventDefault()
function reveal() {
  banner = 3
  panel.style.opacity = '1'
  panel.hidden = false
  panel.classList.toggle('off', off)
  tiles.forEach((el, i) => {
    const st = stations[wrap(selected + i - 1)]
    if(el.className!==st.id){
      el.className=st.id
      el.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+st.art+'</svg>'
    }
    el.setAttribute('aria-label', st.name)
    el.setAttribute('aria-pressed', String(i === 1 && !off))
  })
  get('.power span').textContent = off ? 'Encender' : 'Apagar'
  get('.tuner i').style.setProperty('--position', (selected * 100) / (stations.length - 1) + '%')
  get('.playing strong').textContent=off?'Radio apagada':stations[selected].name+(channels[selected].failed?' · Sin señal':'')
  sync()
}
function change() {
  try {
    localStorage.setItem(key, String(selected))
    localStorage.setItem(key + '.off', off ? '1' : '0')
  } catch {}
  fx('radio')
  reveal()
}
function toggle() {
  if (!driving) return
  off = !off
  change()
}
export function tune(direction: number) {
  if (!driving) return
  channels[selected].audio.pause()
  selected = wrap(selected + direction)
  off = false
  change()
}
export function stopRadio() {
  driving = false
  channels[selected].audio.pause()
  banner = 0
  panel.hidden = true
}
export function radioVisible() {
  return driving && banner > 0
}
export function radioStep(dt: number, on: boolean) {
  if (!on) {
    if (driving) stopRadio()
    return
  }
  if (!driving) {
    driving = true
    reveal()
  }
  if (banner > 0) {
    banner = Math.max(0, banner - dt)
    panel.style.opacity = String(Math.min(1, banner * 4))
    if (!banner) panel.hidden = true
  }
  retry -= dt
  const a = channels[selected].audio
  if (channels[selected].failed || off || muted || musicMuted || document.hidden) {
    if (!a.paused) a.pause()
    return
  }
  if (a.paused && retry <= 0) sync()
  a.volume = Math.min(0.4, a.volume + dt * 1.3)
}
window.addEventListener(
  'wheel',
  (e) => {
    if (!driving || e.ctrlKey || !e.deltaY) return
    e.preventDefault()
    if (performance.now() < wheelAt) return
    wheelAt = performance.now() + 180
    tune(Math.sign(e.deltaY))
  },
  { passive: false },
)
for (const event of ['pointerdown', 'keydown', 'visibilitychange'])
  window.addEventListener(event, () => {
    if (driving) sync()
  })
export function radioKey(k: string) {
  if (!driving) return false
  if (['1','2','3'].includes(k)) {
    tune(Number(k) - 1 - selected)
    return true
  }
  if (k === '0') {
    if (!off) toggle()
    return true
  }
  if (!['r', '[', ']', 't'].includes(k)) return false
  if (k === 't') toggle()
  else tune(k === '[' ? -1 : 1)
  return true
}
