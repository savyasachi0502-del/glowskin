import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Moon,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import { EXTRA_STEPS } from '../data/routine.js';

export default function RoutineBuilder({
  period,
  onPeriodChange,
  routines,
  completedSteps,
  onToggleStep,
  onAddStep,
  onRemoveStep,
  onMoveStep,
  onSaveRoutine,
}) {
  const [customStep, setCustomStep] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const steps = routines[period] || [];
  const completedCount = steps.filter((step) => completedSteps[step.id]).length;

  const handleCustomSubmit = (event) => {
    event.preventDefault();
    const cleaned = customStep.trim();
    if (!cleaned) return;
    onAddStep(period, { name: cleaned, subtitle: 'Personal step' });
    setCustomStep('');
  };

  const handleSave = () => {
    onSaveRoutine(period);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2200);
  };

  return (
    <section className="section routine-section" id="routine">
      <div className="section-heading">
        <div>
          <span className="section-kicker">YOUR DAILY RITUAL</span>
          <h2>A routine, made yours.</h2>
          <p>
            Keep the essentials close. {completedCount}/{steps.length} {period} steps checked off
            today.
          </p>
        </div>
        <div className="routine-tabs" role="tablist" aria-label="Routine time of day">
          <button
            type="button"
            role="tab"
            aria-selected={period === 'morning'}
            className={period === 'morning' ? 'selected' : ''}
            onClick={() => onPeriodChange('morning')}
          >
            <Sun size={15} /> Morning
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={period === 'evening'}
            className={period === 'evening' ? 'selected' : ''}
            onClick={() => onPeriodChange('evening')}
          >
            <Moon size={15} /> Evening
          </button>
        </div>
      </div>

      <div className="routine-layout">
        <div className="routine-list-wrap">
          <div className="routine-list">
            {steps.length === 0 ? (
              <p className="routine-empty">
                Your {period} routine is empty. Add a step below to start fresh.
              </p>
            ) : (
              steps.map((step, index) => {
                const isDone = Boolean(completedSteps[step.id]);
                return (
                  <div className={`routine-item ${isDone ? 'completed' : ''}`} key={step.id}>
                    <button
                      type="button"
                      className={`step-check ${isDone ? 'checked' : ''}`}
                      onClick={() => onToggleStep(step.id)}
                      aria-label={isDone ? `Mark ${step.name} undone` : `Mark ${step.name} done`}
                    >
                      {isDone ? <Check size={14} strokeWidth={2.5} /> : `0${index + 1}`}
                    </button>

                    <span className="routine-product">
                      <strong>{step.name}</strong>
                      <small>{step.subtitle}</small>
                    </span>

                    <div className="routine-item-actions">
                      <button
                        type="button"
                        aria-label={`Move ${step.name} up`}
                        disabled={index === 0}
                        onClick={() => onMoveStep(period, index, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${step.name} down`}
                        disabled={index === steps.length - 1}
                        onClick={() => onMoveStep(period, index, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        className="remove-btn"
                        aria-label={`Remove ${step.name}`}
                        onClick={() => onRemoveStep(period, step.id)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form className="custom-step-form" onSubmit={handleCustomSubmit}>
            <input
              value={customStep}
              onChange={(e) => setCustomStep(e.target.value)}
              placeholder={`Add a custom ${period} step (e.g. Lip balm)`}
              aria-label="Custom routine step"
            />
            <button type="submit" className="add-step-submit">
              <Plus size={15} /> Add
            </button>
          </form>

          <div className="quick-add-row">
            <span>Quick add:</span>
            {EXTRA_STEPS.map((extra) => (
              <button
                type="button"
                className="add-step-chip"
                key={extra.name}
                onClick={() => onAddStep(period, extra)}
              >
                <Plus size={12} /> {extra.name}
              </button>
            ))}
          </div>
        </div>

        <div className="routine-aside">
          <span className="section-kicker">
            {period === 'morning' ? 'MORNING FOCUS' : 'EVENING FOCUS'}
          </span>
          <h3>
            {period === 'morning' ? (
              <>
                Protect gently.
                <br />
                <em>Start steady.</em>
              </>
            ) : (
              <>
                Unwind softly.
                <br />
                <em>Restore overnight.</em>
              </>
            )}
          </h3>
          <p>
            {period === 'morning'
              ? 'Consistency matters more than a crowded shelf. Cleanse lightly, hydrate, and finish with broad-spectrum SPF.'
              : 'Skip the sunscreen at night. Gently wash away the day and focus on calm, barrier-supporting moisture.'}
          </p>
          <button type="button" className="button button-dark" onClick={handleSave}>
            {justSaved ? (
              <>
                <Check size={16} /> Routine saved
              </>
            ) : (
              <>
                Save my routine <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
