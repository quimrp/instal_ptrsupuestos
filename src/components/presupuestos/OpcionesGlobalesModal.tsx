'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { Button } from '@/components/catalyst/button'
import { Switch } from '@/components/catalyst/switch'
import { type Presupuesto } from '@/services/dataService'

interface OpcionesGlobalesModalProps {
  presupuesto: Presupuesto
  opcionesActivas: Record<string, boolean>
  onGuardar: (opciones: Record<string, boolean>) => void
  onCerrar: () => void
  // Nuevos props para integración con sistema de acciones
  trackearCambios?: boolean
}

export function OpcionesGlobalesModal({ 
  presupuesto, 
  opcionesActivas, 
  onGuardar, 
  onCerrar,
  trackearCambios = true 
}: OpcionesGlobalesModalProps) {
  const [opciones, setOpciones] = useState<Record<string, boolean>>(opcionesActivas)

  // Registrar apertura del modal de opciones globales
  useEffect(() => {
    if (trackearCambios) {
      const registrarApertura = async () => {
        try {
          await fetch('/api/acciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accion: 'registrar_evento',
              evento: {
                presupuestoId: presupuesto.id,
                tipo: 'personalizacion_abierta',
                fecha: new Date().toISOString(),
                datos: {
                  tipoPersonalizacion: 'opciones_globales',
                  opcionesDisponibles: presupuesto.opcionesGlobales?.length || 0,
                  sesionId: `opciones_globales_${Date.now()}`
                }
              }
            })
          })
        } catch (error) {
          console.warn('Error registrando apertura de opciones globales:', error)
        }
      }
      
      registrarApertura()
    }
  }, [trackearCambios, presupuesto.id, presupuesto.opcionesGlobales])

  const handleToggleOpcion = async (opcionId: string, activada: boolean) => {
    const opcion = presupuesto.opcionesGlobales?.find(o => o.id === opcionId)
    if (!opcion) return

    const valorAnterior = opciones[opcionId]
    setOpciones(prev => ({
      ...prev,
      [opcionId]: activada
    }))

    // Registrar cambio en sistema de acciones si cambió el estado
    if (trackearCambios && valorAnterior !== activada) {
      try {
        await fetch('/api/acciones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'registrar_opcion_global',
            presupuestoId: presupuesto.id,
            accionOpcion: activada ? 'activada' : 'desactivada',
            datosOpcion: {
              opcionNombre: opcion.nombre,
              opcionValor: opcion.descripcion || opcion.nombre,
              opcionPrecio: opcion.precio,
              cambiosPrecio: activada ? opcion.precio : -opcion.precio,
              sesionId: `opciones_globales_${Date.now()}`
            }
          })
        })
      } catch (error) {
        console.warn('Error registrando cambio de opción global:', error)
      }
    }
  }

  const handleGuardar = async () => {
    // Registrar finalización de configuración de opciones globales
    if (trackearCambios) {
      const opcionesActivasNuevas = Object.values(opciones).filter(Boolean).length
      const opcionesActivasOriginales = Object.values(opcionesActivas).filter(Boolean).length
      
      if (opcionesActivasNuevas !== opcionesActivasOriginales) {
        try {
          await fetch('/api/acciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accion: 'registrar_evento',
              evento: {
                presupuestoId: presupuesto.id,
                tipo: 'configuracion_modificada',
                fecha: new Date().toISOString(),
                datos: {
                  tipoOpcion: 'opciones_globales',
                  opcionesActivadas: opcionesActivasNuevas,
                  opcionesDesactivadas: (presupuesto.opcionesGlobales?.length || 0) - opcionesActivasNuevas,
                  cambiosPrecio: presupuesto.opcionesGlobales?.reduce((total, opcion) => {
                    const activadaAntes = opcionesActivas[opcion.id]
                    const activadaAhora = opciones[opcion.id]
                    if (activadaAntes !== activadaAhora) {
                      return total + (activadaAhora ? opcion.precio : -opcion.precio)
                    }
                    return total
                  }, 0),
                  sesionId: `opciones_globales_${Date.now()}`
                }
              }
            })
          })
        } catch (error) {
          console.warn('Error registrando finalización de opciones globales:', error)
        }
      }
    }

    onGuardar(opciones)
  }

  const calcularTotal = () => {
    return presupuesto.opcionesGlobales?.reduce((total, opcion) => {
      return total + (opciones[opcion.id] ? opcion.precio : 0)
    }, 0) || 0
  }

  const calcularDiferencia = () => {
    const totalAnterior = presupuesto.opcionesGlobales?.reduce((total, opcion) => {
      return total + (opcionesActivas[opcion.id] ? opcion.precio : 0)
    }, 0) || 0
    return calcularTotal() - totalAnterior
  }

  const total = calcularTotal()
  const diferencia = calcularDiferencia()

  return (
    <Dialog open={true} onClose={onCerrar} size="4xl">
      <DialogTitle>
        Opciones y Mejoras Disponibles
      </DialogTitle>
      
      <DialogBody className="space-y-6">
        {/* Header con información */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                {presupuesto.descripcionOpcionesGlobales || 'Opciones disponibles'}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Selecciona las mejoras que deseas incluir
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {total.toFixed(2)}€
              </div>
              {diferencia !== 0 && (
                <div className={`text-sm ${diferencia > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {diferencia > 0 ? '+' : ''}{diferencia.toFixed(2)}€
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lista de opciones */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.length > 0 ? (
          <div className="space-y-4">
            {presupuesto.opcionesGlobales.map((opcion) => (
              <div key={opcion.id} className="bg-white dark:bg-zinc-700 rounded-lg p-4 border border-zinc-200 dark:border-zinc-600">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium text-zinc-900 dark:text-zinc-100">
                        {opcion.nombre}
                      </h4>
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        +{opcion.precio.toFixed(2)}€
                      </span>
                    </div>
                    {opcion.descripcion && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                        {opcion.descripcion}
                      </p>
                    )}
                  </div>
                  <Switch
                    checked={opciones[opcion.id] || false}
                    onChange={(checked) => handleToggleOpcion(opcion.id, checked)}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500">
            No hay opciones globales disponibles para este presupuesto.
          </div>
        )}

        {/* Resumen */}
        <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Total opciones seleccionadas:
            </span>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {total.toFixed(2)}€
            </span>
          </div>
          {diferencia !== 0 && (
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-600">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                Diferencia con selección anterior:
              </span>
              <span className={`text-sm font-medium ${diferencia > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {diferencia > 0 ? '+' : ''}{diferencia.toFixed(2)}€
              </span>
            </div>
          )}
        </div>

        {/* Información de tracking en desarrollo */}
        {trackearCambios && (
          <div className="text-xs text-zinc-400 p-2 bg-zinc-50 dark:bg-zinc-800 rounded border">
            🔧 Sistema inteligente: Optimizando opciones según tus preferencias
          </div>
        )}
      </DialogBody>
      
      <DialogActions>
        <Button onClick={onCerrar} className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900">
          Cancelar
        </Button>
        <Button onClick={handleGuardar}>
          Guardar selección
        </Button>
      </DialogActions>
    </Dialog>
  )
} 