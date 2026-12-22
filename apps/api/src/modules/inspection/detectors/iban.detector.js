import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";
import { isValidIban } from "./iban.util.js";

// IBANs are 15-34 characters: 2-letter country code, 2 check digits,
// then the country-specific account identifier (letters and digits).
// Matches the candidate shape first, then confirms with the real
// ISO 7064 MOD-97-10 checksum — same two-step pattern as the credit
// card detector's Luhn check.
const IBAN_CANDIDATE_PATTERN = /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g;

export function detectIbans(text) {
  const detections = [];
  for (const match of text.matchAll(IBAN_CANDIDATE_PATTERN)) {
    if (!isValidIban(match[0])) continue;

    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.IBAN,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.97,
      method: DETECTION_METHODS.VALIDATOR,
      ruleId: "iban-mod97-v1"
    });
  }
  return detections;
}
