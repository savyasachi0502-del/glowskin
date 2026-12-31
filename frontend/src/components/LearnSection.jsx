import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, Share2, X } from 'lucide-react';
import { ARTICLE_CATEGORIES } from '../data/articles.js';
import { resolveMediaUrl } from '../services/api.js';
import Photo from './Photo.jsx';

export default function LearnSection({
  articles,
  bookmarkedIds,
  onToggleBookmark,
  onShareArticle,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState(null);

  useEffect(() => {
    if (!activeArticle) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat = category === 'All' || article.tag === category;
      const matchesQuery =
        !q || `${article.title} ${article.tag} ${article.summary}`.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [articles, category, query]);

  return (
    <section className="learn-section" id="learn">
      <div className="section-heading">
        <div>
          <span className="section-kicker">THE SKIN NOTES</span>
          <h2>A little more know-how.</h2>
          <p>Search skincare guides, bookmark favorites, and share tips with friends.</p>
        </div>
        {articles.length > 0 && (
          <button
            type="button"
            className="text-link link-button"
            onClick={() => setActiveArticle(articles[0])}
          >
            Read featured <ArrowRight size={16} />
          </button>
        )}
      </div>

      <div className="product-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles or topics"
            aria-label="Search articles"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>

        <div className="filter-pills">
          {ARTICLE_CATEGORIES.map((cat) => (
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

      <div className="article-grid">
        {filtered.map((article, index) => {
          const isSaved = bookmarkedIds.includes(article.id);
          return (
            <article
              className={`article-card article-${index === 0 ? 0 : 1}`}
              key={article.id}
              onClick={() => setActiveArticle(article)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveArticle(article);
                }
              }}
            >
              <button
                type="button"
                className={`article-bookmark ${isSaved ? 'saved' : ''}`}
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(article.id, article.title);
                }}
              >
                <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              {article.imageUrl ? (
                <img src={resolveMediaUrl(article.imageUrl)} alt={article.imageAlt || article.title} className="article-image" />
              ) : (
                <Photo id={article.image} alt={article.imageAlt} className="article-image" />
              )}
              <div className="article-meta">
                <span>{article.tag}</span>
                <span>{article.time}</span>
              </div>
              <h3>{article.title}</h3>
              <p className="article-summary">{article.summary}</p>
              <span aria-hidden="true" className="article-arrow">
                <ArrowRight size={18} />
              </span>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-message">
          <p>No articles match your search yet.</p>
        </div>
      )}

      {activeArticle && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div className="modal-card article-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setActiveArticle(null)}
              aria-label="Close article"
            >
              <X size={18} />
            </button>
            {activeArticle.imageUrl ? (
              <img
                src={resolveMediaUrl(activeArticle.imageUrl)}
                alt={activeArticle.imageAlt || activeArticle.title}
                className="article-modal-image"
              />
            ) : (
              <Photo
                id={activeArticle.image}
                alt={activeArticle.imageAlt}
                className="article-modal-image"
              />
            )}
            <div className="article-modal-body">
              <div className="article-meta">
                <span>{activeArticle.tag}</span>
                <span>{activeArticle.time}</span>
              </div>
              <h3 id="article-modal-title">{activeArticle.title}</h3>
              {(activeArticle.body || []).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <div className="modal-actions" style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="button button-dark"
                  onClick={() => setActiveArticle(null)}
                >
                  Done reading
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => onToggleBookmark(activeArticle.id, activeArticle.title)}
                >
                  <Bookmark
                    size={14}
                    fill={bookmarkedIds.includes(activeArticle.id) ? 'currentColor' : 'none'}
                  />
                  {bookmarkedIds.includes(activeArticle.id) ? 'Bookmarked' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => onShareArticle(activeArticle)}
                >
                  <Share2 size={14} /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
