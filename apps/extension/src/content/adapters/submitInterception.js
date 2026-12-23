/**
 * The submission-interception logic (capture-phase click/Enter
 * listeners, the composing/empty-content guards, and the
 * loop-prevention flag for the extension's own re-submissions) is
 * entirely site-agnostic — it only needs an adapter's own
 * locatePromptInput/locateSubmitButton/getCurrentPromptText. Factored
 * out here so every adapter (chatgptAdapter.js, perplexityAdapter.js,
 * and whatever comes after) shares one implementation instead of
 * copy-pasting ~50 lines of security-critical interception logic per
 * site, which would multiply the risk of a subtle inconsistency
 * between adapters.
 *
 * @param {Object} deps
 * @param {Document} deps.documentRef
 * @param {() => (Element|null)} deps.locatePromptInput
 * @param {() => (Element|null)} deps.locateSubmitButton
 * @param {() => string} deps.getCurrentPromptText
 */
export function createSubmitInterception({ documentRef, locatePromptInput, locateSubmitButton, getCurrentPromptText }) {
  // True while the extension itself is in the middle of re-submitting
  // an approved/redacted prompt, so the same click/Enter WE trigger
  // isn't intercepted as a second "user" attempt — the loop-prevention
  // boundary.
  let approvedSubmissionInFlight = false;

  function isComposing(event) {
    return event.isComposing === true;
  }

  function handleAttempt(event, callback) {
    if (approvedSubmissionInFlight) {
      return; // our own re-submission — let it through untouched
    }

    const content = getCurrentPromptText();
    if (!content) {
      return; // nothing to inspect; let the site's own empty-input handling run
    }

    // Stop the site from ever seeing this attempt until a decision
    // comes back — the central security property this exists for.
    event.preventDefault();
    event.stopImmediatePropagation();
    callback(content);
  }

  function onSubmitAttempt(callback) {
    function handleClick(event) {
      const button = locateSubmitButton();
      if (button && (event.target === button || button.contains(event.target))) {
        handleAttempt(event, callback);
      }
    }

    function handleKeydown(event) {
      if (event.key !== "Enter" || event.shiftKey || isComposing(event)) {
        return;
      }
      const input = locatePromptInput();
      if (input && (event.target === input || input.contains(event.target))) {
        handleAttempt(event, callback);
      }
    }

    // Listening on `document` in the CAPTURE phase — rather than on the
    // input/button elements directly — means this keeps working even
    // when the site's own framework unmounts and re-mounts those
    // elements (a fresh querySelector happens on every event, never a
    // stale cached reference), and it runs before the site's own
    // bubble-phase handlers, which is what makes preventDefault()/
    // stopImmediatePropagation() actually effective.
    documentRef.addEventListener("click", handleClick, true);
    documentRef.addEventListener("keydown", handleKeydown, true);

    return function unsubscribe() {
      documentRef.removeEventListener("click", handleClick, true);
      documentRef.removeEventListener("keydown", handleKeydown, true);
    };
  }

  /**
   * Runs `performSubmit` with the loop-prevention flag held — use this
   * to wrap the real button.click()/Enter re-dispatch in
   * submitApproved() so onSubmitAttempt's own listeners don't treat it
   * as a new user attempt.
   */
  function markApprovedSubmission(performSubmit) {
    approvedSubmissionInFlight = true;
    try {
      return performSubmit();
    } finally {
      // The click is dispatched and handled synchronously by our own
      // capture-phase listener before this line resumes, so it's safe
      // to clear the flag right after.
      approvedSubmissionInFlight = false;
    }
  }

  return { onSubmitAttempt, markApprovedSubmission };
}
