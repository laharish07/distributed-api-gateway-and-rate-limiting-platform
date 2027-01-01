import type { RequestHandler } from "express";
import type { RateLimitPolicy } from "./types.js";
import { generateRateLimitKey } from "./key-generator.js";

import { fixedWindowRateLimiter } from "../middleware/fixed-window.middleware.js";
import { slidingWindowLogRateLimiter } from "../middleware/sliding-window-log.middleware.js";
import { slidingWindowCounterRateLimiter } from "../middleware/sliding-window-counter.middleware.js";
import { tokenBucketRateLimiter } from "../middleware/token-bucket.middleware.js";

export const createRateLimiter = (
  policy: RateLimitPolicy
): RequestHandler => {
  const keyGenerator = (req: Parameters<RequestHandler>[0]) =>
    generateRateLimitKey(req, policy.keyType, policy.algorithm);

  switch (policy.algorithm) {
    case "fixed-window":
      return fixedWindowRateLimiter({
        limit: policy.limit,
        windowMs: policy.windowMs,
        keyGenerator
      });

    case "sliding-window-log":
      return slidingWindowLogRateLimiter({
        limit: policy.limit,
        windowMs: policy.windowMs,
        keyGenerator
      });

    case "sliding-window-counter":
      return slidingWindowCounterRateLimiter({
        limit: policy.limit,
        windowMs: policy.windowMs,
        keyGenerator
      });

    case "token-bucket":
      return tokenBucketRateLimiter({
        capacity: policy.capacity,
        refillRate: policy.refillRate,
        keyGenerator
      });
  }
};