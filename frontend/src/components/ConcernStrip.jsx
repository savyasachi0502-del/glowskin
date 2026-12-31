import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CONCERNS } from '../data/concerns.js';

export default function ConcernStrip({ activeConcern, onSelectConcern }) {
  return (
    <section className="concern-strip" id="discover">
      <div>
        <span className="section-kicker">A GOOD PLACE TO START</span>
        <h2>What’s on your mind?</h2>
      </div>
      <div className="concern-list">
        {CONCERNS.map((concern, index) => {
          const isActive = activeConcern === concern.label;
          return (
            <button
              type="button"
              className={`concern ${isActive ? 'active' : ''}`}
              key={concern.label}
              onClick={() => onSelectConcern(concern.label)}
            >
              <span className={`concern-icon concern-${index}`}>{concern.symbol}</span>
              <span className="concern-copy">
                <strong>{concern.label}</strong>
                <small>{concern.description}</small>
              </span>
              <ArrowRight size={14} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
