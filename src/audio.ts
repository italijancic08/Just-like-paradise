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
  if (key === 'shot' || key === 'enemy') {
    const v = key === 'shot' ? 1 : 0.53
    pulse(4500, 1950, 0.09, 0.43 * v, 0, true)
    pulse(182, 46, 0.22, 0.43 * v)
    pulse(1230, 400, 0.35, 0.25 * v, 0.026, true)
    pulse(890, 210, 0.43, 0.079 * v, 0.087, true)
  }
  if (key === 'damage' || key === 'crash') {
    pulse(185, 31, 0.53, 0.36)
    pulse(1640, 317, 0.23, 0.33, 0, true)
    if (key === 'crash') pulse(653, 88, 0.68, 0.38, 0.1, true)
  }
  if (key === 'hit') {
    pulse(119, 46, 0.12, 0.24)
    pulse(3400, 880, 0.08, 0.13, 0, true)
  }
  if (key === 'ring')
    for (const d of [0, 0.23, 0.88, 1.11]) {
      pulse(816, 816, 0.21, 0.065, d)
      pulse(1020, 1020, 0.21, 0.047, d)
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
  if (key === 'unlatch') {
    pulse(2900, 720, 0.065, 0.2, 0, true)
    pulse(360, 124, 0.18, 0.11, 0.04)
    pulse(810, 360, 0.48, 0.11, 0.09, true)
  }
  if (key === 'cloth') {
    pulse(1850, 550, 0.35, 0.105, 0, true)
    pulse(1080, 600, 0.41, 0.09, 0.14, true)
  }
  if (key === 'shut') {
    pulse(1100, 350, 0.19, 0.22, 0, true)
    pulse(89, 46, 0.41, 0.26)
    pulse(2140, 800, 0.08, 0.14, 0.06, true)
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
  if (key === 'duct') {
    for (const [delay, level] of [
      [0, 1],
      [0.098, 0.55],
      [0.265, 0.24],
    ]) {
      pulse(2350, 900, 0.08, 0.26 * level, delay, true)
      pulse(418, 385, 0.21, 0.085 * level, delay)
      pulse(1103, 1050, 0.16, 0.044 * level, delay)
    }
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
  if (key === 'land') {
    pulse(138, 46, 0.18, 0.21)
    pulse(430, 120, 0.19, 0.18, 0, true)
  }
  if (key === 'ui') pulse(880, 540, 0.075, 0.07)
}
// Capas ambientales con un bus por espacio. Todos los tiempos son del reloj
// de audio, sin temporizadores que sigan disparándose al cambiar de escena.
function bed(frequencies: number[]) {
  const bus = ac.createGain()
  bus.gain.value = 0
  bus.connect(master)
  for (const freq of frequencies) {
    const stream = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      gain = ac.createGain()
    stream.buffer = noise
    stream.loop = true
    stream.playbackRate.value = 0.74 + Math.random() * 0.45
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = 1.3
    gain.gain.value = 1.7 / Math.sqrt(freq)
    stream.connect(filter).connect(gain).connect(bus)
    stream.start(0, Math.random())
  }
  return bus
}
function passing(bus: GainNode, police: boolean) {
  const now = ac.currentTime,
    duration = police ? 8.4 : 3.8
  const pan = ac.createStereoPanner(),
    level = ac.createGain()
  const side = Math.random() > 0.5 ? 1 : -1
  level.connect(pan).connect(bus)
  pan.pan.setValueAtTime(-side * 0.8, now)
  pan.pan.linearRampToValueAtTime(side * 0.8, now + duration)
  level.gain.setValueAtTime(0, now)
  level.gain.linearRampToValueAtTime(1, now + duration * 0.46)
  level.gain.linearRampToValueAtTime(0, now + duration)
  const engine = ac.createOscillator(),
    mix = ac.createGain()
  if (police) {
    // Barrido lento con armónicos y una ráfaga rápida antes de alejarse.
    engine.setPeriodicWave(
      ac.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.36, 0.22, 0.08, 0.05])),
    )
    const curve = new Float32Array(420)
    for (let i = 0; i < curve.length; i++) {
      const u = i / curve.length
      const cycles = u * 2.3 + Math.max(0, Math.min(0.2, u - 0.5)) * 16
      curve[i] = (936 - 305 * Math.cos(cycles * Math.PI * 2)) * (1.055 - 0.11 * u)
    }
    engine.frequency.setValueCurveAtTime(curve, now, duration)
    mix.gain.value = 0.037
  } else {
    const tires = ac.createBufferSource(),
      band = ac.createBiquadFilter(),
      g = ac.createGain()
    tires.buffer = noise
    tires.loop = true
    band.type = 'bandpass'
    band.frequency.setValueAtTime(440, now)
    band.frequency.linearRampToValueAtTime(1480, now + 1.8)
    band.frequency.linearRampToValueAtTime(350, now + duration)
    g.gain.value = 0.13
    tires.connect(band).connect(g).connect(level)
    tires.start(now)
    tires.stop(now + duration)
    engine.type = 'triangle'
    engine.frequency.setValueAtTime(96 + Math.random() * 42, now)
    engine.frequency.linearRampToValueAtTime(82, now + duration)
    mix.gain.value = 0.032
  }
  engine.connect(mix).connect(level)
  engine.start(now)
  engine.stop(now + duration)
}
function corridor(bus: GainNode, keys: boolean) {
  const pan = ac.createStereoPanner()
  pan.pan.value = Math.random() * 1.5 - 0.75
  pan.connect(bus)
  const echo = ac.createDelay(),
    tail = ac.createGain()
  echo.delayTime.value = 0.115
  tail.gain.value = 0.28
  pan.connect(echo).connect(tail).connect(bus)
  for (let i = 0; i < (keys ? 6 : 4); i++) {
    const at = ac.currentTime + i * (keys ? 0.077 : 0.48) + Math.random() * 0.04
    const src = ac.createBufferSource(),
      band = ac.createBiquadFilter(),
      env = ac.createGain()
    src.buffer = noise
    band.type = 'bandpass'
    band.frequency.value = keys ? 2300 + Math.random() * 1700 : 260 + Math.random() * 130
    band.Q.value = keys ? 27 : 1.2
    env.gain.setValueAtTime(0.0001, at)
    env.gain.linearRampToValueAtTime(keys ? 0.36 : 0.22, at + 0.009)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.33)
    src.connect(band).connect(env).connect(pan)
    src.start(at, Math.random())
    src.stop(at + 0.34)
  }
}
let city: GainNode,
  prison: GainNode,
  sirens: GainNode,
  trafficAt = 0,
  patrolAt = 0,
  hallAt = 0,
  last = ''
