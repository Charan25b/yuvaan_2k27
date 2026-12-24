import { createHash, timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";

const digest = (value: string) => createHash("sha256").update(value).digest();

export function visitorKey(req: Request): string {
  const secret = process.env.SITE_PROXY_SECRET;
  const sent = req.get("X-Yuvaan-Proxy");
  const visitor = req.get("X-Yuvaan-Visitor");
  if (secret && sent && visitor && visitor.length <= 64 && timingSafeEqual(digest(sent), digest(secret))) {
    return /^[0-9a-f:.]+$/i.test(visitor) ? ipKeyGenerator(visitor) : visitor;
  }
  return ipKeyGenerator(req.ip ?? "unknown");
}

export function visitorEmailKey(req: Request): string {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "";
  return `${visitorKey(req)}|${digest(email).toString("base64url")}`;
}
