import type { RequestHandler } from "express";
import { consumeFixedWindow } from "../services/fixed-window.service.js";

interface FixedWindowOptions {
  limit: number;
  windowMs: number;
}

export const fixedWindowRateLimiter = ({
  limit,
  windowMs
}: FixedWindowOptions): RequestHandler => {
  return async (req, res, next) => {
    try {
      const key = `rate-limit:fixed:${req.ip}`;

      const result = await consumeFixedWindow(key, windowMs);

      const remaining = Math.max(0, limit - result.count);

      res.setHeader("RateLimit-Limit", limit);
      res.setHeader("RateLimit-Remaining", remaining);
      res.setHeader(
        "RateLimit-Reset",
        Math.ceil(result.ttl / 1000)
      );

      if (result.count > limit) {
        res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later."
        });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};