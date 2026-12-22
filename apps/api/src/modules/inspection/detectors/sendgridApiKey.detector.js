import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// SendGrid API keys: "SG." + a ~22-char segment + "." + a ~43-char
// segment (both base64url). Lengths are matched loosely rather than
// pinned exactly, since SendGrid has not published them as a hard
// contract the way Google/npm have for their own formats.
const SENDGRID_API_KEY_PATTERN = /\bSG\.[A-Za-z0-9_-]{16,32}\.[A-Za-z0-9_-]{16,64}\b/g;

export function detectSendgridApiKeys(text) {
  const detections = [];
  for (const match of text.matchAll(SENDGRID_API_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.SENDGRID_API_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.93,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "sendgrid-api-key-v1"
    });
  }
  return detections;
}
