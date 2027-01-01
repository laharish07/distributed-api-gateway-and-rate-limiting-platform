import redisClient from "../config/redis.js";

const SLIDING_WINDOW_COUNTER_SCRIPT = `
local key = KEYS[1]

local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])

local currentWindow = math.floor(now / windowMs)
local previousWindow = currentWindow - 1

local currentKey = key .. ":" .. currentWindow
local previousKey = key .. ":" .. previousWindow

local currentCount = tonumber(redis.call("GET", currentKey) or 0)
local previousCount = tonumber(redis.call("GET", previousKey) or 0)

local elapsed = now % windowMs
local weight = 1 - (elapsed / windowMs)

local estimatedCount = currentCount + (previousCount * weight)

if estimatedCount >= limit then
    return {0, currentCount, estimatedCount}
end

currentCount = redis.call("INCR", currentKey)
redis.call("PEXPIRE", currentKey, windowMs * 2)

return {1, currentCount, estimatedCount + 1}
`;

interface SlidingWindowCounterResult {
  allowed: boolean;
  currentCount: number;
  estimatedCount: number;
}

export const consumeSlidingWindowCounter = async (
  key: string,
  limit: number,
  windowMs: number
): Promise<SlidingWindowCounterResult> => {
  const result = await redisClient.eval(
    SLIDING_WINDOW_COUNTER_SCRIPT,
    {
      keys: [key],
      arguments: [
        String(Date.now()),
        String(windowMs),
        String(limit)
      ]
    }
  ) as [number, number, number];

  return {
    allowed: result[0] === 1,
    currentCount: result[1],
    estimatedCount: result[2]
  };
};