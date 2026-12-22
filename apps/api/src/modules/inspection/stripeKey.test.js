import { describe, it, expect } from "vitest";
import { detectStripeKeys } from "../../../src/modules/inspection/detectors/stripeKey.detector.js";

// Fixtures are built from concatenated parts, not one literal string —
// a realistic-shaped key in one contiguous literal trips GitHub's push
// protection as a likely real Stripe credential, even though these are
// just test fixtures for a pattern detector.
const FAKE_SECRET_SUFFIX = "4eC39HqLyjWDarjtT1zdp7dc" + "0".repeat(12);

describe("detectStripeKeys", () => {
  it("detects a live secret key", () => {
    expect(detectStripeKeys("sk_live_" + FAKE_SECRET_SUFFIX)).toHaveLength(1);
  });

  it("detects a live publishable key at lower sensitivity", () => {
    const [detection] = detectStripeKeys("pk_live_" + FAKE_SECRET_SUFFIX);
    expect(detection.sensitivity).toBe("MEDIUM");
  });

  it("does not match a test-mode key", () => {
    expect(detectStripeKeys("sk_test_" + FAKE_SECRET_SUFFIX)).toHaveLength(0);
  });
});
