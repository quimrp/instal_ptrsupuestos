'use client'

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import { Input } from '@/components/catalyst/input'
import { Field, Label } from '@/components/catalyst/fieldset'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Email o contraseña incorrectos')
      } else {
        // Verificar si es admin o cliente
        const session = await getSession()
        if (session?.user?.email === 'admin@presupuestos.com') {
          router.push('/presupuestos/lista')
        } else {
          // Redirigir al dashboard del cliente o URL de callback
          if (callbackUrl !== '/' && callbackUrl.startsWith('/p/')) {
            router.push(callbackUrl)
          } else {
            router.push('/cliente/dashboard')
          }
        }
      }
    } catch (error) {
      setError('Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-zinc-900 dark:to-zinc-800">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-700">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Bienvenido
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-2">
              Accede a tu cuenta para ver tus presupuestos
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Field>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                placeholder="tu@email.com"
              />
            </Field>

            <Field>
              <Label>Contraseña</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                placeholder="••••••••"
              />
            </Field>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Iniciando sesión...
                </span>
              ) : (
                'Iniciar sesión'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              ¿Problemas para acceder?{' '}
              <a href="mailto:soporte@presupuestos.com" className="text-blue-600 hover:text-blue-700">
                Contacta con soporte
              </a>
            </p>
          </div>

          <div className="mt-8 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Cuentas de prueba:
            </h3>
            <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
              <p><strong>Admin:</strong> admin@presupuestos.com / admin123</p>
              <p><strong>Clientes (contraseña: cliente123):</strong></p>
              <div className="ml-2 space-y-1">
                <p>• juan.garcia@email.com</p>
                <p>• maria.martinez@email.com</p>
                <p>• info@construccionesabc.com</p>
                <p>• pedro.rodriguez@email.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 