-- KEYS[1]  -> rate limit key (e.g. rate_limit:user123)
-- ARGV[1]  -> capacity
-- ARGV[2]  -> refill_rate (tokens per second)
-- ARGV[3]  -> cost per request
-- ARGV[4]  -> ttl (seconds)

local key = KEYS[1]

local capacity     = tonumber(ARGV[1])
local refill_rate  = tonumber(ARGV[2])
local cost         = tonumber(ARGV[3])
local ttl          = tonumber(ARGV[4])

-- 1️⃣ Get Redis server time (single source of truth)
local now = redis.call("TIME")[1]

-- 2️⃣ Read current bucket state
local data = redis.call("HMGET", key, "tokens", "last_refill")

local tokens = tonumber(data[1])
local last_refill = tonumber(data[2])

-- 3️⃣ Initialize bucket if it does not exist
if tokens == nil then
    tokens = capacity
    last_refill = now
end

-- 4️⃣ Refill tokens based on elapsed time
local elapsed = now - last_refill
local refill = elapsed * refill_rate
tokens = math.min(capacity, tokens + refill)

-- 5️⃣ Check if request can be allowed
if tokens < cost then
    -- Still update state to reflect refill
    redis.call("HMSET", key,
        "tokens", tokens,
        "last_refill", now
    )
    redis.call("EXPIRE", key, ttl)
    return 0
end

-- 6️⃣ Consume token
tokens = tokens - cost

-- 7️⃣ Persist updated state
redis.call("HMSET", key,
    "tokens", tokens,
    "last_refill", now
)

-- 8️⃣ Reset TTL
redis.call("EXPIRE", key, ttl)

-- 9️⃣ Allow request
return 1
