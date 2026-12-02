import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const protectedPaths = ['/dashboard', '/match', '/analytics', '/auditoria', '/monitor', '/reports', '/mapa']
  const isProtected = protectedPaths.some((path) => pathname.startsWith(path))

  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request })
  }

  const authToken = request.cookies.get('auth_token')?.value
  const isAuthenticated = !!authToken

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next({ request })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
