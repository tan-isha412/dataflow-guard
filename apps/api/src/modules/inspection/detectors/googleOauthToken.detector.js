import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Google OAuth 2.0 access tokens always start with "ya29." — a fixed,
// documented prefix for this specific token type (distinct from an
// API key or a refresh token).
const GOOGLE_OAUTH_TOKEN_PATTERN = /\bya29\.[0-9A-Za-z_-]{20,}\b/g;

export function detectGoogleOauthTokens(text) {
  const detections = [];
  for (const match of text.matchAll(GOOGLE_OAUTH_TOKEN_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.GOOGLE_OAUTH_TOKEN,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.95,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "google-oauth-token-v1"
    });
  }
  return detections;
}
