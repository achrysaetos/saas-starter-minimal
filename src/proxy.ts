import { clerkMiddleware } from "@clerk/nextjs/server";

import { env } from "@/lib/env";

export default clerkMiddleware({
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
  authorizedParties: [env("APP_ORIGIN")],
  contentSecurityPolicy: {
    strict: true,
    directives: {
      "base-uri": ["self"],
      "font-src": ["self", "data:"],
      "frame-ancestors": ["none"],
      "img-src": ["blob:", "data:", "https://images.clerk.dev"],
      "object-src": ["none"],
    },
  },
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api)(.*)",
  ],
};
