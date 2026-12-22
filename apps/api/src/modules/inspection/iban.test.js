import { describe, it, expect } from "vitest";
import { detectIbans } from "../../../src/modules/inspection/detectors/iban.detector.js";

describe("detectIbans", () => {
  it("detects a real, checksum-valid IBAN", () => {
    // The standard textbook example IBAN (a UK Nationwide account
    // number), widely cited as valid in IBAN documentation.
    expect(detectIbans("GB29NWBK60161331926819")).toHaveLength(1);
  });

  it("rejects the same string with the checksum digits altered", () => {
    expect(detectIbans("GB00NWBK60161331926819")).toHaveLength(0);
  });

  it("rejects a string that merely looks IBAN-shaped", () => {
    expect(detectIbans("ZZ99AAAA00000000000000")).toHaveLength(0);
  });
});
