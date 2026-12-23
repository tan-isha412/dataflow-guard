import { defineAdapter } from "./baseAdapter.js";
import { DESTINATION_TYPES } from "./destinationTypes.js";
import { createSubmitInterception } from "./submitInterception.js";

const CHATGPT_HOSTNAMES = new Set(["chatgpt.com", "chat.openai.com"]);

/**
 * Best-effort selectors for ChatGPT's prompt composer and send button.
 * IMPORTANT / HONEST LIMITATION: these were not verified against the
 * live chatgpt.com DOM — this development environment has no network
 * route to the real site (see the Phase 4/5 report). Multiple
 * candidates are tried in priority order, ending in a generic fallback
 * (any contenteditable/textarea inside a <form>), so a selector going
 * stale as ChatGPT changes its markup degrades gracefully instead of
 * breaking outright. What IS verified in a real browser is everything
 * downstream of "an element was found": text extraction, text
 * replacement, submit interception/dedup, and the message pipeline —
 * exercised against a synthetic page built to the same DOM shape (see
 * tests/playwright/prompt-interception.spec, run in real Chromium).
 */
const PROMPT_INPUT_SELECTORS = [
  "#prompt-textarea",
  'form [contenteditable="true"]',
  "form textarea"
];

const SUBMIT_BUTTON_SELECTORS = [
  '[data-testid="send-button"]',
  'button[aria-label*="Send" i]',
  'form button[type="submit"]'
];

function queryFirst(documentRef, selectors) {
  for (const selector of selectors) {
    const el = documentRef.querySelector(selector);
    if (el) return el;
  }
  return null;
}

function extractText(el) {
  if (!el) return "";
  if (el.tagName === "TEXTAREA") return el.value;
  return el.innerText ?? el.textContent ?? "";
}

/**
 * Writes text into a textarea or a contenteditable div in a way that
 * gives a React-controlled input a real chance of noticing the change
 * (a plain `.value =` / `.textContent =` assignment is frequently
 * ignored by React because it bypasses the tracked native setter).
 * Falls back to the plain assignment if the tracked setter isn't
 * available. Unverified against ChatGPT's actual React internals — see
 * the file-level limitation note above.
 */
function writeText(el, text, windowRef) {
  if (el.tagName === "TEXTAREA") {
    const nativeSetter = Object.getOwnPropertyDescriptor(windowRef.HTMLTextAreaElement.prototype, "value")?.set;
    if (nativeSetter) {
      nativeSetter.call(el, text);
    } else {
      el.value = text;
    }
    el.dispatchEvent(new windowRef.Event("input", { bubbles: true }));
    return;
  }

  el.textContent = text;
  el.dispatchEvent(new windowRef.Event("input", { bubbles: true }));
}

/**
 * Builds a ChatGPT adapter instance. Accepts documentRef/windowRef so
 * tests can inject fakes instead of requiring a real DOM (jsdom) — the
 * production adapter (chatgptAdapter, exported below) just calls this
 * with the real document/window.
 */
export function createChatgptAdapter(documentRef = globalThis.document, windowRef = globalThis.window) {
  function locatePromptInput() {
    return queryFirst(documentRef, PROMPT_INPUT_SELECTORS);
  }

  function locateSubmitButton() {
    return queryFirst(documentRef, SUBMIT_BUTTON_SELECTORS);
  }

  function getCurrentPromptText() {
    return extractText(locatePromptInput()).trim();
  }

  function setPromptText(text) {
    const input = locatePromptInput();
    if (!input) return false;
    writeText(input, text, windowRef);
    return true;
  }

  const interception = createSubmitInterception({
    documentRef,
    locatePromptInput,
    locateSubmitButton,
    getCurrentPromptText
  });

  function submitApproved(finalContent) {
    const input = locatePromptInput();
    const button = locateSubmitButton();
    if (!input || !button) return false;

    if (extractText(input).trim() !== finalContent.trim()) {
      writeText(input, finalContent, windowRef);
      // Verify the write actually landed before ever clicking submit.
      // Confirmed live against a real site (see perplexityAdapter.js's
      // file-level note): some rich-text composers silently ignore a
      // synthetic DOM write, which — without this check — would submit
      // the ORIGINAL, unredacted content while the rest of the system
      // believes the redacted version was sent. Not yet seen on
      // chatgpt.com itself (still unverified live either way, see the
      // limitation note above), but cheap enough to guard against
      // everywhere rather than assume it can't happen here too.
      if (extractText(input).trim() !== finalContent.trim()) {
        return false;
      }
    }

    return interception.markApprovedSubmission(() => {
      button.click();
      return true;
    });
  }

  return defineAdapter({
    id: "chatgpt",

    matches(url) {
      return CHATGPT_HOSTNAMES.has(url.hostname);
    },

    getDestination() {
      return {
        destinationId: "chatgpt",
        provider: "OpenAI",
        destinationType: DESTINATION_TYPES.EXTERNAL_AI,
        displayName: "ChatGPT"
      };
    },

    isChatPage(url) {
      return url.pathname === "/" || url.pathname.startsWith("/c/");
    },

    locatePromptInput,
    getCurrentPromptText,
    onSubmitAttempt: interception.onSubmitAttempt,
    setPromptText,
    submitApproved
  });
}

export const chatgptAdapter = createChatgptAdapter();
