import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './app/lib/auth'

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Public routes
    const publicRoutes = [
        '/',
        '/sign-in',
        '/sign-up',
        '/user-block',
        '/services',
    ]

    if (publicRoutes.includes(pathname)) {
        return NextResponse.next()
    }

    const session = await auth.api.getSession({
        headers: request.headers,
    })

    if (!session?.user) {
        return NextResponse.redirect(
            new URL('/sign-in', request.url)
        )
    }

    if (session.user.isBlocked) {
        return NextResponse.redirect(
            new URL('/user-block', request.url)
        )
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
    ],
}
