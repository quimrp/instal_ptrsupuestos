'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { dataService } from '@/services/dataService'
import { PresupuestoClienteView } from '@/components/presupuestos/PresupuestoClienteView'
import { ComentariosWordPress } from '@/components/comunicacion/ComentariosWordPress'
import type { Presupuesto } from '@/services/dataService'

export default function PresupuestoPublicoPage() {
  const { data: session, status } = useSession()
  const [presupuesto, setPresupuesto] = useState<Presupuesto | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const params = useParams()
  const router = useRouter()

  useEffect(() => {
    const cargarPresupuesto = async () => {
      try {
        if (typeof params.id !== 'string') return

        const data = await dataService.getPresupuesto(params.id)
        if (data) {
          // Verificar si el cliente tiene acceso a este presupuesto
          if (session?.user && session.user.email !== 'admin@presupuestos.com') {
            const tieneAcceso = data.clienteId === session.user.clienteId || 
                               (data.datosCliente && data.datosCliente.id === session.user.clienteId)
            
            if (!tieneAcceso) {
              setError('No tienes permiso para acceder a este presupuesto')
              return
            }
          }
          
          setPresupuesto(data)
        } else {
          setError('No se encontró el presupuesto')
        }
      } catch (error) {
        console.error('Error al cargar el presupuesto:', error)
        setError('Error al cargar el presupuesto')
      } finally {
        setCargando(false)
      }
    }

    if (status !== 'loading') {
      cargarPresupuesto()
    }
  }, [params.id, session, status])

  const handleGuardar = async (presupuestoActualizado: Presupuesto) => {
    try {
      if (!presupuesto) return
      await dataService.actualizarPresupuesto(presupuesto.id, presupuestoActualizado)
      setPresupuesto(presupuestoActualizado)
    } catch (error) {
      console.error('Error al guardar el presupuesto:', error)
      setError('Error al guardar los cambios')
    }
  }

  if (status === 'loading' || cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando presupuesto...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 text-red-600 p-6 rounded-lg text-center max-w-md">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p className="mb-4">{error}</p>
          {error.includes('permiso') && (
            <button
              onClick={() => router.push('/cliente/dashboard')}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Volver a mis presupuestos
            </button>
          )}
        </div>
      </div>
    )
  }

  if (!presupuesto) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-yellow-50 text-yellow-600 p-6 rounded-lg text-center max-w-md">
          <h2 className="text-lg font-semibold mb-2">Presupuesto no encontrado</h2>
          <p>El presupuesto que estás buscando no existe o ha sido eliminado.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <PresupuestoClienteView presupuesto={presupuesto} onGuardar={handleGuardar} />
      
      <div className="max-w-4xl mx-auto px-4 my-12">
        <div className="border-t border-zinc-200"></div>
      </div>
      
      <div className="max-w-4xl mx-auto px-4">
        <ComentariosWordPress 
          presupuestoId={presupuesto.id}
          clienteId={presupuesto.clienteId || presupuesto.datosCliente?.id || ''}
          esAdmin={session?.user?.email === 'admin@presupuestos.com'}
        />
      </div>
    </div>
  )
} 