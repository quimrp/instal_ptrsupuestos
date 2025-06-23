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
    <Dialog open={true} onClose={onCerrar} size="2xl">
      <DialogTitle>
        <div className="flex items-start gap-4">
          {/* Icono de opciones globales */}
          <div className="flex-shrink-0">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-lg border flex items-center justify-center">
              <span className="text-3xl text-white">🌐</span>
            </div>
          </div>
          
          {/* Información de opciones globales */}
          <div className="flex-1">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Opciones Globales
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {presupuesto.descripcionOpcionesGlobales || 'Estas opciones afectan a todas las líneas del presupuesto y se aplicarán a todos los productos incluidos.'}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-2">
              Selecciona las opciones adicionales que deseas incluir
            </p>
          </div>
        </div>
      </DialogTitle>

      <DialogDescription>
        Selecciona las opciones adicionales que deseas incluir en tu presupuesto.
      </DialogDescription>

      <DialogBody className="space-y-6">
        {/* Información del presupuesto */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Presupuesto:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">#{presupuesto.numero}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Cliente:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{presupuesto.cliente}</span>
            </div>
            <div className="col-span-2">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Productos en presupuesto:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{presupuesto.lineas.length} línea{presupuesto.lineas.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Opciones globales disponibles */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.length > 0 ? (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">
              Opciones Disponibles
            </h3>
            <div className="space-y-4">
              {presupuesto.opcionesGlobales.map((opcion) => {
                const activada = opciones[opcion.id] || false
                
                return (
                  <div key={opcion.id} className="flex items-center justify-between p-4 bg-white dark:bg-zinc-700 rounded-lg border border-zinc-200 dark:border-zinc-600">
                    <div className="flex-1">
                      <h4 className="font-medium text-zinc-900 dark:text-zinc-100">{opcion.nombre}</h4>
                      {opcion.descripcion && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                          {opcion.descripcion}
                        </p>
                      )}
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                        {activada 
                          ? `Aplicando: +${opcion.precio.toFixed(2)}€ al total`
                          : `Disponible: +${opcion.precio.toFixed(2)}€ al total`
                        }
                      </p>
                    </div>
                    <Switch
                      checked={activada}
                      onChange={(checked) => actualizarOpcion(opcion.id, checked)}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500">
            No hay opciones globales configuradas para este presupuesto.
          </div>
        )}

        {/* Resumen de opciones */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-blue-900 dark:text-blue-100">Total opciones globales:</span>
            <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              +{totalOpciones.toFixed(2)}€
            </span>
          </div>
          <div className="flex justify-between items-center text-sm text-blue-700 dark:text-blue-300">
            <span>{opcionesActivasCount} opción{opcionesActivasCount !== 1 ? 'es' : ''} activa{opcionesActivasCount !== 1 ? 's' : ''}</span>
            <span>Se aplicará{opcionesActivasCount !== 1 ? 'n' : ''} a todo el presupuesto</span>
          </div>
        </div>
      </DialogBody>

      <DialogActions>
        <Button 
          onClick={onCerrar} 
          disabled={guardando}
          className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900 disabled:opacity-50"
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleGuardar} 
          disabled={guardando}
          className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
        >
          {guardando ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin">⏳</span>
              Guardando...
            </span>
          ) : (
            <>💾 Guardar Opciones</>
          )}
        </Button>
      </DialogActions>
    </Dialog>
  )
} 