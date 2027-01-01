import { randomUUID } from "node:crypto";
import redisClient from "../config/redis.js";

const SLIDING_WINDOW_SCRIPT = `
local key = KEYS[1]

local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

local windowStart = now - windowMs

redis.call("ZREMRANGEBYSCORE", key, "-inf", windowStart)

local count = redis.call("ZCARD", key)

if count < limit then
    redis.call("ZADD", key, now, member)
    redis.call("PEXPIRE", key, windowMs)

    return {1, count + 1, 0}
end

local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
local retryAfter = tonumber(oldest[2]) + windowMs - now

return {0, count, retryAfter}
`;

interface SlidingWindowResult {
  allowed: boolean;
  count: number;
  retryAfter: number;
}

export const consumeSlidingWindowLog = async (
  key: string,
  limit: number,
  windowMs: number
): Promise<SlidingWindowResult> => {
  const now = Date.now();

  const result = await redisClient.eval(
    SLIDING_WINDOW_SCRIPT,
    {
      keys: [key],
      arguments: [
        String(now),
        String(windowMs),
        String(limit),
        randomUUID()
      ]
    }
  ) as [number, number, number];

  return {
    allowed: result[0] === 1,
    count: result[1],
    retryAfter: result[2]
  };
};