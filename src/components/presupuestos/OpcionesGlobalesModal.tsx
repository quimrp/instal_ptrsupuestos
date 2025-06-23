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
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          {/* Icono de opciones globales */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 sm:w-16 sm:h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg border flex items-center justify-center">
              <span className="text-2xl text-white">💡</span>
            </div>
          </div>
          
          {/* Información de opciones globales */}
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Mejoras Disponibles
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
              {presupuesto.descripcionOpcionesGlobales || 'Estas mejoras se aplicarán a todo tu presupuesto y mejorarán el resultado final.'}
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 font-medium">
              ✨ Activa las mejoras que desees incluir
            </p>
          </div>
        </div>
      </DialogTitle>

      <DialogBody className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Información del presupuesto - Mejorada para móvil */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-700">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 text-center sm:text-left">
            📋 Información del Presupuesto
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="text-center sm:text-left">
              <span className="font-medium text-blue-700 dark:text-blue-300">Número:</span>
              <span className="ml-2 text-blue-900 dark:text-blue-100 font-bold">#{presupuesto.numero}</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-medium text-blue-700 dark:text-blue-300">Cliente:</span>
              <span className="ml-2 text-blue-900 dark:text-blue-100">{presupuesto.cliente}</span>
            </div>
            <div className="text-center sm:text-left sm:col-span-2">
              <span className="font-medium text-blue-700 dark:text-blue-300">Productos incluidos:</span>
              <span className="ml-2 text-blue-900 dark:text-blue-100">{presupuesto.lineas.length} línea{presupuesto.lineas.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Opciones globales disponibles - Rediseñadas para móvil */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.length > 0 ? (
          <div>
            <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-zinc-100 text-center sm:text-left">
              🌟 Mejoras Disponibles ({presupuesto.opcionesGlobales.length})
            </h3>
            <div className="space-y-4">
              {presupuesto.opcionesGlobales.map((opcion) => {
                const activada = opciones[opcion.id] || false
                
                return (
                  <div key={opcion.id} className={`
                    rounded-xl p-4 sm:p-6 border-2 transition-all
                    ${activada 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-300 dark:border-green-600 shadow-lg' 
                      : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-600 hover:border-amber-300 dark:hover:border-amber-600'
                    }
                  `}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Información de la opción */}
                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                            {opcion.nombre}
                          </h4>
                          <div className="flex items-center justify-center sm:justify-end gap-3">
                            <div className="text-center">
                              <div className={`text-2xl font-bold ${activada ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                +{opcion.precio.toFixed(2)}€
                              </div>
                              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                                activada 
                                  ? 'bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-300' 
                                  : 'bg-amber-100 dark:bg-amber-800 text-amber-700 dark:text-amber-300'
                              }`}>
                                {activada ? '✅ ACTIVADA' : '💡 DISPONIBLE'}
                              </span>
                            </div>
                            <Switch
                              checked={activada}
                              onChange={(checked) => actualizarOpcion(opcion.id, checked)}
                              className="flex-shrink-0"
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
                            ? 'bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200' 
                            : 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200'
                        }`}>
                          {activada 
                            ? `🎯 Esta mejora se aplicará a todo tu presupuesto (+${opcion.precio.toFixed(2)}€)`
                            : `⭐ Mejora disponible - Se aplicaría a todo el presupuesto (+${opcion.precio.toFixed(2)}€)`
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
            <div className="text-6xl mb-4">🔧</div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              No hay mejoras configuradas
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400">
              Este presupuesto no tiene opciones globales disponibles
            </p>
          </div>
        )}

        {/* Resumen de opciones - Rediseñado para móvil */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700 sticky bottom-0">
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">
              📊 Resumen de Mejoras
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="text-center sm:text-left">
                <span className="block text-sm font-medium text-blue-700 dark:text-blue-300">Mejoras activadas:</span>
                <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  {opcionesActivasCount}
                </span>
              </div>
              
              <div className="text-center sm:text-left">
                <span className="block text-sm font-medium text-blue-700 dark:text-blue-300">Coste adicional:</span>
                <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  +{totalOpciones.toFixed(2)}€
                </span>
              </div>
            </div>
            
            <div className="text-center sm:text-left">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {opcionesActivasCount === 0 
                  ? '💡 Activa mejoras para obtener más valor en tu presupuesto'
                  : `🎯 Las mejoras se aplicarán a todo el presupuesto`
                }
              </p>
            </div>
          </div>
        </div>
      </DialogBody>

      <DialogActions className="flex flex-col sm:flex-row gap-3">
        <Button 
          onClick={onCerrar} 
          disabled={guardando}
          className="w-full sm:w-auto order-2 sm:order-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-900 disabled:opacity-50 py-3"
        >
          ❌ Cancelar
        </Button>
        <Button 
          onClick={handleGuardar} 
          disabled={guardando}
          className="w-full sm:w-auto order-1 sm:order-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white disabled:opacity-50 py-3 font-bold"
        >
          {guardando ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⏳</span>
              Guardando Mejoras...
            </span>
          ) : (
            <>💾 Guardar Mejoras ({opcionesActivasCount})</>
          )}
        </Button>
      </DialogActions>
    </Dialog>
  )
} 