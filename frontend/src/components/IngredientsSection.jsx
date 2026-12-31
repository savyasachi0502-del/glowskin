import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search, ShieldAlert, X } from 'lucide-react';
import { INGREDIENT_CATEGORIES, INGREDIENTS } from '../data/ingredients.js';

export default function IngredientsSection({ products }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INGREDIENTS.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        `${item.name} ${item.alsoKnownAs} ${item.summary} ${item.skinTypes.join(' ')}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  const relatedProducts = selected
    ? products.filter((p) => (selected.relatedProductIds || []).includes(p.id))
    : [];

  return (
    <section className="section ingredients-section" id="ingredients">
      <div className="section-heading">
        <div>
          <span className="section-kicker">INGREDIENTS ENCYCLOPEDIA</span>
          <h2>Know what’s in your bottle.</h2>
          <p>Plain-language guides to benefits, skin compatibility, and smart pairings.</p>
        </div>
      </div>

      <div className="product-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ingredients (e.g. Niacinamide, SPF)"
            aria-label="Search ingredients"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>

        <div className="filter-pills">
          {INGREDIENT_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              className={category === cat ? 'filter active' : 'filter'}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="ingredients-grid">
        {filtered.map((item) => (
          <button
            type="button"
            className="ingredient-card"
            key={item.id}
            onClick={() => setSelected(item)}
          >
            <span className="ingredient-icon" style={{ background: item.color }}>
              {item.icon}
            </span>
            <div className="ingredient-body">
              <span className="ingredient-meta">
                {item.category} · {item.alsoKnownAs}
              </span>
              <h3>{item.name}</h3>
              <p>{item.summary}</p>
              <span className="ingredient-link">
                View guide <ArrowRight size={14} />
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ingredient-modal-title"
          onClick={() => setSelected(null)}
        >
          <div className="modal-card ingredient-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close ingredient guide"
            >
              <X size={18} />
            </button>
            <div className="ingredient-modal-body">
              <div className="ingredient-modal-head">
                <span className="ingredient-icon large" style={{ background: selected.color }}>
                  {selected.icon}
                </span>
                <div>
                  <span className="section-kicker">
                    {selected.category} · {selected.alsoKnownAs}
                  </span>
                  <h3 id="ingredient-modal-title">{selected.name}</h3>
                </div>
              </div>

              <p className="modal-description">{selected.summary}</p>

              <div className="ingredient-detail-grid">
                <div>
                  <span className="section-kicker">KEY BENEFITS</span>
                  <ul className="benefit-list">
                    {selected.benefits.map((b) => (
                      <li key={b}>
                        <Check size={14} /> {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="section-kicker">SUITABLE SKIN TYPES</span>
                  <div className="tag-list">
                    {selected.skinTypes.map((st) => (
                      <span className="info-tag" key={st}>
                        {st}
                      </span>
                    ))}
                  </div>
                  <span className="section-kicker" style={{ display: 'block', marginTop: 14 }}>
                    COMMON USES
                  </span>
                  <p className="modal-small-copy">{selected.commonUses}</p>
                </div>
              </div>

              <div className="pairing-box">
                <div>
                  <strong>Pairs well with</strong>
                  <p>{selected.pairsWellWith.join(', ')}</p>
                </div>
                <div>
                  <strong><ShieldAlert size={13} /> Use carefully with</strong>
                  <p>{selected.useCarefullyWith.join(', ')}</p>
                </div>
              </div>

              <p className="modal-small-copy">
                <strong>Precaution:</strong> {selected.precautions}
              </p>

              {relatedProducts.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <span className="section-kicker">FOUND IN</span>
                  <div className="related-row">
                    {relatedProducts.map((p) => (
                      <a href="#products" key={p.id} className="related-chip" onClick={() => setSelected(null)}>
                        {p.icon} {p.name} — ${p.price}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
