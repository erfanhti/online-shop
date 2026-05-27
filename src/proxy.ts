import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const token = req.nextauth.token;

    const isPanelRoute = req.nextUrl.pathname.startsWith("/panel");

    if (isPanelRoute && (!token || token?.role !== "ADMIN")) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  },
  {
    callbacks: {
      authorized: () => true,
    },
  },
);

export const config = {
  matcher: ["/panel/:path*"],
};
