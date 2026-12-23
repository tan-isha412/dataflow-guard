import { SENSITIVITY_LEVELS } from "@dataflow-guardian/shared";
import { AppError } from "../../middleware/errorHandler.js";
import * as repository from "./customDetectionRule.repository.js";

// A bad regex is rejected HERE, at creation/update time, as a 400 the
// admin who typed it sees immediately — not discovered later as a 500
// on every real inspection that runs this org's rules (customPattern.
// detector.js's `new RegExp(rule.pattern, "g")` would throw on an
// invalid pattern with no try/catch of its own).
function assertValidPattern(pattern) {
  try {
    new RegExp(pattern, "g");
  } catch {
    throw new AppError(`"${pattern}" is not a valid regular expression`, 400, "INVALID_PATTERN");
  }
}

function assertValidSensitivity(sensitivity) {
  if (!Object.values(SENSITIVITY_LEVELS).includes(sensitivity)) {
    throw new AppError(`"${sensitivity}" is not a valid sensitivity level`, 400, "INVALID_SENSITIVITY");
  }
}

export function listRules(organizationId) {
  return repository.findRulesByOrganization(organizationId);
}

export async function createRule(organizationId, input) {
  assertValidPattern(input.pattern);
  assertValidSensitivity(input.sensitivity);
  return repository.createRule({ ...input, organizationId });
}

export async function updateRule(organizationId, ruleId, input) {
  // Ownership check happens HERE, not trusted from the client — same
  // reasoning as policy.service.js's updatePolicy/deletePolicy: a
  // request to update someone else's rule must fail even with a
  // correctly-guessed ruleId, because organizationId always comes
  // from the verified JWT.
  const rules = await repository.findRulesByOrganization(organizationId);
  const owns = rules.some((r) => r.id === ruleId);
  if (!owns) {
    throw new AppError("Custom detection rule not found", 404, "CUSTOM_RULE_NOT_FOUND");
  }
  if (input.pattern !== undefined) assertValidPattern(input.pattern);
  if (input.sensitivity !== undefined) assertValidSensitivity(input.sensitivity);
  return repository.updateRule(ruleId, input);
}

export async function deleteRule(organizationId, ruleId) {
  const rules = await repository.findRulesByOrganization(organizationId);
  const owns = rules.some((r) => r.id === ruleId);
  if (!owns) {
    throw new AppError("Custom detection rule not found", 404, "CUSTOM_RULE_NOT_FOUND");
  }
  return repository.deleteRule(ruleId);
}

/**
 * Feeds detectSensitiveData() via inspect.service.js — the real
 * pipeline entry point. Shaped to match what customPattern.detector.js
 * already expects (id/pattern/sensitivity/confidence).
 */
export function getEnabledRulesForDetection(organizationId) {
  return repository.findEnabledRulesByOrganization(organizationId);
}