export function ambience(phase: string, time: number) {
  if (!ac) return
  const chase = phase === 'street' || (phase === 'arrest' && time < 7.8)
  const road = chase
    ? 1
    : phase === 'arrest'
      ? 0.22
      : ['escape', 'trunk', 'walkshop', 'arrival'].includes(phase)
        ? 0.34
        : phase === 'intro' && time < 3.8
          ? 0.52
          : 0
  const inside =
    ['cell', 'gate', 'hall', 'control'].includes(phase) || (phase === 'intro' && time >= 3.8)
      ? 1
      : ['officeDoor', 'office', 'return'].includes(phase)
        ? 0.35
        : 0
  if (!city) {
    if (!road && !inside) return
    city = bed([98, 265, 980])
    prison = bed([164, 470, 1370])
    sirens = bed([])
  }
  const now = ac.currentTime
  const state = road + '-' + inside
  if (last !== state) {
    city.gain.setTargetAtTime(road, now, road ? 0.26 : 0.055)
    prison.gain.setTargetAtTime(inside, now, inside ? 0.33 : 0.055)
    sirens.gain.setTargetAtTime(chase ? 1 : phase === 'arrest' ? 0.14 : 0, now, chase ? 0.34 : 0.09)
    last = state
  }
  if (muted) return
  if (road && now >= trafficAt) {
    passing(city, false)
    trafficAt = now + 3.6 + Math.random() * 2.8
  }
  if (chase && now >= patrolAt) {
    passing(sirens, true)
    patrolAt = now + 7.8 + Math.random() * 1.2
  }
  if (inside && now >= hallAt) {
    corridor(prison, Math.random() > 0.48)
    hallAt = now + 2.7 + Math.random() * 3.6
  }
}

// Un motor continuo cambia de régimen. La segunda capa es viento, agua o asfalto.
let driveSound:
  { engine: OscillatorNode; gain: GainNode; wind: GainNode; filter: BiquadFilterNode } | undefined
export function motor(mode: string, speed = 0) {
  if (!ac) return
  if (!driveSound) {
    if (!mode) return
    const engine = ac.createOscillator(),
      gain = ac.createGain(),
      wind = ac.createGain(),
      filter = ac.createBiquadFilter(),
      buffer = ac.createBufferSource()
    gain.gain.value = wind.gain.value = 0
    engine.type = 'triangle'
    engine.connect(gain).connect(master)
    engine.start()
    buffer.buffer = noise
    buffer.loop = true
    buffer.connect(filter).connect(wind).connect(master)
    buffer.start()
    driveSound = { engine, gain, wind, filter }
  }
  const { engine, gain, wind, filter } = driveSound,
    t = ac.currentTime
  engine.frequency.setTargetAtTime(
    (mode === 'aire' ? 76 : mode === 'ruta' ? 45 : 59) * (1 + speed * 0.85) + 2 * Math.sin(t * 5),
    t,
    0.09,
  )
  gain.gain.setTargetAtTime(mode ? 0.106 : 0, t, 0.08)
  filter.frequency.setTargetAtTime(
    (mode === 'agua' ? 1800 : mode === 'aire' ? 920 : 540) * (speed + 0.2),
    t,
    0.11,
  )
  wind.gain.setTargetAtTime(mode ? 0.085 * speed : 0, t, 0.11)
}
