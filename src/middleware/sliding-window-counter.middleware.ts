import type { Request, RequestHandler } from "express";
import { consumeSlidingWindowCounter } from "../services/sliding-window-counter.service.js";

interface SlidingWindowCounterOptions {
  limit: number;
  windowMs: number;
  keyGenerator: (req: Request) => string;
}

export const slidingWindowCounterRateLimiter = ({
  limit,
  windowMs,
  keyGenerator
}: SlidingWindowCounterOptions): RequestHandler => {
  return async (req, res, next) => {
    try {
      const key = `rate-limit:${keyGenerator(req)}`;

      const result = await consumeSlidingWindowCounter(
        key,
        limit,
        windowMs
      );

      res.setHeader("RateLimit-Limit", limit);
      res.setHeader(
        "RateLimit-Remaining",
        Math.max(0, Math.floor(limit - result.estimatedCount))
      );

      if (!result.allowed) {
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