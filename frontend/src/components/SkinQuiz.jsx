import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz.js';

function buildProfile(answers) {
  const feel = answers[0] || '';
  const sensitivity = answers[1] || 'Sometimes';
  const focus = answers[2] || 'Dryness';
  const goal = answers[3] || 'A simple routine';

  let headline = 'Balanced, with your own needs';
  let shortLabel = 'Normal';
  let tip =
    'Keep the basics gentle: cleanse, moisturize, and use broad-spectrum SPF each morning. Add targeted products slowly.';
  let recommendedIds = ['cleanser-cerave', 'moisturizer-ordinary', 'sunscreen-neutrogena'];

  if (feel.includes('Shiny')) {
    headline = 'Combination leaning oily';
    shortLabel = 'Oily';
    tip =
      'Lean into gentle cleansing, lightweight hydration, and a balancing niacinamide serum. Finish every morning with non-heavy SPF.';
    recommendedIds = ['cleanser-cerave', 'serum-minimalist', 'sunscreen-neutrogena'];
  } else if (feel.includes('Dry')) {
    headline = 'Dry and looking for comfort';
    shortLabel = 'Dry';
    tip =
      'Focus on barrier-friendly hydration: a non-foaming cleanser, comforting moisturizer applied to damp skin, and daily SPF.';
    recommendedIds = ['cleanser-cerave', 'moisturizer-ordinary', 'sunscreen-neutrogena'];
  } else if (feel.includes('both')) {
    headline = 'Combination with mixed needs';
    shortLabel = 'Combination';
    tip =
      'Keep your base simple and layer lightly—gentle cleanser, targeted niacinamide where shiny, moisturizer where dry, and daily SPF.';
    recommendedIds = ['cleanser-cerave', 'serum-minimalist', 'moisturizer-ordinary'];
  }

  if (sensitivity === 'Often') {
    tip = `${tip} Since your skin feels sensitive often, patch test everything and introduce just one product at a time.`;
  }

  return {
    headline,
    shortLabel,
    sensitivity,
    focus,
    goal,
    tip,
    recommendedIds,
    date: new Date().toLocaleDateString(),
  };
}

export default function SkinQuiz({ products, skinProfile, onSaveProfile, onApplyToRoutine }) {
  const [step, setStep] = useState(skinProfile ? QUIZ_QUESTIONS.length : 0);
  const [answers, setAnswers] = useState([]);

  const answerQuiz = (value) => {
    const nextAnswers = [...answers, value];
    setAnswers(nextAnswers);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep === QUIZ_QUESTIONS.length) {
      onSaveProfile(buildProfile(nextAnswers));
    }
  };

  const goBack = () => {
    if (step === 0) return;
    setStep(step - 1);
    setAnswers((prev) => prev.slice(0, -1));
  };

  const resetQuiz = () => {
    setStep(0);
    setAnswers([]);
    onSaveProfile(null);
  };

  const profile = skinProfile || (answers.length === QUIZ_QUESTIONS.length ? buildProfile(answers) : null);
  const recommendedProducts = profile
    ? products.filter((p) => profile.recommendedIds.includes(p.id))
    : [];

  return (
    <section className="analysis-section" id="analysis">
      <div className="analysis-copy">
        <span className="section-kicker">A LITTLE ABOUT YOU</span>
        <h2>
          Better care starts
          <br />
          with <em>your skin.</em>
        </h2>
        <p>
          A few thoughtful questions can help you understand your skin type, goals, and build a
          routine that feels right. Saved to your analysis history automatically.
        </p>
        <div className="analysis-points">
          <span>
            <Check size={15} /> Takes about a minute
          </span>
          <span>
            <Check size={15} /> Saved in your dashboard
          </span>
        </div>
      </div>

      <div className="quiz-card">
        {step < QUIZ_QUESTIONS.length ? (
          <>
            <div className="quiz-top">
              <span>YOUR SKIN PROFILE</span>
              <span>
                {step + 1} / {QUIZ_QUESTIONS.length}
              </span>
            </div>
            <div className="progress">
              <i style={{ width: `${((step + 1) / QUIZ_QUESTIONS.length) * 100}%` }} />
            </div>
            <h3>{QUIZ_QUESTIONS[step].prompt}</h3>
            <div className="quiz-options">
              {QUIZ_QUESTIONS[step].options.map((option) => (
                <button type="button" key={option} onClick={() => answerQuiz(option)}>
                  {option}
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" className="quiz-back" onClick={goBack}>
                <ArrowLeft size={14} /> Previous question
              </button>
            )}
          </>
        ) : (
          profile && (
            <>
              <span className="result-icon">
                <Sparkles size={22} />
              </span>
              <span className="quiz-top">YOUR STARTING PROFILE</span>
              <h3>{profile.headline}</h3>
              <div className="quiz-summary-tags">
                <span>Focus: {profile.focus}</span>
                <span>Goal: {profile.goal || 'Simple routine'}</span>
                <span>Sensitivity: {profile.sensitivity}</span>
              </div>
              <p>{profile.tip}</p>

              <div className="quiz-recs">
                <span className="quiz-recs-label">SUGGESTED ESSENTIALS</span>
                <div className="quiz-recs-list">
                  {recommendedProducts.map((item) => (
                    <span key={item.id} className="quiz-rec-chip">
                      {item.icon} {item.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="quiz-result-actions">
                <button
                  type="button"
                  className="button button-dark"
                  onClick={() => onApplyToRoutine(recommendedProducts)}
                >
                  Apply to my routine <ArrowRight size={16} />
                </button>
                <button type="button" className="text-link link-button" onClick={resetQuiz}>
                  Retake check-in
                </button>
              </div>
            </>
          )
        )}
      </div>
    </section>
  );
}
