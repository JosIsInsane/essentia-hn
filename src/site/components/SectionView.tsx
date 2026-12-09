import type { Product, Section } from '../../shared/types';
import { ProductCard } from './ProductCard';

export const secId = (s: Section, parent?: Section) => (parent ? `s-${parent.slug}-${s.slug}` : `s-${s.slug}`);

interface GridProps { products: Product[]; onOpen: (p: Product) => void; level: 3 | 4; gifts?: Set<number> }

function Grid({ products, onOpen, level, gifts }: GridProps) {
  return (
    <div className="grid">
      {products.map((p) => <ProductCard key={p.id} product={p} onOpen={onOpen} level={level} gift={gifts?.has(p.id)} />)}
    </div>
  );
}

/** Esfera navideña dorada que cuelga junto a los títulos de sección en temporada. */
function Bauble() {
  return (
    <svg className="bauble" viewBox="0 0 24 40" aria-hidden="true" focusable="false">
      <path d="M12 0v13" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <rect x="9" y="12" width="6" height="4" rx="1" fill="#b8862b" />
      <circle cx="12" cy="27" r="10.5" fill="url(#bauble-gold)" />
      <path d="M5.5 24.5c3.5 2 9.5 2 13 0" fill="none" stroke="#7a5310" strokeWidth="0.9" opacity="0.5" />
      <circle cx="8.4" cy="22.6" r="2.2" fill="#fbf1d6" opacity="0.65" />
      <defs>
        <radialGradient id="bauble-gold" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f2dfae" />
          <stop offset="0.6" stopColor="#d4a64a" />
          <stop offset="1" stopColor="#9c6f1f" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** La sección de temporada que arma el panel (Christmas, Navidad...). */
export const isFestive = (s: Section) => /christmas|navidad|navide/i.test(`${s.slug} ${s.name}`);

interface Props { section: Section; onOpen: (p: Product) => void; xmas?: boolean; gifts?: Set<number> }

export function SectionView({ section, onOpen, xmas = false, gifts }: Props) {
  const festive = xmas && isFestive(section);
  return (
    <section id={secId(section)} className={festive ? 'section festive' : 'section'} data-tone={section.tone} data-spy={section.slug} aria-labelledby={`h-${section.slug}`}>
      <div className="wrap">
        <header className="section-head">
          <h2 id={`h-${section.slug}`}>{xmas && <Bauble />}{section.name}</h2>
          {section.blurb && <p>{section.blurb}</p>}
        </header>
        {section.products.length > 0 && <Grid products={section.products} onOpen={onOpen} level={3} gifts={gifts} />}
        {section.children.map((c) => (
          <div key={c.id} id={secId(c, section)} className="sub" data-spy-sub={`${section.slug}/${c.slug}`}>
            <div className="sub-head">
              <h3>{c.name}</h3>
              {c.blurb && <p>{c.blurb}</p>}
            </div>
            <Grid products={c.products} onOpen={onOpen} level={4} gifts={gifts} />
          </div>
        ))}
      </div>
    </section>
  );
}
