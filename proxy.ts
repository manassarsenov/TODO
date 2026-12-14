import { updateSession } from '@/lib/supabase/proxy'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/') && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    const origin = request.headers.get('origin')
    if ((origin && origin !== request.nextUrl.origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
      return NextResponse.json({ error: 'Origin not allowed' }, { status: 403 })
    }
    if (request.method !== 'DELETE' && request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
      return NextResponse.json({ error: 'JSON required' }, { status: 415 })
    }
  }
  // The task handlers authenticate independently, including refreshed cookies.
  if (request.nextUrl.pathname === '/api/todos' || request.nextUrl.pathname.startsWith('/api/todos/')) {
    return NextResponse.next()
  }
  const lang = request.nextUrl.searchParams.get('lang')
  if (lang === 'uz' || lang === 'en' || lang === 'ru') {
    request.cookies.set('language', lang)
    const response = await updateSession(request)
    response.cookies.set('language', lang, { path: '/', sameSite: 'lax', maxAge: 31536000 })
    return response
  }
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
