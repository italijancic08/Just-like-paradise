// Ambiente sintético local. Ninguna grabación ni pista externa.
let ac: AudioContext, master: GainNode, noise: AudioBuffer, hum: OscillatorNode
export let muted = false
export function wake() {
  if (!window.AudioContext) return
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.connect(ac.destination)
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    let d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const loop = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      gain = ac.createGain()
    loop.buffer = noise
    loop.loop = true
    filter.frequency.value = 380
    gain.gain.value = 0.085
    loop.connect(filter).connect(gain).connect(master)
    loop.start()
    hum = ac.createOscillator()
    hum.frequency.value = 60
    const low = ac.createGain()
    low.gain.value = 0.023
    hum.connect(low).connect(master)
    hum.start()
  }
  ac.resume().catch(() => {})
  master.gain.value = muted ? 0 : 0.7
}
export function mute() {
  muted = !muted
  wake()
}
export function fx(key: string) {
  if (!ac || muted) return
  const t = ac.currentTime
  function pulse(freq: number, end: number, len: number, vol: number, delay = 0, hiss = false) {
    let g = ac.createGain(),
      start = t + delay
    g.gain.setValueAtTime(0.0001, start)
    g.gain.linearRampToValueAtTime(vol, start + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, start + len)
    g.connect(master)
    if (hiss) {
      let src = ac.createBufferSource(),
        filter = ac.createBiquadFilter()
      src.buffer = noise
      filter.frequency.value = freq
      src.connect(filter).connect(g)
      src.start(start)
      src.stop(start + len)
    } else {
      let o = ac.createOscillator()
      o.frequency.setValueAtTime(freq, start)
      o.frequency.exponentialRampToValueAtTime(end, start + len)
      o.connect(g)
      o.start(start)
      o.stop(start + len)
    }
  }
  if (key === 'shock') {
    pulse(205, 62, 0.12, 0.26)
    for (let i = 0; i < 10; i++) {
      const d = i * 0.041
      pulse(4900, 900, 0.035, 0.27, d, true)
      pulse(1380, 200, 0.023, 0.069, d)
    }
  }
  if (key === 'paper') pulse(2350, 1600, 0.62, 0.064, 0.05, true)
  if (key === 'knock')
    for (const at of [0, 0.17]) {
      pulse(138, 63, 0.19, 0.27, at)
      pulse(1650, 530, 0.08, 0.12, at, true)
    }
  if (key === 'slide') {
    pulse(630, 160, 1.14, 0.15, 0, true)
    for (let j = 0; j < 6; j++) pulse(329 + j * 20, 143, 0.115, 0.065, 0.1 + j * 0.16)
    pulse(135, 76, 0.28, 0.24, 1.02)
  }
  if (key === 'radio') {
    pulse(1380, 1480, 0.08, 0.04)
    pulse(1140, 550, 0.29, 0.1, 0.04, true)
  }
  if (key === 'access') {
    pulse(783, 783, 0.12, 0.05)
    pulse(1046, 1046, 0.24, 0.06, 0.11)
  }
  if (key === 'cuffs') {
    for (const at of [0, 0.14]) {
      pulse(3420, 780, 0.055, 0.17, at, true)
      pulse(2070, 1540, 0.072, 0.06, at + 0.018)
    }
  }
  if (key === 'tug') {
    pulse(230, 80, 0.1, 0.085)
    pulse(1170, 280, 0.135, 0.08, 0.018, true)
  }
  if (key === 'step') {
    pulse(650, 90, 0.14, 0.3, 0, true)
    pulse(132, 48, 0.095, 0.1)
  }
  if (key === 'door') {
    pulse(1470, 285, 0.67, 0.24, 0, true)
    pulse(2500, 1800, 0.29, 0.055)
    pulse(110, 36, 0.57, 0.32, 0.25)
  }
  if (key === 'siren') {
    pulse(490, 900, 0.82, 0.09)
    pulse(940, 460, 0.86, 0.09, 0.63)
  }
  if (key === 'cut') {
    pulse(96, 29, 1.3, 0.34)
    pulse(2300, 80, 0.62, 0.21, 0, true)
  }
  if (key === 'register') {
    pulse(940, 540, 0.11, 0.07)
    pulse(1650, 1240, 0.13, 0.04, 0.09)
    pulse(850, 180, 0.16, 0.11, 0.08, true)
  }
  if (key === 'jump') pulse(170, 78, 0.13, 0.13, 0, true)
  if (key === 'land') {
    pulse(138, 46, 0.18, 0.21)
    pulse(430, 120, 0.19, 0.18, 0, true)
  }
  if (key === 'ui') pulse(880, 540, 0.075, 0.07)
}
