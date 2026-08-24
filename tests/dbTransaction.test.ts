import mongoose from "mongoose";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  runTransaction,
  runWithOptionalTransaction,
} from "@/utils/dbTransaction";

interface FakeSession {
  withTransaction: (callback: () => Promise<void>) => Promise<void>;
  endSession: () => Promise<void>;
}

function createSession(
  withTransaction: FakeSession["withTransaction"],
): FakeSession {
  return {
    withTransaction: vi.fn(withTransaction),
    endSession: vi.fn().mockResolvedValue(undefined),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("runTransaction", () => {
  it("commits the callback result and closes the session", async () => {
    const session = createSession(async (callback) => callback());
    vi.spyOn(mongoose, "startSession").mockResolvedValue(session as never);

    await expect(
      runTransaction(async (activeSession) => {
        expect(activeSession).toBe(session);
        return "committed";
      }),
    ).resolves.toBe("committed");

    expect(session.withTransaction).toHaveBeenCalledOnce();
    expect(session.endSession).toHaveBeenCalledOnce();
  });

  it("propagates callback errors and still closes the session", async () => {
    const failure = new Error("operation failed");
    const session = createSession(async (callback) => callback());
    vi.spyOn(mongoose, "startSession").mockResolvedValue(session as never);

    await expect(
      runTransaction(async () => {
        throw failure;
      }),
    ).rejects.toBe(failure);

    expect(session.endSession).toHaveBeenCalledOnce();
  });
});

describe("runWithOptionalTransaction", () => {
  it("passes the active session to the callback when transactions work", async () => {
    const session = createSession(async (callback) => callback());
    vi.spyOn(mongoose, "startSession").mockResolvedValue(session as never);

    await expect(
      runWithOptionalTransaction(async (activeSession) => {
        expect(activeSession).toBe(session);
        return 42;
      }),
    ).resolves.toBe(42);

    expect(session.endSession).toHaveBeenCalledOnce();
  });

  it("falls back without a session for standalone MongoDB errors", async () => {
    const fallbackSession = createSession(async () => {
      throw new Error(
        "Transaction numbers are only allowed on a replica set member or mongos",
      );
    });
    const startSession = vi
      .spyOn(mongoose, "startSession")
      .mockResolvedValue(fallbackSession as never);
    const callback = vi.fn().mockResolvedValue("fallback-result");

    await expect(runWithOptionalTransaction(callback)).resolves.toBe(
      "fallback-result",
    );

    expect(callback).toHaveBeenCalledWith(undefined);
    expect(fallbackSession.endSession).toHaveBeenCalledOnce();

    await expect(runWithOptionalTransaction(callback)).resolves.toBe(
      "fallback-result",
    );
    expect(startSession).toHaveBeenCalledOnce();
    expect(callback).toHaveBeenLastCalledWith(undefined);
  });
});
