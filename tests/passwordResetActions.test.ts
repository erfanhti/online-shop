import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/models/User", () => ({
  default: { updateOne: vi.fn() },
}));
vi.mock("@/utils/authPassword", () => ({ hashPassword: vi.fn() }));
vi.mock("@/services/emailService", () => ({ sendResetPasswordEmail: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/utils/rateLimit", () => ({ checkRateLimit: vi.fn() }));

import User_Shop from "@/models/User";
import { hashPassword } from "@/utils/authPassword";
import { resetPassword } from "@/actions/passwordResetActions";

const userModel = vi.mocked(User_Shop);

function makeFormData(): FormData {
  const formData = new FormData();
  formData.set("password", "Password123");
  formData.set("confirmPassword", "Password123");
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(hashPassword).mockResolvedValue("hashed-password");
});

describe("resetPassword", () => {
  it("atomically consumes a valid token when changing the password", async () => {
    userModel.updateOne.mockResolvedValue({ modifiedCount: 1 } as never);

    const result = await resetPassword("one-time-token", null, makeFormData());

    expect(result.success).toBe(true);
    expect(userModel.updateOne).toHaveBeenCalledWith(
      {
        resetPasswordToken: expect.any(String),
        resetPasswordExpires: { $gt: expect.any(Date) },
      },
      {
        $set: {
          password: "hashed-password",
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      },
    );
  });

  it("allows only one of two concurrent requests to consume the token", async () => {
    userModel.updateOne
      .mockResolvedValueOnce({ modifiedCount: 1 } as never)
      .mockResolvedValueOnce({ modifiedCount: 0 } as never);

    const results = await Promise.all([
      resetPassword("one-time-token", null, makeFormData()),
      resetPassword("one-time-token", null, makeFormData()),
    ]);

    expect(results.filter((result) => result.success)).toHaveLength(1);
    expect(results.filter((result) => result.expired)).toHaveLength(1);
    expect(userModel.updateOne).toHaveBeenCalledTimes(2);
  });
});
