// تعریف نوع خطای احراز هویت (خطایی که با requireAdmin پرتاب می‌شود)
interface AuthError extends Error {
  isAuthError: true;
}

// Type Guard: بررسی می‌کند که آیا خطای دریافتی از نوع AuthError است یا نه
export function isAuthError(error: unknown): error is AuthError {
  return (
    error instanceof Error &&
    "isAuthError" in error &&
    (error as AuthError).isAuthError === true
  );
}

// تعریف نوع خطای تکراری بودن مقدار یکتا در MongoDB (کد 11000)
interface MongoDuplicateError extends Error {
  code: 11000;
}

// Type Guard: بررسی می‌کند که آیا خطا از نوع duplicate key مونگو دی‌بی است
export function isMongoDuplicateError(
  error: unknown,
): error is MongoDuplicateError {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as MongoDuplicateError).code === 11000
  );
}

// اضافه به src/utils/errorHelpers.ts

interface InsufficientBalanceError extends Error {
  isInsufficientBalance: true;
}

export function isInsufficientBalanceError(
  error: unknown,
): error is InsufficientBalanceError {
  return (
    error instanceof Error &&
    "isInsufficientBalance" in error &&
    (error as InsufficientBalanceError).isInsufficientBalance === true
  );
}
