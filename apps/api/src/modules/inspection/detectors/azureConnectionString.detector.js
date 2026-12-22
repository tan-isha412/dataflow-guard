import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// Azure Storage connection strings have a fixed, Microsoft-documented
// shape: DefaultEndpointsProtocol=...;AccountName=...;AccountKey=...
// (order of the three fields can vary, but the labels and the overall
// semicolon-joined shape don't). The embedded AccountKey is itself a
// full-access credential, which is why this is CRITICAL.
const AZURE_CONNECTION_STRING_PATTERN =
  /\bDefaultEndpointsProtocol=https?;[^\s"']*AccountKey=[A-Za-z0-9+/=]{20,}[^\s"']*/g;

export function detectAzureConnectionStrings(text) {
  const detections = [];
  for (const match of text.matchAll(AZURE_CONNECTION_STRING_PATTERN)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.AZURE_CONNECTION_STRING,
      sensitivity: SENSITIVITY_LEVELS.CRITICAL,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.95,
      method: DETECTION_METHODS.PATTERN,
      ruleId: "azure-connection-string-v1"
    });
  }
  return detections;
}
