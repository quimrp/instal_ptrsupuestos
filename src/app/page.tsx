'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import Link from 'next/link'

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return // Aún cargando

    if (session?.user) {
      // Si es admin, redirigir a presupuestos
      if (session.user.email === 'admin@presupuestos.com') {
        router.push('/presupuestos/lista')
      } else {
        // Los clientes van a su dashboard
        router.push('/cliente/dashboard')
      }
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-zinc-900 dark:to-zinc-800">
        <div className="max-w-2xl w-full space-y-8 p-8">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-700">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
                Sistema de Presupuestos
              </h1>
              <p className="text-xl text-zinc-600 dark:text-zinc-400">
                Gestiona y personaliza tus presupuestos de forma sencilla
              </p>
            </div>

            <div className="text-center">
              <Link href="/auth/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-semibold">
                  Iniciar Sesión
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                  👨‍💼 Para Administradores
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Gestiona clientes, productos y presupuestos desde el panel de administración.
                </p>
              </div>
              <div className="p-6 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                  👤 Para Clientes
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Accede a tus presupuestos y personaliza las opciones según tus necesidades.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Cliente logueado
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 dark:from-zinc-900 dark:to-zinc-800">
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-700">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              ¡Bienvenido, {session.user.name}!
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Has iniciado sesión correctamente en tu cuenta
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-100 mb-3">
              📋 ¿Cómo acceder a tus presupuestos?
            </h2>
            <div className="space-y-2 text-blue-800 dark:text-blue-200">
              <p>• Normalmente recibirás un <strong>enlace directo</strong> por email</p>
              <p>• El enlace te llevará directamente a tu presupuesto personalizable</p>
              <p>• Ejemplo: <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded text-sm">yourdomain.com/p/ABC123</code></p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
              ¿Necesitas ayuda o no has recibido tu enlace?
            </p>
            <a 
              href="mailto:soporte@presupuestos.com" 
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Contacta con nuestro equipo de soporte
            </a>
          </div>

          <div className="mt-8 text-right">
            <Button
              onClick={() => router.push('/api/auth/signout')}
              className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900 px-4 py-2"
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
