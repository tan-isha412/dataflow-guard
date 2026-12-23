import { describe, it, expect, vi } from "vitest";
import { Window } from "happy-dom";
import { perplexityAdapter, createPerplexityAdapter } from "../src/content/adapters/perplexityAdapter.js";

describe("perplexityAdapter.matches", () => {
  it("matches www.perplexity.ai", () => {
    expect(perplexityAdapter.matches(new URL("https://www.perplexity.ai/"))).toBe(true);
  });

  it("matches the bare perplexity.ai host", () => {
    expect(perplexityAdapter.matches(new URL("https://perplexity.ai/search/abc123"))).toBe(true);
  });

  it("does not match an unrelated host", () => {
    expect(perplexityAdapter.matches(new URL("https://chatgpt.com/"))).toBe(false);
  });

  it("does not match a host that merely contains perplexity.ai as a substring", () => {
    expect(perplexityAdapter.matches(new URL("https://perplexity.ai.evil.example/"))).toBe(false);
  });
});

describe("perplexityAdapter.isChatPage", () => {
  it("treats every path as a chat page — verified live, there's no separate marketing/login gate", () => {
    expect(perplexityAdapter.isChatPage(new URL("https://www.perplexity.ai/"))).toBe(true);
    expect(perplexityAdapter.isChatPage(new URL("https://www.perplexity.ai/search/abc123"))).toBe(true);
  });
});

/**
 * Built against the REAL live DOM shape (verified 2026-12-22, see the
 * file-level comment in perplexityAdapter.js): no <form>, a
 * contenteditable div with role="textbox", and a button with
 * aria-label="Submit" that only exists once there's text.
 */
function buildPerplexityLikePage({ includeSubmitButton = true } = {}) {
  const window = new Window({ url: "https://www.perplexity.ai/" });
  const document = window.document;
  document.body.innerHTML = `
    <div class="composer-wrapper">
      <div contenteditable="true" role="textbox" aria-label="Ask anything…"></div>
      ${includeSubmitButton ? '<button type="button" aria-label="Submit">Submit</button>' : ""}
    </div>`;
  return { window, document };
}

describe("perplexityAdapter DOM interaction", () => {
  it("locatePromptInput finds the contenteditable composer (no form ancestor needed)", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    expect(adapter.locatePromptInput().getAttribute("role")).toBe("textbox");
  });

  it("getCurrentPromptText reads the composer's text", () => {
    const { document, window } = buildPerplexityLikePage();
    document.querySelector('[role="textbox"]').textContent = "what is the speed of light";
    const adapter = createPerplexityAdapter(document, window);
    expect(adapter.getCurrentPromptText()).toBe("what is the speed of light");
  });

  it("setPromptText writes into the composer and verifies the write landed", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    expect(adapter.setPromptText("redacted content")).toBe(true);
    expect(document.querySelector('[role="textbox"]').textContent).toBe("redacted content");
  });

  it("setPromptText returns false — and does not pretend to succeed — when the write doesn't verifiably land", () => {
    // Simulates exactly what was found live against the real
    // perplexity.ai composer: a synthetic write that silently has no
    // effect. Overriding textContent's setter to no-op reproduces that
    // failure mode without needing a live rich-text framework.
    const { document, window } = buildPerplexityLikePage();
    const input = document.querySelector('[role="textbox"]');
    input.textContent = "original secret text";
    Object.defineProperty(input, "textContent", {
      get() {
        return "original secret text";
      },
      set() {
        /* a stubborn rich-text editor ignoring the synthetic write */
      }
    });

    const adapter = createPerplexityAdapter(document, window);
    expect(adapter.setPromptText("REDACTED")).toBe(false);
  });
});

describe("perplexityAdapter.onSubmitAttempt — submission interception", () => {
  it("intercepts a Submit button click with non-empty content", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    document.querySelector('[role="textbox"]').textContent = "explain recursion";

    const callback = vi.fn();
    adapter.onSubmitAttempt(callback);

    const button = document.querySelector('[aria-label="Submit"]');
    const event = new window.MouseEvent("click", { bubbles: true, cancelable: true });
    button.dispatchEvent(event);

    expect(callback).toHaveBeenCalledWith("explain recursion");
    expect(event.defaultPrevented).toBe(true);
  });

  it("intercepts Enter (no Shift) on the composer", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    const input = document.querySelector('[role="textbox"]');
    input.textContent = "hello";

    const callback = vi.fn();
    adapter.onSubmitAttempt(callback);

    const event = new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    input.dispatchEvent(event);

    expect(callback).toHaveBeenCalledWith("hello");
  });

  it("does NOT intercept an empty submission", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);

    const callback = vi.fn();
    adapter.onSubmitAttempt(callback);

    const button = document.querySelector('[aria-label="Submit"]');
    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(callback).not.toHaveBeenCalled();
  });
});

describe("perplexityAdapter.submitApproved", () => {
  it("re-triggers the real submission without re-invoking onSubmitAttempt's callback", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    document.querySelector('[role="textbox"]').textContent = "original";

    const callback = vi.fn();
    adapter.onSubmitAttempt(callback);

    const clickSpy = vi.fn();
    document.querySelector('[aria-label="Submit"]').addEventListener("click", clickSpy);

    expect(adapter.submitApproved("original")).toBe(true);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(callback).not.toHaveBeenCalled();
  });

  it("writes redacted content before submitting when it differs from what's in the box", () => {
    const { document, window } = buildPerplexityLikePage();
    const adapter = createPerplexityAdapter(document, window);
    document.querySelector('[role="textbox"]').textContent = "my email is a@b.com";

    expect(adapter.submitApproved("my email is [EMAIL_REDACTED]")).toBe(true);
    expect(document.querySelector('[role="textbox"]').textContent).toBe("my email is [EMAIL_REDACTED]");
  });

  it("refuses to submit — rather than send the unredacted original — when the write can't be verified", () => {
    const { document, window } = buildPerplexityLikePage();
    const input = document.querySelector('[role="textbox"]');
    input.textContent = "my email is a@b.com";
    Object.defineProperty(input, "textContent", {
      get() {
        return "my email is a@b.com"; // never actually changes
      },
      set() {}
    });

    const adapter = createPerplexityAdapter(document, window);
    const clickSpy = vi.fn();
    document.querySelector('[aria-label="Submit"]').addEventListener("click", clickSpy);

    expect(adapter.submitApproved("my email is [EMAIL_REDACTED]")).toBe(false);
    expect(clickSpy).not.toHaveBeenCalled(); // never submitted the still-unredacted content
  });

  it("returns false when the composer or button can't be found", () => {
    const { document, window } = buildPerplexityLikePage({ includeSubmitButton: false });
    const adapter = createPerplexityAdapter(document, window);
    expect(adapter.submitApproved("x")).toBe(false);
  });
});
