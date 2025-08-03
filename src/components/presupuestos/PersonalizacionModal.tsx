'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { Button } from '@/components/catalyst/button'
import { Switch } from '@/components/catalyst/switch'
import { dataService } from '@/services/dataService'
import { type LineaPresupuesto, type CaracteristicaValor } from '@/services/dataService'

interface PersonalizacionModalProps {
  linea: LineaPresupuesto
  guardando?: boolean
  onGuardar: (linea: LineaPresupuesto) => void
  onCerrar: () => void
  // Nuevos props para integración con sistema de acciones
  presupuestoId?: string
  trackearCambios?: boolean
}

export function PersonalizacionModal({ linea, guardando = false, onGuardar, onCerrar, presupuestoId, trackearCambios = true }: PersonalizacionModalProps) {
  const [caracteristicasSeleccionables, setCaracteristicasSeleccionables] = useState<Record<string, CaracteristicaValor>>(
    linea.caracteristicasSeleccionables || {}
  )

  const producto = dataService.getProductoCaracteristicas(linea.producto.id)

  // Registrar apertura de personalización
  useEffect(() => {
    if (trackearCambios && presupuestoId && producto) {
      const registrarApertura = async () => {
        try {
          await fetch('/api/acciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accion: 'registrar_personalizacion',
              presupuestoId,
              datosPersonalizacion: {
                productoId: linea.producto.id,
                nombreProducto: linea.producto.nombre,
                opcionesDisponibles: Object.keys(producto.caracteristicasSeleccionables || {}).length,
                tiempoEnPresupuesto: Date.now(),
                sesionId: `personalizacion_${Date.now()}`
              }
            })
          })
        } catch (error) {
          console.warn('Error registrando apertura de personalización:', error)
        }
      }
      
      registrarApertura()
    }
  }, [trackearCambios, presupuestoId, linea.producto.id, linea.producto.nombre, producto])

  const actualizarCaracteristica = async (nombre: string, activada: boolean) => {
    if (!producto) return

    const config = producto.caracteristicasSeleccionables?.[nombre]
    if (!config) return

    const valorAnterior = caracteristicasSeleccionables[nombre]
    let valor = valorAnterior?.valor
    let precio = valorAnterior?.precio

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

    const nuevaCaracteristica = {
      ...valorAnterior,
      activada,
      valor,
      precio
    }

    setCaracteristicasSeleccionables(prev => ({
      ...prev,
      [nombre]: nuevaCaracteristica
    }))

    // Registrar cambio en sistema de acciones
    if (trackearCambios && presupuestoId && valorAnterior?.activada !== activada) {
      try {
        await fetch('/api/acciones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'registrar_opcion_producto',
            presupuestoId,
            accionOpcion: activada ? 'activada' : 'desactivada',
            datosOpcion: {
              productoId: linea.producto.id,
              nombreProducto: linea.producto.nombre,
              opcionNombre: nombre,
              opcionValor: valor || '',
              opcionPrecio: precio || 0,
              cambiosPrecio: (precio || 0) - (valorAnterior?.precio || 0),
              sesionId: `personalizacion_${Date.now()}`
            }
          })
        })
      } catch (error) {
        console.warn('Error registrando cambio de opción:', error)
      }
    }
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

  const handleGuardar = async () => {
    const precioTotal = calcularPrecioTotal()
    const lineaActualizada: LineaPresupuesto = {
      ...linea,
      caracteristicasSeleccionables,
      precio: precioTotal
    }

    // Registrar finalización de personalización si hay cambios
    if (trackearCambios && presupuestoId) {
      const opcionesActivadas = Object.values(caracteristicasSeleccionables).filter(c => c.activada).length
      const opcionesOriginales = Object.values(linea.caracteristicasSeleccionables || {}).filter(c => c.activada).length
      
      if (opcionesActivadas !== opcionesOriginales) {
        try {
          await fetch('/api/acciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accion: 'registrar_evento',
              evento: {
                presupuestoId,
                tipo: 'configuracion_modificada',
                fecha: new Date().toISOString(),
                datos: {
                  productoId: linea.producto.id,
                  nombreProducto: linea.producto.nombre,
                  opcionesActivadas,
                  opcionesDesactivadas: Object.keys(producto?.caracteristicasSeleccionables || {}).length - opcionesActivadas,
                  cambiosPrecio: precioTotal - linea.precio,
                  tipoOpcion: 'personalizacion_completa',
                  sesionId: `personalizacion_${Date.now()}`
                }
              }
            })
          })
        } catch (error) {
          console.warn('Error registrando finalización de personalización:', error)
        }
      }
    }

    onGuardar(lineaActualizada)
  }

  if (!producto) {
    return null
  }

  const opcionesActivas = Object.values(caracteristicasSeleccionables).filter(c => c.activada).length
  const precioTotal = calcularPrecioTotal()
  const diferenciaPrecio = precioTotal - linea.precio

  return (
    <Dialog open={true} onClose={onCerrar} size="4xl">
      <DialogTitle>
        Personalizar {linea.producto.nombre}
      </DialogTitle>
      
      <DialogBody className="space-y-6">
        {/* Header con información del producto */}
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                {linea.producto.nombre}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Precio base: {producto.precioBase?.toFixed(2) || '0.00'}€
              </p>
              {opcionesActivas > 0 && (
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  {opcionesActivas} opción{opcionesActivas !== 1 ? 'es' : ''} activada{opcionesActivas !== 1 ? 's' : ''}
                </p>
              )}
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {precioTotal.toFixed(2)}€
              </div>
              {diferenciaPrecio !== 0 && (
                <div className={`text-sm ${diferenciaPrecio > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {diferenciaPrecio > 0 ? '+' : ''}{diferenciaPrecio.toFixed(2)}€
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Opciones disponibles */}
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
        <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Total personalizado:
            </span>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {precioTotal.toFixed(2)}€
            </span>
          </div>
          {diferenciaPrecio !== 0 && (
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-600">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                Diferencia con configuración anterior:
              </span>
              <span className={`text-sm font-medium ${diferenciaPrecio > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {diferenciaPrecio > 0 ? '+' : ''}{diferenciaPrecio.toFixed(2)}€
              </span>
            </div>
          )}
        </div>

        {/* Información de tracking en desarrollo */}
        {trackearCambios && presupuestoId && (
          <div className="text-xs text-zinc-400 p-2 bg-zinc-50 dark:bg-zinc-800 rounded border">
            🎯 Sistema inteligente: Analizando tus preferencias para ofrecerte la mejor experiencia
          </div>
        )}
      </DialogBody>
      
      <DialogActions>
        <Button onClick={onCerrar} className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900">
          Cancelar
        </Button>
        <Button onClick={handleGuardar} disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
