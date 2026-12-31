import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HERO_SLIDES } from '../data/home.js';
import Photo from './Photo.jsx';

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = HERO_SLIDES[activeIndex];

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      className="hero"
      id="home"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Photo
        key={slide.photoId}
        id={slide.photoId}
        alt={slide.photoAlt}
        className="hero-photo"
        loading="eager"
      />
      <div className="hero-wash" />

      <div className="hero-content" key={slide.id}>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> {slide.eyebrow}
        </span>
        <h1>
          {slide.titleLead}
          <br />
          <em>{slide.titleAccent}</em>
        </h1>
        <p>{slide.description}</p>
        <div className="hero-actions">
          <a className="button button-dark" href={slide.primaryHref}>
            {slide.primaryLabel} <ArrowRight size={17} />
          </a>
          <a className="text-link" href={slide.secondaryHref}>
            {slide.secondaryLabel} <ChevronRight size={16} />
          </a>
        </div>
        <div className="hero-proof">
          <div className="proof-avatars" aria-hidden="true">
            <span>J</span>
            <span>A</span>
            <span>M</span>
          </div>
          <span>Gentle guidance for every kind of skin</span>
        </div>
      </div>

      <div className="hero-note">
        <div className="hero-pager">
          <button type="button" onClick={prevSlide} aria-label="Previous highlight">
            <ChevronLeft size={14} />
          </button>
          <span>
            {slide.id} / 0{HERO_SLIDES.length}
          </span>
          <button type="button" onClick={nextSlide} aria-label="Next highlight">
            <ChevronRight size={14} />
          </button>
        </div>
        <i />
        <span>{slide.note}</span>
      </div>

      <div className="hero-sticker">
        <Sparkles size={17} />
        <span>
          {slide.stickerTop}
          <br />
          {slide.stickerBottom}
        </span>
      </div>
    </section>
  );
}
