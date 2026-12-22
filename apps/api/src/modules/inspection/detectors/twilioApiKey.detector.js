import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Twilio SIDs are always a 2-letter prefix + 32 hex characters (34
// total). "SK" is an API Key SID; "AC" is an Account SID. Both
// identify and partially authenticate against a real Twilio account,
// so both are flagged under the same data type.
const TWILIO_SID_PATTERN = /\b(?:SK|AC)[0-9a-fA-F]{32}\b/g;

export function detectTwilioApiKeys(text) {
  const detections = [];
  for (const match of text.matchAll(TWILIO_SID_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.TWILIO_API_KEY,
      sensitivity: SENSITIVITY_LEVELS.HIGH,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.9,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "twilio-sid-v1"
    });
  }
  return detections;
}
