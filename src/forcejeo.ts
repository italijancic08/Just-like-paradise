// Cada toque aporta un impulso breve. El límite evita ganar manteniendo la tecla
// o acumulando pulsaciones antes de que los personajes entren en contacto.
export const struggleLimit = 10
export function struggleStep(dt: number, pressed: boolean, effort: number, fill: number) {
  if (pressed) effort = Math.min(0.54, effort + 0.36)
  const advance = Math.min(effort, dt)
  return { effort: effort - advance, fill: Math.min(1, fill + advance / 4) }
}
