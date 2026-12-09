import "server-only";
import { createHash } from "node:crypto";
import { getUpstashRedisConfig } from "@/utils/upstashNotifications";

export interface RateLimitOptions {
  scope: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const INCREMENT_SCRIPT =
  "local count = redis.call('INCR', KEYS[1]); if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; local ttl = redis.call('TTL', KEYS[1]); return {count, ttl};";

export async function checkRateLimit(
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const config = getUpstashRedisConfig();
  if (!config) throw new Error("Upstash Redis is not configured");

  const { scope, identifier, limit, windowSeconds } = options;
  if (
    !scope ||
    !identifier ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    !Number.isInteger(windowSeconds) ||
    windowSeconds < 1
  ) {
    throw new Error("Invalid rate limit options");
  }

  const digest = createHash("sha256").update(identifier).digest("hex");
  const key = `next-shop:rate-limit:${scope}:${digest}`;
  const response = await fetch(config.restUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.restToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["EVAL", INCREMENT_SCRIPT, "1", key, String(windowSeconds)]),
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Upstash rate limit failed: ${response.status}`);

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("result" in payload) ||
    !Array.isArray(payload.result) ||
    !Number.isFinite(Number(payload.result[0])) ||
    !Number.isFinite(Number(payload.result[1]))
  ) {
    throw new Error("Invalid Upstash rate limit response");
  }

  const count = Number(payload.result[0]);
  const ttl = Math.max(1, Number(payload.result[1]));
  return { allowed: count <= limit, retryAfterSeconds: ttl };
}
