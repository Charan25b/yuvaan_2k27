import { Router } from "express";
import { csrfProtection } from "../../middleware/csrf.middleware.js";
import { requireAuth } from "../auth/auth.middleware.js";
import { handleError } from "../event-registrations/event-registrations.controller.js";
import { requireSite } from "./site.middleware.js";
import { listedEventSchema, siteEventSchema } from "./site.schemas.js";
import { allSiteRegistrations, mySiteRegistrations, registerForListedEvent, registerForSiteEvent } from "./site.service.js";

export const siteRouter = Router();

siteRouter.use(requireSite);

siteRouter.post("/registrations", requireAuth, csrfProtection, async (req, res, next) => {
  try {
    const listed = listedEventSchema.strict().safeParse(req.body);
    const data = listed.success
      ? await registerForListedEvent(req.authUser!.id, listed.data.slug)
      : await registerForSiteEvent(req.authUser!.id, siteEventSchema.parse(req.body));
    res.status(201).json({ success: true, data });
  } catch (error) {
    handleError(error, res, next);
  }
});

siteRouter.get("/registrations/mine", requireAuth, async (req, res) => {
  res.json({ success: true, data: { items: await mySiteRegistrations(req.authUser!.id) } });
});

siteRouter.get("/registrations", async (_req, res) => {
  res.json({ success: true, data: { items: await allSiteRegistrations() } });
});
