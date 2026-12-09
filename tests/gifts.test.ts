import { describe, expect, it } from 'vitest';
import { giftTiers } from '../src/shared/gifts';
import type { Product, Section } from '../src/shared/types';

const p = (id: number, prices: number[], featured = false): Product => ({
  id, slug: `p${id}`, name: `P${id}`, subtitle: '', description: '', labelColor: '#000', image: 'static:x', imageAlt: '',
  scents: [], tags: '', featured, variants: prices.map((c, i) => ({ id: id * 10 + i, label: `v${i}`, priceCents: c })),
});
const sec = (id: number, products: Product[]): Section => ({ id, slug: `s${id}`, name: `S${id}`, blurb: '', tone: 'cream', products, children: [] });

describe('giftTiers', () => {
  const sections = [sec(1, [p(1, [28000, 40000, 60000]), p(2, [28000])]), sec(2, [p(3, [15000]), p(4, [10000], true)])];
  const tiers = giftTiers(sections);

  it('agrupa por presupuesto y usa el tamaño más grande que cabe', () => {
    expect(tiers.map((t) => t.key)).toEqual(['intercambio', 'especial', 'grande']);
    expect(tiers[2]!.picks.map((x) => [x.product.id, x.variant.priceCents])).toEqual([[1, 60000]]);
  });
  it('destacados primero', () => {
    expect(tiers[0]!.picks[0]!.product.id).toBe(4);
  });
  it('prefiere no repetir un producto en dos presupuestos', () => {
    expect(tiers[1]!.picks.map((x) => x.product.id)).toEqual([1, 2]);
    expect(tiers[2]!.picks.map((x) => x.product.id)).toEqual([1]);
  });
  it('deja fuera accesorios y cuidado personal, y pone primero la sección navideña', () => {
    const acc: Section = { ...sec(7, [p(70, [9000], true)]), slug: 'accesorios', name: 'Accesorios' };
    const xmas: Section = { ...sec(9, [p(90, [12000])]), slug: 'christmas', name: 'Christmas' };
    const t = giftTiers([sec(1, [p(1, [15000], true)]), acc, xmas]);
    expect(t[0]!.picks.map((x) => x.product.id)).toEqual([90, 1]);
  });
  it('prefiere sets y no repite más de dos veces el mismo tamaño', () => {
    const big = (id: number) => p(id, [60000]);
    const set: Product = { ...p(50, [30000, 45000]), variants: [{ id: 501, label: 'Set', priceCents: 42000 }, { id: 502, label: '10 oz', priceCents: 60000 }] };
    const t = giftTiers([sec(1, [big(1), big(2), big(3), set])]);
    const grande = t.find((x) => x.key === 'grande')!;
    expect(grande.picks[0]!.variant.label).toBe('Set');
    expect(grande.picks.filter((x) => x.variant.label === 'v0').length).toBe(2);
  });
  it('sin productos no hay guía', () => {
    expect(giftTiers([])).toEqual([]);
  });
});
