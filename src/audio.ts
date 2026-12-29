// Ambiente sintético local. Ninguna grabación ni pista externa.
let ac: AudioContext, master: GainNode, noise: AudioBuffer, hum: OscillatorNode
export let muted = false
export function wake() {
  if (!window.AudioContext) return
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    const limiter = ac.createDynamicsCompressor()
    limiter.threshold.value = -9
    limiter.knee.value = 6
    limiter.ratio.value = 8
    limiter.attack.value = 0.002
    limiter.release.value = 0.13
    master.connect(limiter).connect(ac.destination)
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
// Cambiar de plano desconecta las colas programadas, incluido el timbre.
let effects: GainNode | undefined
export function cutEffects() {
  if (!ac || !effects) return
  const old = effects
  old.gain.setTargetAtTime(0, ac.currentTime, 0.008)
  effects = undefined
}
export function fx(key: string, pan = 0) {
  if (!ac || muted) return
  const t = ac.currentTime
  if (!effects) {
    effects = ac.createGain()
    effects.connect(master)
  }
  let output: AudioNode = effects
  if (pan) {
    const stereo = ac.createStereoPanner()
    stereo.pan.value = Math.max(-1, Math.min(1, pan))
    stereo.connect(output)
    output = stereo
  }
  function pulse(freq: number, end: number, len: number, vol: number, delay = 0, hiss = false) {
    let g = ac.createGain(),
      start = t + delay
    g.gain.setValueAtTime(0.0001, start)
    g.gain.linearRampToValueAtTime(
      vol,
      start + (key === 'shot' || key === 'enemy' ? 0.0015 : 0.008),
    )
    g.gain.exponentialRampToValueAtTime(0.0001, start + len)
    g.connect(output)
    if (hiss) {
      let src = ac.createBufferSource(),
        filter = ac.createBiquadFilter()
      src.buffer = noise
      filter.frequency.setValueAtTime(freq, start)
      filter.frequency.exponentialRampToValueAtTime(end, start + len)
      src.connect(filter).connect(g)
      src.start(start, Math.random() * 0.45)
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
    // Chasquido, expansión de gases, corredera y dos reflexiones del campamento.
    const near = key === 'shot',
      v = near ? 1 : 0.52
    const detune = 0.89 + Math.random() * 0.22
    pulse((near ? 10300 : 5300) * detune, 1400, 0.061, 0.62 * v, 0, true)
    pulse(2980 * detune, 185, 0.25, 0.61 * v, 0.003, true)
    pulse((near ? 212 : 156) * detune, 45, 0.19, 0.32 * v, 0.002)
    pulse(730, 98, 0.42, 0.61 * v, 0.01, true)
    pulse(5600, 1130, 0.043, 0.17 * v, 0.041, true)
    pulse(1850, 840, 0.044, 0.051 * v, 0.054)
    pulse(2600, 370, 0.28, 0.23 * v, 0.082 + Math.random() * 0.015, true)
    pulse(1260, 172, 0.57, 0.18 * v, 0.154, true)
    if (near && Math.random() < 0.45) {
      pulse(3690, 3140, 0.08, 0.024, 0.32)
      pulse(5880, 4970, 0.04, 0.012, 0.39)
    }
  }
  if (key === 'horn') {
    for (const base of [372, 465]) {
      pulse(base, base * 0.98, 0.48, 0.048)
      pulse(base * 2, base * 1.96, 0.33, 0.012)
      pulse(base, base * 0.97, 0.29, 0.03, 0.27)
    }
  }
  if (key === 'drizzle') {
    pulse(5100, 2800, 1.65, 0.046, 0, true)
    for (let i = 0; i < 5; i++)
      pulse(3400 + Math.random() * 1300, 1150, 0.07, 0.018, i * 0.08, true)
  }
  if (key === 'surf') {
    pulse(690, 210, 2.3, 0.12, 0, true)
    pulse(2400, 570, 1.75, 0.073, 0.36, true)
  }
  if (key === 'pass' || key === 'overtake') {
    const fast = key === 'pass'
    pulse(fast ? 244 : 145, 84, 0.63, 0.055, 0.085)
    pulse(1950, 560, 0.8, 0.085, 0.13, true)
    pulse(fast ? 168 : 119, 67, 0.46, 0.059)
    pulse(fast ? 3300 : 1750, 460, 0.62, fast ? 0.185 : 0.092, 0, true)
  }
  if (key === 'splash') {
    pulse(412, 96, 0.49, 0.37, 0, true)
    pulse(6400, 880, 0.82, 0.135, 0.06, true)
    for (let i = 0; i < 8; i++)
      pulse(380 + Math.random() * 410, 189, 0.087, 0.026, 0.08 + i * 0.037)
  }
  if (key === 'gull') {
    pulse(906, 1570, 0.21, 0.029)
    pulse(1510, 614, 0.43, 0.024, 0.15)
    pulse(1820, 1280, 0.32, 0.009, 0.14)
  }
  if (key === 'cricket') {
    for (let i = 0; i < 4; i++) pulse(4190, 3880, 0.048, 0.008, i * 0.062)
  }
  if (key === 'bird') {
    for (let i = 0; i < 3; i++) pulse(2140 + i * 193, 3230, 0.121, 0.013, i * 0.143)
  }
  if (key === 'frog') {
    pulse(481, 173, 0.25, 0.033)
    pulse(715, 212, 0.14, 0.026, 0.17)
    pulse(915, 370, 0.37, 0.088, 0, true)
  }
  if (key === 'thunder') {
    pulse(310, 56, 1.45, 0.64, 0, true)
    pulse(107, 27, 1.28, 0.099, 0.058)
    pulse(550, 69, 1.15, 0.37, 0.33, true)
  }
  if (key === 'metal') {
    pulse(1350, 1062, 0.32, 0.027)
    pulse(2620, 2070, 0.34, 0.011, 0.019)
    pulse(5560, 1774, 0.096, 0.11, 0, true)
  }
  if (key === 'dial') {
    pulse(440, 440, 0.71, 0.044)
    pulse(481, 481, 0.71, 0.029)
  }
  if (key === 'hangup') pulse(650, 645, 0.16, 0.043)
  if (key === 'notice') {
    pulse(880, 880, 0.16, 0.037)
    pulse(1320, 1320, 0.31, 0.027, 0.095)
  }
  if (key === 'pickup') {
    pulse(3360, 920, 0.074, 0.12, 0, true)
    pulse(1120, 842, 0.065, 0.044, 0.025)
  }
  if (key === 'bark') {
    for (const at of [0, 0.28]) {
      pulse(345, 119, 0.19, 0.076, at)
      pulse(1550, 310, 0.23, 0.23, at, true)
    }
  }
  if (key === 'gravel') {
    pulse(850, 137, 0.14, 0.16, 0, true)
    pulse(3290, 736, 0.14, 0.076, 0.034, true)
  }
  if (key === 'plank') {
    pulse(154, 76, 0.144, 0.087)
    pulse(640, 186, 0.18, 0.27, 0, true)
    pulse(429, 315, 0.21, 0.025, 0.02)
  }
  if (key === 'reload') {
    for (const at of [0, 0.16, 0.55, 0.72]) {
      pulse(5340, 750, 0.115, 0.15, at, true)
      pulse(472, 149, 0.089, 0.062, at)
    }
  }
  if (key === 'damage' || key === 'crash') {
    pulse(185, 31, 0.53, 0.36)
    pulse(1640, 317, 0.23, 0.33, 0, true)
    if (key === 'crash') pulse(653, 88, 0.68, 0.38, 0.1, true)
  }
  if (key === 'hit') {
    pulse(143, 38, 0.17, 0.28)
    pulse(1340, 234, 0.22, 0.27, 0.012, true)
    pulse(3400, 880, 0.08, 0.13, 0, true)
  }
  if (key === 'ring' || key === 'shortRing')
    for (const d of key === 'shortRing' ? [0, 0.23] : [0, 0.23, 0.88, 1.11]) {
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
  if (key === 'cup' || key === 'clatter' || key === 'bell') {
    const count = key === 'clatter' ? 6 : 2
    const base = key === 'bell' ? 1260 : key === 'cup' ? 2180 : 880
    for (let i = 0; i < count; i++) {
      const delay = i * (key === 'bell' ? 0.135 : 0.077)
      const hz = base * (i % 2 ? 0.78 : 1) * (1 + Math.random() * 0.04)
      const v = (key === 'cup' ? 0.032 : 0.062) / (1 + i * 0.3)
      pulse(hz, hz * 0.995, key === 'bell' ? 0.68 : 0.21, v, delay)
      pulse(hz * 1.52, hz * 1.52, 0.16, v * 0.58, delay)
      pulse(4700, 1050, 0.07, v, delay, true)
    }
  }
  if (key === 'alarm' || key === 'alarmFar') {
    const v = key === 'alarm' ? 0.042 : 0.012
    for (const d of [0, 0.35]) {
      const start = t + d
      const driver = ac.createOscillator(),
        level = ac.createGain()
      driver.type = 'triangle'
      driver.frequency.setValueAtTime(805, start)
      driver.frequency.exponentialRampToValueAtTime(1160, start + 0.22)
      level.gain.setValueAtTime(0, start)
      level.gain.linearRampToValueAtTime(v, start + 0.02)
      level.gain.setValueAtTime(v * 0.88, start + 0.22)
      level.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
      driver.connect(level).connect(output)
      driver.start(start)
      driver.stop(start + 0.33)
      pulse(1580, 2320, 0.31, v * 0.29, d)
    }
  }
  if (key === 'chair' || key === 'scuff') {
    pulse(238, 70, 0.32, 0.17, 0, true)
    pulse(257, 172, 0.27, 0.024, 0.03)
    pulse(736, 390, 0.17, 0.035, 0.06, true)
    pulse(140, 67, 0.12, 0.08, 0.23)
  }
  if (key === 'drawer' || key === 'bills') {
    pulse(3200, 730, 0.29, 0.09, 0, true)
    pulse(184, 71, 0.17, 0.11, 0.19)
    if (key === 'drawer')
      for (let i = 0; i < 6; i++) pulse(1210 + 97 * i, 1150 + 97 * i, 0.13, 0.023, 0.2 + i * 0.032)
  }
  if (key === 'zip' || key === 'pen')
    for (let i = 0; i < 14; i++) {
      const f = key === 'zip' ? 520 + i * 145 : 2450 + Math.random() * 1200
      pulse(
        f,
        f * 0.82,
        0.047,
        key === 'zip' ? 0.067 : 0.026,
        i * (key === 'zip' ? 0.023 : 0.05),
        true,
      )
    }
  if (key === 'ratchet') {
    for (let i = 0; i < 6; i++) pulse(1800 + i * 84, 550, 0.043, 0.12, i * 0.036, true)
    pulse(590, 420, 0.11, 0.095, 0.23)
  }
  if (key === 'spray') pulse(5600, 3100, 0.78, 0.19, 0, true)
  if (key === 'starter') {
    for (let j = 0; j < 4; j++) pulse(65 + j * 9, 38, 0.19, 0.14, j * 0.128)
    pulse(165, 49, 0.51, 0.25, 0.28, true)
  }
  if (key === 'lift') {
    pulse(182, 310, 1.25, 0.058)
    pulse(511, 808, 1.24, 0.095, 0, true)
    pulse(224, 57, 0.18, 0.19, 1.21)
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
  const state =
    road +
    '-' +
    inside +
    '-' +
    phase +
    (phase === 'arrest' && time >= 16.6 && time < 30.3 ? 'cafe' : '')
  if (last !== state) {
    city.gain.setTargetAtTime(road, now, road ? 0.26 : 0.055)
    prison.gain.setTargetAtTime(inside, now, inside ? 0.33 : 0.055)
    sirens.gain.setTargetAtTime(
      chase ? 1 : phase === 'arrest' && (time < 16.6 || time >= 30.3) ? 0.14 : 0,
      now,
      chase ? 0.34 : 0.09,
    )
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

// Solo se crean tres fuentes continuas. Se interpolan frecuencia y nivel
// al cambiar de espacio para evitar clics o acumulación de bucles.
let space = '',
  nextAccent = 0
const layers: { filter: BiquadFilterNode; level: GainNode }[] = []
const spaces = {
  sea: [220, 1720, 0.22, 0.078, 'gull'],
  marsh: [285, 2740, 0.15, 0.048, 'frog'],
  flight: [149, 1080, 0.38, 0.105, ''],
  storm: [310, 4990, 0.36, 0.092, 'thunder'],
  bridge: [287, 2230, 0.26, 0.066, ''],
  street: [146, 970, 0.23, 0.075, 'pass'],
  forest: [391, 2870, 0.147, 0.037, 'cricket'],
  night: [193, 1360, 0.153, 0.055, 'cricket'],
  dock: [215, 1105, 0.194, 0.057, 'metal'],
  hangar: [126, 552, 0.16, 0.052, 'metal'],
  kitchen: [121, 989, 0.096, 0.022, ''],
  prison: [243, 1790, 0.128, 0.048, 'metal'],
  dawn: [241, 1950, 0.17, 0.042, 'bird'],
  hold: [115, 490, 0.177, 0.077, ''],
  camp: [234, 1690, 0.16, 0.063, 'bird'],
  phone: [211, 1600, 0.11, 0.033, ''],
} as const
export type Place = keyof typeof spaces | ''
export function atmosphere(place: Place, time = 0) {
  if (!ac || (!place && !space)) return
  const now = ac.currentTime
  if (!place || place !== space) {
    space = place
    nextAccent = time + 0.5 + Math.random() * 0.7
    if (!layers.length)
      for (let i = 0; i < 3; i++) {
        const src = ac.createBufferSource(),
          filter = ac.createBiquadFilter(),
          level = ac.createGain()
        level.gain.value = 0
        filter.type = i === 0 ? 'lowpass' : 'bandpass'
        filter.Q.value = i === 2 ? 4 : 0.85
        src.buffer = noise
        src.playbackRate.value = 0.79 + i * 0.17
        src.loop = true
        src.connect(filter).connect(level).connect(master)
        src.start(now, 0.2 * i)
        layers.push({ filter, level })
      }
    if (!place) {
      for (const l of layers) l.level.gain.setTargetAtTime(0, now, 0.018)
      return
    }
    const [low, high] = spaces[place]
    layers.forEach(({ filter }, i) =>
      filter.frequency.setTargetAtTime([low, high, low * 1.76][i], now, 0.18),
    )
  }
  if (!place) return
  const [, , base, hiss, accent] = spaces[place]
  const waves = ['sea', 'marsh', 'night', 'dock', 'dawn'].includes(place)
  const surf = waves ? 0.66 + 0.31 * Math.sin(time * 1.6) + 0.09 * Math.sin(time * 3.9) : 1
  const levels = [base, hiss * surf, base * (waves ? surf : 0.36)]
  layers.forEach(({ level }, i) => level.gain.setTargetAtTime(levels[i], now, 0.129))
  if (accent && time > nextAccent && !muted) {
    fx(accent, (Math.random() - 0.5) * 1.45)
    nextAccent =
      time + (place === 'forest' || place === 'night' ? 1.45 : 3.1) + Math.random() * 3.15
  }
}
