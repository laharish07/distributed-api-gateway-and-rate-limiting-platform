import redisClient from "../config/redis.js";

const FIXED_WINDOW_SCRIPT = `
local current = redis.call("INCR", KEYS[1])

if current == 1 then
    redis.call("PEXPIRE", KEYS[1], ARGV[1])
end

local ttl = redis.call("PTTL", KEYS[1])

return { current, ttl }
`;

interface RateLimitResult {
  count: number;
  ttl: number;
}

export const consumeFixedWindow = async (
  key: string,
  windowMs: number
): Promise<RateLimitResult> => {
  const result = await redisClient.eval(
    FIXED_WINDOW_SCRIPT,
    {
      keys: [key],
      arguments: [String(windowMs)]
    }
  ) as number[];

  return {
    count: result[0]!,
    ttl: result[1]!
  };
};