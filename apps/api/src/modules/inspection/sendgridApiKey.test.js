import { describe, it, expect } from "vitest";
import { detectSendgridApiKeys } from "../../../src/modules/inspection/detectors/sendgridApiKey.detector.js";

describe("detectSendgridApiKeys", () => {
  it("detects a well-formed SendGrid API key", () => {
    expect(
      detectSendgridApiKeys("SG.abcdefghijklmnopqr.abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOP")
    ).toHaveLength(1);
  });

  it("does not match a plain SG-prefixed string with no second segment", () => {
    expect(detectSendgridApiKeys("SG.justonesegment")).toHaveLength(0);
  });
});
