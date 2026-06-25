export { auth as middleware } from '@/auth'

export const config = {
  // Run on all routes except static files, images, and the login/register pages themselves
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|register).*)'],
}
