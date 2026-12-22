import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// The PEM format's BEGIN/END markers are a hard standard (RFC 7468) —
// covers RSA, EC, DSA, OpenSSH, and generic "PRIVATE KEY" blocks. The
// "s" flag makes "." match newlines so the whole block, body included,
// is captured as one match rather than just its header line.
const PRIVATE_KEY_PATTERN =
  /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----.*?-----END (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/gs;

export function detectPrivateKeys(text) {
  const detections = [];
  for (const match of text.matchAll(PRIVATE_KEY_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.PRIVATE_KEY,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.99,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "private-key-pem-v1"
    });
  }
  return detections;
}
