import type { RateLimitPolicy } from "../rate-limiting/types.js";

export const rateLimitPolicies = {
  demo: {
    algorithm: "fixed-window",
    limit: 5,
    windowMs: 60_000
  },

  products: {
    algorithm: "sliding-window-log",
    limit: 5,
    windowMs: 60_000
  },

  orders: {
    algorithm: "sliding-window-counter",
    limit: 10,
    windowMs: 60_000
  },

  users: {
    algorithm: "token-bucket",
    capacity: 10,
    refillRate: 2
  }
} satisfies Record<string, RateLimitPolicy>;