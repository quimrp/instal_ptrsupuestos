'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import type { Presupuesto } from '@/services/dataService'

// Tipo para los datos del cliente
type Cliente = {
  id: string
  nombre: string
  apellidos: string
  nif: string
  direccion: string
  telefono: string
  email: string
  tipoCliente: 'particular' | 'empresa'
}

export default function ClienteDashboardPage() {
  const { data: session, status } = useSession()
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [clienteData, setClienteData] = useState<Cliente | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session?.user) {
      router.push('/auth/login')
      return
    }

    // Si es admin, redirigir al dashboard de admin
    if (session.user.email === 'admin@presupuestos.com') {
      router.push('/presupuestos/lista')
      return
    }

    cargarDatosCliente()
    cargarPresupuestos()
  }, [session, status, router])

  const cargarDatosCliente = async () => {
    try {
      // Importar los datos directamente del archivo
      const clientesModule = await import('@/data/clientes.json')
      const clientes = clientesModule.default.clientes || []
      
      const cliente = clientes.find((c: Cliente) => c.email === session?.user?.email)
      
      if (cliente) {
        setClienteData(cliente)
        console.log('✅ Datos del cliente cargados:', cliente.nombre)
      } else {
        console.log('❌ Cliente no encontrado con email:', session?.user?.email)
      }
    } catch (error) {
      console.error('❌ Error al cargar datos del cliente:', error)
    }
  }

  const cargarPresupuestos = async () => {
    try {
      const response = await fetch('/api/presupuestos/cliente')
      
      if (!response.ok) {
        throw new Error('Error al cargar presupuestos')
      }
      
      const data = await response.json()
      setPresupuestos(data.presupuestos || [])
    } catch (error) {
      console.error('Error:', error)
      setError('No se pudieron cargar los presupuestos')
    } finally {
      setCargando(false)
    }
  }

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'borrador':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
      case 'enviado':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200'
      case 'aceptado':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200'
      case 'rechazado':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
    }
  }

  const getNumeroCompleto = (presupuesto: Presupuesto) => {
    if (!presupuesto.numero) {
      const idCorto = presupuesto.id.slice(-6)
      const version = presupuesto.version || 1
      return `${idCorto}/${version}`
    }
    return `${presupuesto.numero}/${presupuesto.version || 1}`
  }

  const getNombreCompleto = () => {
    if (!clienteData) return session?.user?.name || 'Usuario'
    
    if (clienteData.tipoCliente === 'empresa') {
      return clienteData.nombre
    }
    
    return `${clienteData.nombre} ${clienteData.apellidos}`.trim()
  }

  if (status === 'loading' || cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-zinc-600 dark:text-zinc-400">Cargando tus presupuestos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 dark:bg-red-900/20">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-red-800 dark:text-red-200 mb-2">Error</h1>
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-red-600 hover:bg-red-700"
          >
            Reintentar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-zinc-900 dark:to-zinc-800">
      <div className="max-w-6xl mx-auto p-6">
        
        {/* NUEVO: Encabezado con datos del cliente */}
        {clienteData && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-6 sm:p-8 mb-6 text-white">
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
              {/* Avatar y datos principales */}
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/20 rounded-full flex items-center justify-center mb-4 border-4 border-white/30">
                  <span className="text-3xl sm:text-4xl">
                    {clienteData.tipoCliente === 'empresa' ? '🏢' : '👤'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                  {getNombreCompleto()}
                </h1>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                    {clienteData.tipoCliente === 'empresa' ? '🏢 Empresa' : '👤 Particular'}
                  </span>
                </div>
              </div>

              {/* Información de contacto */}
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">📧</span>
                    <span className="text-sm font-medium opacity-90">Email</span>
                  </div>
                  <p className="font-semibold break-all">{clienteData.email}</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">📱</span>
                    <span className="text-sm font-medium opacity-90">Teléfono</span>
                  </div>
                  <p className="font-semibold">{clienteData.telefono}</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">🆔</span>
                    <span className="text-sm font-medium opacity-90">NIF/CIF</span>
                  </div>
                  <p className="font-semibold">{clienteData.nif}</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">📍</span>
                    <span className="text-sm font-medium opacity-90">Dirección</span>
                  </div>
                  <p className="font-semibold text-sm leading-relaxed">{clienteData.direccion}</p>
                </div>
              </div>

              {/* Botón de cerrar sesión */}
              <div className="flex flex-col gap-4">
                <Button
                  onClick={() => router.push('/api/auth/signout')}
                  className="bg-white/20 hover:bg-white/30 text-white border-2 border-white/30 px-6 py-3 font-semibold transition-all"
                >
                  🚪 Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Header simplificado (si no hay datos del cliente) */}
        {!clienteData && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 mb-6 border border-zinc-200 dark:border-zinc-700">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                  Mis Presupuestos
                </h1>
                <p className="text-zinc-600 dark:text-zinc-400 mt-2">
                  Bienvenido, {session?.user?.name}
                </p>
              </div>
              <Button
                onClick={() => router.push('/api/auth/signout')}
                className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900 px-4 py-2"
              >
                Cerrar Sesión
              </Button>
            </div>
          </div>
        )}

        {/* Lista de presupuestos */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-700">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-700">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              📋 Tus Presupuestos ({presupuestos.length})
            </h2>
          </div>

          {presupuestos.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                No tienes presupuestos aún
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Cuando tengas presupuestos disponibles, aparecerán aquí
              </p>
            </div>
          ) : (
            <div className="space-y-4 p-4 sm:p-6">
              {presupuestos.map((presupuesto) => (
                <div 
                  key={presupuesto.id} 
                  className="bg-gradient-to-r from-white to-zinc-50 dark:from-zinc-800 dark:to-zinc-700 rounded-xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-600 hover:shadow-lg transition-all"
                >
                  {/* Header del presupuesto - Mejorado para móvil */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <div className="flex-1 text-center sm:text-left">
                      <h3 className="text-xl sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
                        Presupuesto #{getNumeroCompleto(presupuesto)}
                      </h3>
                      <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-full ${getEstadoColor(presupuesto.estado)}`}>
                        {presupuesto.estado.charAt(0).toUpperCase() + presupuesto.estado.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Información del presupuesto - Layout móvil mejorado */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                        📅 Fecha
                      </div>
                      <div className="text-base font-semibold text-blue-900 dark:text-blue-100">
                        {formatearFecha(presupuesto.fecha)}
                      </div>
                    </div>
                    
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">
                        📦 Productos
                      </div>
                      <div className="text-base font-semibold text-green-900 dark:text-green-100">
                        {presupuesto.lineas?.length || 0} líneas
                      </div>
                    </div>
                    
                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">
                        💰 Total
                      </div>
                      <div className="text-xl font-bold text-amber-900 dark:text-amber-100">
                        {presupuesto.total?.toFixed(2) || '0.00'}€
                      </div>
                    </div>
                  </div>
                  
                  {/* Botón de acción - Rediseñado para móvil */}
                  <div className="flex justify-center">
                    <Button
                      onClick={() => router.push(`/p/${presupuesto.id}`)}
                      className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg"
                    >
                      👁️ Ver y Personalizar Presupuesto
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer con ayuda */}
        <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
            💡 ¿Cómo funciona?
          </h3>
          <div className="text-blue-800 dark:text-blue-200 text-sm space-y-1">
            <p>• Haz clic en <strong>"Ver y Personalizar"</strong> para acceder a cada presupuesto</p>
            <p>• Puedes modificar las características de los productos según tus necesidades</p>
            <p>• Los cambios se guardan automáticamente</p>
            <p>• Si necesitas ayuda, contacta con nuestro equipo de soporte</p>
          </div>
        </div>
      </div>
    </div>
  )
} 