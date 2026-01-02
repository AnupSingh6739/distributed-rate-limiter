import { redis } from "../redis/client";

export async function checkRateLimit(
  luaSha: string,
  key: string,
  capacity: number,
  refillRate: number,
  cost = 1
): Promise<boolean> {

  const ttl = Math.ceil(capacity / refillRate);

  const result = await redis.evalsha(
    luaSha,
    1,              // number of KEYS
    key,            // KEYS[1]
    capacity,
    refillRate,
    cost,
    ttl
  );

  return result === 1;
}
