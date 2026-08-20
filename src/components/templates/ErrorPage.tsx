function ErrorPage({
  error = "خطا در اتصال به سرور یا پایگاه داده",
}: {
  error: string;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-800 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-700 rounded-2xl shadow-lg p-8 text-center">
        <div className="mb-6">
          <svg
            className="mx-auto h-16 w-16 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-400 mb-4">
          خطایی رخ داده است
        </h1>

        <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
          {error}
        </p>
      </div>
    </div>
  );
}

export default ErrorPage;
