'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/catalyst/button'
import { Switch } from '@/components/catalyst/switch'
import { dataService } from '@/services/dataService'
import { PersonalizacionModal } from './PersonalizacionModal'
import { OpcionesGlobalesModal } from './OpcionesGlobalesModal'
import { ComentariosWordPress } from '@/components/comunicacion/ComentariosWordPress'
import { EmailService, type DatosSolicitudActualizacion } from '@/lib/emailService'
import DescuentosPresupuesto from '@/components/descuentos/DescuentosPresupuesto'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import type { Presupuesto, LineaPresupuesto, CaracteristicaValor } from '@/services/dataService'

type PresupuestoClienteViewProps = {
  presupuesto: Presupuesto
  onGuardar: (presupuesto: Presupuesto) => void
}

export function PresupuestoClienteView({ presupuesto, onGuardar }: PresupuestoClienteViewProps) {
  const [lineas, setLineas] = useState<LineaPresupuesto[]>(presupuesto.lineas || [])
  const [modificado, setModificado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mostrarBannerCaducado, setMostrarBannerCaducado] = useState(false)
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
  const [descuentosUrgentes, setDescuentosUrgentes] = useState<Array<{
    id: string
    nombre: string
    fechaFin: Date
    tipo: 'urgencia_temporal'
  }>>([])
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

  // Cargar descuentos urgentes
  useEffect(() => {
    const cargarDescuentosUrgentes = async () => {
      try {
        const response = await fetch(`/api/descuentos?presupuestoId=${presupuesto.id}&estado=validado`)
        const descuentos = await response.json()
        
        const urgentes = descuentos
          .filter((d: any) => d.tipo === 'urgencia_temporal')
          .map((d: any) => ({
            id: d.id,
            nombre: d.nombre,
            fechaFin: new Date(d.fechaFin),
            tipo: 'urgencia_temporal' as const
          }))
        
        setDescuentosUrgentes(urgentes)
      } catch (error) {
        console.error('Error cargando descuentos urgentes:', error)
      }
    }

    cargarDescuentosUrgentes()
  }, [presupuesto.id])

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

  // Función para solicitar actualización de presupuesto
  const solicitarActualizacion = async () => {
    try {
      const fechaValidez = presupuesto.fechaCaducidad 
        ? new Date(presupuesto.fechaCaducidad)
        : new Date(Date.now() + (10 * 24 * 60 * 60 * 1000))
      
      // Enviar email de notificación al administrador
      const datosNotificacion = {
        presupuestoId: presupuesto.id,
        presupuestoNumero: presupuesto.numero || presupuesto.id,
        clienteNombre: presupuesto.datosCliente?.nombre || presupuesto.cliente || 'Cliente sin nombre',
        clienteEmail: presupuesto.datosCliente?.email || 'sin@email.com',
        fechaCaducidad: fechaValidez.toLocaleDateString('es-ES'),
        fechaSolicitud: new Date().toLocaleString('es-ES')
      }
      
      // Simular envío de notificación (aquí se integraría con un servicio real)
      console.log('📧 SOLICITUD DE ACTUALIZACIÓN DE PRESUPUESTO:', {
        destinatario: 'quimrp2008@yahoo.es',
        asunto: `🔄 Solicitud de Actualización - Presupuesto #${datosNotificacion.presupuestoNumero}`,
        datos: datosNotificacion
      })
      
      // Mostrar mensaje de confirmación elegante
      const crearMensajePersonalizado = () => {
        // Crear un modal personalizado más elegante
        const overlay = document.createElement('div')
        overlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          font-family: system-ui, -apple-system, sans-serif;
        `
        
        const modal = document.createElement('div')
        modal.style.cssText = `
          background: white;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
          text-align: center;
          max-width: 400px;
          width: 90%;
          animation: modalAppear 0.3s ease-out;
        `
        
        modal.innerHTML = `
          <div style="font-size: 48px; margin-bottom: 20px;">✨</div>
          <h2 style="color: #059669; margin: 0 0 16px 0; font-size: 24px; font-weight: 600;">
            ¡Gracias por tu interés!
          </h2>
          <p style="color: #6b7280; margin: 0 0 24px 0; line-height: 1.5;">
            Hemos recibido tu solicitud de actualización.<br>
            Te contactaremos lo antes posible con un presupuesto actualizado.
          </p>
          <button id="cerrarMensaje" style="
            background: #059669;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            font-size: 16px;
            transition: background 0.2s;
          ">
            Perfecto
          </button>
        `
        
        // Agregar estilos de animación
        const style = document.createElement('style')
        style.textContent = `
          @keyframes modalAppear {
            from {
              opacity: 0;
              transform: scale(0.9) translateY(-20px);
            }
            to {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
        `
        document.head.appendChild(style)
        
        overlay.appendChild(modal)
        document.body.appendChild(overlay)
        
        // Cerrar modal
        const botonCerrar = modal.querySelector('#cerrarMensaje')
        const cerrarModal = () => {
          overlay.style.animation = 'modalAppear 0.2s ease-in reverse'
          setTimeout(() => {
            // Verificar que los elementos existen antes de removerlos
            if (overlay && overlay.parentNode) {
              overlay.parentNode.removeChild(overlay)
            }
            if (style && style.parentNode) {
              style.parentNode.removeChild(style)
            }
          }, 200)
        }
        
        botonCerrar?.addEventListener('click', cerrarModal)
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) cerrarModal()
        })
        
        // Auto cerrar después de 5 segundos
        setTimeout(cerrarModal, 5000)
      }
      
      // Simular un pequeño delay para dar sensación de envío
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Mostrar mensaje personalizado
      crearMensajePersonalizado()
      
    } catch (error) {
      console.error('❌ Error al solicitar actualización:', error)
      alert('❌ Error al enviar la solicitud. Por favor, inténtalo de nuevo.')
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      
      {/* Banner de Caducidad cuando se ve el presupuesto caducado - ARRIBA DE TODO */}
      {mostrarBannerCaducado && (() => {
        const fechaValidez = presupuesto.fechaCaducidad 
          ? new Date(presupuesto.fechaCaducidad)
          : (() => {
              const fechaPresupuesto = new Date(presupuesto.fecha)
              const fechaCalculada = new Date(fechaPresupuesto)
              fechaCalculada.setDate(fechaCalculada.getDate() + 10)
              return fechaCalculada
            })()
        
        return (
          <div className="bg-red-600 text-white sticky top-0 z-40 shadow-lg rounded-lg">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">⚠️</div>
                  <div>
                    <h3 className="font-bold text-lg">Este presupuesto está caducado</h3>
                    <p className="text-red-100">
                      Perdió su validez el {fechaValidez.toLocaleDateString('es-ES')}. Los precios pueden haber cambiado.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={solicitarActualizacion}
                    className="bg-white text-red-600 hover:bg-red-50 font-semibold px-6 py-2"
                  >
                    Solicitar Actualización
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Encabezado principal reestructurado */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-700 p-6">
        {/* Título grande principal */}
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
          Presupuesto
        </h1>
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
          {/* Lado izquierdo: Número, versión y fecha de validez */}
          <div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              #{presupuesto.numero || presupuesto.id.slice(-6)}
            </div>
            <div className="text-lg text-zinc-600 dark:text-zinc-400 mt-1">
              Versión {presupuesto.version || 1}
            </div>
            {(presupuesto.fechaCaducidad || presupuesto.fecha) && (
              <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                Válido hasta: {(() => {
                  // Si hay fecha de caducidad específica, usarla; si no, calcular 10 días desde la fecha del presupuesto
                  const fechaValidez = presupuesto.fechaCaducidad 
                    ? new Date(presupuesto.fechaCaducidad)
                    : (() => {
                        const fechaPresupuesto = new Date(presupuesto.fecha)
                        const fechaCalculada = new Date(fechaPresupuesto)
                        fechaCalculada.setDate(fechaCalculada.getDate() + 10) // 10 días de validez
                        return fechaCalculada
                      })()
                  
                  return fechaValidez.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: '2-digit', 
                    year: 'numeric'
                  })
                })()}
              </div>
            )}
          </div>

          {/* Lado derecho: Datos del cliente */}
          {presupuesto.datosCliente && (
            <div className="text-left lg:text-right">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {presupuesto.datosCliente.tipoCliente === 'empresa' 
                  ? presupuesto.datosCliente.nombre 
                  : `${presupuesto.datosCliente.nombre} ${presupuesto.datosCliente.apellidos}`.trim()
                }
              </h2>
              <div className="text-lg text-zinc-600 dark:text-zinc-400 mt-1">
                {presupuesto.datosCliente.email}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mensaje de Caducidad - OVERLAY COMPLETO */}
      {(() => {
        // Calcular si el presupuesto ha caducado
        const fechaValidez = presupuesto.fechaCaducidad 
          ? new Date(presupuesto.fechaCaducidad)
          : (() => {
              const fechaPresupuesto = new Date(presupuesto.fecha)
              const fechaCalculada = new Date(fechaPresupuesto)
              fechaCalculada.setDate(fechaCalculada.getDate() + 10) // 10 días de validez
              return fechaCalculada
            })()
        
        const hoy = new Date()
        const haCaducado = hoy > fechaValidez
        
        if (!haCaducado) return null
        
        return (
          <div className="fixed inset-0 bg-red-600 text-white z-50 flex items-center justify-center">
            <div className="max-w-2xl mx-auto text-center p-8">
              <div className="mb-6">
                <div className="text-6xl mb-4">⚠️</div>
                <h1 className="text-4xl font-bold mb-4">
                  PRESUPUESTO CADUCADO
                </h1>
                <p className="text-xl mb-6">
                  Este presupuesto perdió su validez el {fechaValidez.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </p>
                <p className="text-lg mb-8 opacity-90">
                  Los precios mostrados pueden haber cambiado. Solicita una actualización para obtener un presupuesto vigente con precios actuales.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    color="white"
                    className="bg-white text-red-600 hover:bg-gray-100 font-semibold px-8 py-3"
                    onClick={solicitarActualizacion}
                  >
                    Solicitar Presupuesto Actualizado
                  </Button>
                  <Button
                    className="bg-red-800 hover:bg-red-900 text-white font-semibold px-8 py-3"
                    onClick={() => {
                      // Activar el banner de caducado y cerrar overlay
                      setMostrarBannerCaducado(true)
                      const overlay = document.querySelector('.fixed.inset-0.bg-red-600') as HTMLElement
                      if (overlay) overlay.style.display = 'none'
                    }}
                  >
                    Ver Presupuesto Caducado
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Countdown del presupuesto */}
      {(() => {
        // Calcular la fecha de validez
        const fechaValidez = presupuesto.fechaCaducidad 
          ? new Date(presupuesto.fechaCaducidad)
          : (() => {
              const fechaPresupuesto = new Date(presupuesto.fecha)
              const fechaCalculada = new Date(fechaPresupuesto)
              fechaCalculada.setDate(fechaCalculada.getDate() + 10) // 10 días de validez
              return fechaCalculada
            })()
        
        const hoy = new Date()
        const haCaducado = hoy > fechaValidez
        
        // Solo mostrar countdown si no ha caducado
        if (haCaducado) return null
        
        return (
          <CountdownTimer 
            fechaValidez={fechaValidez}
            descuentosUrgentes={descuentosUrgentes}
            onPresupuestoCaducado={() => {
              setMostrarBannerCaducado(true)
            }}
          />
        )
      })()}

      <div className="space-y-6">
        {lineas.map((linea) => {
          const producto = dataService.getProductoCaracteristicas(linea.producto.id)
          
          // Contar opciones activas
          const opcionesActivas = Object.values(linea.caracteristicasSeleccionables || {})
            .filter(caracteristica => caracteristica.activada).length
          
          return (
            <div key={linea.id} className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Imagen del producto */}
                <div className="flex-shrink-0">
                  {linea.producto.imagen || producto?.imagen ? (
                    <img 
                      src={linea.producto.imagen || producto?.imagen} 
                      alt={linea.producto.nombre}
                      className="w-16 h-16 object-cover rounded-lg border border-zinc-200 dark:border-zinc-700"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                      <span className="text-xs text-zinc-400">Sin imagen</span>
                    </div>
                  )}
                </div>
                
                {/* Información del producto */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    {linea.producto.nombre}
                  </h3>
                  {(linea.producto.descripcion || producto?.descripcion) && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                      {linea.producto.descripcion || producto?.descripcion}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-3 py-1 rounded-full">
                      {linea.cantidad} unidad{linea.cantidad !== 1 ? 'es' : ''}
                    </span>
                    {opcionesActivas > 0 && (
                      <span className="text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-3 py-1 rounded-full">
                        {opcionesActivas} opción{opcionesActivas !== 1 ? 'es' : ''} activa{opcionesActivas !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                        {linea.precio.toFixed(2)}€
                      </div>
                      {producto?.precioBase && linea.precio !== producto.precioBase && (
                        <p className="text-sm text-zinc-500">
                          Base: {producto.precioBase}€
                        </p>
                      )}
                    </div>
                    
                    <Button
                      onClick={() => abrirModalPersonalizacion(linea)}
                      className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
                    >
                      Personalizar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Opciones Globales Activas */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => opcionesGlobales[opcion.id]).map((opcion) => (
          <div key={opcion.id} className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                  <span className="text-lg">⭐</span>
                </div>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {opcion.nombre}
                  </h3>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-3 py-1 rounded-full">
                    Incluido
                  </span>
                </div>
                
                {opcion.descripcion && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                    {opcion.descripcion}
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    +{opcion.precio.toFixed(2)}€
                  </div>
                  
                  <Button
                    onClick={abrirModalOpcionesGlobales}
                    className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
                  >
                    Gestionar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Descuentos Disponibles */}
        <DescuentosPresupuesto 
          presupuestoId={presupuesto.id} 
          totalPresupuesto={totalPresupuesto} 
          onDescuentoAplicado={(descuento, valorAplicado) => {
            console.log("Descuento aplicado:", descuento.nombre, valorAplicado)
          }}
        />

        {/* Resumen del Presupuesto */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
            Resumen del Presupuesto
          </h2>
          
          <div className="space-y-3">
            <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
              <span>Subtotal productos:</span>
              <span className="font-medium">
                {lineas.reduce((sum, linea) => sum + (linea.cantidad * linea.precio), 0).toFixed(2)}€
              </span>
            </div>
            
            {totalOpcionesGlobales > 0 && (
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>Mejoras incluidas:</span>
                <span className="font-medium">
                  +{totalOpcionesGlobales.toFixed(2)}€
                </span>
              </div>
            )}
            
            <div className="border-t border-zinc-200 dark:border-zinc-700 pt-3 mt-3">
              <div className="flex justify-between">
                <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">TOTAL:</span>
                <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {totalPresupuesto.toFixed(2)}€
                </span>
              </div>
            </div>
          </div>
          
          {modificado && (
            <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-700">
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-200 dark:border-amber-700 mb-4">
                <p className="text-sm text-amber-800 dark:text-amber-200 text-center">
                  Tienes cambios sin guardar
                </p>
              </div>
              <Button
                onClick={handleGuardar}
                className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
              >
                Guardar Configuración
              </Button>
            </div>
          )}
        </div>

        {/* Mejoras Disponibles */}
        {presupuesto.opcionesGlobales && presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                Mejoras Disponibles
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                Opciones adicionales que puedes añadir
              </p>
              
              <Button
                onClick={abrirModalOpcionesGlobales}
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
              >
                Ver Todas las Mejoras
              </Button>
            </div>

            <div className="space-y-3">
              {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).slice(0, 3).map((opcion) => (
                <div key={opcion.id} className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 border-2 border-dashed border-zinc-200 dark:border-zinc-600">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-zinc-900 dark:text-zinc-100">
                        {opcion.nombre}
                      </h4>
                      {opcion.descripcion && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {opcion.descripcion}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        +{opcion.precio.toFixed(2)}€
                      </div>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Disponible
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length > 3 && (
                <div className="text-center pt-2">
                  <Button
                    onClick={abrirModalOpcionesGlobales}
                    className="text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-600 bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Ver {presupuesto.opcionesGlobales.filter(opcion => !opcionesGlobales[opcion.id]).length - 3} más
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sección de Comentarios */}
      <ComentariosWordPress 
        presupuestoId={presupuesto.id} 
        clienteId={presupuesto.clienteId || '1'} 
      />

      {/* Modales */}
      {modalAbierto && lineaSeleccionada && (
        <PersonalizacionModal
          linea={lineaSeleccionada}
          presupuestoId={presupuesto.id}
          trackearCambios={true}
          onGuardar={guardarPersonalizacion}
          onCerrar={cerrarModal}
        />
      )}

      {modalOpcionesGlobalesAbierto && (
        <OpcionesGlobalesModal
          presupuesto={presupuesto}
          opcionesActivas={opcionesGlobales}
          onGuardar={guardarOpcionesGlobales}
          onCerrar={cerrarModalOpcionesGlobales}
        />
      )}
    </div>
  )
} 