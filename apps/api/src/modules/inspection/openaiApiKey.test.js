import { describe, it, expect } from "vitest";
import { detectOpenaiApiKeys } from "../../../src/modules/inspection/detectors/openaiApiKey.detector.js";

describe("detectOpenaiApiKeys", () => {
  it("detects a classic-format OpenAI key", () => {
    expect(detectOpenaiApiKeys("sk-abcdefghijklmnopqrstuvwxyzABCDEFGH")).toHaveLength(1);
  });

  it("detects a project-scoped OpenAI key", () => {
    expect(detectOpenaiApiKeys("sk-proj-abcdefghijklmnopqrstuvwxyz_ABCDEFGH")).toHaveLength(1);
  });

  it("does not match an Anthropic key (handled by its own detector)", () => {
    expect(detectOpenaiApiKeys("sk-ant-abcdefghijklmnopqrstuvwxyz")).toHaveLength(0);
  });
});
