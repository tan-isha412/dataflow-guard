import { describe, it, expect } from "vitest";
import { detectCryptoSeedPhrases } from "../../../src/modules/inspection/detectors/cryptoSeedPhrase.detector.js";

describe("detectCryptoSeedPhrases", () => {
  it("detects a 12-lowercase-word phrase", () => {
    const phrase = "apple river stone candle market forest window garden planet silver copper maple";
    expect(detectCryptoSeedPhrases(phrase)).toHaveLength(1);
  });

  it("detects a 24-word phrase as one match, not two overlapping 12-word ones", () => {
    const pool = [
      "apple", "river", "stone", "candle", "market", "forest",
      "window", "garden", "planet", "silver", "copper", "maple"
    ];
    const words = [...pool, ...pool].join(" "); // 24 words total
    const detections = detectCryptoSeedPhrases(words);
    expect(detections).toHaveLength(1);
    expect(detections[0].ruleId).toBe("crypto-seed-phrase-24-v1");
  });

  it("does not match fewer than 12 words", () => {
    expect(detectCryptoSeedPhrases("apple river stone candle market forest")).toHaveLength(0);
  });
});
