import type { Request, RequestHandler } from "express";
import { consumeToken } from "../services/token-bucket.service.js";

interface TokenBucketOptions {
  capacity: number;
  refillRate: number;
  keyGenerator: (req: Request) => string;
}

export const tokenBucketRateLimiter = ({
  capacity,
  refillRate,
  keyGenerator
}: TokenBucketOptions): RequestHandler => {
  return async (req, res, next) => {
    try {
      const key = `rate-limit:${keyGenerator(req)}`;

      const result = await consumeToken(
        key,
        capacity,
        refillRate
      );

      res.setHeader("RateLimit-Limit", capacity);
      res.setHeader(
        "RateLimit-Remaining",
        Math.floor(result.remainingTokens)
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