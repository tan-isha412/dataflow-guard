import { defineAdapter } from "./baseAdapter.js";
import { DESTINATION_TYPES } from "./destinationTypes.js";
import { createSubmitInterception } from "./submitInterception.js";

const PERPLEXITY_HOSTNAMES = new Set(["www.perplexity.ai", "perplexity.ai"]);

/**
 * Selectors VERIFIED live against the real www.perplexity.ai homepage
 * (2026-12-22, headless Chromium via Playwright, no login required —
 * Perplexity's anonymous-use homepage made this the first adapter in
 * this project actually checked against a live site rather than
 * guessed). The composer is a Lexical-style rich-text
 * contenteditable, not a plain <textarea> or <form> — there's no form
 * ancestor at all. The submit button only exists in the DOM once
 * there's text in the composer (confirmed by typing into it live),
 * which is fine: by the time a real user tries to submit, there's
 * always text there.
 */
const PROMPT_INPUT_SELECTORS = ['[contenteditable="true"][role="textbox"]'];

const SUBMIT_BUTTON_SELECTORS = ['button[aria-label="Submit" i]'];

function queryFirst(documentRef, selectors) {
  for (const selector of selectors) {
    const el = documentRef.querySelector(selector);
    if (el) return el;
  }
  return null;
}

function extractText(el) {
  if (!el) return "";
  return el.innerText ?? el.textContent ?? "";
}

/**
 * IMPORTANT, LIVE-VERIFIED FINDING: a plain `.textContent =` + a
 * synthetic "input" event (the approach chatgptAdapter.js already
 * used) does NOT update Perplexity's real composer — confirmed by
 * actually typing into it, overwriting it this way, and reading the
 * value back unchanged. A follow-up attempt using a synthetic
 * InputEvent + execCommand('insertText') got PARTIALLY accepted by
 * the framework but produced duplicated/garbled text — worse than a
 * clean no-op. Real, OS-level trusted keyboard input (which a browser
 * extension content script cannot dispatch — that's a hard Chrome
 * restriction, not something fixable in this codebase) is the only
 * thing that reliably worked in testing.
 *
 * So this function is a best-effort attempt, not a guaranteed write —
 * which is exactly why submitApproved() below re-reads the composer
 * and verifies the write actually landed before ever clicking submit,
 * rather than assuming success and risking the ORIGINAL unredacted
 * content going out while the rest of the system believes the
 * redacted version was sent.
 */
function writeText(el, text, windowRef) {
  el.textContent = text;
  el.dispatchEvent(new windowRef.Event("input", { bubbles: true }));
}

/**
 * Builds a Perplexity adapter instance. Accepts documentRef/windowRef
 * so tests can inject fakes instead of requiring a real DOM — the
 * production adapter (perplexityAdapter, exported below) just calls
 * this with the real document/window.
 */
export function createPerplexityAdapter(documentRef = globalThis.document, windowRef = globalThis.window) {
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
    // Verified write, not an assumed one — see the file-level note on
    // writeText() above for why this matters here specifically.
    return extractText(input).trim() === text.trim();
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
      if (extractText(input).trim() !== finalContent.trim()) {
        // The write didn't take — refuse to submit rather than send
        // the original, still-unredacted content under a false belief
        // it was replaced. See the file-level note on writeText().
        return false;
      }
    }

    return interception.markApprovedSubmission(() => {
      button.click();
      return true;
    });
  }

  return defineAdapter({
    id: "perplexity",

    matches(url) {
      return PERPLEXITY_HOSTNAMES.has(url.hostname);
    },

    getDestination() {
      return {
        destinationId: "perplexity",
        provider: "Perplexity AI",
        destinationType: DESTINATION_TYPES.EXTERNAL_AI,
        displayName: "Perplexity"
      };
    },

    isChatPage() {
      // Unlike ChatGPT, there's no separate marketing/login page at a
      // different path — the homepage ("/") IS the ask-a-question
      // page, and a follow-up/search results page keeps the same
      // composer. Verified live: the composer is present and usable
      // on "/" with no login at all.
      return true;
    },

    locatePromptInput,
    getCurrentPromptText,
    onSubmitAttempt: interception.onSubmitAttempt,
    setPromptText,
    submitApproved
  });
}

export const perplexityAdapter = createPerplexityAdapter();
