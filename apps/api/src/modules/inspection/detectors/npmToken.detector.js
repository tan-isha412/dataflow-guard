import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// npm access/publish tokens have used the fixed "npm_" prefix + 36
// alphanumeric characters since npm's 2021 token format change.
const NPM_TOKEN_PATTERN = /\bnpm_[A-Za-z0-9]{36}\b/g;

export function detectNpmTokens(text) {
  const detections = [];
  for (const match of text.matchAll(NPM_TOKEN_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.NPM_TOKEN,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.98,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "npm-token-v1"
    });
  }
  return detections;
}
