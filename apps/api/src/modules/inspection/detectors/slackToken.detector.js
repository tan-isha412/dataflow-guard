import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Slack's own documented token prefixes: xoxb- (bot), xoxp- (user),
// xoxa- (app-level, legacy), xoxr- (refresh), xoxs- (workspace token).
// Plus the separate, equally standard incoming-webhook URL shape.
const SLACK_TOKEN_PATTERN = /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g;
const SLACK_WEBHOOK_PATTERN = /\bhooks\.slack\.com\/services\/[A-Za-z0-9/]{20,}\b/g;

export function detectSlackTokens(text) {
  const detections = [];

  for (const match of text.matchAll(SLACK_TOKEN_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.SLACK_TOKEN,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.97,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "slack-token-v1"
    });
  }

  for (const match of text.matchAll(SLACK_WEBHOOK_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.SLACK_TOKEN,
      sensitivity: SENSITIVITY_LEVELS.HIGH,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.95,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "slack-webhook-v1"
    });
  }

  return detections;
}
