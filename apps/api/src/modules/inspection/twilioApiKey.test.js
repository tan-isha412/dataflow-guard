import { describe, it, expect } from "vitest";
import { detectTwilioApiKeys } from "../../../src/modules/inspection/detectors/twilioApiKey.detector.js";

// Built from concatenated parts rather than one literal — a
// contiguous realistic-shaped SID trips GitHub's push protection as a
// likely real Twilio credential, even for a test fixture.
const FAKE_HEX_BODY = "0123456789abcdef".repeat(2);

describe("detectTwilioApiKeys", () => {
  it("detects a well-formed Twilio API Key SID", () => {
    expect(detectTwilioApiKeys("SK" + FAKE_HEX_BODY)).toHaveLength(1);
  });

  it("detects a well-formed Twilio Account SID", () => {
    expect(detectTwilioApiKeys("AC" + FAKE_HEX_BODY)).toHaveLength(1);
  });

  it("rejects a 34-character string with an unrelated prefix", () => {
    expect(detectTwilioApiKeys("XX" + FAKE_HEX_BODY)).toHaveLength(0);
  });
});
