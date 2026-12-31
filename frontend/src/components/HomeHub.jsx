import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Droplets,
  Heart,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { DAILY_TIPS } from '../data/home.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return { text: 'Good morning', timeKey: 'morning' };
  if (hour < 18) return { text: 'Good afternoon', timeKey: 'morning' };
  return { text: 'Good evening', timeKey: 'evening' };
}

export default function HomeHub({
  routines,
  completedSteps,
  onToggleStep,
  savedCount,
  skinProfile,
  waterGlasses,
  onUpdateWater,
  onOpenSavedProducts,
  onOpenRoutinePeriod,
}) {
  const greeting = useMemo(() => getGreeting(), []);
  const [tipIndex, setTipIndex] = useState(0);
  const activePeriod = greeting.timeKey;
  const todaysSteps = routines[activePeriod] || [];
  const doneCount = todaysSteps.filter((step) => completedSteps[step.id]).length;
  const progressPct = todaysSteps.length > 0 ? Math.round((doneCount / todaysSteps.length) * 100) : 0;
  const currentTip = DAILY_TIPS[tipIndex];

  return (
    <section className="section home-hub" id="home-hub">
      <div className="hub-header">
        <div>
          <span className="section-kicker">YOUR PERSONAL HOME</span>
          <h2>
            {greeting.text}. <em>Ready to glow?</em>
          </h2>
          <p>
            Everything you need for today—your daily ritual, skin profile, hydration tracker, saved
            favorites, and barrier notes.
          </p>
        </div>
        <div className="hub-quick-links">
          <a href="#analysis" className="quick-chip">
            <Sparkles size={14} /> Skin quiz
          </a>
          <a href="#routine" className="quick-chip" onClick={() => onOpenRoutinePeriod(activePeriod)}>
            {activePeriod === 'morning' ? <Sun size={14} /> : <Moon size={14} />}
            Edit {activePeriod}
          </a>
          <button type="button" className="quick-chip" onClick={onOpenSavedProducts}>
            <Heart size={14} /> Saved ({savedCount})
          </button>
        </div>
      </div>

      <div className="hub-grid">
        <div className="hub-card hub-ritual">
          <div className="hub-card-top">
            <span className="hub-card-label">
              {activePeriod === 'morning' ? <Sun size={15} /> : <Moon size={15} />}
              Today’s {activePeriod} ritual
            </span>
            <span className="hub-pill">
              {doneCount}/{todaysSteps.length} done
            </span>
          </div>

          <div className="hub-progress-track" aria-label={`${progressPct}% complete`}>
            <i style={{ width: `${progressPct}%` }} />
          </div>

          <div className="hub-checklist">
            {todaysSteps.length === 0 ? (
              <p className="hub-empty">No steps yet. Add your first essential in My Routine.</p>
            ) : (
              todaysSteps.map((step, index) => {
                const isDone = Boolean(completedSteps[step.id]);
                return (
                  <button
                    type="button"
                    key={step.id}
                    className={`hub-step ${isDone ? 'done' : ''}`}
                    onClick={() => onToggleStep(step.id)}
                  >
                    <span className="hub-checkbox">
                      {isDone ? <Check size={13} strokeWidth={2.6} /> : `0${index + 1}`}
                    </span>
                    <span className="hub-step-text">
                      <strong>{step.name}</strong>
                      <small>{step.subtitle}</small>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <a href="#routine" className="text-link hub-card-link">
            Customize full routine <ArrowRight size={15} />
          </a>
        </div>

        <div className="hub-side">
          <div className="hub-stats-row">
            <a href="#analysis" className="hub-card hub-stat-card">
              <span className="hub-card-label">
                <Sparkles size={14} /> Skin profile
              </span>
              <strong>{skinProfile ? skinProfile.shortLabel : 'Not set yet'}</strong>
              <small>
                {skinProfile
                  ? `Focus: ${skinProfile.focus}`
                  : 'Take the 1-minute check-in →'}
              </small>
            </a>

            <div className="hub-card hub-hydration-card">
              <span className="hub-card-label">
                <Droplets size={14} /> Hydration
              </span>
              <div className="hydration-row">
                <strong>{waterGlasses} / 8</strong>
                <div className="hydration-controls">
                  <button
                    type="button"
                    aria-label="Remove water glass"
                    onClick={() => onUpdateWater(Math.max(0, waterGlasses - 1))}
                  >
                    <Minus size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Add water glass"
                    onClick={() => onUpdateWater(Math.min(12, waterGlasses + 1))}
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <small>Glasses of water today</small>
            </div>
          </div>

          <div className="hub-card hub-tip-card">
            <div className="hub-card-top">
              <span className="hub-card-label">
                <BookOpen size={14} /> {currentTip.tag}
              </span>
              <button
                type="button"
                className="hub-refresh"
                onClick={() => setTipIndex((prev) => (prev + 1) % DAILY_TIPS.length)}
                aria-label="Show next daily tip"
              >
                <RefreshCw size={14} /> Next tip
              </button>
            </div>
            <h3>{currentTip.title}</h3>
            <p>{currentTip.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
