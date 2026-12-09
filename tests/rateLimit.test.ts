import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit } from "@/utils/rateLimit";

describe("checkRateLimit", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("uses an atomic Redis script and allows requests under the limit", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.com");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: [2, 60] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      checkRateLimit({ scope: "signup", identifier: "192.0.2.1", limit: 5, windowSeconds: 60 }),
    ).resolves.toEqual({ allowed: true, retryAfterSeconds: 60 });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://redis.example.com");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual([
      "EVAL",
      expect.stringContaining("redis.call('INCR'"),
      "1",
      expect.stringMatching(/^next-shop:rate-limit:signup:[a-f0-9]{64}$/),
      "60",
    ]);
  });

  it("denies requests above the limit", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.com");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: [6, 34] }),
    }));

    await expect(
      checkRateLimit({ scope: "signup", identifier: "192.0.2.1", limit: 5, windowSeconds: 60 }),
    ).resolves.toEqual({ allowed: false, retryAfterSeconds: 34 });
  });

  it("fails closed when Upstash is not configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    await expect(
      checkRateLimit({ scope: "signup", identifier: "192.0.2.1", limit: 5, windowSeconds: 60 }),
    ).rejects.toThrow("Upstash Redis is not configured");
  });
});
