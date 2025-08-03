'use client'

import { useState, useEffect } from 'react'
import { 
  AccionPendiente, 
  DashboardAcciones, 
  TipoAccion, 
  PrioridadAccion 
} from '@/types/acciones'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Checkbox } from '@/components/catalyst/checkbox'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'
import { Field, Label } from '@/components/catalyst/fieldset'
import { Textarea } from '@/components/catalyst/textarea'

export default function AccionesPendientesPage() {
  const [dashboard, setDashboard] = useState<DashboardAcciones | null>(null)
  const [accionesSeleccionadas, setAccionesSeleccionadas] = useState<string[]>([])
  const [mostrarModalRechazo, setMostrarModalRechazo] = useState(false)
  const [comentarioRechazo, setComentarioRechazo] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    cargarDashboard()
  }, [])

  const cargarDashboard = async () => {
    try {
      const response = await fetch('/api/acciones?tipo=dashboard')
      if (response.ok) {
        const data = await response.json()
        setDashboard(data)
      }
    } catch (error) {
      console.error('Error cargando dashboard:', error)
    }
  }

  const toggleSeleccion = (accionId: string) => {
    setAccionesSeleccionadas(prev => 
      prev.includes(accionId) 
        ? prev.filter(id => id !== accionId)
        : [...prev, accionId]
    )
  }

  const seleccionarTodas = () => {
    if (!dashboard) return
    if (accionesSeleccionadas.length === dashboard.pendientes.length) {
      setAccionesSeleccionadas([])
    } else {
      setAccionesSeleccionadas(dashboard.pendientes.map(a => a.id))
    }
  }

  const aprobarSeleccionadas = async () => {
    if (accionesSeleccionadas.length === 0) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/acciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'aprobar',
          accionesIds: accionesSeleccionadas,
          adminId: 'admin_actual' // TODO: Obtener del contexto de autenticación
        })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`✅ ${result.aprobadas} acciones aprobadas y ejecutadas`)
        setAccionesSeleccionadas([])
        await cargarDashboard()
      }
    } catch (error) {
      console.error('Error aprobando acciones:', error)
      alert('❌ Error al aprobar acciones')
    } finally {
      setLoading(false)
    }
  }

  const rechazarSeleccionadas = async () => {
    if (accionesSeleccionadas.length === 0) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/acciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'rechazar',
          accionesIds: accionesSeleccionadas,
          adminId: 'admin_actual',
          comentario: comentarioRechazo
        })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`❌ ${result.rechazadas} acciones rechazadas`)
        setAccionesSeleccionadas([])
        setComentarioRechazo('')
        setMostrarModalRechazo(false)
        await cargarDashboard()
      }
    } catch (error) {
      console.error('Error rechazando acciones:', error)
      alert('❌ Error al rechazar acciones')
    } finally {
      setLoading(false)
    }
  }

  const getPrioridadColor = (prioridad: PrioridadAccion): 'red' | 'orange' | 'yellow' | 'blue' => {
    switch (prioridad) {
      case 'critica': return 'red'
      case 'alta': return 'orange'
      case 'media': return 'yellow'
      case 'baja': return 'blue'
    }
  }

  const getTipoIcon = (tipo: TipoAccion): string => {
    switch (tipo) {
      case 'enviar_email': return '📧'
      case 'activar_descuento': return '💰'
      case 'enviar_whatsapp': return '📱'
      case 'asignar_etiqueta': return '🏷️'
      case 'eliminar_etiqueta': return '🗑️'
      case 'alerta_comercial': return '🔔'
      case 'encuesta_inteligente': return '🧩'
      case 'llamada_sugerida': return '☎️'
      default: return '⚡'
    }
  }

  if (!dashboard) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          🎯 Centro de Control de Acciones
        </h1>
        <p className="text-gray-600 mt-2">
          Supervisa y aprueba todas las acciones automáticas del sistema
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <span className="text-2xl">⏳</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.estadisticas.totalPendientes}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ejecutadas Hoy</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.ejecutadasHoy.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100">
              <span className="text-2xl">❌</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rechazadas Hoy</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.rechazadasHoy.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Tasa Aprobación</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.estadisticas.tasaAprobacion}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Controles masivos */}
      {dashboard.pendientes.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Checkbox
                checked={accionesSeleccionadas.length === dashboard.pendientes.length}
                onChange={seleccionarTodas}
              />
              <span className="text-sm text-gray-600">
                {accionesSeleccionadas.length} de {dashboard.pendientes.length} seleccionadas
              </span>
            </div>
            
            {accionesSeleccionadas.length > 0 && (
              <div className="flex space-x-3">
                <Button
                  color="green"
                  onClick={aprobarSeleccionadas}
                  disabled={loading}
                >
                  ✅ Aprobar ({accionesSeleccionadas.length})
                </Button>
                <Button
                  color="red"
                  onClick={() => setMostrarModalRechazo(true)}
                  disabled={loading}
                >
                  ❌ Rechazar ({accionesSeleccionadas.length})
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lista de acciones pendientes */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Acciones Pendientes de Aprobación
          </h2>
        </div>
        
        {dashboard.pendientes.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-6xl mb-4 block">🎉</span>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              ¡Todo al día!
            </h3>
            <p className="text-gray-600">
              No hay acciones pendientes de aprobación
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {dashboard.pendientes.map((accion) => (
              <div key={accion.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start space-x-4">
                  <Checkbox
                    checked={accionesSeleccionadas.includes(accion.id)}
                    onChange={() => toggleSeleccion(accion.id)}
                  />
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-2xl">{getTipoIcon(accion.tipo)}</span>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {accion.tipo.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </h3>
                      <Badge color={getPrioridadColor(accion.prioridad)}>
                        {accion.prioridad.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <p className="text-gray-600 mb-2">
                      <strong>Presupuesto:</strong> {accion.presupuestoId}
                    </p>
                    
                    <p className="text-gray-600 mb-2">
                      <strong>Regla activada:</strong> {accion.reglaTriggered}
                    </p>
                    
                    <p className="text-gray-600 mb-3">
                      <strong>Razonamiento:</strong> {accion.razonamiento}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Creada: {new Date(accion.fechaCreacion).toLocaleString()}
                      </span>
                      
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          color="green"
                          onClick={() => aprobarSeleccionadas()}
                          disabled={!accionesSeleccionadas.includes(accion.id)}
                        >
                          ✅ Aprobar
                        </Button>
                        <Button
                          size="sm"
                          color="red"
                          onClick={() => {
                            setAccionesSeleccionadas([accion.id])
                            setMostrarModalRechazo(true)
                          }}
                        >
                          ❌ Rechazar
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de rechazo */}
      <Dialog open={mostrarModalRechazo} onClose={() => setMostrarModalRechazo(false)}>
        <DialogTitle>Rechazar Acciones</DialogTitle>
        <DialogDescription>
          ¿Estás seguro de que quieres rechazar {accionesSeleccionadas.length} acción(es)?
          Puedes agregar un comentario explicando el motivo.
        </DialogDescription>
        <DialogBody>
          <Field>
            <Label>Comentario (opcional)</Label>
            <Textarea
              value={comentarioRechazo}
              onChange={(e) => setComentarioRechazo(e.target.value)}
              placeholder="Explica por qué rechazas estas acciones..."
              rows={3}
            />
          </Field>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setMostrarModalRechazo(false)}>
            Cancelar
          </Button>
          <Button color="red" onClick={rechazarSeleccionadas} disabled={loading}>
            Rechazar Acciones
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
} 