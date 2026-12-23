import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";

describe("Custom detection rule CRUD", () => {
  let accessToken;
  let ruleId;

  beforeAll(async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      email: `custom-rule-crud-${Date.now()}@example.com`,
      password: "password123", fullName: "Test", organizationName: "Test Org"
    });
    accessToken = res.body.accessToken;
  });

  it("creates a custom detection rule", async () => {
    const res = await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ name: "Internal employee IDs", pattern: "EMP-\\d{6}", sensitivity: "HIGH" });
    expect(res.status).toBe(201);
    expect(res.body.confidence).toBe(0.8); // the schema default, not something the client had to supply
    ruleId = res.body.id;
  });

  it("lists it back", async () => {
    const res = await request(app).get("/api/v1/custom-rules").set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.some((r) => r.id === ruleId)).toBe(true);
  });

  it("updates it", async () => {
    const res = await request(app).patch(`/api/v1/custom-rules/${ruleId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ sensitivity: "CRITICAL" });
    expect(res.status).toBe(200);
    expect(res.body.sensitivity).toBe("CRITICAL");
  });

  it("rejects an invalid regex pattern rather than accepting it and breaking detection later", async () => {
    const res = await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ name: "Broken", pattern: "(unterminated[", sensitivity: "HIGH" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_PATTERN");
  });

  it("rejects an invalid sensitivity level", async () => {
    const res = await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ name: "Bad sensitivity", pattern: "x", sensitivity: "SUPER_HIGH" });
    expect(res.status).toBe(400);
  });

  it("deletes it", async () => {
    const res = await request(app).delete(`/api/v1/custom-rules/${ruleId}`).set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(204);
  });

  it("404s updating a rule that no longer exists", async () => {
    const res = await request(app).patch(`/api/v1/custom-rules/${ruleId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ sensitivity: "HIGH" });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("CUSTOM_RULE_NOT_FOUND");
  });
});

describe("Custom detection rule organization isolation", () => {
  it("one org can never update or delete another org's rule, even with a correctly-guessed id", async () => {
    const orgA = await request(app).post("/api/v1/auth/register").send({
      email: `custom-rule-org-a-${Date.now()}@example.com`,
      password: "password123", fullName: "A", organizationName: "Org A"
    });
    const orgB = await request(app).post("/api/v1/auth/register").send({
      email: `custom-rule-org-b-${Date.now()}@example.com`,
      password: "password123", fullName: "B", organizationName: "Org B"
    });

    const created = await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${orgA.body.accessToken}`)
      .send({ name: "Org A's rule", pattern: "SECRET-A", sensitivity: "HIGH" });
    const ruleId = created.body.id;

    const crossOrgUpdate = await request(app).patch(`/api/v1/custom-rules/${ruleId}`)
      .set("Authorization", `Bearer ${orgB.body.accessToken}`)
      .send({ sensitivity: "CRITICAL" });
    expect(crossOrgUpdate.status).toBe(404);

    const crossOrgDelete = await request(app).delete(`/api/v1/custom-rules/${ruleId}`)
      .set("Authorization", `Bearer ${orgB.body.accessToken}`);
    expect(crossOrgDelete.status).toBe(404);

    const orgBList = await request(app).get("/api/v1/custom-rules").set("Authorization", `Bearer ${orgB.body.accessToken}`);
    expect(orgBList.body.some((r) => r.id === ruleId)).toBe(false);
  });
});

describe("Custom detection rule — actually wired into real detection (the bug this feature fixes)", () => {
  it("a newly created custom rule is detected on the very next /inspection/scan call — not just stored", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      email: `custom-rule-wiring-${Date.now()}@example.com`,
      password: "password123", fullName: "Test", organizationName: "Test Org"
    });
    const token = res.body.accessToken;

    // Before the rule exists, this string matches no detector at all.
    const before = await request(app).post("/api/v1/inspection/scan")
      .set("Authorization", `Bearer ${token}`)
      .send({ content: "the employee id is EMP-204817" });
    expect(before.body.detections).toHaveLength(0);

    await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Internal employee IDs", pattern: "EMP-\\d{6}", sensitivity: "HIGH" });

    const after = await request(app).post("/api/v1/inspection/scan")
      .set("Authorization", `Bearer ${token}`)
      .send({ content: "the employee id is EMP-204817" });
    expect(after.body.detections).toHaveLength(1);
    expect(after.body.detections[0].type).toBe("CUSTOM");
  });

  it("a disabled custom rule is not applied", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      email: `custom-rule-disabled-${Date.now()}@example.com`,
      password: "password123", fullName: "Test", organizationName: "Test Org"
    });
    const token = res.body.accessToken;

    const created = await request(app).post("/api/v1/custom-rules")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Disabled rule", pattern: "EMP-\\d{6}", sensitivity: "HIGH", enabled: false });
    expect(created.body.enabled).toBe(false);

    const scan = await request(app).post("/api/v1/inspection/scan")
      .set("Authorization", `Bearer ${token}`)
      .send({ content: "the employee id is EMP-204817" });
    expect(scan.body.detections).toHaveLength(0);
  });
});
