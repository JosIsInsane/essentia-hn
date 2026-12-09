import { useState } from 'react';
import type { Product } from '../../shared/types';
import type { GiftTier } from '../../shared/gifts';
import { lempiras } from '../../shared/money';
import { imageAttrs } from '../images';
import { WhatsApp } from './Icons';

/** Guía de regalos de Navidad: productos reales agrupados por presupuesto, como un catálogo impreso. */
interface Props { tiers: GiftTier[]; whatsapp: string; onOpen: (p: Product, variantId: number) => void }

// En el celular cada presupuesto muestra dos regalos y el resto se abre con "Ver más".
const PEEK = 2;

export function GiftGuide({ tiers, whatsapp, onOpen }: Props) {
  const [more, setMore] = useState<Record<string, boolean>>({});
  if (!tiers.length) return null;
  const ask = `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hola Essentia, busco un regalo de Navidad para ')}`;

  return (
    <section id="regalos" className="gifts" aria-labelledby="gifts-h">
      <div className="wrap">
        <header className="gifts-head">
          <h2 id="gifts-h">Guía de regalos <em>de Navidad</em></h2>
          <p>Ordenada por presupuesto, con los precios de hoy. Toca un regalo para elegir tamaño y aroma.</p>
        </header>
        <div className="tiers">
          {tiers.map((t) => (
            <article key={t.key} className={more[t.key] ? 'tier open' : 'tier'} aria-labelledby={`tier-${t.key}`}>
              <h3 id={`tier-${t.key}`}>{t.name}</h3>
              <p className="tier-range">{t.range}</p>
              <ul id={`tier-list-${t.key}`}>
                {t.picks.map(({ product, variant }, i) => (
                  <li key={product.id} className={i >= PEEK ? 'extra' : undefined}>
                    <button type="button" className="gift" onClick={() => onOpen(product, variant.id)}>
                      <img {...imageAttrs(product.image)} sizes="88px" alt={product.imageAlt} width={72} height={88} loading="lazy" decoding="async" />
                      <span className="gift-text">
                        <span className="gift-name">{product.name}</span>
                        <span className="gift-meta">{variant.label}</span>
                      </span>
                      <span className="gift-price">{lempiras(variant.priceCents)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {t.picks.length > PEEK && (
                <button
                  type="button" className="tier-more" aria-expanded={!!more[t.key]} aria-controls={`tier-list-${t.key}`}
                  onClick={() => setMore((m) => ({ ...m, [t.key]: !m[t.key] }))}
                >
                  {more[t.key] ? 'Ver menos' : `Ver ${t.picks.length - PEEK} más`}
                </button>
              )}
            </article>
          ))}
        </div>
        {whatsapp && (
          <p className="gifts-help">
            <span>¿No sabes cuál? Cuéntanos para quién es y te ayudamos a elegir.</span>
            <a className="btn btn-gold" href={ask} target="_blank" rel="noopener noreferrer"><WhatsApp /> Pedir una recomendación</a>
          </p>
        )}
      </div>
    </section>
  );
}

/** Moño dorado que se posa sobre el arco de la portada en Navidad. */
export function Bow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 84" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bow-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2dfae" />
          <stop offset="0.55" stopColor="#d9b25a" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      <g fill="url(#bow-gold)" stroke="#7a5310" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M56 36 L38 80 L48 73 L53 82 L62 40 Z" />
        <path d="M64 36 L82 80 L72 73 L67 82 L58 40 Z" />
        <path d="M60 31 C44 7 12 4 14 26 C16 44 44 42 60 31 Z" />
        <path d="M60 31 C76 7 108 4 106 26 C104 44 76 42 60 31 Z" />
        <rect x="52" y="22" width="16" height="18" rx="5" />
      </g>
      <g fill="none" stroke="#7a5310" strokeWidth="1" strokeLinecap="round" opacity="0.55">
        <path d="M52 29 C42 22 30 18 22 22" />
        <path d="M68 29 C78 22 90 18 98 22" />
      </g>
    </svg>
  );
}
