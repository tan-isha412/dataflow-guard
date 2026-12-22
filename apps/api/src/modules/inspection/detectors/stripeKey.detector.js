import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Stripe's own documented live-mode key prefixes: sk_live_ (secret,
// full account access), rk_live_ (restricted secret), pk_live_
// (publishable — not secret on its own, but still identifies a
// specific Stripe account and is worth flagging at lower sensitivity).
// Test-mode keys (sk_test_/pk_test_) are deliberately NOT matched —
// they only work against Stripe's sandbox, not real money or data.
const STRIPE_SECRET_PATTERN = /\b[sr]k_live_[A-Za-z0-9]{24,}\b/g;
const STRIPE_PUBLISHABLE_PATTERN = /\bpk_live_[A-Za-z0-9]{24,}\b/g;

export function detectStripeKeys(text) {
  const detections = [];

  for (const match of text.matchAll(STRIPE_SECRET_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.STRIPE_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.97,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "stripe-secret-key-v1"
    });
  }

  for (const match of text.matchAll(STRIPE_PUBLISHABLE_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.STRIPE_KEY,
      sensitivity: SENSITIVITY_LEVELS.MEDIUM,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.9,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "stripe-publishable-key-v1"
    });
  }

  return detections;
}
