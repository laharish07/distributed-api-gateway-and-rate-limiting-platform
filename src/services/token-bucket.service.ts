import redisClient from "../config/redis.js";

const TOKEN_BUCKET_SCRIPT = `
local key = KEYS[1]

local capacity = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local requested = tonumber(ARGV[4])

local bucket = redis.call("HMGET", key, "tokens", "timestamp")

local tokens = tonumber(bucket[1])
local lastRefill = tonumber(bucket[2])

if tokens == nil then
    tokens = capacity
    lastRefill = now
end

local elapsed = math.max(0, now - lastRefill)

local refilled = elapsed * refillRate / 1000

tokens = math.min(capacity, tokens + refilled)

local allowed = 0
local retryAfter = 0

if tokens >= requested then
    tokens = tokens - requested
    allowed = 1
else
    retryAfter = math.ceil(
        (requested - tokens) / refillRate * 1000
    )
end

redis.call(
    "HSET",
    key,
    "tokens", tokens,
    "timestamp", now
)

redis.call("PEXPIRE", key, math.ceil(capacity / refillRate * 1000) * 2)

return {allowed, tokens, retryAfter}
`;

interface TokenBucketResult {
  allowed: boolean;
  remainingTokens: number;
  retryAfter: number;
}

export const consumeToken = async (
  key: string,
  capacity: number,
  refillRate: number
): Promise<TokenBucketResult> => {
  const result = await redisClient.eval(
    TOKEN_BUCKET_SCRIPT,
    {
      keys: [key],
      arguments: [
        String(capacity),
        String(refillRate),
        String(Date.now()),
        "1"
      ]
    }
  ) as [number, number, number];

  return {
    allowed: result[0] === 1,
    remainingTokens: result[1],
    retryAfter: result[2]
  };
};