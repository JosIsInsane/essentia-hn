/** Tema de temporada: "auto" lo enciende solo en Navidad; "on"/"off" lo fuerzan desde el panel. */
export type SeasonMode = 'auto' | 'on' | 'off';
export const SEASON_MODES: SeasonMode[] = ['auto', 'on', 'off'];

// Del 1 de diciembre al 6 de enero (Día de Reyes), inclusive.
const FROM = '12-01';
const TO = '01-06';

/** ¿Se ve la tienda en modo Navidad hoy? today = YYYY-MM-DD en hora de Honduras. */
export function isChristmas(mode: SeasonMode, today: string): boolean {
  if (mode !== 'auto') return mode === 'on';
  const md = today.slice(5);
  return md >= FROM || md <= TO;
}
