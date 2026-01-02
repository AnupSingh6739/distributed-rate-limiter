import { Request, Response, NextFunction, RequestHandler } from "express";
import { checkRateLimit } from "../limiter/tokenBucket";

export function rateLimiter(luaSha: string): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userKey = req.ip ?? "anonymous";
      const redisKey = `rate_limit:${userKey}`;

      const allowed = await checkRateLimit(
        luaSha,
        redisKey,
        10, // capacity
        1   // refill rate (tokens/sec)
      );

      if (!allowed) {
        res.status(429).json({
          error: "Too many requests. Please try again later."
        });
        return;
      }

      next();
    } catch (err) {
      // Fail-open: do not block traffic if Redis fails
      next();
    }
  };
}
