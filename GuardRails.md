# GuardRails.md — NutriLens AI

## 1. AI & Nutrition Integrity (Critical)

- **No LLM-Generated Nutrition Numbers:** The AI vision model must ONLY identify food items, confidence scores, and estimated portions (`roti`, `katori`, `piece`, `glass`, grams). Calories, protein, carbs, fat, and fibre MUST be calculated deterministically using the trusted nutrition reference dataset.
- **No Guessing on Low Confidence:** If an image is blurry, non-food, unsupported cuisine, or below the confidence threshold, return an explicit `unrecognized` status and let the user add items manually. Never fabricate dish matches.
- **No Invented Nutrition Values:** Never invent missing nutrition values or silently substitute another food's nutritional data. If a reliable match is unavailable, ask the user to confirm or mark nutrition as unavailable.
- **Estimation Disclaimers:** All portion sizes and nutrition figures must be treated and labelled as estimates, never exact measurements.
- **No Medical or Clinical Advice:** Never generate medical claims, disease-management advice, or clinical diagnoses based on meals or user health profile inputs (age, weight, goal).

## 2. MVP Scope Enforcement

- **Reject Out-of-Scope Features:** Do not implement barcode scanning, packaged-food OCR, meal planners, grocery lists, wearable/fitness-tracker integrations, or multi-language/Hindi localization.
- **User Correction Flow is Mandatory:** Users must always be able to edit dish names, adjust portion units/weights, add missed items, and delete false positives before or after logging a meal.

## 3. Security, Privacy & Data Safety

- **Secrets & Keys:** Never hardcode API keys, database URLs, or storage credentials. Load strictly via validated environment variables.
- **Input Validation:** Validate uploaded images (actual file type, MIME type, and maximum file size) and API payloads with strict schemas before processing. Never trust uploaded filenames or extensions.
- **User Data Isolation:** Scope all meal logs, photos, and optional user profile data strictly to the authenticated user. Enforce ownership and access permissions on the backend, not only in the frontend.
- **Access Control:** Users must never access another user's meal records, photos, or profile data by changing IDs or manipulating API requests.
- **Data Retention:** Do not retain uploaded images or personal data longer than necessary for the agreed MVP functionality.
- **No Raw Errors:** Never expose stack traces, prompt templates, secrets, or internal provider errors to the client.

## Golden Rule

**Never compromise nutrition accuracy, user privacy, security, or the agreed MVP scope for implementation convenience.**