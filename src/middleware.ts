import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const locales = ["en", "ar"];

const privateRoutes = ["/account", "/diplomas", "/exams"];
const authRoutes = ["/login", "/register", "/forgot-password"];

export default async function middleware(request: NextRequest) {
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const { pathname } = request.nextUrl;

    // Remove locale
    const pathnameWithoutLocale =
        pathname.replace(/^\/(en|ar)/, "") || "/";

    // Detect locale
    const locale =
        locales.find((l) => pathname.startsWith(`/${l}`)) || "en";

    // Private routes
    const isPrivateRoute = privateRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
    );

    if (isPrivateRoute && !token) {
        const loginUrl = new URL(
            `/${locale}/login`,
            request.url
        );

        loginUrl.searchParams.set(
            "callbackUrl",
            pathname
        );

        return NextResponse.redirect(loginUrl);
    }

    // Auth routes
    const isAuthRoute = authRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
    );

    if (isAuthRoute && token) {
        return NextResponse.redirect(
            new URL(`/${locale}/diplomas`, request.url)
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};