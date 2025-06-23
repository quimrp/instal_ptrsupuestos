import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAdmin = token?.email === 'admin@presupuestos.com'
    const isAuthPage = req.nextUrl.pathname.startsWith('/auth')
    
    // Si está en página de auth y ya está logueado, redirigir
    if (isAuthPage && token) {
      if (isAdmin) {
        return NextResponse.redirect(new URL('/presupuestos/lista', req.url))
      } else {
        return NextResponse.redirect(new URL('/cliente/dashboard', req.url))
      }
    }
    
    // Proteger rutas de admin
    if (req.nextUrl.pathname.startsWith('/presupuestos') || req.nextUrl.pathname.startsWith('/clientes') || req.nextUrl.pathname.startsWith('/dashboard')) {
      if (!isAdmin) {
        return NextResponse.redirect(new URL('/auth/login', req.url))
      }
    }
    
    // Proteger rutas de cliente
    if (req.nextUrl.pathname.startsWith('/cliente/')) {
      if (!token) {
        return NextResponse.redirect(new URL('/auth/login', req.url))
      }
    }
    
    // Proteger rutas de presupuestos públicos
    if (req.nextUrl.pathname.startsWith('/p/')) {
      if (!token) {
        return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${req.nextUrl.pathname}`, req.url))
      }
      
      // Aquí puedes añadir lógica adicional para verificar que el cliente
      // tenga acceso al presupuesto específico
    }
    
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Permitir acceso a páginas públicas y de auth
        if (req.nextUrl.pathname.startsWith('/auth') || req.nextUrl.pathname === '/') {
          return true
        }
        
        // Para rutas protegidas, si no hay token, permitir que el middleware maneje la redirección
        return true
      }
    },
    pages: {
      signIn: '/auth/login'
    }
  }
)

export const config = {
  matcher: [
    '/presupuestos/:path*',
    '/clientes/:path*',
    '/dashboard/:path*',
    '/(admin)/:path*', 
    '/p/:path*',
    '/auth/:path*',
    '/cliente/:path*'
  ]
} 