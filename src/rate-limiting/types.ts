export type RateLimitKeyType = "ip" | "user" | "api-key";

interface BaseRateLimitPolicy {
  keyType: RateLimitKeyType;
}

export type RateLimitPolicy =
  | (BaseRateLimitPolicy & {
      algorithm: "fixed-window";
      limit: number;
      windowMs: number;
    })
  | (BaseRateLimitPolicy & {
      algorithm: "sliding-window-log";
      limit: number;
      windowMs: number;
    })
  | (BaseRateLimitPolicy & {
      algorithm: "sliding-window-counter";
      limit: number;
      windowMs: number;
    })
  | (BaseRateLimitPolicy & {
      algorithm: "token-bucket";
      capacity: number;
      refillRate: number;
    });