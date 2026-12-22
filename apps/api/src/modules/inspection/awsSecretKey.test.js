import { describe, it, expect } from "vitest";
import { detectAwsSecretKeys } from "../../../src/modules/inspection/detectors/awsSecretKey.detector.js";

describe("detectAwsSecretKeys", () => {
  it("detects a labeled AWS secret access key", () => {
    const text = "aws_secret_access_key=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";
    expect(detectAwsSecretKeys(text)).toHaveLength(1);
  });

  it("does not match a bare 40-character string with no label", () => {
    expect(detectAwsSecretKeys("wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY")).toHaveLength(0);
  });
});
