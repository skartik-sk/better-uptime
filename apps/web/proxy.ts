import { clerkMiddleware } from '@clerk/nextjs/server'

export default clerkMiddleware()

// Source - https://stackoverflow.com/a/77997704
// Posted by Vinny
// Retrieved 2026-03-11, License - CC BY-SA 4.0

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}


