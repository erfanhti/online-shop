import { beforeEach, describe, expect, it, vi } from "vitest";

const { checkRateLimitMock, connectDBMock } = vi.hoisted(() => ({
  checkRateLimitMock: vi.fn(),
  connectDBMock: vi.fn(),
}));

vi.mock("@/utils/rateLimit", () => ({ checkRateLimit: checkRateLimitMock }));
vi.mock("@/utils/connectDB", () => ({ default: connectDBMock }));
vi.mock("@/models/User", () => ({
  default: { findOne: vi.fn(), create: vi.fn() },
}));
vi.mock("@/utils/authPassword", () => ({ hashPassword: vi.fn() }));

import { POST } from "@/app/api/auth/signup/route";
import User_Shop from "@/models/User";
import { hashPassword } from "@/utils/authPassword";

const userModel = vi.mocked(User_Shop);

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NODE_ENV", "production");
  checkRateLimitMock.mockResolvedValue({ allowed: true, retryAfterSeconds: 900 });
});

describe("signup route request bounds", () => {
  it("rejects a declared oversized body before reading or connecting to the database", async () => {
    const req = new Request("http://localhost/api/auth/signup", {
      method: "POST",
      headers: { "x-real-ip": "192.0.2.4", "content-length": "16385" },
      body: "{}",
    });

    const response = await POST(req);

    expect(response.status).toBe(413);
    expect(connectDBMock).not.toHaveBeenCalled();
  });

  it("rejects a streamed oversized body even when content-length is absent", async () => {
    const req = new Request("http://localhost/api/auth/signup", {
      method: "POST",
      headers: { "x-real-ip": "192.0.2.4" },
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(16_385));
          controller.close();
        },
      }),
      duplex: "half",
    } as RequestInit);

    const response = await POST(req);

    expect(response.status).toBe(413);
    expect(connectDBMock).not.toHaveBeenCalled();
  });

  it("returns an existing-account response when a concurrent signup loses the unique index race", async () => {
    userModel.findOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    } as never);
    vi.mocked(hashPassword).mockResolvedValue("hashed-password");
    const duplicateError = Object.assign(new Error("duplicate key"), {
      code: 11000,
    });
    userModel.create.mockRejectedValue(duplicateError);

    const response = await POST(
      new Request("http://localhost/api/auth/signup", {
        method: "POST",
        headers: {
          "x-real-ip": "192.0.2.4",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          password: "Password123",
          confirmPassword: "Password123",
        }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ success: false });
  });
});
