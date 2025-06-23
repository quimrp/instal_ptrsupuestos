'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/catalyst/button'
import { Switch } from '@/components/catalyst/switch'
import { Alert, AlertTitle, AlertDescription, AlertBody, AlertActions } from '@/components/catalyst/alert'
import { dataService } from '@/services/dataService'
import { PersonalizacionModal } from './PersonalizacionModal'
import { OpcionesGlobalesModal } from './OpcionesGlobalesModal'
import type { Presupuesto, LineaPresupuesto, CaracteristicaValor } from '@/services/dataService'

type PresupuestoClienteViewProps = {
  presupuesto: Presupuesto
  onGuardar: (presupuesto: Presupuesto) => void
}

export function PresupuestoClienteView({ presupuesto, onGuardar }: PresupuestoClienteViewProps) {
  const [lineas, setLineas] = useState<LineaPresupuesto[]>(presupuesto.lineas || [])
  const [modificado, setModificado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [opcionesGlobales, setOpcionesGlobales] = useState<Record<string, boolean>>(() => {
    if (presupuesto.opcionesGlobales && Array.isArray(presupuesto.opcionesGlobales)) {
      const inicial: Record<string, boolean> = {}
      presupuesto.opcionesGlobales.forEach(op => { inicial[op.id] = !!op.activada })
      return inicial
    }
    return {}
  })
  const [modalAbierto, setModalAbierto] = useState(false)
  const [lineaSeleccionada, setLineaSeleccionada] = useState<LineaPresupuesto | null>(null)
  const [modalOpcionesGlobalesAbierto, setModalOpcionesGlobalesAbierto] = useState(false)
  const [mostrarAlertaSalir, setMostrarAlertaSalir] = useState(false)
  const [salidaPendiente, setSalidaPendiente] = useState<(() => void) | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    console.log('=== Calculando Precios Iniciales ===')
    setLineas(lineasActuales => {
      return lineasActuales.map(linea => {
        const producto = dataService.getProductoCaracteristicas(linea.producto.id)
        if (!producto) {
          console.log('Producto no encontrado:', linea.producto.id)
          return linea
        }

        console.log('Procesando producto:', producto.nombre)
        console.log('Precio Base:', producto.precioBase)

        const precioBase = typeof producto.precioBase === 'number' ? producto.precioBase : 0

        const caracteristicasSeleccionables = linea.caracteristicasSeleccionables || {}

        const precioCaracteristicas = Object.entries(caracteristicasSeleccionables)
          .reduce((total, [nombre, caracteristica]) => {
            const config = producto.caracteristicasSeleccionables?.[nombre]
            if (!config || !caracteristica?.activada) return total

            let precioASumar = 0
            
            if (config.incluyePrecio) {
              if (caracteristica.precio !== undefined) {
                precioASumar = caracteristica.precio
              } else if (config.tipo === 'select' && config.opciones && caracteristica.valor) {
                const opcionSeleccionada = config.opciones.find(opt => opt.valor === caracteristica.valor)
                precioASumar = opcionSeleccionada ? opcionSeleccionada.precio : 0
              } else {
                precioASumar = config.precioBase || 0
              }
            }
            
            console.log(`Característica "${nombre}":`, {
              valor: caracteristica.valor,
              activada: caracteristica.activada,
              precio: precioASumar,
              config: config
            })
            
            return total + precioASumar
          }, 0)

        console.log('Suma características:', precioCaracteristicas)
        console.log('Precio Final:', precioBase + precioCaracteristicas, '(', precioBase, '+', precioCaracteristicas, ')')

        return {
          ...linea,
          caracteristicasSeleccionables: caracteristicasSeleccionables,
          precio: precioBase + precioCaracteristicas
        }
      })
    })
  }, [])

  useEffect(() => {
    if (!modificado) return
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      handleGuardar()
    }, 60000)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [modificado, lineas, opcionesGlobales])

  const abrirModalPersonalizacion = (linea: LineaPresupuesto) => {
    setLineaSeleccionada(linea)
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setLineaSeleccionada(null)
  }

  const abrirModalOpcionesGlobales = () => {
    setModalOpcionesGlobalesAbierto(true)
  }

  const cerrarModalOpcionesGlobales = () => {
    setModalOpcionesGlobalesAbierto(false)
  }

  const guardarOpcionesGlobales = async (opcionesActualizadas: Record<string, boolean>) => {
    setGuardando(true)
    
    // Actualizar estado local
    setOpcionesGlobales(opcionesActualizadas)
    
    // Preparar presupuesto actualizado
    const nuevasOpcionesGlobales = (presupuesto.opcionesGlobales || []).map(op => ({
      ...op,
      activada: !!opcionesActualizadas[op.id]
    }))
    
    const presupuestoActualizado = {
      ...presupuesto,
      lineas,
      opcionesGlobales: nuevasOpcionesGlobales
    }
    
    try {
      await onGuardar(presupuestoActualizado)
      console.log('✅ Opciones globales guardadas exitosamente')
      setModificado(false)
    } catch (error) {
      console.error('❌ Error al guardar opciones globales:', error)
    } finally {
      setGuardando(false)
    }
    
    cerrarModalOpcionesGlobales()
  }

  const guardarPersonalizacion = async (lineaActualizada: LineaPresupuesto) => {
    setGuardando(true)
    
    // Calcular las nuevas líneas con la línea actualizada
    const nuevasLineas = lineas.map(linea => 
      linea.id === lineaActualizada.id ? lineaActualizada : linea
    )
    
    // Actualizar el estado local primero
    setLineas(nuevasLineas)
    
    // Guardar inmediatamente en la base de datos
    const presupuestoActualizado = {
      ...presupuesto,
      lineas: nuevasLineas
    }
    
    try {
      await onGuardar(presupuestoActualizado)
      console.log('✅ Cambios guardados exitosamente')
      setModificado(false) // Marcar como guardado
    } catch (error) {
      console.error('❌ Error al guardar cambios:', error)
      // Mostrar algún feedback de error al usuario
    } finally {
      setGuardando(false)
    }
    
    cerrarModal()
  }

  const handleGuardar = () => {
    const nuevasOpcionesGlobales = (presupuesto.opcionesGlobales || []).map(op => ({
      ...op,
      activada: !!opcionesGlobales[op.id]
    }))
    onGuardar({
      ...presupuesto,
      lineas,
      opcionesGlobales: nuevasOpcionesGlobales
    })
    setModificado(false)
  }

  const totalOpcionesGlobales = (presupuesto.opcionesGlobales || []).reduce(
    (sum, opcion) => sum + (opcionesGlobales[opcion.id] ? opcion.precio : 0),
    0
  )

  const totalPresupuesto = lineas.reduce((sum, linea) => sum + (linea.cantidad * linea.precio), 0) + totalOpcionesGlobales

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header con navegación */}
      <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-zinc-200 dark:border-zinc-700">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Personalizar Presupuesto #{presupuesto.numero}
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-1">
              Seleccione las características adicionales que desea incluir
            </p>
          </div>
          <div className="flex gap-3">
            <a 
              href={`/p/${presupuesto.id}`}
              className="inline-flex items-center px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-300 font-medium rounded-lg transition-colors duration-200"
            >
              👁️ Ver Presupuesto Final
            </a>
            {modificado && (
              <Button onClick={handleGuardar} className="bg-green-600 hover:bg-green-700">
                💾 Guardar Cambios
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {lineas.map((linea) => {
          const producto = dataService.getProductoCaracteristicas(linea.producto.id)
          
          // Contar opciones activas
          const opcionesActivas = Object.values(linea.caracteristicasSeleccionables || {})
            .filter(caracteristica => caracteristica.activada).length
          
          return (
            <div key={linea.id} className="bg-white dark:bg-zinc-800 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700 hover:shadow-md transition-shadow">
              <div className="flex gap-4 items-center">
                {/* Imagen del producto */}
                <div className="flex-shrink-0">
                  {linea.producto.imagen || producto?.imagen ? (
                    <img 
                      src={linea.producto.imagen || producto?.imagen} 
                      alt={linea.producto.nombre}
                      className="w-16 h-16 object-cover rounded-lg shadow border"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-700 rounded-lg shadow border flex items-center justify-center text-zinc-400">
                      <span className="text-xs text-center">Sin<br />imagen</span>
                    </div>
                  )}
                </div>
                
                {/* Información del producto */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {linea.producto.nombre}
                  </h3>
                  {(linea.producto.descripcion || producto?.descripcion) && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                      {linea.producto.descripcion || producto?.descripcion}
                    </p>
                  )}
                  {linea.referencia && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
                      Ref: {linea.referencia}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">
                      {linea.cantidad} unidad{linea.cantidad !== 1 ? 'es' : ''}
                    </span>
                    {opcionesActivas > 0 ? (
                      <span className="inline-flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        {opcionesActivas} opción{opcionesActivas !== 1 ? 'es' : ''} activa{opcionesActivas !== 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm text-zinc-400">
                        <span className="w-2 h-2 bg-zinc-300 rounded-full"></span>
                        Sin opciones activas
                      </span>
                    )}
                  </div>
                </div>

                {/* Precio y botón */}
                <div className="text-right">
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                    {linea.precio.toFixed(2)}€
                  </div>
                  {producto?.precioBase && linea.precio !== producto.precioBase && (
                    <p className="text-sm text-zinc-500">
                      Base: {producto.precioBase}€
                    </p>
                  )}
                  <Button
                    onClick={() => abrirModalPersonalizacion(linea)}
                    className="mt-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2"
                  >
                    ⚙️ Personalizar
                  </Button>
                </div>
              </div>
            </div>
          )
        })}

        {/* Opciones Globales Activas - Como líneas del presupuesto */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => opcionesGlobales[opcion.id]).map((opcion) => (
          <div key={opcion.id} className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-700">
            <div className="flex gap-4 items-center">
              {/* Icono de opción global */}
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow border flex items-center justify-center">
                  <span className="text-2xl text-white">🌐</span>
                </div>
              </div>
              
              {/* Información de la opción */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  {opcion.nombre}
                  <span className="inline-flex items-center gap-1 text-sm text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-800 px-2 py-1 rounded-full">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    INCLUIDO
                  </span>
                </h3>
                {opcion.descripcion && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    {opcion.descripcion}
                  </p>
                )}
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Opción global - Se aplica a todo el presupuesto
                </p>
              </div>

                             {/* Precio y botón */}
               <div className="text-right">
                 <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                   +{opcion.precio.toFixed(2)}€
                 </div>
                 <p className="text-sm text-zinc-500">
                   Opción global
                 </p>
                 <Button
                   onClick={abrirModalOpcionesGlobales}
                   className="mt-2 bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2"
                 >
                   ⚙️ Editar
                 </Button>
               </div>
            </div>
          </div>
        ))}

        {/* Resumen del Presupuesto - Al final */}
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-zinc-200 dark:border-zinc-700">
          <h2 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">Resumen del Presupuesto</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal productos:</span>
              <span className="font-medium">{lineas.reduce((sum, linea) => sum + (linea.cantidad * linea.precio), 0).toFixed(2)}€</span>
            </div>
            {totalOpcionesGlobales > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Opciones adicionales:</span>
                <span className="font-medium text-green-600 dark:text-green-400">+{totalOpcionesGlobales.toFixed(2)}€</span>
              </div>
            )}
            <div className="border-t border-zinc-200 dark:border-zinc-700 pt-2 mt-2">
              <div className="flex justify-between">
                <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">TOTAL:</span>
                <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{totalPresupuesto.toFixed(2)}€</span>
              </div>
            </div>
          </div>
          {modificado && (
            <div className="flex flex-col sm:flex-row justify-end items-center gap-3 mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-700">
              <span className="text-sm text-zinc-600 dark:text-zinc-400 mr-2">Pulsa para guardar tu configuración personalizada del presupuesto.</span>
              <Button
                onClick={handleGuardar}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold"
              >
                💾 Guardar cambios
              </Button>
            </div>
          )}
        </div>

        {/* Sección de Mejoras Disponibles - Opciones no activadas */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-lg p-6 border border-amber-200 dark:border-amber-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg shadow flex items-center justify-center">
                <span className="text-xl text-white">💡</span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100">Mejoras Disponibles</h3>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  {presupuesto.descripcionOpcionesGlobales || 'Opciones adicionales que puedes añadir a tu presupuesto'}
                </p>
              </div>
              <Button
                onClick={abrirModalOpcionesGlobales}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-4 py-2 font-semibold"
              >
                ⚙️ Personalizar
              </Button>
            </div>

            {/* Lista de opciones no activadas */}
            <div className="grid gap-3">
              {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).map((opcion) => (
                <div key={opcion.id} className="bg-white dark:bg-zinc-800 rounded-lg p-4 border-2 border-dashed border-amber-300 dark:border-amber-600 opacity-75 hover:opacity-100 transition-opacity">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                        {opcion.nombre}
                        <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-800 px-2 py-1 rounded-full">
                          <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                          DISPONIBLE
                        </span>
                      </h4>
                      {opcion.descripcion && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                          {opcion.descripcion}
                        </p>
                      )}
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        Mejora opcional - Se aplicaría a todo el presupuesto
                      </p>
                    </div>
                                         <div className="text-right">
                       <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                         +{opcion.precio.toFixed(2)}€
                       </div>
                       <p className="text-xs text-zinc-500">
                         No incluido
                       </p>
                       <Button
                         onClick={abrirModalOpcionesGlobales}
                         className="mt-2 bg-amber-600 hover:bg-amber-700 text-white text-xs px-3 py-1"
                       >
                         ➕ Añadir
                       </Button>
                     </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Mensaje motivacional */}
            <div className="mt-4 p-3 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50 rounded-lg">
              <p className="text-sm text-amber-800 dark:text-amber-200 text-center">
                💫 <strong>¡Mejora tu presupuesto!</strong> Estas opciones pueden añadirse fácilmente para obtener aún más valor.
              </p>
            </div>
          </div>
        )}
      </div>

      {mostrarAlertaSalir && (
        <Alert open size="md" onClose={() => setMostrarAlertaSalir(false)}>
          <AlertTitle>¿Quieres guardar los cambios?</AlertTitle>
          <AlertDescription>
            ¿Quieres guardar los cambios que has hecho en el presupuesto antes de salir?
          </AlertDescription>
          <AlertBody>
            <AlertActions>
              <Button onClick={() => {
                handleGuardar()
                setMostrarAlertaSalir(false)
                if (salidaPendiente) salidaPendiente()
              }} className="bg-green-600 hover:bg-green-700 text-white">
                Guardar cambios
              </Button>
              <Button onClick={() => {
                setMostrarAlertaSalir(false)
                if (salidaPendiente) salidaPendiente()
              }} className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900">
                Descartar
              </Button>
            </AlertActions>
          </AlertBody>
        </Alert>
      )}

      {/* Modal de personalización */}
      {modalAbierto && lineaSeleccionada && (
        <PersonalizacionModal
          linea={lineaSeleccionada}
          guardando={guardando}
          onGuardar={guardarPersonalizacion}
          onCerrar={cerrarModal}
        />
      )}

      {/* Modal de opciones globales */}
      {modalOpcionesGlobalesAbierto && (
        <OpcionesGlobalesModal
          presupuesto={presupuesto}
          opcionesActivas={opcionesGlobales}
          guardando={guardando}
          onGuardar={guardarOpcionesGlobales}
          onCerrar={cerrarModalOpcionesGlobales}
        />
      )}
    </div>
  )
} 