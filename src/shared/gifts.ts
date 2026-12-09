import type { Product, Section, Variant } from './types';

export interface GiftPick { product: Product; variant: Variant }
export interface GiftTier { key: string; name: string; range: string; picks: GiftPick[] }

// Presupuestos de la guía de regalos, en centavos de lempira (inclusive).
const TIERS = [
  { key: 'intercambio', name: 'Para el intercambio', range: 'Hasta L200', min: 0, max: 20000 },
  { key: 'especial', name: 'Para alguien especial', range: 'De L201 a L400', min: 20001, max: 40000 },
  { key: 'grande', name: 'Para quedar en grande', range: 'Más de L400', min: 40001, max: Infinity },
];

// Secciones que no se sienten regalo (encendedores, gel de manos...).
const NOT_GIFTS = /accesorio|cuidado|higiene/i;
// La sección de temporada que arma el panel va primero.
const FESTIVE = /christmas|navidad|navide/i;
// Sets y kits primero: son los que mejor se regalan.
const SET = /\b(set|kit|combo|caja|box)\b/i;

/** Productos que sirven de regalo, en este orden: los de temporada, los destacados y el resto del catálogo. */
function flatten(sections: Section[]): { product: Product; top: string }[] {
  const out: { product: Product; top: string; rank: number }[] = [];
  for (const s of sections) {
    if (NOT_GIFTS.test(`${s.slug} ${s.name}`)) continue;
    const festive = FESTIVE.test(`${s.slug} ${s.name}`);
    const all = [...s.products, ...s.children.flatMap((c) => c.products)];
    for (const p of all) out.push({ product: p, top: s.slug, rank: festive ? 0 : p.featured ? 1 : 2 });
  }
  return out.sort((a, b) => a.rank - b.rank);
}

/**
 * Guía de regalos armada con el catálogo real: por cada presupuesto, hasta `per` productos con un tamaño
 * que cabe en él (un set si hay, si no el más grande que cabe). Prefiere no repetir producto entre presupuestos y mezclar secciones.
 */
export function giftTiers(sections: Section[], per = 4): GiftTier[] {
  const all = flatten(sections);
  const used = new Set<number>();
  const tiers: GiftTier[] = [];
  for (const t of TIERS) {
    const fits = all
      .map(({ product, top }) => {
        const inRange = product.variants.filter((v) => v.priceCents >= t.min && v.priceCents <= t.max);
        const variant = inRange.sort((a, b) => Number(SET.test(b.label)) - Number(SET.test(a.label)) || b.priceCents - a.priceCents)[0];
        return variant ? { product, top, variant } : null;
      })
      .filter((x) => x !== null)
      .sort((a, b) => Number(SET.test(b.variant.label)) - Number(SET.test(a.variant.label)));
    const picks: GiftPick[] = [];
    const tops = new Set<string>();
    // Como mucho dos del mismo tamaño por presupuesto, para que no salgan cuatro velas iguales.
    const sameSize = (x: (typeof fits)[number]) => picks.filter((p) => p.variant.label === x.variant.label).length >= 2;
    const take = (ok: (x: (typeof fits)[number]) => boolean) => {
      for (const x of fits) {
        if (picks.length >= per) return;
        if (picks.some((p) => p.product.id === x.product.id) || sameSize(x) || !ok(x)) continue;
        picks.push({ product: x.product, variant: x.variant });
        tops.add(x.top);
      }
    };
    take((x) => !used.has(x.product.id) && !tops.has(x.top));
    take((x) => !used.has(x.product.id));
    // Repetir un producto de otro presupuesto solo si este quedaría casi vacío.
    if (picks.length < 2) take(() => true);
    for (const p of picks) used.add(p.product.id);
    if (picks.length) tiers.push({ key: t.key, name: t.name, range: t.range, picks });
  }
  return tiers;
}
