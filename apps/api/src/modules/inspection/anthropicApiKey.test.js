import { describe, it, expect } from "vitest";
import { detectAnthropicApiKeys } from "../../../src/modules/inspection/detectors/anthropicApiKey.detector.js";

describe("detectAnthropicApiKeys", () => {
  it("detects a well-formed Anthropic key", () => {
    expect(detectAnthropicApiKeys("sk-ant-abcdefghijklmnopqrstuvwxyz0123456789")).toHaveLength(1);
  });

  it("does not match a plain OpenAI-shaped key", () => {
    expect(detectAnthropicApiKeys("sk-abcdefghijklmnopqrstuvwxyz0123456789")).toHaveLength(0);
  });
});
