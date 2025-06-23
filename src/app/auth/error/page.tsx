'use client'

import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import Link from 'next/link'

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const getErrorMessage = (error: string | null) => {
    switch (error) {
      case 'CredentialsSignin':
        return 'Credenciales incorrectas. Verifica tu email y contraseña.'
      case 'EmailNotVerified':
        return 'Tu email no ha sido verificado. Revisa tu bandeja de entrada.'
      case 'AccessDenied':
        return 'Acceso denegado. No tienes permisos para acceder a esta página.'
      default:
        return 'Ha ocurrido un error durante el inicio de sesión. Inténtalo de nuevo.'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100 dark:from-zinc-900 dark:to-zinc-800">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-700">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl">❌</span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Error de Autenticación
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-2">
              {getErrorMessage(error)}
            </p>
          </div>

          <div className="space-y-4">
            <Link href="/auth/login">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold">
                Volver al inicio de sesión
              </Button>
            </Link>
            
            <div className="text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                ¿Sigues teniendo problemas?{' '}
                <a href="mailto:soporte@presupuestos.com" className="text-blue-600 hover:text-blue-700">
                  Contacta con soporte
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 