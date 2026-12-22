import { DATA_TYPES, SENSITIVITY_LEVELS, DETECTION_METHODS } from "@dataflow-guardian/shared";

// HONEST LIMITATION: a real crypto wallet seed phrase is 12 or 24
// words drawn from the fixed, published BIP39 wordlist (2048 words).
// This detector does NOT check against that real wordlist — embedding
// it accurately from memory risked silent transcription errors in a
// security product, which is worse than not having the feature. So
// this is a structural heuristic only: exactly 12 or 24 space-
// separated, purely lowercase alphabetic words of a length BIP39 words
// actually use (3-8 letters). It WILL also fire on an ordinary
// 12-word lowercase sentence with no punctuation — that's the
// deliberate tradeoff, reflected in the low confidence score below.
// Upgrading this to a real wordlist match is a clearly scoped, later
// improvement, not something to fake now.
const WORD = "[a-z]{3,8}";
const TWELVE_WORDS = new RegExp(`\\b(?:${WORD} ){11}${WORD}\\b`, "g");
const TWENTY_FOUR_WORDS = new RegExp(`\\b(?:${WORD} ){23}${WORD}\\b`, "g");

function collectMatches(text, pattern, ruleId) {
  const detections = [];
  for (const match of text.matchAll(pattern)) {
    detections.push({
      id: crypto.randomUUID(),
      type: DATA_TYPES.CRYPTO_SEED_PHRASE,
      sensitivity: SENSITIVITY_LEVELS.HIGH,
      start: match.index,
      end: match.index + match[0].length,
      confidence: 0.4,
      method: DETECTION_METHODS.PATTERN,
      ruleId
    });
  }
  return detections;
}

export function detectCryptoSeedPhrases(text) {
  // 24-word phrases are checked first and, when found, their matched
  // range is excluded from the 12-word pass — otherwise every 24-word
  // phrase would also report as two overlapping 12-word detections.
  const twentyFourWordMatches = collectMatches(text, TWENTY_FOUR_WORDS, "crypto-seed-phrase-24-v1");

  const twelveWordMatches = collectMatches(text, TWELVE_WORDS, "crypto-seed-phrase-12-v1").filter(
    (candidate) =>
      !twentyFourWordMatches.some(
        (longer) => candidate.start >= longer.start && candidate.end <= longer.end
      )
  );

  return [...twentyFourWordMatches, ...twelveWordMatches];
}
