import { muted, musicMuted } from './audio'

type Menu = 'inicio' | 'pausa'
const offline = location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname)
const folder = offline ? './public/musica/' : './musica/'
const tracks = {
  inicio: new Audio(folder + 'menu-inicio.mp3'),
  pausa: new Audio(folder + 'menu-pausa.mp3'),
}
tracks.inicio.volume = 0.54
tracks.inicio.loop = true
tracks.pausa.volume = 0.5
tracks.pausa.preload = 'metadata'
let current: HTMLAudioElement | undefined
let focused = true

// Se conserva la posición al abrir una subpágina, silenciar o cambiar de pestaña.
export function syncMenuMusic() {
  if (!current) return
  if (!focused || document.hidden || muted || musicMuted) {
    current.pause()
  } else if (current.paused) {
    // Si se bloquea el inicio automático, el siguiente gesto vuelve a intentarlo.
    current.play().catch(() => {})
  }
}

export function menuMusic(menu: Menu | null) {
  const next = menu ? tracks[menu] : undefined
  if (current !== next) {
    current?.pause()
    current = next
    if (current) current.currentTime = 0
  }
  syncMenuMusic()
}

tracks.pausa.addEventListener('ended', () => {
  if (current !== tracks.pausa || !current.ended) return
  // KianChopper incluye el golpe de apertura y su cola en los primeros 4 s.
  current.currentTime = 4
  syncMenuMusic()
})
window.addEventListener('blur', () => { focused = false; syncMenuMusic() })
window.addEventListener('focus', () => { focused = true; syncMenuMusic() })
document.addEventListener('visibilitychange', syncMenuMusic)
for (const event of ['pointerdown', 'touchend', 'keydown', 'click'])
  window.addEventListener(event, syncMenuMusic, { capture: true, passive: true })
