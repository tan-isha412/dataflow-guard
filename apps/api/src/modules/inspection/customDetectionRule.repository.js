import { prisma } from "../../config/db.js";

export function findRulesByOrganization(organizationId) {
  // All rules, enabled or not — the dashboard list needs to show
  // disabled rules too (so an admin can re-enable one), unlike
  // policy.repository.js's findPoliciesByOrganization which only
  // returns enabled ones because nothing re-lists disabled policies.
  return prisma.customDetectionRule.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" }
  });
}

export function findEnabledRulesByOrganization(organizationId) {
  // What inspect.service.js actually feeds into detectCustomPatterns().
  return prisma.customDetectionRule.findMany({
    where: { organizationId, enabled: true }
  });
}

export function createRule(data) {
  return prisma.customDetectionRule.create({ data });
}

export function updateRule(id, data) {
  return prisma.customDetectionRule.update({ where: { id }, data });
}

export function deleteRule(id) {
  return prisma.customDetectionRule.delete({ where: { id } });
}
