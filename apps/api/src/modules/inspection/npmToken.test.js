import { describe, it, expect } from "vitest";
import { detectNpmTokens } from "../../../src/modules/inspection/detectors/npmToken.detector.js";

describe("detectNpmTokens", () => {
  it("detects a well-formed npm token", () => {
    expect(detectNpmTokens("npm_abcdefghijklmnopqrstuvwxyz0123456789")).toHaveLength(1);
  });

  it("rejects a string that merely starts with npm_ but is too short", () => {
    expect(detectNpmTokens("npm_tooshort")).toHaveLength(0);
  });
});
