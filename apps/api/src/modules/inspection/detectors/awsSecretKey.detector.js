import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Unlike the AWS access key ID (AKIA..., awsKey.detector.js), an AWS
// secret access key has no fixed prefix — it's just a 40-character
// base64-ish string, which on its own is far too generic to flag
// (plenty of random 40-char strings exist that aren't secrets). So
// this one requires the value to appear next to a recognizable label,
// the same label-based approach genericSecret.detector.js uses, but
// AWS-specific and therefore higher confidence.
const AWS_SECRET_KEY_PATTERN =
  /\baws[_-]?secret[_-]?access[_-]?key\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi;

export function detectAwsSecretKeys(text) {
  const detections = [];
  for (const match of text.matchAll(AWS_SECRET_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.AWS_SECRET_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.9,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "aws-secret-key-v1"
    });
  }
  return detections;
}
