import { describe, it, expect } from "vitest";
import { detectSlackTokens } from "../../../src/modules/inspection/detectors/slackToken.detector.js";

// Built from concatenated parts rather than one literal — a
// contiguous realistic-shaped token trips GitHub's push protection as
// a likely real Slack credential, even for a test fixture.
const FAKE_BOT_TOKEN = "xoxb-" + "1".repeat(12) + "-" + "2".repeat(12) + "-" + "a".repeat(24);
const FAKE_WEBHOOK_URL = "https://hooks.slack.com/services/" + "T".repeat(1) + "0".repeat(8) +
  "/" + "B".repeat(1) + "0".repeat(8) + "/" + "x".repeat(24);

describe("detectSlackTokens", () => {
  it("detects a Slack bot token", () => {
    expect(detectSlackTokens(FAKE_BOT_TOKEN)).toHaveLength(1);
  });

  it("detects a Slack incoming webhook URL", () => {
    expect(detectSlackTokens(FAKE_WEBHOOK_URL)).toHaveLength(1);
  });

  it("does not match plain text containing the word slack", () => {
    expect(detectSlackTokens("let's post this in slack later")).toHaveLength(0);
  });
});
