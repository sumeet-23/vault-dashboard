import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // Simple check for MVP. In reality, we'd check a session/cookie.
    // Since we are using client-side localStorage auth for this demo (per "keep it simple" instruction),
    // middleware can't track localStorage. 
    // We'll skip server-side enforcement for now and rely on client-side check in Layout.
    return NextResponse.next()
}

export const config = {
    matcher: '/dashboard/:path*',
}
