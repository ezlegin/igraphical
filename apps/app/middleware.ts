import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const { nextUrl, cookies } = req;
  const token = cookies.get(
    process.env.NODE_ENV === "development"
      ? "authjs.session-token"
      : "__Secure-authjs.session-token",
  )?.value;
  const isLoggedIn = !!token;

  if (
    // bank callbacks arrive without our session cookie; reconcile checks its own key
    nextUrl.pathname.startsWith("/api/pay/")
  ) {
    return NextResponse.next();
  }

  const isPrivateRoute = privateRoutes.some((route) =>
    nextUrl.pathname.startsWith(route),
  );

  const isAuthRoute = ["/login"].some((route) =>
    nextUrl.pathname.startsWith(route),
  );

  if (!isLoggedIn && isPrivateRoute && !isAuthRoute) {
    const returnUrl = nextUrl.pathname + nextUrl.search;
    const loginUrl = new URL(loginPageRoute, nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", returnUrl);

    return NextResponse.redirect(loginUrl);
  }

  // Logged-in visitors are sent away from /login by the page itself. Not here:
  // this only sees that a cookie exists, and the panel sends an expired or
  // replaced session back to /login, so the two would redirect forever.

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.svg|.*\\.png|.*\\.jpg|fonts|images|public).*)",
  ],
};

export const loginPageRoute = "/login";

export const privateRoutes = [
  "/panel",
  "/api",
  "/checkout-result",
  "/classroom",
];

export const staticRoutes = [
  "/faq",
  "/terms-and-conditions",
  "/contact",
  "/verify-cert",
];
