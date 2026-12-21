import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/', '/esqueci-senha']

function withPath(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone() // preserva o basePath
  url.pathname = pathname
  url.search = ''
  return url
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('gc_token')?.value

  const isPublic = PUBLIC_PATHS.includes(pathname)

  // Redirect authenticated users away from the login page
  if (token && pathname === '/') {
    return NextResponse.redirect(withPath(request, '/condominios'))
  }

  // Redirect unauthenticated users to login
  if (!token && !isPublic) {
    return NextResponse.redirect(withPath(request, '/'))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static  (static files)
     * - _next/image   (image optimization)
     * - favicon.ico
     * - api routes (they handle their own auth)
     * - icons/ and logo.jpeg (static public assets)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/|icons/|logo\.jpeg).*)',
  ],
}
