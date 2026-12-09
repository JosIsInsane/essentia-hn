import type { CSSProperties } from 'react';
import type { Product } from '../../shared/types';
import { lempiras } from '../../shared/money';
import { imageAttrs } from '../images';

/** Foto del frasco con la etiqueta encima, como el empaque real. */
export function ProductCard({ product, onOpen, level = 4, gift = false }: { product: Product; onOpen: (p: Product) => void; level?: 3 | 4; gift?: boolean }) {
  const H = level === 3 ? 'h3' : 'h4';
  const prices = product.variants.map((v) => v.priceCents);
  const min = Math.min(...prices);
  const many = product.variants.length > 1;
  const img = imageAttrs(product.image);
  const style = { '--ink': product.labelColor } as CSSProperties;
  return (
    <article className="card" style={style}>
      <button type="button" className="card-photo" onClick={() => onOpen(product)} tabIndex={-1} aria-hidden="true">
        <img {...img} sizes="(max-width: 600px) 92vw, 300px" alt={product.imageAlt} loading="lazy" decoding="async" width={480} height={600} />
      </button>
      {product.featured && <span className="tag-featured">Temporada</span>}
      {gift && <span className="tag-gift">Ideal para regalar</span>}
      <div className="label">
        <span className="label-brand" aria-hidden="true">Essentia<small>Ash &amp; Aroma</small></span>
        <H className="label-name">
          <button type="button" onClick={() => onOpen(product)}>{product.name}</button>
        </H>
        <p className="label-sub">{product.subtitle}</p>
        <div className="label-foot">
          <p className="price" style={{ margin: 0 }}>
            {many && <small>desde</small>}
            {lempiras(min)}
            {!many && <small>{product.variants[0]?.label}</small>}
          </p>
          <button type="button" className="add" onClick={() => onOpen(product)} aria-label={`Elegir ${product.name}`}>
            Elegir
          </button>
        </div>
      </div>
    </article>
  );
}
