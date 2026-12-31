import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  GitCompare,
  Heart,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, SKIN_TYPES } from '../data/products.js';
import { resolveMediaUrl } from '../services/api.js';

export default function ProductCatalog({
  products,
  savedIds,
  onToggleSaved,
  category,
  onCategoryChange,
  activeConcern,
  onClearConcern,
  onAddToRoutine,
  onAddReview,
  onTrackExpiry,
}) {
  const [query, setQuery] = useState('');
  const [skinFilter, setSkinFilter] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId],
  );

  useEffect(() => {
    if (!selectedProduct && !compareOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedProductId(null);
        setCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compareOpen, selectedProduct]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        category === 'All' ||
        (category === 'Saved' ? savedIds.includes(product.id) : product.type === category);
      const matchesConcern = !activeConcern || product.concerns.includes(activeConcern);
      const matchesSkin =
        skinFilter === 'All' ||
        (product.skinTypes || []).includes('All') ||
        (product.skinTypes || []).includes(skinFilter);
      const matchesQuery =
        !q ||
        `${product.name} ${product.brand} ${product.skin} ${product.note} ${(product.ingredients || []).join(' ')}`
          .toLowerCase()
          .includes(q);
      return matchesCategory && matchesConcern && matchesSkin && matchesQuery;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    return list;
  }, [activeConcern, category, products, query, savedIds, skinFilter, sortBy]);

  const compareProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [compareIds, products],
  );

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const clearFilters = () => {
    setQuery('');
    setSkinFilter('All');
    setSortBy('featured');
    onCategoryChange('All');
    onClearConcern();
  };

  const submitReview = (event) => {
    event.preventDefault();
    if (!selectedProduct || !reviewText.trim()) return;
    onAddReview(selectedProduct.id, {
      author: reviewAuthor.trim() || 'Guest',
      rating: Number(reviewRating),
      text: reviewText.trim(),
    });
    setReviewAuthor('');
    setReviewRating(5);
    setReviewText('');
  };

  const relatedProducts = selectedProduct
    ? products
        .filter((p) => p.id !== selectedProduct.id && (p.type === selectedProduct.type || p.concerns.some((c) => selectedProduct.concerns.includes(c))))
        .slice(0, 2)
    : [];

  return (
    <section className="section products-section" id="products">
      <div className="section-heading">
        <div>
          <span className="section-kicker">THE GOOD STUFF</span>
          <h2>Find your next favorite.</h2>
          <p>Search, filter by skin type, compare side-by-side, and read community notes.</p>
        </div>
        <button type="button" onClick={clearFilters} className="text-link link-button">
          View all products <ArrowRight size={16} />
        </button>
      </div>

      <div className="product-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, ingredients, or brands"
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>

        <div className="toolbar-selects">
          <select
            className="select-control"
            value={skinFilter}
            onChange={(e) => setSkinFilter(e.target.value)}
            aria-label="Filter by skin type"
          >
            {SKIN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? 'All skin types' : `${type} skin`}
              </option>
            ))}
          </select>

          <select
            className="select-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="filter-pills" role="tablist" aria-label="Product categories" style={{ marginBottom: 18 }}>
        {PRODUCT_CATEGORIES.map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={category === item}
            className={category === item ? 'filter active' : 'filter'}
            key={item}
            onClick={() => onCategoryChange(item)}
          >
            {item === 'Saved' ? `Saved (${savedIds.length})` : item}
          </button>
        ))}
      </div>

      {(activeConcern || compareIds.length > 0) && (
        <div className="filter-status-row">
          {activeConcern && (
            <div className="active-filter-bar">
              <span>
                Concern: <strong>{activeConcern}</strong>
              </span>
              <button type="button" onClick={onClearConcern}>
                Clear <X size={13} />
              </button>
            </div>
          )}

          {compareIds.length > 0 && (
            <div className="compare-bar">
              <span>
                <GitCompare size={14} /> {compareIds.length}/3 selected to compare
              </span>
              <button type="button" className="compare-open-btn" onClick={() => setCompareOpen(true)}>
                Compare now
              </button>
              <button type="button" className="compare-clear-btn" onClick={() => setCompareIds([])}>
                Clear
              </button>
            </div>
          )}
        </div>
      )}

      <div className="product-grid">
        {filtered.map((product) => {
          const isSaved = savedIds.includes(product.id);
          const isCompared = compareIds.includes(product.id);
          return (
            <article className="product-card" key={product.id}>
              <div
                className="product-visual"
                style={{ background: product.color }}
                onClick={() => setSelectedProductId(product.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProductId(product.id);
                  }
                }}
              >
                {product.imageUrl ? (
                  <img
                    src={resolveMediaUrl(product.imageUrl)}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span className="product-emoji">{product.icon}</span>
                )}
                <button
                  type="button"
                  aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                  className={`heart ${isSaved ? 'saved' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSaved(product.id, product.name);
                  }}
                >
                  <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
                <span className="product-type">{product.type}</span>
              </div>
              <div className="product-info">
                <span className="product-brand">{product.brand}</span>
                <h3>
                  <button
                    type="button"
                    className="card-title-btn"
                    onClick={() => setSelectedProductId(product.id)}
                  >
                    {product.name}
                  </button>
                </h3>
                <p>{product.note}</p>
                <div className="product-bottom">
                  <strong>${product.price}.00</strong>
                  <span className="rating">★ {Number(product.rating).toFixed(1)}</span>
                </div>
                <div className="product-card-actions">
                  <button
                    type="button"
                    className={`mini-btn ${isCompared ? 'active-compare' : ''}`}
                    onClick={() => toggleCompare(product.id)}
                  >
                    <GitCompare size={12} /> {isCompared ? 'Added' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    className="mini-btn primary"
                    onClick={() => onAddToRoutine(product, 'morning')}
                  >
                    <Plus size={13} /> Add AM
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-message">
          <p>No matches yet. Try clearing your filters or searching something else.</p>
          <button type="button" className="button button-dark" onClick={clearFilters}>
            Reset filters
          </button>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setSelectedProductId(null)}
        >
          <div className="modal-card product-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedProductId(null)}
              aria-label="Close product details"
            >
              <X size={18} />
            </button>

            <div className="product-modal-visual" style={{ background: selectedProduct.color }}>
              {selectedProduct.imageUrl ? (
                <img
                  src={resolveMediaUrl(selectedProduct.imageUrl)}
                  alt={selectedProduct.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span className="product-emoji">{selectedProduct.icon}</span>
              )}
              <span className="product-type">{selectedProduct.type}</span>
            </div>

            <div className="product-modal-body">
              <span className="product-brand">
                {selectedProduct.brand} · {selectedProduct.skin}
              </span>
              <h3 id="product-modal-title">{selectedProduct.name}</h3>
              <div className="modal-price-row">
                <strong>${selectedProduct.price}.00</strong>
                <span className="rating">★ {Number(selectedProduct.rating).toFixed(1)} rating</span>
                {selectedProduct.paoMonths && (
                  <span className="pao-badge">PAO: {selectedProduct.paoMonths}M</span>
                )}
              </div>
              <p className="modal-description">{selectedProduct.description}</p>

              <div className="modal-meta-block">
                <span className="section-kicker">KEY INGREDIENTS</span>
                <div className="tag-list">
                  {(selectedProduct.ingredients || []).map((ing) => (
                    <span className="info-tag" key={ing}>
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProduct.usage && (
                <div className="modal-meta-block">
                  <span className="section-kicker">HOW TO USE</span>
                  <p className="modal-small-copy">{selectedProduct.usage}</p>
                </div>
              )}

              {selectedProduct.precautions && (
                <div className="modal-meta-block">
                  <span className="section-kicker">PRECAUTIONS</span>
                  <p className="modal-small-copy">{selectedProduct.precautions}</p>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="button button-dark"
                  onClick={() => {
                    onAddToRoutine(selectedProduct, 'morning');
                  }}
                >
                  <Plus size={15} /> Add AM
                </button>
                <button
                  type="button"
                  className="button button-soft"
                  onClick={() => {
                    onAddToRoutine(selectedProduct, 'evening');
                  }}
                >
                  Add PM
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => onToggleSaved(selectedProduct.id, selectedProduct.name)}
                >
                  {savedIds.includes(selectedProduct.id) ? (
                    <>
                      <Check size={15} /> Saved
                    </>
                  ) : (
                    <>
                      <Heart size={15} /> Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => onTrackExpiry(selectedProduct)}
                >
                  Log opened date
                </button>
                {selectedProduct.buyUrl && (
                  <a
                    href={selectedProduct.buyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button button-outline"
                  >
                    Buy now <ExternalLink size={13} />
                  </a>
                )}
              </div>

              {relatedProducts.length > 0 && (
                <div className="modal-meta-block" style={{ marginTop: 20 }}>
                  <span className="section-kicker">RELATED PRODUCTS</span>
                  <div className="related-row">
                    {relatedProducts.map((rel) => (
                      <button
                        type="button"
                        key={rel.id}
                        className="related-chip"
                        onClick={() => setSelectedProductId(rel.id)}
                      >
                        {rel.icon} {rel.name} (${rel.price})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="reviews-box">
                <span className="section-kicker">
                  COMMUNITY REVIEWS ({(selectedProduct.reviews || []).filter((r) => r.approved !== false).length})
                </span>
                <div className="reviews-list">
                  {(selectedProduct.reviews || []).filter((r) => r.approved !== false).length === 0 ? (
                    <p className="modal-small-copy">No reviews yet. Be the first to share your thoughts!</p>
                  ) : (
                    (selectedProduct.reviews || [])
                      .filter((r) => r.approved !== false)
                      .map((rev) => (
                        <div className="review-item" key={rev.id}>
                          <div className="review-top">
                            <strong>{rev.author}</strong>
                            <span className="rating">
                              {'★'.repeat(rev.rating)}
                            </span>
                          </div>
                          <p>{rev.text}</p>
                        </div>
                      ))
                  )}
                </div>

                <form className="review-form" onSubmit={submitReview}>
                  <input
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Your name"
                    aria-label="Reviewer name"
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                    aria-label="Star rating"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                    <option value={2}>2 ★</option>
                    <option value={1}>1 ★</option>
                  </select>
                  <input
                    className="review-text-input"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Write a quick review..."
                    aria-label="Review comment"
                  />
                  <button type="submit" className="button button-dark">
                    <Star size={14} /> Post
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-side Compare Modal */}
      {compareOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          onClick={() => setCompareOpen(false)}
        >
          <div className="modal-card compare-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setCompareOpen(false)}
              aria-label="Close comparison"
            >
              <X size={18} />
            </button>
            <div className="compare-modal-body">
              <span className="section-kicker">SIDE-BY-SIDE COMPARISON</span>
              <h3 id="compare-modal-title">Compare your picks</h3>
              <div className="compare-table-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Detail</th>
                      {compareProducts.map((item) => (
                        <th key={item.id}>
                          {item.icon} {item.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Brand</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}>{item.brand}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Category</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}>{item.type}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Price</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}><strong>${item.price}.00</strong></td>
                      ))}
                    </tr>
                    <tr>
                      <td>Rating</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}>★ {Number(item.rating).toFixed(1)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Skin Types</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}>{item.skin}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Ingredients</td>
                      {compareProducts.map((item) => (
                        <td key={item.id}>{(item.ingredients || []).join(', ')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Best Time</td>
                      {compareProducts.map((item) => (
                        <td key={item.id} style={{ textTransform: 'capitalize' }}>
                          {item.timeOfDay}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
