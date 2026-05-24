import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const locales = ["en", "ar"];
const privateRoutes = ["/account", "/diplomas", "/exams"];
const authRoutes = ["/login", "/register", "/forgot-password"];

// Create next-intl middleware
const intlMiddleware = createIntlMiddleware(routing);

function getLocale(request: NextRequest): string {
    const acceptLanguage = request.headers.get('accept-language') || ''
    const browserLang = acceptLanguage.split(',')[0].split('-')[0].toLowerCase()
    return locales.includes(browserLang) ? browserLang : 'en'
}

export default async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Redirect root to detected locale
    if (pathname === '/') {
        const locale = getLocale(request)
        return NextResponse.redirect(new URL(`/${locale}`, request.url))
    }

    // Add locale if missing
    const pathnameHasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    )

    if (!pathnameHasLocale) {
        const locale = getLocale(request)
        return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url))
    }

    // Run next-intl middleware
    const intlResponse = intlMiddleware(request);
    if (intlResponse) {
        return intlResponse;
    }

    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const pathnameWithoutLocale = pathname.replace(/^\/(en|ar)/, "") || "/";
    const locale = locales.find((l) => pathname.startsWith(`/${l}`)) || "en";

    // Private routes
    const isPrivateRoute = privateRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
    ) || pathnameWithoutLocale === '/'

    if (isPrivateRoute && !token) {
        const loginUrl = new URL(`/${locale}/login`, request.url)
        loginUrl.searchParams.set("callbackUrl", pathname)
        return NextResponse.redirect(loginUrl)
    }

    // Auth routes
    const isAuthRoute = authRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
    )

    if (isAuthRoute && token) {
        return NextResponse.redirect(new URL(`/${locale}/diplomas`, request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}