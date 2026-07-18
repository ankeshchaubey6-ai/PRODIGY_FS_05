import { authMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAuthRoute = (pathname: string) =>
  pathname.startsWith("/sign-in") ||
  pathname.startsWith("/sign-up") ||
  pathname.startsWith("/verify") ||
  pathname.startsWith("/sso-callback");

const getPostAuthRedirect = (req: Request) => {
  const redirectParam = new URL(req.url).searchParams.get("redirect_url");

  if (redirectParam && redirectParam.startsWith("/")) {
    return redirectParam;
  }

  return "/dashboard";
};

export default authMiddleware({
  publicRoutes: [
    "/",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/api/webhooks(.*)",
  ],
  afterAuth(auth, req) {
    const { userId, sessionClaims, isPublicRoute } = auth;
    const pathname = req.nextUrl.pathname;

    if (userId && (isAuthRoute(pathname) || pathname === "/")) {
      return NextResponse.redirect(new URL(getPostAuthRedirect(req), req.url));
    }

    if (!userId && !isPublicRoute) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", pathname);
      return NextResponse.redirect(signInUrl);
    }

    if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
      const role = (sessionClaims?.metadata as { role?: string })?.role;
      if (role !== "ADMIN") {
        return NextResponse.redirect(new URL("/feed", req.url));
      }
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
