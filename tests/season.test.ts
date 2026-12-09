import { describe, expect, it } from 'vitest';
import { isChristmas } from '../src/shared/season';

describe('isChristmas', () => {
  it('automático: del 1 de diciembre al 6 de enero', () => {
    expect(isChristmas('auto', '2026-11-30')).toBe(false);
    expect(isChristmas('auto', '2026-12-01')).toBe(true);
    expect(isChristmas('auto', '2026-12-31')).toBe(true);
    expect(isChristmas('auto', '2027-01-06')).toBe(true);
    expect(isChristmas('auto', '2027-01-07')).toBe(false);
    expect(isChristmas('auto', '2027-07-15')).toBe(false);
  });
  it('el panel lo puede forzar', () => {
    expect(isChristmas('on', '2027-07-15')).toBe(true);
    expect(isChristmas('off', '2026-12-24')).toBe(false);
  });
});
