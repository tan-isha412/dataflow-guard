import { describe, it, expect } from "vitest";
import { detectPrivateKeys } from "../../../src/modules/inspection/detectors/privateKey.detector.js";

describe("detectPrivateKeys", () => {
  it("detects an RSA private key block", () => {
    const text = "-----BEGIN RSA PRIVATE KEY-----\nMIIBOgIBAAJBAK...\n-----END RSA PRIVATE KEY-----";
    expect(detectPrivateKeys(text)).toHaveLength(1);
  });

  it("detects a generic (non-RSA-labeled) private key block", () => {
    const text = "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkq...\n-----END PRIVATE KEY-----";
    expect(detectPrivateKeys(text)).toHaveLength(1);
  });

  it("does not match a lone BEGIN marker with no matching END", () => {
    expect(detectPrivateKeys("-----BEGIN RSA PRIVATE KEY-----")).toHaveLength(0);
  });
});
