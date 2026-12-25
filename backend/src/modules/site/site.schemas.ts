import { z } from "zod";

export const siteEventSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000),
  venue: z.string().trim().max(200).optional(),
  day: z.union([z.literal(1), z.literal(2)]).optional(),
}).strict();

export const listedEventSchema = siteEventSchema.pick({ slug: true });

export type SiteEvent = z.infer<typeof siteEventSchema>;
