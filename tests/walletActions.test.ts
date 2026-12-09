import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/models/Wallet", () => ({
  default: {
    findOneAndUpdate: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("@/models/WalletTransaction", () => ({
  default: {
    create: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

import {
  completeWalletChargeTransaction,
  decreaseWalletBalance,
  increaseWalletBalance,
} from "@/services/walletService";
import Wallet from "@/models/Wallet";
import WalletTransaction from "@/models/WalletTransaction";

const walletModel = vi.mocked(Wallet);
const walletTransactionModel = vi.mocked(WalletTransaction);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("wallet balance mutations", () => {
  const userId = "user-1";

  it("increases the balance and records a completed transaction", async () => {
    walletModel.findOneAndUpdate.mockResolvedValue({ balance: 250_000 } as never);

    const balance = await increaseWalletBalance(
      userId,
      250_000,
      "charge",
      "شارژ کیف پول",
    );

    expect(balance).toBe(250_000);
    expect(walletModel.findOneAndUpdate).toHaveBeenCalledWith(
      { userId },
      { $inc: { balance: 250_000 } },
      { new: true, upsert: true, session: undefined },
    );
    expect(walletTransactionModel.create).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          userId,
          type: "charge",
          amount: 250_000,
          balanceAfter: 250_000,
          status: "completed",
          description: "شارژ کیف پول",
        }),
      ],
      { session: undefined },
    );
  });

  it("decreases the balance atomically and records the resulting balance", async () => {
    walletModel.findOneAndUpdate.mockResolvedValue({ balance: 320_000 } as never);

    const balance = await decreaseWalletBalance(
      userId,
      180_000,
      "payment",
      "پرداخت سفارش",
    );

    expect(balance).toBe(320_000);
    expect(walletModel.findOneAndUpdate).toHaveBeenCalledWith(
      { userId, balance: { $gte: 180_000 } },
      { $inc: { balance: -180_000 } },
      { new: true, session: undefined },
    );
    expect(walletTransactionModel.create).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          type: "payment",
          amount: 180_000,
          balanceAfter: 320_000,
          status: "completed",
        }),
      ],
      { session: undefined },
    );
  });

  it("rejects an insufficient balance without creating a payment transaction", async () => {
    walletModel.findOneAndUpdate.mockResolvedValue(null);
    walletModel.findOne.mockReturnValue({
      session: vi.fn().mockResolvedValue({ balance: 100_000 }),
    } as never);

    await expect(
      decreaseWalletBalance(userId, 100_001, "payment", "پرداخت سفارش"),
    ).rejects.toMatchObject({ isInsufficientBalance: true });

    expect(walletTransactionModel.create).not.toHaveBeenCalled();
  });

  it("creates a zero-balance wallet before reporting insufficient funds", async () => {
    walletModel.findOneAndUpdate.mockResolvedValue(null);
    walletModel.findOne.mockReturnValue({
      session: vi.fn().mockResolvedValue(null),
    } as never);

    await expect(
      decreaseWalletBalance(userId, 1, "payment", "پرداخت سفارش"),
    ).rejects.toMatchObject({ isInsufficientBalance: true });

    expect(walletModel.create).toHaveBeenCalledWith(
      [{ userId, balance: 0 }],
      { session: undefined },
    );
  });

  it("completes the original charge transaction without creating a duplicate ledger row", async () => {
    walletTransactionModel.findOneAndUpdate.mockResolvedValue({
      _id: "charge-1",
      status: "completed",
    } as never);
    walletModel.findOneAndUpdate.mockResolvedValue({ balance: 450_000 } as never);

    await expect(
      completeWalletChargeTransaction(
        "charge-1",
        userId,
        150_000,
        "AUTH-1",
        "REF-1",
      ),
    ).resolves.toBe(true);

    expect(walletTransactionModel.create).not.toHaveBeenCalled();
    expect(walletTransactionModel.updateOne).toHaveBeenCalledWith(
      { _id: "charge-1", status: "completed" },
      { $set: { balanceAfter: 450_000 } },
      { session: undefined },
    );
  });

  it("requires the pending charge amount and authority to match before crediting", async () => {
    walletTransactionModel.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      completeWalletChargeTransaction(
        "charge-1",
        userId,
        150_001,
        "AUTH-OTHER",
        "REF-1",
      ),
    ).resolves.toBe(false);

    expect(walletTransactionModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: "charge-1",
        userId,
        type: "charge",
        status: "pending",
        amount: 150_001,
        authority: "AUTH-OTHER",
        $or: expect.any(Array),
      }),
      { $set: { status: "completed", refId: "REF-1" } },
      { new: true, session: undefined },
    );
    expect(walletModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects non-positive and non-finite wallet mutations", async () => {
    await expect(
      increaseWalletBalance(userId, 0, "admin_add", "invalid"),
    ).rejects.toThrow("Invalid wallet amount");
    await expect(
      decreaseWalletBalance(userId, Number.POSITIVE_INFINITY, "payment", "invalid"),
    ).rejects.toThrow("Invalid wallet amount");

    expect(walletModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(walletTransactionModel.create).not.toHaveBeenCalled();
  });
});
