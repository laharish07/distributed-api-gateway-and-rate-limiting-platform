import type { RateLimitPolicy } from "../rate-limiting/types.js";

export const rateLimitPolicies = {
  demo: {
    algorithm: "fixed-window",
    keyType: "ip",
    limit: 5,
    windowMs: 60_000
  },

  products: {
    algorithm: "sliding-window-log",
    keyType: "ip",
    limit: 5,
    windowMs: 60_000
  },

  orders: {
    algorithm: "sliding-window-counter",
    keyType: "user",
    limit: 10,
    windowMs: 60_000
  },

  users: {
    algorithm: "token-bucket",
    keyType: "api-key",
    capacity: 10,
    refillRate: 2
  }
} satisfies Record<string, RateLimitPolicy>;