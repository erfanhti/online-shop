import mongoose, { type ClientSession } from "mongoose";

/**
 * تلاش برای اجرای عملیات در MongoDB Transaction واقعی. اگر دیتابیس
 * standalone باشد (بدون replica set)، Mongo خطای مشخصی می‌دهد؛ در آن
 * حالت به‌جای crash، fallback بدون session اجرا می‌شود.
 *
 * ایمنی اصلی سیستم از atomic update patternها (findOneAndUpdate + $gte)
 * تامین می‌شود، نه صرفاً از Transaction. بنابراین fallback هم تا حد
 * زیادی امن است؛ فقط ضمانت all-or-nothing بین چند collection را ندارد.
 */

const NO_REPLICA_SET_ERRORS = [
  "Transaction numbers are only allowed on a replica set member or mongos",
  "This MongoDB deployment does not support retryable writes",
];

let transactionsSupported: boolean | null = null;

function isNoReplicaSetError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return NO_REPLICA_SET_ERRORS.some((msg) => error.message.includes(msg));
}

export async function runWithOptionalTransaction<T>(
  fn: (session: ClientSession | undefined) => Promise<T>,
): Promise<T> {
  if (transactionsSupported === false) {
    return fn(undefined);
  }

  const session = await mongoose.startSession();
  let result: T;

  try {
    await session.withTransaction(async () => {
      result = await fn(session);
    });

    transactionsSupported = true;
    return result!;
  } catch (error) {
    if (isNoReplicaSetError(error)) {
      transactionsSupported = false;
      console.warn(
        "[dbTransaction] Transaction پشتیبانی نمی‌شود (standalone mongod). " +
          "fallback بدون session اجرا شد. برای فعال‌سازی کامل، mongod را " +
          "به replica-set (حتی تک‌نودی) تبدیل کنید.",
      );
      return fn(undefined);
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

export async function runTransaction<T>(
  fn: (session: ClientSession) => Promise<T>,
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
