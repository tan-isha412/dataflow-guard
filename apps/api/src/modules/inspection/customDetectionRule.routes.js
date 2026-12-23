import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../middleware/errorHandler.js";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validate } from "../../middleware/validate.js";
import { SENSITIVITY_LEVELS } from "@dataflow-guardian/shared";
import * as ruleService from "./customDetectionRule.service.js";

const router = Router();
router.use(requireAuth);

// Same permission as policy configuration ("policies:write") rather
// than a new permission key — a custom detection rule IS detection
// configuration, the same category of thing an ADMIN/SECURITY_ANALYST
// already manages, not a distinct capability.
const ruleSchema = z.object({
  name: z.string().min(1),
  pattern: z.string().min(1),
  sensitivity: z.enum(Object.values(SENSITIVITY_LEVELS)),
  confidence: z.number().min(0).max(1).optional(),
  enabled: z.boolean().optional()
});

router.get("/", asyncHandler(async (req, res) => {
  const rules = await ruleService.listRules(req.auth.organizationId);
  res.json(rules);
}));

router.post(
  "/",
  requirePermission("policies:write"),
  validate(ruleSchema),
  asyncHandler(async (req, res) => {
    const rule = await ruleService.createRule(req.auth.organizationId, req.body);
    res.status(201).json(rule);
  })
);

router.patch(
  "/:id",
  requirePermission("policies:write"),
  validate(ruleSchema.partial()),
  asyncHandler(async (req, res) => {
    const rule = await ruleService.updateRule(req.auth.organizationId, req.params.id, req.body);
    res.json(rule);
  })
);

router.delete(
  "/:id",
  requirePermission("policies:write"),
  asyncHandler(async (req, res) => {
    await ruleService.deleteRule(req.auth.organizationId, req.params.id);
    res.status(204).send();
  })
);

export default router;
