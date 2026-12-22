import { describe, it, expect } from "vitest";
import { detectGoogleApiKeys } from "../../../src/modules/inspection/detectors/googleApiKey.detector.js";

describe("detectGoogleApiKeys", () => {
  it("detects a well-formed Google API key", () => {
    expect(detectGoogleApiKeys("AIzaSyD-FakeKeyFakeKeyFakeKeyFakeKeyFak")).toHaveLength(1);
  });

  it("rejects a string that merely starts with AIza but is too short", () => {
    expect(detectGoogleApiKeys("AIzaShort")).toHaveLength(0);
  });
});
