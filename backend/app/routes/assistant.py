from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter()

class Question(BaseModel):
    question: str = Field(min_length=1, max_length=1000)

EMERGENCY_TERMS = ("difficulty breathing", "can't breathe", "throat swelling", "face swelling", "facial swelling", "anaphylaxis")
PREGNANCY_TERMS = ("pregnant", "pregnancy", "breastfeeding")
RETINOID_TERMS = ("retinol", "retinoid", "adapalene", "tretinoin")
MEDICAL_TERMS = ("rosacea", "eczema", "psoriasis", "contact dermatitis", "seborrheic dermatitis", "fungal", "infection", "changing mole")

@router.post("/chat")
async def chat(payload: Question):
    text = payload.question.lower()

    if any(term in text for term in EMERGENCY_TERMS):
        return {
            "answer": "Difficulty breathing or facial/throat swelling requires immediate emergency medical care.",
            "source": "NHS (https://www.nhs.uk/)",
            "disclaimer": "Emergency safety notice — seek urgent medical attention.",
        }

    if any(t in text for t in PREGNANCY_TERMS) and any(r in text for r in RETINOID_TERMS):
        return {
            "answer": "Avoid topical retinoids (retinol, adapalene) during pregnancy. Please consult your doctor or dermatologist for pregnancy-safe options.",
            "source": "AAD (https://www.aad.org/)",
            "disclaimer": "General skincare information only; not medical advice.",
        }

    if any(term in text for term in MEDICAL_TERMS):
        return {
            "answer": "I can share educational skincare information, but I cannot diagnose medical conditions. Please consult a qualified dermatologist for an accurate assessment.",
            "source": "IADVL (https://iadvl.org/)",
            "disclaimer": "General skincare information only; not a diagnosis or medical advice.",
        }

    if "niacinamide" in text and "vitamin c" in text:
        answer = "Niacinamide and vitamin C are generally compatible together. Introduce one new product at a time, patch test first, and follow with daily SPF 30+ in the morning."
    elif "niacinamide" in text:
        answer = "Niacinamide (vitamin B3) supports the skin barrier, helps regulate excess surface oil, and can improve the appearance of uneven tone and pores."
    elif "hyaluronic" in text:
        answer = "Hyaluronic acid attracts and retains water in the outer layer of skin. Apply to slightly damp skin and seal with moisturizer."
    elif "salicylic" in text or "blackhead" in text:
        answer = "Salicylic acid is a BHA that helps unclog pores and is commonly used for acne-prone skin. Avoid combining it with retinol in the same step and wear SPF daily."
    elif "retinol" in text or "adapalene" in text:
        answer = "Retinoids are used for acne, texture, and signs of aging. Start slowly (2–3 nights/week), buffer with moisturizer, wear daily SPF, and avoid during pregnancy."
    elif "sunscreen" in text or "spf" in text:
        answer = "Choose broad-spectrum SPF 30 or higher as the final step of your morning routine. Reapply roughly every 2 hours outdoors or after swimming/sweating."
    elif "dry" in text or "dehydrat" in text:
        answer = "Dry skin lacks natural oil, while dehydrated skin lacks water. Use a gentle cleanser, hydrating ingredients (hyaluronic acid, glycerin), a ceramide moisturizer, and daily SPF."
    elif "oily" in text or "acne" in text or "pimple" in text:
        answer = "Oily and acne-prone skin still needs lightweight, non-comedogenic moisturizer and daily SPF. Avoid scrubbing or squeezing pimples. See a dermatologist for severe or painful acne."
    elif "dark spot" in text or "hyperpigmentation" in text or "melasma" in text:
        answer = "Common ingredients for uneven tone include niacinamide, vitamin C, azelaic acid, alpha arbutin, kojic acid, and tranexamic acid. Daily SPF is essential and results take patience."
    elif "layer" in text or "routine" in text:
        answer = "Morning: gentle cleanser, serum if needed, moisturizer, broad-spectrum SPF 30+. Night: remove sunscreen/makeup, gentle cleanser, serum if needed, moisturizer."
    else:
        answer = "A gentle starting point is cleanser, moisturizer, and broad-spectrum SPF 30+ each morning. Introduce one new product at a time and patch test first."

    return {
        "answer": answer,
        "source": "American Academy of Dermatology (https://www.aad.org/)",
        "disclaimer": "Educational skincare information only; this is not a diagnosis or medical advice.",
    }
