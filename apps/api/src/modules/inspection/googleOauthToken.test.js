import { describe, it, expect } from "vitest";
import { detectGoogleOauthTokens } from "../../../src/modules/inspection/detectors/googleOauthToken.detector.js";

describe("detectGoogleOauthTokens", () => {
  it("detects a well-formed Google OAuth access token", () => {
    expect(detectGoogleOauthTokens("ya29.a0AfH6SMBexampleexampleexampleexample")).toHaveLength(1);
  });

  it("does not match plain dotted text", () => {
    expect(detectGoogleOauthTokens("version 29.1.0 released")).toHaveLength(0);
  });
});
