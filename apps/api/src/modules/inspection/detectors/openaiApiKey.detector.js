import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// OpenAI API keys: the classic shape is "sk-" + ~48 characters; newer
// project-scoped keys are "sk-proj-" + a longer, underscore-containing
// string. Both use a hyphen directly after "sk", which is what keeps
// this from colliding with Stripe's secret keys (stripeKey.detector.js),
// which use an underscore instead ("sk_live_"). The negative lookahead
// excludes Anthropic's "sk-ant-..." keys (anthropicApiKey.detector.js),
// which would otherwise also match this same shape.
const OPENAI_API_KEY_PATTERN = /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{20,}\b/g;

export function detectOpenaiApiKeys(text) {
  const detections = [];
  for (const match of text.matchAll(OPENAI_API_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.OPENAI_API_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      // Slightly lower than the other prefix-based detectors — "sk-"
      // plus a long alphanumeric run is a looser shape than e.g.
      // Google's fixed 35-char suffix, so it's a little more exposed
      // to coincidental matches.
      confidence: 0.85,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "openai-api-key-v1"
    });
  }
  return detections;
}
