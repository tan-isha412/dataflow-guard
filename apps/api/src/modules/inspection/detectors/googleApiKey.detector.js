import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Google API keys (console.cloud.google.com) always start with "AIza"
// followed by exactly 35 more characters — a fixed, documented shape.
const GOOGLE_API_KEY_PATTERN = /\bAIza[0-9A-Za-z_-]{35}\b/g;

export function detectGoogleApiKeys(text) {
  const detections = [];
  for (const match of text.matchAll(GOOGLE_API_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.GOOGLE_API_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.98,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "google-api-key-v1"
    });
  }
  return detections;
}
