import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Anthropic API keys always start with "sk-ant-" — checked BEFORE the
// OpenAI detector would otherwise claim the same "sk-" shape (see the
// negative lookahead in openaiApiKey.detector.js).
const ANTHROPIC_API_KEY_PATTERN = /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g;

export function detectAnthropicApiKeys(text) {
  const detections = [];
  for (const match of text.matchAll(ANTHROPIC_API_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.ANTHROPIC_API_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.9,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "anthropic-api-key-v1"
    });
  }
  return detections;
}
