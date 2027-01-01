export type RateLimitPolicy =
  | {
      algorithm: "fixed-window";
      limit: number;
      windowMs: number;
    }
  | {
      algorithm: "sliding-window-log";
      limit: number;
      windowMs: number;
    }
  | {
      algorithm: "sliding-window-counter";
      limit: number;
      windowMs: number;
    }
  | {
      algorithm: "token-bucket";
      capacity: number;
      refillRate: number;
    };