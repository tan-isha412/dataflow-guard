import { describe, it, expect } from "vitest";
import { detectBankRoutingNumbers } from "../../../src/modules/inspection/detectors/bankRoutingNumber.detector.js";

describe("detectBankRoutingNumbers", () => {
  it("detects a checksum-valid routing number", () => {
    // 3*(1+4+7) + 7*(2+5+8) + 1*(3+6+0) = 36 + 105 + 9 = 150, divisible by 10.
    expect(detectBankRoutingNumbers("123456780")).toHaveLength(1);
  });

  it("rejects the same digits with the last one changed", () => {
    expect(detectBankRoutingNumbers("123456781")).toHaveLength(0);
  });
});
