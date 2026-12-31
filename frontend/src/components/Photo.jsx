import React from 'react';

export default function Photo({ id, alt = '', className = '', loading = 'lazy' }) {
  return (
    <img
      className={className}
      src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`}
      alt={alt}
      loading={loading}
    />
  );
}
