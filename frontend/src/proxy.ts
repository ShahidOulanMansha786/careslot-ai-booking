import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COOKIE } from '@careslot/shared';

// Fast redirect for signed-out visitors. The API still checks the session on every request.
export function proxy(request: NextRequest) {
  if (request.cookies.has(AUTH_COOKIE)) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/dashboard/:path*', '/appointments/:path*'],
};
