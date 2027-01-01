import type { RequestHandler } from "express";

import {
  consumeSlidingWindowCounter
} from "../services/sliding-window-counter.service.js";

interface SlidingWindowCounterOptions {
  limit: number;
  windowMs: number;
}

export const slidingWindowCounterRateLimiter = ({
  limit,
  windowMs
}: SlidingWindowCounterOptions): RequestHandler => {
  return async (req, res, next) => {
    try {
      const key = `rate-limit:sliding-counter:${req.ip}`;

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