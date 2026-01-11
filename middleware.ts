import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const adminPath = '/panel-vidrio-azul'
  const token = process.env.ADMIN_TOKEN || 'admin123'
  const url = new URL(req.url)

  // Proteger SOLO /panel-vidrio-azul/**
  if (!url.pathname.startsWith(adminPath)) return NextResponse.next()

  // Logout opcional
  if (url.searchParams.get('logout') === '1') {
    const res = NextResponse.redirect(new URL('/', url))
    res.cookies.set('admin_ok', '', { httpOnly: true, maxAge: 0, path: '/' })
    return res
  }

  // Primera vez con ?key=<token>
  const key = url.searchParams.get('key')
  if (key && key === token) {
    const res = NextResponse.redirect(new URL(adminPath, url))
    res.cookies.set('admin_ok', '1', {
      httpOnly: true,
      maxAge: 60 * 60 * 12,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    })
    return res
  }

  // Si ya hay cookie válida → pasar
  if (req.cookies.get('admin_ok')?.value === '1') return NextResponse.next()

  // Bloquear
  return new NextResponse('Forbidden', { status: 403 })
}

export const config = {
  matcher: ['/panel-vidrio-azul/:path*'],
}
