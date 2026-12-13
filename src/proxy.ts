import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './app/lib/auth'

// This function can be marked `async` if using `await` inside
export async function proxy(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    })

    if (!session?.user) {
        return NextResponse.redirect(new URL('/sign-in', request.url))
    }

    if (session.user.isBlocked) {
        return NextResponse.redirect(new URL('/user-block', request.url))
    }

    return NextResponse.next()
}

export const config = {
    /*
     * Protect every route except:
     * - the home page ("/")
     * - the public services pages ("/services", "/services/[id]")
     * - the sign-in and sign-up pages
     * - the blocked-user page (otherwise blocked users would loop forever)
     * - API routes, Next.js internals, and static files
     */
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|sign-in|sign-up|user-block|services$|$).*)',
    ],
}
