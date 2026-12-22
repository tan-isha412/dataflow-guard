import { describe, it, expect } from "vitest";
import { detectSsns } from "../../../src/modules/inspection/detectors/ssn.detector.js";

describe("detectSsns", () => {
  it("detects a validly-shaped SSN", () => {
    expect(detectSsns("my SSN is 523-45-6789")).toHaveLength(1);
  });

  it("rejects a never-issued area number (000)", () => {
    expect(detectSsns("000-45-6789")).toHaveLength(0);
  });

  it("rejects a never-issued area number (666)", () => {
    expect(detectSsns("666-45-6789")).toHaveLength(0);
  });

  it("rejects an all-zero serial number", () => {
    expect(detectSsns("523-45-0000")).toHaveLength(0);
  });
});
