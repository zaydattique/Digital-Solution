import { Router } from "express";
import type { AppEnv } from "../config/env.js";
import { createContactController } from "../controllers/contact.controller.js";
import { createContactRateLimit } from "../middleware/rate-limit.js";
import { validateBody } from "../middleware/validate.js";
import { contactRequestSchema } from "../schemas/contact.schema.js";
import { verifyAdminKey } from "./site.routes.js";
import { listEnquiries } from "../repositories/contact.repository.js";
import type { ContactService } from "../services/contact.service.js";

export function createContactRouter(service: ContactService, env: AppEnv): Router {
  const router = Router();

  router.post(
    "/contact",
    createContactRateLimit(env),
    validateBody(contactRequestSchema),
    createContactController(service),
  );

  // Internal server-to-server endpoint. The public Next proxy only supports POST /contact.
  router.get("/enquiries", async (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!verifyAdminKey(req.get("X-Admin-Key"))) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Not authorized" } }); return;
    }
    const q = req.query.q ?? "";
    const rawPage = req.query.page ?? "1";
    if (typeof q !== "string" || q.length > 100 || typeof rawPage !== "string" || !/^\d{1,4}$/.test(rawPage) || Number(rawPage) < 1) {
      res.status(400).json({ success: false, error: { code: "INVALID_FILTER", message: "Invalid enquiry filter" } }); return;
    }
    try { res.json({ success: true, data: await listEnquiries(q.trim(), Number(rawPage)) }); } catch (error) { next(error); }
  });
  return router;
}
