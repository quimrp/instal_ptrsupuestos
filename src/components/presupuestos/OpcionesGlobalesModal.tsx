'use client'

import { useState } from 'react'
import { Switch } from '@/components/catalyst/switch'
import { Button } from '@/components/catalyst/button'
import { Dialog, DialogTitle, DialogDescription, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { type Presupuesto } from '@/services/dataService'

type OpcionesGlobalesModalProps = {
  presupuesto: Presupuesto
  opcionesActivas: Record<string, boolean>
  guardando?: boolean
  onGuardar: (opcionesActualizadas: Record<string, boolean>) => void
  onCerrar: () => void
}

export function OpcionesGlobalesModal({ 
  presupuesto, 
  opcionesActivas, 
  guardando = false, 
  onGuardar, 
  onCerrar 
}: OpcionesGlobalesModalProps) {
  const [opciones, setOpciones] = useState<Record<string, boolean>>(opcionesActivas)

  const actualizarOpcion = (id: string, activada: boolean) => {
    setOpciones(prev => ({
      ...prev,
      [id]: activada
    }))
  }

  const calcularTotalOpciones = () => {
    return (presupuesto.opcionesGlobales || []).reduce((total, opcion) => {
      return total + (opciones[opcion.id] ? opcion.precio : 0)
    }, 0)
  }

  const handleGuardar = () => {
    onGuardar(opciones)
  }

  const opcionesActivasCount = Object.values(opciones).filter(Boolean).length
  const totalOpciones = calcularTotalOpciones()

  return (
    <Dialog open={true} onClose={onCerrar} size="4xl">
      <DialogTitle>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
            <span className="text-xl">⚙️</span>
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Mejoras Disponibles
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {presupuesto.descripcionOpcionesGlobales || 'Estas mejoras se aplicarán a todo tu presupuesto.'}
            </p>
          </div>
        </div>
      </DialogTitle>

      <DialogBody className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Información del presupuesto */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
            Información del Presupuesto
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Número:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">#{presupuesto.numero}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Cliente:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{presupuesto.cliente}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Productos incluidos:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{presupuesto.lineas.length} línea{presupuesto.lineas.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Opciones globales disponibles */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.length > 0 ? (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">
              Mejoras Disponibles ({presupuesto.opcionesGlobales.length})
            </h3>
            <div className="space-y-4">
              {presupuesto.opcionesGlobales.map((opcion) => {
                const activada = opciones[opcion.id] || false
                
                return (
                  <div key={opcion.id} className={`
                    rounded-lg p-4 border-2 transition-all
                    ${activada 
                      ? 'bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-100' 
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700'
                    }
                  `}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {opcion.nombre}
                          </h4>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="font-bold text-zinc-900 dark:text-zinc-100">
                                +{opcion.precio.toFixed(2)}€
                              </div>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                activada 
                                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' 
                                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                              }`}>
                                {activada ? 'Activada' : 'Disponible'}
                              </span>
                            </div>
                            <Switch
                              checked={activada}
                              onChange={(checked) => actualizarOpcion(opcion.id, checked)}
                            />
                          </div>
                        </div>
                        
                        {opcion.descripcion && (
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                            {opcion.descripcion}
                          </p>
                        )}
                        
                        <div className={`text-sm p-3 rounded-lg ${
                          activada 
                            ? 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300' 
                            : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        }`}>
                          {activada 
                            ? `Esta mejora se aplicará a todo tu presupuesto (+${opcion.precio.toFixed(2)}€)`
                            : `Mejora disponible - Se aplicaría a todo el presupuesto (+${opcion.precio.toFixed(2)}€)`
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🔧</div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              No hay mejoras configuradas
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400">
              Este presupuesto no tiene opciones globales disponibles
            </p>
          </div>
        )}

        {/* Resumen de opciones */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
            Resumen de Mejoras
          </h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <span className="block text-sm text-zinc-600 dark:text-zinc-400">Mejoras activadas:</span>
              <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {opcionesActivasCount}
              </span>
            </div>
            
            <div>
              <span className="block text-sm text-zinc-600 dark:text-zinc-400">Coste adicional:</span>
              <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                +{totalOpciones.toFixed(2)}€
              </span>
            </div>
          </div>
          
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {opcionesActivasCount === 0 
              ? 'Activa mejoras para obtener más valor en tu presupuesto'
              : `Las mejoras se aplicarán a todo el presupuesto`
            }
          </p>
        </div>
      </DialogBody>

      <DialogActions>
        <Button onClick={onCerrar} className="border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50">
          Cancelar
        </Button>
        <Button 
          onClick={handleGuardar} 
          className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </DialogActions>
    </Dialog>
  )
} 