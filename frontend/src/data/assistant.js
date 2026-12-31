export const INITIAL_CHAT = [
  {
    from: 'assistant',
    text: 'Hi! I’m your GlowSkin companion. Ask me about ingredients, AM/PM routines, dryness, breakouts, or where to begin.',
  },
];

export const ASSISTANT_SUGGESTIONS = [
  {
    label: 'A routine for dry skin?',
    prompt: 'What is a gentle routine for dry skin?',
  },
  {
    label: 'What does niacinamide do?',
    prompt: 'What does niacinamide do?',
  },
  {
    label: 'How do I layer products?',
    prompt: 'How should I layer products?',
  },
  {
    label: 'Tips for oily or acne-prone skin?',
    prompt: 'What helps with oily or acne-prone skin?',
  },
];

export function getAssistantReply(question) {
  const text = question.toLowerCase();

  if (text.includes('niacinamide') || text.includes('b3')) {
    return 'Niacinamide (vitamin B3) helps support the skin barrier, soften the look of excess shine, and gradually improve uneven tone. Start with a gentle 5–10% serum once a day and patch test first.';
  }
  if (text.includes('dry') || text.includes('hydrate') || text.includes('tight') || text.includes('flak')) {
    return 'For dry-feeling skin, keep your cleanse gentle and non-foaming, apply a hydrating serum or moisturizer to slightly damp skin, and seal in with SPF every morning. Fragrance-free formulas are often the most comfortable.';
  }
  if (text.includes('oily') || text.includes('acne') || text.includes('breakout') || text.includes('shine') || text.includes('pimple')) {
    return 'For oily or breakout-prone skin, avoid harsh scrubbing. Use a gentle cleanser twice daily, try a lightweight niacinamide serum, follow with a non-heavy moisturizer, and keep up daily SPF. For persistent or painful acne, a dermatologist can tailor a plan.';
  }
  if (text.includes('layer') || text.includes('order') || text.includes('routine')) {
    return 'Layer from thinnest to thickest: 1) gentle cleanser, 2) lightweight serum or treatment, 3) moisturizer, and 4) broad-spectrum SPF in the morning. Skip SPF in the evening and keep steps simple.';
  }
  if (text.includes('spf') || text.includes('sunscreen') || text.includes('sun') || text.includes('dark spot')) {
    return 'Daily broad-spectrum SPF 30 or higher is the most reliable step for protecting your skin barrier and preventing dark spots from deepening. Apply it as your final morning step and reapply as directed on the label.';
  }
  if (text.includes('sensitive') || text.includes('red') || text.includes('irritat')) {
    return 'If your skin feels easily sensitized, pause strong actives and stick to a gentle cleanser, a barrier-supporting moisturizer, and daily sunscreen. Always patch test one new product at a time.';
  }
  if (text.includes('vitamin c') || text.includes('retinol') || text.includes('exfoli')) {
    return 'Introduce active ingredients like vitamin C, exfoliants, or retinoids slowly—start 2–3 times a week and pair with a comforting moisturizer and daily SPF. Stop if stinging persists.';
  }
  return 'A gentle place to start is cleanser, moisturizer, and daily broad-spectrum SPF. Introduce one new product at a time and patch test first. For persistent or painful concerns, a qualified dermatologist can give you personal advice.';
}
