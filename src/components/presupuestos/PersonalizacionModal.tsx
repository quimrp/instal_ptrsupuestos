'use client'

import { useState, useEffect } from 'react'
import { Switch } from '@/components/catalyst/switch'
import { Button } from '@/components/catalyst/button'
import { Dialog, DialogTitle, DialogDescription, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { type LineaPresupuesto, type CaracteristicaValor } from '@/services/dataService'
import { dataService } from '@/services/dataService'

type PersonalizacionModalProps = {
  linea: LineaPresupuesto
  guardando?: boolean
  onGuardar: (lineaActualizada: LineaPresupuesto) => void
  onCerrar: () => void
}

export function PersonalizacionModal({ linea, guardando = false, onGuardar, onCerrar }: PersonalizacionModalProps) {
  const [caracteristicasSeleccionables, setCaracteristicasSeleccionables] = useState<Record<string, CaracteristicaValor>>(
    linea.caracteristicasSeleccionables || {}
  )

  const producto = dataService.getProductoCaracteristicas(linea.producto.id)

  const actualizarCaracteristica = (nombre: string, activada: boolean) => {
    if (!producto) return

    const config = producto.caracteristicasSeleccionables?.[nombre]
    if (!config) return

    const valorAnterior = caracteristicasSeleccionables[nombre]?.valor
    let valor = valorAnterior
    let precio = caracteristicasSeleccionables[nombre]?.precio

    if (activada && (valor === undefined || valor === '')) {
      if (config.tipo === 'select' && config.opciones && config.opciones.length > 0) {
        valor = config.opciones[0].valor
        precio = config.opciones[0].precio
      } else if (config.tipo === 'number') {
        valor = config.min || 0
        precio = config.precioBase
      } else {
        valor = ''
        precio = config.precioBase
      }
    }

    if (activada && config.incluyePrecio) {
      if (config.tipo === 'select' && config.opciones) {
        const opcion = config.opciones.find(opt => opt.valor === valor)
        precio = opcion ? opcion.precio : config.precioBase
      } else {
        precio = config.precioBase
      }
    } else if (!activada) {
      precio = undefined
    }

    setCaracteristicasSeleccionables(prev => ({
      ...prev,
      [nombre]: {
        ...prev[nombre],
        activada,
        valor,
        precio
      }
    }))
  }

  const calcularPrecioTotal = () => {
    const precioBase = typeof producto?.precioBase === 'number' ? producto.precioBase : 0
    const precioCaracteristicas = Object.entries(caracteristicasSeleccionables)
      .reduce((total, [_, caracteristica]) => {
        const precioASumar = caracteristica?.activada && caracteristica?.precio ? caracteristica.precio : 0
        return total + precioASumar
      }, 0)
    
    return precioBase + precioCaracteristicas
  }

  const handleGuardar = () => {
    const precioTotal = calcularPrecioTotal()
    const lineaActualizada: LineaPresupuesto = {
      ...linea,
      caracteristicasSeleccionables,
      precio: precioTotal
    }
    onGuardar(lineaActualizada)
  }

  if (!producto) {
    return null
  }

  const opcionesActivas = Object.values(caracteristicasSeleccionables).filter(c => c.activada).length

  return (
    <Dialog open={true} onClose={onCerrar} size="2xl">
      <DialogTitle>
        <div className="flex items-start gap-4">
          {/* Imagen del producto más grande */}
          <div className="flex-shrink-0">
            {linea.producto.imagen || producto.imagen ? (
              <img 
                src={linea.producto.imagen || producto.imagen} 
                alt={linea.producto.nombre}
                className="w-24 h-24 object-cover rounded-lg shadow-lg border"
              />
            ) : (
              <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-700 rounded-lg shadow-lg border flex items-center justify-center text-zinc-400">
                <span className="text-sm text-center">Sin<br />imagen</span>
              </div>
            )}
          </div>
          
          {/* Información del producto */}
          <div className="flex-1">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {linea.producto.nombre}
            </h2>
            {(linea.producto.descripcion || producto.descripcion) && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                {linea.producto.descripcion || producto.descripcion}
              </p>
            )}
            <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-2">
              Personalizar características adicionales
            </p>
          </div>
        </div>
      </DialogTitle>

      <DialogDescription>
        Selecciona las características adicionales que deseas incluir en este producto.
      </DialogDescription>

      <DialogBody className="space-y-6">
        {/* Información básica */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Precio base:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{producto.precioBase?.toFixed(2) || '0.00'}€</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Cantidad:</span>
              <span className="ml-2 text-zinc-900 dark:text-zinc-100">{linea.cantidad} unidad{linea.cantidad !== 1 ? 'es' : ''}</span>
            </div>
            {linea.referencia && (
              <div className="col-span-2">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Referencia:</span>
                <span className="ml-2 text-zinc-900 dark:text-zinc-100">{linea.referencia}</span>
              </div>
            )}
          </div>
        </div>

        {/* Características seleccionables */}
        {producto.caracteristicasSeleccionables && Object.keys(producto.caracteristicasSeleccionables).length > 0 ? (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">
              Opciones Disponibles
            </h3>
            <div className="space-y-4">
              {Object.entries(producto.caracteristicasSeleccionables).map(([nombre, config]) => {
                const caracteristica = caracteristicasSeleccionables[nombre] || { activada: false, valor: '', precio: 0 }
                
                let precioCaracteristica = 0
                if (config.tipo === 'select' && config.opciones && caracteristica.valor) {
                  const opcion = config.opciones.find(opt => opt.valor === caracteristica.valor)
                  precioCaracteristica = opcion ? opcion.precio : config.precioBase
                } else if (config.tipo === 'number' && caracteristica.valor !== undefined) {
                  precioCaracteristica = config.precioBase
                } else {
                  precioCaracteristica = config.precioBase
                }

                return (
                  <div key={nombre} className="flex items-center justify-between p-4 bg-white dark:bg-zinc-700 rounded-lg border border-zinc-200 dark:border-zinc-600">
                    <div className="flex-1">
                      <h4 className="font-medium text-zinc-900 dark:text-zinc-100">{config.label}</h4>
                      {config.incluyePrecio && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {caracteristica.valor && caracteristica.activada
                            ? `${caracteristica.valor}: +${precioCaracteristica.toFixed(2)}€`
                            : `+${config.tipo === 'select' && config.opciones && config.opciones.length > 0 ? config.opciones[0].precio.toFixed(2) : config.precioBase.toFixed(2)}€`
                          }
                        </p>
                      )}
                    </div>
                    <Switch
                      checked={caracteristica.activada ?? false}
                      onChange={(checked) => actualizarCaracteristica(nombre, checked)}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500">
            Este producto no tiene opciones personalizables disponibles.
          </div>
        )}

        {/* Resumen de precio */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-blue-900 dark:text-blue-100">Precio actualizado:</span>
            <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {calcularPrecioTotal().toFixed(2)}€
            </span>
          </div>
          <div className="flex justify-between items-center text-sm text-blue-700 dark:text-blue-300">
            <span>{opcionesActivas} opción{opcionesActivas !== 1 ? 'es' : ''} activa{opcionesActivas !== 1 ? 's' : ''}</span>
            <span>
              {producto.precioBase?.toFixed(2) || '0.00'}€ base + {(calcularPrecioTotal() - (producto.precioBase || 0)).toFixed(2)}€ opciones
            </span>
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
            <>💾 Guardar Cambios</>
          )}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
