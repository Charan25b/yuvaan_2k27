import { createHash, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const digest = (value: string) => createHash("sha256").update(value).digest();

export function fromSite(sent: string | undefined): boolean {
  const secret = process.env.SITE_PROXY_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return Boolean(sent) && timingSafeEqual(digest(sent!), digest(secret));
}

export function requireSite(req: Request, res: Response, next: NextFunction): void {
  if (fromSite(req.get("X-Yuvaan-Proxy"))) {
    next();
    return;
  }
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "The requested resource was not found." },
  });
}
