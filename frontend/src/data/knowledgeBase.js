// GlowSkin AI — Complete Structured Skincare Knowledge Base
// Educational information only; never medical diagnosis or treatment.

export const TRUSTED_SOURCES = [
  { name: 'American Academy of Dermatology', url: 'https://www.aad.org/' },
  { name: 'DermNet', url: 'https://dermnetnz.org/' },
  { name: 'NHS', url: 'https://www.nhs.uk/' },
  { name: 'US FDA', url: 'https://www.fda.gov/' },
  { name: 'MedlinePlus', url: 'https://medlineplus.gov/' },
  { name: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/' },
  { name: 'Mayo Clinic', url: 'https://www.mayoclinic.org/' },
  { name: 'IADVL', url: 'https://iadvl.org/' },
];

export const AI_SUGGESTIONS = [
  { label: 'Can I mix niacinamide & vitamin C?', prompt: 'Can I use niacinamide and vitamin C together?' },
  { label: 'Dry vs dehydrated skin?', prompt: 'What is the difference between dry and dehydrated skin?' },
  { label: 'How much sunscreen?', prompt: 'How much sunscreen should I apply and when should I reapply?' },
  { label: 'Build a night routine', prompt: 'How do I build a night routine?' },
  { label: 'Care for dark spots?', prompt: 'How can I care for dark spots and hyperpigmentation?' },
  { label: 'Skincare myths?', prompt: 'Tell me common skincare myths and facts' },
];

const EMERGENCY_TERMS = [
  'difficulty breathing',
  'cant breathe',
  "can't breathe",
  'trouble breathing',
  'throat swelling',
  'face swelling',
  'facial swelling',
  'lip swelling',
  'anaphylaxis',
  'severe allergic reaction',
];

const MEDICAL_CONDITIONS = [
  'rosacea',
  'eczema',
  'psoriasis',
  'contact dermatitis',
  'seborrheic dermatitis',
  'fungal',
  'bacterial infection',
  'skin infection',
  'changing mole',
  'sudden mole',
  'severe rash',
  'persistent rash',
  'cystic acne',
  'severe acne',
  'painful acne',
  'acne scar',
];

const PREGNANCY_TERMS = ['pregnant', 'pregnancy', 'breastfeeding', 'expecting'];
const RETINOID_TERMS = ['retinol', 'retinoid', 'adapalene', 'tretinoin'];

export const KNOWLEDGE_ENTRIES = [
  // Biology & Basics
  {
    id: 'skin-layers',
    category: 'Skin Biology',
    title: 'Three Main Layers of Skin',
    keywords: ['layer', 'epidermis', 'dermis', 'hypodermis', 'biology', 'structure', 'anatomy', 'collagen', 'elastin', 'melanin', 'sebum', 'pores'],
    answer:
      'Your skin has three main layers:\n1. Epidermis — the outer protective layer that holds the skin barrier and melanin.\n2. Dermis — the middle layer with collagen, elastin, nerves, and blood vessels.\n3. Hypodermis — the deep fatty layer providing insulation and cushioning.\n\nKey terms: sebum (natural oil), collagen (structure), elastin (bounce), melanin (pigment), and skin barrier (locks in moisture).',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'skin-barrier',
    category: 'Barrier Care',
    title: 'What Is a Skin Barrier?',
    keywords: ['skin barrier', 'barrier damage', 'broken barrier', 'stinging', 'burning', 'itching', 'flaking', 'redness', 'irritation'],
    answer:
      'Your skin barrier is the outer protective shield that retains moisture and blocks irritants.\n\nCommon signs of stress: burning, stinging, redness, dryness, flaking, or itching.\n\nHow to support it:\n1. Switch to a gentle, fragrance-free cleanser.\n2. Pause strong actives or scrubs.\n3. Use barrier-supporting ingredients: ceramides, glycerin, panthenol, hyaluronic acid, squalane, or petrolatum.\n4. Finish every morning with broad-spectrum SPF 30+.',
    source: TRUSTED_SOURCES[1],
  },
  // Skin Types
  {
    id: 'oily-skin',
    category: 'Skin Types',
    title: 'Oily Skin Care',
    keywords: ['oily', 'shiny', 'excess oil', 'greasy', 'sebum', 'non-comedogenic', 'enlarged pores', 'moisturizer for oily'],
    answer:
      'Oily skin produces excess sebum, often looks shiny, and can have more visible or clogged pores.\n\nYes—oily skin still needs moisturizer! Skipping it can leave skin dehydrated.\n\nSimple routine:\n1. Gentle, non-stripping cleanser.\n2. Optional niacinamide serum to balance surface shine.\n3. Lightweight, non-comedogenic moisturizer.\n4. Daily broad-spectrum SPF 30+.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'dry-vs-dehydrated',
    category: 'Skin Types',
    title: 'Dry vs Dehydrated Skin',
    keywords: ['dry skin', 'dehydrated', 'dehydration', 'tight', 'flaking', 'rough texture', 'difference between dry and dehydrated'],
    answer:
      'Dry skin is a skin type with reduced natural surface oil (feels tight, rough, or flaky). Dehydrated skin is a condition—lack of water in the outer layer—so even oily skin can be dehydrated!\n\nGeneral care for dry/dehydrated skin:\n1. Gentle, non-foaming cleanser.\n2. Hydrating ingredients (hyaluronic acid, glycerin) on slightly damp skin.\n3. Cream-based moisturizer with ceramides or squalane.\n4. Daily sunscreen.',
    source: TRUSTED_SOURCES[5],
  },
  {
    id: 'combination-normal',
    category: 'Skin Types',
    title: 'Combination & Normal Skin',
    keywords: ['combination', 't-zone', 'cheeks', 'normal skin', 'balanced', 'identify skin type', 'what is my skin type'],
    answer:
      '• Combination skin has an oily forehead, nose, and chin (T-zone) with normal or dry cheeks.\n• Normal skin feels generally balanced and comfortable.\n\nTip: Skin type and skin condition are different—you can be oily and sensitive at the same time!\n\nGeneral care: gentle cleanser, lightweight moisturizer tailored by zone, and daily SPF 30+.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'sensitive-skin',
    category: 'Skin Types',
    title: 'Sensitive Skin Care',
    keywords: ['sensitive', 'reactive', 'fragrance-free', 'burning', 'itching', 'allergy', 'irritated'],
    answer:
      'Sensitive skin reacts easily with redness, burning, itching, or stinging.\n\nHow to care gently:\n1. Choose fragrance-free, gentle cleansers.\n2. Use barrier-supporting moisturizers (ceramides, panthenol, glycerin).\n3. Avoid known irritants and harsh scrubs.\n4. Always patch test new products one at a time according to label directions.',
    source: TRUSTED_SOURCES[1],
  },
  // Core Ingredients
  {
    id: 'niacinamide',
    category: 'Ingredients',
    title: 'Niacinamide (Vitamin B3)',
    keywords: ['niacinamide', 'vitamin b3', 'b3', 'pores', 'shine', 'uneven tone'],
    answer:
      'Niacinamide is a form of vitamin B3 that works well across most skin types.\n\nBenefits:\n1. Supports the skin barrier.\n2. Helps regulate excess surface oil.\n3. May soften the appearance of pores and uneven tone.\n\nIt pairs well with hyaluronic acid, vitamin C, and ceramides. Patch test first and follow the concentration directions on your product.',
    source: TRUSTED_SOURCES[1],
  },
  {
    id: 'hyaluronic-acid',
    category: 'Ingredients',
    title: 'Hyaluronic Acid',
    keywords: ['hyaluronic', 'humectant', 'plump', 'water', 'hydrate'],
    answer:
      'Hyaluronic acid helps attract and retain water in the outer layers of skin, supporting soft, plump hydration.\n\nBest way to use it:\n1. Apply to slightly damp skin after cleansing.\n2. Seal it in with a moisturizer (with ceramides or squalane) so hydration stays locked in.',
    source: TRUSTED_SOURCES[5],
  },
  {
    id: 'vitamin-c',
    category: 'Ingredients',
    title: 'Vitamin C',
    keywords: ['vitamin c', 'ascorbic', 'antioxidant', 'brighten', 'dullness', 'oxidative'],
    answer:
      'Vitamin C is an antioxidant ingredient commonly used for dullness and uneven skin tone.\n\nBest practice:\n1. Apply in the morning after cleansing.\n2. Pair with moisturizer and broad-spectrum SPF 30+ (vitamin C + sunscreen work wonderfully together).\n3. Store tightly closed away from heat and light.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'salicylic-acid',
    category: 'Ingredients',
    title: 'Salicylic Acid (BHA)',
    keywords: ['salicylic', 'bha', 'clogged pores', 'blackhead', 'whitehead', 'exfoliate'],
    answer:
      'Salicylic acid is a beta hydroxy acid (BHA) that is oil-soluble, helping unclog pores—making it popular for oily and acne-prone skin.\n\nPrecautions:\n1. Use gently (avoid combining with retinol or multiple exfoliating acids in the same step).\n2. Follow with moisturizer and daily sunscreen.\n3. Stop or space out use if skin becomes overly dry.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'aha-acids',
    category: 'Ingredients',
    title: 'Glycolic, Lactic & Mandelic Acid (AHAs)',
    keywords: ['glycolic', 'lactic', 'mandelic', 'aha', 'pha', 'exfoliant', 'rough texture'],
    answer:
      'AHAs gently exfoliate the skin surface:\n• Glycolic acid — targets uneven texture and pigmentation.\n• Lactic acid — exfoliates while offering moisturizing benefits.\n• Mandelic acid & PHA — gentler options for sensitive skin.\n\nPrecaution: Avoid excessive exfoliation, do not layer with multiple strong acids or retinol together, and wear SPF daily.',
    source: TRUSTED_SOURCES[1],
  },
  {
    id: 'retinol-adapalene',
    category: 'Ingredients',
    title: 'Retinol & Adapalene (Retinoids)',
    keywords: ['retinol', 'retinoid', 'adapalene', 'anti-aging', 'fine lines', 'wrinkles', 'every day'],
    answer:
      'Retinol and adapalene are topical retinoids used for acne, texture, and signs of aging.\n\nHow to use safely:\n1. Start slowly (2–3 nights a week)—you do not need retinol every day at first.\n2. Buffer with moisturizer to reduce dryness and irritation.\n3. Wear broad-spectrum SPF 30+ every morning.\n4. Avoid combining with salicylic or glycolic acid in the same routine.\n\nSafety note: Avoid topical retinoids during pregnancy.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'benzoyl-azelaic',
    category: 'Ingredients',
    title: 'Benzoyl Peroxide & Azelaic Acid',
    keywords: ['benzoyl peroxide', 'azelaic', 'bacteria', 'spot treatment'],
    answer:
      '• Benzoyl Peroxide — reduces acne-causing bacteria. It can cause dryness and bleach towels/pillowcases.\n• Azelaic Acid — used for both acne and pigmentation concerns; may cause mild temporary tingling.\n\nIntroduce one new active at a time and pair with a gentle moisturizer and SPF.',
    source: TRUSTED_SOURCES[1],
  },
  {
    id: 'pigment-ingredients',
    category: 'Ingredients',
    title: 'Alpha Arbutin, Kojic Acid & Tranexamic Acid',
    keywords: ['alpha arbutin', 'kojic', 'tranexamic', 'licorice', 'pigment', 'melasma'],
    answer:
      'These ingredients are commonly used in routines targeting uneven tone and dark spots:\n• Alpha Arbutin — targets uneven-looking tone.\n• Kojic Acid — targets dark spots (can cause irritation or contact allergy).\n• Tranexamic Acid — supports pigmentation-focused routines.\n• Licorice Root Extract — soothing botanical brightening option.\n\nAlways pair with consistent daily SPF and be patient—pigmentation fades gradually.',
    source: TRUSTED_SOURCES[1],
  },
  {
    id: 'barrier-ingredients',
    category: 'Ingredients',
    title: 'Ceramides, Panthenol, Squalane & Soothers',
    keywords: ['ceramide', 'panthenol', 'squalane', 'allantoin', 'glycerin', 'petrolatum', 'dimethicone', 'urea', 'centella', 'cica', 'bakuchiol', 'peptide', 'vitamin e', 'caffeine', 'zinc pca', 'sulfur'],
    answer:
      'Gentle barrier & supportive ingredients include:\n• Ceramides, Squalane, Glycerin, Petrolatum, Dimethicone — soften skin and reduce moisture loss.\n• Panthenol, Allantoin, Centella Asiatica — soothe and support comfort.\n• Zinc PCA — balances excess surface oil.\n• Peptides & Bakuchiol — supportive options for texture and aging concerns.\n• Caffeine — common in eye creams for puffiness.',
    source: TRUSTED_SOURCES[5],
  },
  // Combinations
  {
    id: 'ingredient-combos',
    category: 'Ingredient Pairing',
    title: 'Mixing & Layering Ingredients Safely',
    keywords: ['combine', 'together', 'mix', 'pair', 'layer', 'order', 'vitamin c together', 'niacinamide and vitamin c', 'different brands'],
    answer:
      'Generally compatible combinations:\n✓ Niacinamide + Hyaluronic Acid\n✓ Niacinamide + Vitamin C\n✓ Hyaluronic Acid + Ceramides\n✓ Vitamin C + Sunscreen\n✓ Retinol + Moisturizer\n\nUse caution with:\n! Salicylic Acid + Retinol\n! Glycolic Acid + Retinol\n! Multiple exfoliating acids or strong actives together\n\nYes, you can use products from different brands—just introduce one new product at a time and follow labels.',
    source: TRUSTED_SOURCES[0],
  },
  // Routines
  {
    id: 'routines-am-pm',
    category: 'Routines',
    title: 'Morning & Night Skincare Routines',
    keywords: ['routine', 'morning', 'night', 'evening', 'how often wash', 'when apply serum', 'toner and serum', 'build a night', 'choose a cleanser', 'basic routine'],
    answer:
      'Morning Routine:\n1. Gentle cleanser\n2. Suitable serum or treatment (if needed)\n3. Moisturizer\n4. Broad-spectrum SPF 30 or higher\n\nNight Routine:\n1. Remove makeup and sunscreen as needed\n2. Gentle cleanser\n3. Suitable serum or treatment (if needed)\n4. Moisturizer\n\nRules: Wash gently twice daily, avoid aggressive scrubbing, go thinnest to thickest, and keep routines simple.',
    source: TRUSTED_SOURCES[0],
  },
  // Sunscreen
  {
    id: 'sunscreen-guide',
    category: 'Sun Protection',
    title: 'Complete Sunscreen Guide',
    keywords: ['sunscreen', 'spf', 'spf 30', 'spf 50', 'mineral', 'chemical', 'hybrid', 'zinc oxide', 'titanium dioxide', 'reapply', 'pa rating', 'broad spectrum', 'water resistant', 'how much sunscreen', 'with moisturizer'],
    answer:
      'Types of sunscreen:\n1. Mineral (Zinc Oxide / Titanium Dioxide)\n2. Chemical filters\n3. Hybrid (mix of both)\n\nKey terms:\n• Broad Spectrum: protects against UVA & UVB.\n• SPF 30 blocks ~97% of UVB; SPF 50 blocks slightly more (~98%).\n• PA Rating: UVA protection rating on some labels.\n\nTips: Apply generously to exposed skin as your final morning step (over moisturizer), reapply roughly every 2 hours outdoors or after swimming/sweating, and combine with shade & clothing.',
    source: TRUSTED_SOURCES[0],
  },
  // Acne & Dark Spots
  {
    id: 'acne-care',
    category: 'Concerns',
    title: 'Acne, Blackheads & Breakouts',
    keywords: ['acne', 'pimple', 'breakout', 'blackhead', 'whitehead', 'papule', 'pustule', 'nodule', 'cyst', 'causes acne'],
    answer:
      'Acne includes whiteheads, blackheads, papules, pustules, nodules, and cysts.\n\nCommon helpful ingredients: salicylic acid, benzoyl peroxide, adapalene, azelaic acid, and niacinamide.\n\nDaily care:\n1. Avoid squeezing pimples or harsh scrubbing.\n2. Cleanse gently and pick non-comedogenic products.\n3. Keep using moisturizer and daily SPF.\n\nFor painful, severe, persistent, or scarring acne, see a dermatologist.',
    source: TRUSTED_SOURCES[0],
  },
  {
    id: 'dark-spots',
    category: 'Concerns',
    title: 'Dark Spots & Hyperpigmentation',
    keywords: ['dark spot', 'hyperpigmentation', 'melasma', 'sun spot', 'freckles', 'post-acne', 'mark', 'uneven skin tone', 'fade', 'how long'],
    answer:
      'Dark spots include post-acne marks (PIH), melasma, sun spots, and freckles. No product can guarantee complete or overnight removal—consistency takes time.\n\nCommon ingredients: niacinamide, vitamin C, azelaic acid, retinoids, alpha arbutin, kojic acid, and tranexamic acid.\n\nKey tips:\n1. Wear broad-spectrum SPF 30+ every single day.\n2. Avoid picking breakouts or over-exfoliating.\n3. Ask a dermatologist about unusual or changing spots.',
    source: TRUSTED_SOURCES[1],
  },
  // Body, Lip, Eye & Lifestyle
  {
    id: 'body-lip-eye',
    category: 'Targeted Care',
    title: 'Body, Lip & Eye Care',
    keywords: ['body lotion', 'body wash', 'lip balm', 'lips', 'eye cream', 'dark circles', 'under eye'],
    answer:
      '• Body care: gentle cleansing, body moisturizer, and sunscreen on exposed skin.\n• Lip care: moisturizing lip balm, SPF lip balm outdoors, and avoid repeated lip licking.\n• Eye care: use gentle products made for the eye area and keep strong actives and facial exfoliants away from eyes unless directed.',
    source: TRUSTED_SOURCES[2],
  },
  {
    id: 'lifestyle-skin',
    category: 'Lifestyle',
    title: 'Lifestyle & Skin Health',
    keywords: ['sleep', 'diet', 'food', 'water', 'hydration', 'exercise', 'stress', 'smoking', 'pillowcase', 'makeup brush', 'hygiene'],
    answer:
      'Support overall skin health with:\n1. Adequate sleep and stress management.\n2. Balanced nutrition, regular hydration, and exercise.\n3. Daily sun protection and avoiding smoking.\n4. Cleaning makeup tools and changing pillowcases regularly.\n\nNote: No single food, drink, or supplement cures acne or erases dark spots.',
    source: TRUSTED_SOURCES[6],
  },
  // Myths & Facts
  {
    id: 'myths-facts',
    category: 'Education',
    title: 'Common Skincare Myths & Facts',
    keywords: ['myth', 'fact', 'true or false', 'expensive', 'natural', '10-step', 'overnight', 'summer only'],
    answer:
      'Common skincare myths vs facts:\n• Myth: Oily skin doesn’t need moisturizer. → Fact: It can still be dehydrated.\n• Myth: Sunscreen is only for summer. → Fact: UV protection matters year-round.\n• Myth: Expensive = better. → Fact: Price does not guarantee effectiveness.\n• Myth: Natural is always safe. → Fact: Natural ingredients can still trigger allergies.\n• Myth: Scrubbing clears acne. → Fact: Aggressive scrubbing worsens irritation.\n• Myth: Everyone needs 10 steps. → Fact: A simple consistent routine is often plenty.',
    source: TRUSTED_SOURCES[0],
  },
  // Safety & Patch Testing
  {
    id: 'patch-test-safety',
    category: 'Safety',
    title: 'Patch Testing & When to See a Dermatologist',
    keywords: ['patch test', 'allergic', 'reaction', 'dermatologist', 'doctor', 'when to visit', 'results take'],
    answer:
      'Patch testing means trying a small amount of a new product on a limited area (per label instructions) before applying it to your whole face. Stop using any product that causes serious irritation.\n\nSee a dermatologist for: severe or painful acne, scarring, persistent rashes, severe itching, suspected infections, or sudden/changing moles and dark spots.\n\nNote: Skincare changes gradually—give gentle routines weeks of steady use.',
    source: TRUSTED_SOURCES[2],
  },
];

export function queryGlowSkinAI(rawQuestion, context = {}) {
  const question = rawQuestion.trim();
  const q = question.toLowerCase();

  // 1. Emergency safety check
  if (EMERGENCY_TERMS.some((term) => q.includes(term))) {
    return {
      text: '⚠️ Important Safety Notice: Difficulty breathing or swelling of the face, lips, or throat can be signs of a severe allergic reaction. Please seek emergency medical care immediately.',
      source: TRUSTED_SOURCES[2],
      category: 'Emergency Safety',
    };
  }

  // 2. Pregnancy + retinoid check
  if (PREGNANCY_TERMS.some((term) => q.includes(term)) && RETINOID_TERMS.some((term) => q.includes(term))) {
    return {
      text: 'Safety guidance: Topical retinoids (such as retinol and adapalene) should be avoided during pregnancy. Always confirm skincare products with your doctor or dermatologist while pregnant or breastfeeding.',
      source: TRUSTED_SOURCES[0],
      category: 'Pregnancy Safety',
    };
  }

  // 3. Medical condition recognition (no diagnosis)
  const matchedCondition = MEDICAL_CONDITIONS.find((term) => q.includes(term));
  if (matchedCondition) {
    return {
      text: `I can share general skincare education, but I cannot diagnose or treat medical conditions like ${matchedCondition}.\n\nFor persistent, painful, changing, or suspected skin conditions, please consult a qualified dermatologist for an accurate assessment. In the meantime, keep care gentle: fragrance-free cleanser, basic moisturizer, and daily SPF.`,
      source: TRUSTED_SOURCES[7],
      category: 'Medical Safety',
    };
  }

  // 4. Score knowledge base entries
  let best = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw)) {
        score += kw.includes(' ') ? 4 : 2;
      }
    }
    if (q.includes(entry.title.toLowerCase())) score += 5;
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  let responseText;
  let source = TRUSTED_SOURCES[0];
  let category = 'General Guidance';

  if (best && bestScore > 0) {
    responseText = best.answer;
    source = best.source;
    category = best.category;
  } else if (q.includes('hi') || q.includes('hello') || q.includes('hey')) {
    responseText =
      'Hello! I’m GlowSkin AI, your educational skincare assistant. Ask me about skin types, ingredients (like niacinamide, vitamin C, or retinol), mixing actives, sunscreen, acne, dark spots, or building a simple routine.';
  } else if (q.includes('product') || q.includes('recommend') || q.includes('suggest')) {
    const profileNote = context.skinProfile
      ? `Based on your saved ${context.skinProfile.shortLabel} skin profile (${context.skinProfile.focus} focus), `
      : '';
    responseText = `${profileNote}a simple, reliable starting shelf is:\n1. Gentle cleanser (e.g. Hydrating Cleanser)\n2. One targeted serum if needed (e.g. Niacinamide 10%)\n3. Daily moisturizer\n4. Broad-spectrum SPF 30–50 every morning.\n\nTell me your skin type, sensitivity, and main concern for tailored guidance!`;
    category = 'Product Discovery';
  } else {
    responseText =
      'A gentle foundation for most skin types is:\n1. Gentle cleanser\n2. Comfortable moisturizer\n3. Broad-spectrum SPF 30+ every morning.\n\nIntroduce one new product at a time and patch test first. Could you share your skin type or specific concern so I can point you to the right topic?';
  }

  // Add subtle personalization note if user completed the skin quiz
  if (context.skinProfile && best && best.category === 'Routines') {
    responseText += `\n\nTip for your profile (${context.skinProfile.shortLabel}): Focus gently on ${context.skinProfile.focus.toLowerCase()} and patch test new additions.`;
  }

  return {
    text: responseText,
    source,
    category,
  };
}
