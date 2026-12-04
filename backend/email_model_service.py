
import os

import torch
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
)


# ============================================================
# 1. MODEL CONFIGURATION
# ============================================================

MODEL_REPO = os.getenv(
    "EMAIL_HF_MODEL_REPO",
    "tabassum02/fraudshield-email-model",
)

HF_TOKEN = os.getenv("HF_TOKEN") or None

MAX_LENGTH = int(
    os.getenv("EMAIL_MAX_LENGTH", "256")
)

SCAM_THRESHOLD = float(
    os.getenv("EMAIL_SCAM_THRESHOLD", "0.50")
)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# 2. EMAIL SCAM CATEGORIES
# ============================================================

CATEGORY_NAMES = {
    "credential_phishing": "Credential Phishing",
    "business_email_compromise": "Business Email Compromise",
    "advance_fee_419": "Advance Fee / 419 Scam",
    "lottery_prize_scam": "Lottery / Prize Scam",
    "job_recruitment_scam": "Job Recruitment Scam",
    "tech_support_scam": "Tech Support Scam",
}

EXPECTED_LABELS = {
    "legit",
    *CATEGORY_NAMES.keys(),
}


# ============================================================
# 3. LOAD EMAIL MODEL
# ============================================================

print("Loading FraudShield Email Model...")
print("Model Repository:", MODEL_REPO)
print("Device:", DEVICE)

tokenizer = AutoTokenizer.from_pretrained(
    MODEL_REPO,
    token=HF_TOKEN,
)

model = AutoModelForSequenceClassification.from_pretrained(
    MODEL_REPO,
    token=HF_TOKEN,
)

model.to(DEVICE)
model.eval()


# ============================================================
# 4. MODEL LABEL CONFIGURATION
# ============================================================

ID2LABEL = {
    int(key): str(value).lower()
    for key, value in model.config.id2label.items()
}

if (
    len(ID2LABEL) != 7
    or set(ID2LABEL.values()) != EXPECTED_LABELS
):
    raise RuntimeError(
        "Email model labels do not match expected labels. "
        f"Received: {ID2LABEL}"
    )

LABELS = [
    ID2LABEL[index]
    for index in range(model.config.num_labels)
]

LEGIT_INDEX = LABELS.index("legit")

SCAM_INDICES = [
    index
    for index, label in enumerate(LABELS)
    if label != "legit"
]

print("FraudShield Email Model loaded successfully!")
print("Labels:", LABELS)


# ============================================================
# 5. EMAIL PREDICTION
# ============================================================

@torch.inference_mode()
def predict_email(
    subject: str,
    sender: str,
    body: str,
) -> dict:

    subject = (subject or "").strip()
    sender = (sender or "").strip()
    body = (body or "").strip()

    # Validate input

    if not (subject or sender or body):
        raise ValueError(
            "At least one email field is required."
        )

    if len(subject) > 1000:
        raise ValueError("Email subject is too long.")

    if len(sender) > 1000:
        raise ValueError("Email sender is too long.")

    if len(body) > 50000:
        raise ValueError("Email body is too long.")

    # Build email text using training format

    email_text = (
        f"Subject: {subject}\n"
        f"From: {sender}\n\n"
        f"{body}"
    )

    # Tokenization

    encoded = tokenizer(
        email_text,
        truncation=True,
        max_length=MAX_LENGTH,
        return_tensors="pt",
    )

    encoded = {
        key: value.to(DEVICE)
        for key, value in encoded.items()
    }

    # Model prediction

    outputs = model(**encoded)

    probabilities = torch.softmax(
        outputs.logits.float(),
        dim=-1,
    )[0].cpu().tolist()

    # Overall scam score

    scam_probability = (
        1.0 - float(probabilities[LEGIT_INDEX])
    )

    # Find the most likely scam category

    best_scam_index = max(
        SCAM_INDICES,
        key=lambda index: probabilities[index],
    )

    is_scam = scam_probability >= SCAM_THRESHOLD

    if is_scam:
        category = LABELS[best_scam_index]
        category_probability = probabilities[best_scam_index]
    else:
        category = "legit"
        category_probability = probabilities[LEGIT_INDEX]

    # API response

    return {
        "verdict": (
            "SCAM" if is_scam else "LEGITIMATE"
        ),

        "scam_probability": round(
            scam_probability * 100,
            2,
        ),

        "scam_category": category,

        "scam_category_label": CATEGORY_NAMES.get(
            category,
            "Legitimate",
        ),

        "category_probability": round(
            float(category_probability) * 100,
            2,
        ),

        "model": "FraudShield Email XLM-RoBERTa",

        "notice": (
            "This is an AI-generated estimate. "
            "Always independently verify suspicious emails."
        ),
    }
