import type { Request, RequestHandler } from "express";
import { consumeSlidingWindowLog } from "../services/sliding-window-log.service.js";

interface SlidingWindowOptions {
  limit: number;
  windowMs: number;
  keyGenerator: (req: Request) => string;
}

export const slidingWindowLogRateLimiter = ({
  limit,
  windowMs,
  keyGenerator
}: SlidingWindowOptions): RequestHandler => {
  return async (req, res, next) => {
    try {
      const key = `rate-limit:${keyGenerator(req)}`;

      const result = await consumeSlidingWindowLog(
        key,
        limit,
        windowMs
      );

      res.setHeader("RateLimit-Limit", limit);
      res.setHeader(
        "RateLimit-Remaining",
        Math.max(0, limit - result.count)
      );

      if (!result.allowed) {
        const retryAfter = Math.max(
          1,
          Math.ceil(result.retryAfter / 1000)
        );

        res.setHeader("Retry-After", retryAfter);

        res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later.",
          retryAfter
        });

        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};