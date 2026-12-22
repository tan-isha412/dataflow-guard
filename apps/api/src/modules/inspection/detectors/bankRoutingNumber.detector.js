import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";
import { isValidRoutingNumber } from "./routingNumber.util.js";

// US ABA routing numbers are exactly 9 digits with no separator, which
// on its own is a weak signal (plenty of unrelated 9-digit numbers
// exist) — the checksum narrows that down a lot (~1 in 10 random
// 9-digit strings pass by chance), but confidence is kept moderate on
// purpose since, unlike a credit card, nothing else about the string
// (length aside) marks it as financial.
const ROUTING_CANDIDATE_PATTERN = /\b\d{9}\b/g;

export function detectBankRoutingNumbers(text) {
  const detections = [];
  for (const match of text.matchAll(ROUTING_CANDIDATE_PATTERN)) {
    if (!isValidRoutingNumber(match[0])) continue;

    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.BANK_ROUTING_NUMBER,
      sensitivity: SENSITIVITY_LEVELS.HIGH,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.7,
      method: DETECTION_METHODS.VALIDATOR,
      ruleId: "bank-routing-number-v1"
    });
  }
  return detections;
}
