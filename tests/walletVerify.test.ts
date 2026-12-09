import { beforeEach, describe, expect, it, vi } from "vitest";

const { verifyPaymentMock, completeChargeMock, redirectMock } = vi.hoisted(
  () => ({
    verifyPaymentMock: vi.fn(),
    completeChargeMock: vi.fn(),
    redirectMock: vi.fn(
      (url: URL | string) =>
        new Response(null, { status: 307, headers: { Location: String(url) } }),
    ),
  }),
);

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/utils/zarinpal", () => ({ verifyPayment: verifyPaymentMock }));
vi.mock("@/services/walletService", () => ({
  completeWalletChargeTransaction: completeChargeMock,
}));
vi.mock("@/models/WalletTransaction", () => ({
  default: {
    findOne: vi.fn(),
    updateOne: vi.fn(),
  },
}));
vi.mock("@/utils/dbTransaction", () => ({
  runTransaction: vi.fn(async (callback: (session: object) => unknown) =>
    callback({ id: "session" }),
  ),
}));
vi.mock("next/server", () => ({ NextResponse: { redirect: redirectMock } }));

import WalletTransaction from "@/models/WalletTransaction";
import { GET } from "@/app/api/wallet/verify/route";

const transactionModel = vi.mocked(WalletTransaction);
const transactionId = "507f1f77bcf86cd799439011";

function makeRequest(authority = "AUTH-1", status = "OK") {
  return new Request(
    `http://localhost/api/wallet/verify?orderId=${transactionId}&Authority=${authority}&Status=${status}`,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.BASE_URL = "http://localhost:3000";
  transactionModel.findOne.mockResolvedValue({
    _id: transactionId,
    userId: { toString: () => "user-1" },
    type: "charge",
    status: "pending",
    amount: 150_000,
    authority: "AUTH-1",
    expiresAt: new Date(Date.now() + 60_000),
  } as never);
  verifyPaymentMock.mockResolvedValue({ success: true, refId: "REF-1" });
  completeChargeMock.mockResolvedValue(true);
});

describe("wallet verification callback", () => {
  it("verifies and finalizes the stored charge amount once", async () => {
    const response = await GET(makeRequest());

    expect(response.headers.get("location")).toContain("status=success");
    expect(verifyPaymentMock).toHaveBeenCalledWith("AUTH-1", 150_000);
    expect(completeChargeMock).toHaveBeenCalledWith(
      transactionId,
      "user-1",
      150_000,
      "AUTH-1",
      "REF-1",
      { session: { id: "session" } },
    );
  });

  it("rejects a callback whose authority differs from the stored authority", async () => {
    const response = await GET(makeRequest("AUTH-OTHER"));

    expect(response.headers.get("location")).toContain("status=failed");
    expect(verifyPaymentMock).not.toHaveBeenCalled();
    expect(completeChargeMock).not.toHaveBeenCalled();
  });

  it("does not report success when the guarded charge claim loses a race", async () => {
    completeChargeMock.mockResolvedValue(false);

    const response = await GET(makeRequest());

    expect(response.headers.get("location")).toContain("status=failed");
  });
});
