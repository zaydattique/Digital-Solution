import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import type { ContactService } from "../src/services/contact.service.js";
import { testEnv, validContactRequest } from "./fixtures.js";

function createService(): ContactService {
  return {
    submit: vi.fn(async (payload) => ({
      record: {
        id: 1,
        ...payload,
        context: payload.context ?? null,
        createdAt: new Date("2026-09-20T00:00:00.000Z"),
      },
      notificationSent: true,
    })),
  };
}

describe("Express API", () => {
  it("returns a safe health response and request id", async () => {
    const response = await request(createApp({ env: testEnv, contactService: createService() }))
      .get("/api/health")
      .expect(200);

    expect(response.body.data).toEqual({ service: "havocx-agency-api", status: "ok" });
    expect(response.headers["x-request-id"]).toBeTypeOf("string");
  });

  it("validates requests before invoking the service", async () => {
    const service = createService();
    const response = await request(createApp({ env: testEnv, contactService: service }))
      .post("/api/v1/contact")
      .send({ name: "Only a name" })
      .expect(422);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(service.submit).not.toHaveBeenCalled();
  });

  it("accepts a valid contact request", async () => {
    const service = createService();
    const response = await request(createApp({ env: testEnv, contactService: service }))
      .post("/api/v1/contact")
      .set("Origin", "http://localhost:3000")
      .send(validContactRequest)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(service.submit).toHaveBeenCalledWith(validContactRequest);
    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
  });

  it("rejects a browser origin outside the allowlist", async () => {
    const response = await request(createApp({ env: testEnv, contactService: createService() }))
      .get("/api/health")
      .set("Origin", "https://malicious.example")
      .expect(403);

    expect(response.body.error.code).toBe("ORIGIN_NOT_ALLOWED");
  });

  it("rejects unauthorized preflight origins before contact processing", async () => {
    const service = createService();
    const response = await request(createApp({ env: testEnv, contactService: service }))
      .options("/api/v1/contact")
      .set("Origin", "https://unknown.vercel.app")
      .set("Access-Control-Request-Method", "POST")
      .expect(403);

    expect(response.body.error.code).toBe("ORIGIN_NOT_ALLOWED");
    expect(service.submit).not.toHaveBeenCalled();
  });

  it("accepts valid unicode names after schema validation", async () => {
    const service = createService();
    const payload = { ...validContactRequest, name: "محمد علی" };
    await request(createApp({ env: testEnv, contactService: service }))
      .post("/api/v1/contact")
      .send(payload)
      .expect(201);
    expect(service.submit).toHaveBeenCalledWith(payload);
  });

  it("rejects enquiry inbox requests without the internal CMS token", async () => {
    const response = await request(createApp({ env: testEnv, contactService: createService() }))
      .get("/api/v1/enquiries").expect(401);
    expect(response.headers["cache-control"]).toContain("no-store");
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("requires administrative authorization on new endpoints",async()=>{
    const app=createApp({env:testEnv,contactService:createService()});
    await request(app).post("/api/v1/admin/attempt").expect(401);
    await request(app).post("/api/v1/admin/sessions/check").expect(401);
    await request(app).get("/api/v1/admin/audit").expect(401);
    await request(app).put("/api/v1/enquiries/1").send({status:"new",notes:""}).expect(401);
  });
  it("returns consistent JSON for unknown routes", async () => {
    const response = await request(createApp({ env: testEnv, contactService: createService() }))
      .get("/missing")
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("rate limits repeated contact attempts", async () => {
    const env = { ...testEnv, CONTACT_RATE_LIMIT_MAX: 2 };
    const app = createApp({ env, contactService: createService() });

    await request(app).post("/api/v1/contact").send(validContactRequest).expect(201);
    await request(app).post("/api/v1/contact").send(validContactRequest).expect(201);
    const response = await request(app).post("/api/v1/contact").send(validContactRequest).expect(429);

    expect(response.body.error.code).toBe("RATE_LIMITED");
  });
});
