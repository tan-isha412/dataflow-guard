import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// US Social Security Number shape: AAA-GG-SSSS. Matches the candidate
// shape first, then applies the SSA's own published validity rules to
// cut down false positives — this is the same two-step approach
// creditCard.detector.js uses with the Luhn check, just with a rule
// table instead of a checksum (SSNs don't have one).
const SSN_CANDIDATE_PATTERN = /\b(\d{3})-(\d{2})-(\d{4})\b/g;

// Area numbers 000, 666, and 900-999 have never been issued; group
// "00" and serial "0000" are never valid either.
function isValidSsn(area, group, serial) {
  if (area === "000" || area === "666") return false;
  if (Number(area) >= 900) return false;
  if (group === "00") return false;
  if (serial === "0000") return false;
  return true;
}

export function detectSsns(text) {
  const detections = [];
  for (const match of text.matchAll(SSN_CANDIDATE_PATTERN)) {
    const [, area, group, serial] = match;
    if (!isValidSsn(area, group, serial)) continue;

    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.SSN,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.85,
      method: DETECTION_METHODS.VALIDATOR,
      ruleId: "ssn-v1"
    });
  }
  return detections;
}
