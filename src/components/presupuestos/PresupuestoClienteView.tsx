'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/catalyst/button'
import { Switch } from '@/components/catalyst/switch'
import { Alert, AlertTitle, AlertDescription, AlertBody, AlertActions } from '@/components/catalyst/alert'
import { dataService } from '@/services/dataService'
import { PersonalizacionModal } from './PersonalizacionModal'
import { OpcionesGlobalesModal } from './OpcionesGlobalesModal'
import { ComentariosWordPress } from '@/components/comunicacion/ComentariosWordPress'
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

      <div className="space-y-6">
        {lineas.map((linea) => {
          const producto = dataService.getProductoCaracteristicas(linea.producto.id)
          
          // Contar opciones activas
          const opcionesActivas = Object.values(linea.caracteristicasSeleccionables || {})
            .filter(caracteristica => caracteristica.activada).length
          
          return (
            <div key={linea.id} className="bg-white dark:bg-zinc-800 rounded-xl p-4 sm:p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md transition-all">
              {/* Layout móvil mejorado */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Imagen del producto */}
                <div className="flex-shrink-0 mx-auto sm:mx-0">
                  {linea.producto.imagen || producto?.imagen ? (
                    <img 
                      src={linea.producto.imagen || producto?.imagen} 
                      alt={linea.producto.nombre}
                      className="w-20 h-20 sm:w-16 sm:h-16 object-cover rounded-xl shadow border"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-16 sm:h-16 bg-zinc-100 dark:bg-zinc-700 rounded-xl shadow border flex items-center justify-center text-zinc-400">
                      <span className="text-xs text-center leading-tight">Sin<br />imagen</span>
                    </div>
                  )}
                </div>
                
                {/* Información del producto - Layout mejorado para móvil */}
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
                    {linea.producto.nombre}
                  </h3>
                  {(linea.producto.descripcion || producto?.descripcion) && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2 line-clamp-2">
                      {linea.producto.descripcion || producto?.descripcion}
                    </p>
                  )}
                  {linea.referencia && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mb-3">
                      Referencia: {linea.referencia}
                    </p>
                  )}
                  
                  {/* Info compacta para móvil */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
                    <span className="inline-flex items-center justify-center sm:justify-start gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-700 px-3 py-1 rounded-full">
                      📦 {linea.cantidad} unidad{linea.cantidad !== 1 ? 'es' : ''}
                    </span>
                    {opcionesActivas > 0 ? (
                      <span className="inline-flex items-center justify-center sm:justify-start gap-2 text-sm text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-800 px-3 py-1 rounded-full">
                        ✅ {opcionesActivas} opción{opcionesActivas !== 1 ? 'es' : ''} activa{opcionesActivas !== 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center sm:justify-start gap-2 text-sm text-zinc-500 bg-zinc-50 dark:bg-zinc-700 px-3 py-1 rounded-full">
                        ⚪ Sin opciones activas
                      </span>
                    )}
                  </div>
                  
                  {/* Precio y botón - Rediseñado para móvil */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-center sm:text-left">
                      <div className="text-3xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {linea.precio.toFixed(2)}€
                      </div>
                      {producto?.precioBase && linea.precio !== producto.precioBase && (
                        <p className="text-sm text-zinc-500">
                          Precio base: {producto.precioBase}€
                        </p>
                      )}
                    </div>
                    
                    <Button
                      onClick={() => abrirModalPersonalizacion(linea)}
                      className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                    >
                      ⚙️ Personalizar Producto
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Opciones Globales Activas - Rediseñadas para móvil */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => opcionesGlobales[opcion.id]).map((opcion) => (
          <div key={opcion.id} className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 sm:p-6 border border-green-200 dark:border-green-700">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Icono mejorado */}
              <div className="flex-shrink-0 mx-auto sm:mx-0">
                <div className="w-20 h-20 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl text-white">🌟</span>
                </div>
              </div>
              
              {/* Información mejorada */}
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                  <h3 className="text-xl sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {opcion.nombre}
                  </h3>
                  <span className="inline-flex items-center justify-center gap-2 text-sm font-medium text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-800 px-4 py-2 rounded-full">
                    ✅ INCLUIDO
                  </span>
                </div>
                
                {opcion.descripcion && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    {opcion.descripcion}
                  </p>
                )}
                
                {/* Precio y botón para opciones globales */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-center sm:text-left">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      +{opcion.precio.toFixed(2)}€
                    </div>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Mejora incluida en el presupuesto
                    </p>
                  </div>
                  
                  <Button
                    onClick={abrirModalOpcionesGlobales}
                    className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                  >
                    ⚙️ Gestionar Mejoras
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Resumen del Presupuesto - Rediseñado para móvil */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 shadow-sm border border-blue-200 dark:border-blue-700">
          <h2 className="text-xl font-bold mb-6 text-blue-900 dark:text-blue-100 text-center sm:text-left">
            📋 Resumen del Presupuesto
          </h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2">
              <span className="text-base text-zinc-700 dark:text-zinc-300">Subtotal productos:</span>
              <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {lineas.reduce((sum, linea) => sum + (linea.cantidad * linea.precio), 0).toFixed(2)}€
              </span>
            </div>
            
            {totalOpcionesGlobales > 0 && (
              <div className="flex justify-between items-center py-2">
                <span className="text-base text-zinc-700 dark:text-zinc-300">Mejoras incluidas:</span>
                <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                  +{totalOpcionesGlobales.toFixed(2)}€
                </span>
              </div>
            )}
            
            <div className="border-t border-blue-200 dark:border-blue-700 pt-4">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">TOTAL:</span>
                <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {totalPresupuesto.toFixed(2)}€
                </span>
              </div>
            </div>
          </div>
          
          {modificado && (
            <div className="mt-6 pt-6 border-t border-blue-200 dark:border-blue-700">
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-700 mb-4">
                <p className="text-sm text-amber-800 dark:text-amber-200 text-center">
                  ⚠️ Tienes cambios sin guardar en tu configuración personalizada
                </p>
              </div>
              <Button
                onClick={handleGuardar}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-all"
              >
                💾 Guardar Configuración Personalizada
              </Button>
            </div>
          )}
        </div>

        {/* Sección de Mejoras Disponibles - Rediseñada para móvil */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-700">
            <div className="text-center sm:text-left mb-6">
              <div className="flex items-center justify-center sm:justify-start gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl text-white">💡</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 dark:text-amber-100">
                    Mejoras Disponibles
                  </h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Opciones adicionales que puedes añadir
                  </p>
                </div>
              </div>
              
              <Button
                onClick={abrirModalOpcionesGlobales}
                className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-4 px-8 rounded-xl transition-all"
              >
                ⚙️ Ver Todas las Mejoras Disponibles
              </Button>
            </div>

            {/* Lista compacta de opciones no activadas para móvil */}
            <div className="space-y-3">
              {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).slice(0, 3).map((opcion) => (
                <div key={opcion.id} className="bg-white dark:bg-zinc-800 rounded-xl p-4 border-2 border-dashed border-amber-300 dark:border-amber-600">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-center sm:text-left">
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                        {opcion.nombre}
                      </h4>
                      {opcion.descripcion && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                          {opcion.descripcion}
                        </p>
                      )}
                    </div>
                    <div className="text-center sm:text-right">
                      <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                        +{opcion.precio.toFixed(2)}€
                      </div>
                      <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-800 px-2 py-1 rounded-full">
                        DISPONIBLE
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length > 3 && (
                <div className="text-center mt-4">
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Y {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length - 3} mejoras más disponibles
                  </p>
                </div>
              )}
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