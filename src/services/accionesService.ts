import { 
  AccionPendiente, 
  TipoAccion, 
  EstadoAccion, 
  PrioridadAccion,
  ParametrosAccion,
  ReglaAutomatica,
  EtiquetaPresupuesto,
  EventoPresupuesto,
  DashboardAcciones
} from '@/types/acciones'
import { Presupuesto } from '@/types/presupuesto'

class AccionesService {
  private accionesPendientes: AccionPendiente[] = []
  private reglasAutomaticas: ReglaAutomatica[] = []
  private etiquetas: EtiquetaPresupuesto[] = []
  private eventos: EventoPresupuesto[] = []

  constructor() {
    this.cargarDatos()
    this.inicializarReglasDefecto()
  }

  // 📋 GESTIÓN DE ACCIONES PENDIENTES
  
  async crearAccionPendiente(
    presupuestoId: string,
    tipo: TipoAccion,
    parametros: ParametrosAccion,
    prioridad: PrioridadAccion = 'media',
    reglaTriggered: string,
    razonamiento: string
  ): Promise<AccionPendiente> {
    const accion: AccionPendiente = {
      id: Date.now().toString(),
      presupuestoId,
      tipo,
      estado: 'pendiente',
      prioridad,
      fechaCreacion: new Date().toISOString(),
      reglaTriggered,
      razonamiento,
      parametros,
      datosPrevios: await this.obtenerContextoPresupuesto(presupuestoId)
    }

    this.accionesPendientes.push(accion)
    this.guardarDatos()
    
    console.log(`🤖 Nueva acción pendiente: ${tipo} para presupuesto ${presupuestoId}`)
    console.log(`📝 Razón: ${razonamiento}`)
    
    return accion
  }

  async aprobarAcciones(accionesIds: string[], adminId: string): Promise<number> {
    let aprobadas = 0
    
    for (const id of accionesIds) {
      const accion = this.accionesPendientes.find(a => a.id === id)
      if (accion && accion.estado === 'pendiente') {
        accion.estado = 'aprobada'
        accion.revisadoPor = adminId
        accion.fechaRevision = new Date().toISOString()
        
        // Ejecutar la acción inmediatamente
        await this.ejecutarAccion(accion)
        aprobadas++
      }
    }
    
    this.guardarDatos()
    console.log(`✅ ${aprobadas} acciones aprobadas y ejecutadas por ${adminId}`)
    return aprobadas
  }

  async rechazarAcciones(accionesIds: string[], adminId: string, comentario?: string): Promise<number> {
    let rechazadas = 0
    
    for (const id of accionesIds) {
      const accion = this.accionesPendientes.find(a => a.id === id)
      if (accion && accion.estado === 'pendiente') {
        accion.estado = 'rechazada'
        accion.revisadoPor = adminId
        accion.fechaRevision = new Date().toISOString()
        accion.comentarioAdmin = comentario
        rechazadas++
      }
    }
    
    this.guardarDatos()
    console.log(`❌ ${rechazadas} acciones rechazadas por ${adminId}`)
    return rechazadas
  }

  // 🚀 EJECUCIÓN DE ACCIONES

  private async ejecutarAccion(accion: AccionPendiente): Promise<void> {
    try {
      console.log(`🚀 Ejecutando acción: ${accion.tipo} para presupuesto ${accion.presupuestoId}`)
      
      switch (accion.tipo) {
        case 'enviar_email':
          await this.ejecutarEnvioEmail(accion)
          break
        case 'activar_descuento':
          await this.ejecutarActivarDescuento(accion)
          break
        case 'enviar_whatsapp':
          await this.ejecutarEnvioWhatsApp(accion)
          break
        case 'asignar_etiqueta':
          await this.ejecutarAsignarEtiqueta(accion)
          break
        case 'eliminar_etiqueta':
          await this.ejecutarEliminarEtiqueta(accion)
          break
        case 'alerta_comercial':
          await this.ejecutarAlertaComercial(accion)
          break
        default:
          console.warn(`⚠️ Tipo de acción no implementado: ${accion.tipo}`)
      }
      
      accion.estado = 'ejecutada'
      console.log(`✅ Acción ${accion.tipo} ejecutada exitosamente`)
      
    } catch (error) {
      accion.estado = 'fallida'
      console.error(`❌ Error ejecutando acción ${accion.tipo}:`, error)
    }
  }

  private async ejecutarEnvioEmail(accion: AccionPendiente): Promise<void> {
    // Integración con el servicio de email existente
    const { emailTemplate, emailSubject, emailVariables } = accion.parametros
    console.log(`📧 Enviando email: ${emailSubject} usando template: ${emailTemplate}`)
    // TODO: Implementar envío real con emailService
  }

  private async ejecutarActivarDescuento(accion: AccionPendiente): Promise<void> {
    const { descuentoId, descuentoPorcentaje, descuentoFijo } = accion.parametros
    console.log(`💰 Activando descuento para presupuesto ${accion.presupuestoId}`)
    // TODO: Integrar con descuentosService
  }

  private async ejecutarEnvioWhatsApp(accion: AccionPendiente): Promise<void> {
    const { whatsappMensaje, whatsappTemplate } = accion.parametros
    console.log(`📱 Enviando WhatsApp: ${whatsappMensaje}`)
    // TODO: Integración con WhatsApp API
  }

  private async ejecutarAsignarEtiqueta(accion: AccionPendiente): Promise<void> {
    const { etiquetaNombre, etiquetaCategoria, etiquetaValor } = accion.parametros
    
    const nuevaEtiqueta: EtiquetaPresupuesto = {
      id: Date.now().toString(),
      presupuestoId: accion.presupuestoId,
      categoria: etiquetaCategoria || 'comportamiento',
      nombre: etiquetaNombre!,
      valor: etiquetaValor || true,
      fechaAsignacion: new Date().toISOString(),
      asignadoPor: 'automatico',
      reglaOrigen: accion.reglaTriggered,
      activa: true
    }
    
    this.etiquetas.push(nuevaEtiqueta)
    console.log(`🏷️ Etiqueta asignada: ${etiquetaNombre} a presupuesto ${accion.presupuestoId}`)
  }

  private async ejecutarEliminarEtiqueta(accion: AccionPendiente): Promise<void> {
    const { etiquetaNombre, etiquetaCategoria } = accion.parametros
    
    const etiquetaIndex = this.etiquetas.findIndex(e => 
      e.presupuestoId === accion.presupuestoId &&
      e.nombre === etiquetaNombre &&
      e.categoria === etiquetaCategoria &&
      e.activa
    )
    
    if (etiquetaIndex !== -1) {
      this.etiquetas[etiquetaIndex].activa = false
      console.log(`🗑️ Etiqueta eliminada: ${etiquetaNombre}`)
    }
  }

  private async ejecutarAlertaComercial(accion: AccionPendiente): Promise<void> {
    const { alertaTitulo, alertaDescripcion, comercialAsignado } = accion.parametros
    console.log(`🔔 Alerta comercial: ${alertaTitulo} para ${comercialAsignado}`)
    // TODO: Integrar con sistema de alertas/notificaciones
  }

  // 📊 DASHBOARD DE CONTROL

  async obtenerDashboardAcciones(): Promise<DashboardAcciones> {
    const hoy = new Date().toISOString().split('T')[0]
    
    const pendientes = this.accionesPendientes.filter(a => a.estado === 'pendiente')
    const ejecutadasHoy = this.accionesPendientes.filter(a => 
      a.estado === 'ejecutada' && a.fechaRevision?.startsWith(hoy)
    )
    const rechazadasHoy = this.accionesPendientes.filter(a => 
      a.estado === 'rechazada' && a.fechaRevision?.startsWith(hoy)
    )

    // Estadísticas
    const porTipo = pendientes.reduce((acc, accion) => {
      acc[accion.tipo] = (acc[accion.tipo] || 0) + 1
      return acc
    }, {} as Record<TipoAccion, number>)

    const porPrioridad = pendientes.reduce((acc, accion) => {
      acc[accion.prioridad] = (acc[accion.prioridad] || 0) + 1
      return acc
    }, {} as Record<PrioridadAccion, number>)

    const totalRevisadas = ejecutadasHoy.length + rechazadasHoy.length
    const tasaAprobacion = totalRevisadas > 0 ? 
      Math.round((ejecutadasHoy.length / totalRevisadas) * 100) : 0

    return {
      pendientes: pendientes.sort((a, b) => {
        const prioridadOrder = { 'critica': 4, 'alta': 3, 'media': 2, 'baja': 1 }
        return prioridadOrder[b.prioridad] - prioridadOrder[a.prioridad]
      }),
      ejecutadasHoy,
      rechazadasHoy,
      estadisticas: {
        totalPendientes: pendientes.length,
        porTipo,
        porPrioridad,
        tasaAprobacion
      }
    }
  }

  // 🤖 MOTOR DE REGLAS

  async evaluarReglas(presupuestoId: string): Promise<void> {
    console.log(`🔍 Evaluando reglas para presupuesto ${presupuestoId}`)
    
    for (const regla of this.reglasAutomaticas) {
      if (!regla.activa) continue
      
      const cumpleCondiciones = await this.evaluarCondiciones(regla.condiciones, presupuestoId)
      
      if (cumpleCondiciones) {
        console.log(`✅ Regla activada: ${regla.nombre}`)
        
        for (const accionTemplate of regla.accionesResultado) {
          await this.crearAccionPendiente(
            presupuestoId,
            accionTemplate.tipo,
            accionTemplate.parametros,
            regla.prioridad,
            regla.nombre,
            regla.descripcion
          )
        }
      }
    }
  }

  private async evaluarCondiciones(condiciones: any[], presupuestoId: string): Promise<boolean> {
    // TODO: Implementar lógica de evaluación de condiciones
    // Por ahora retorna false para evitar spam durante desarrollo
    return false
  }

  // 🔧 UTILIDADES

  private async obtenerContextoPresupuesto(presupuestoId: string): Promise<any> {
    // Obtener datos del presupuesto, etiquetas, eventos, etc.
    const etiquetasPresupuesto = this.etiquetas.filter(e => 
      e.presupuestoId === presupuestoId && e.activa
    )
    const eventosPresupuesto = this.eventos.filter(e => e.presupuestoId === presupuestoId)
    
    return {
      etiquetas: etiquetasPresupuesto,
      eventos: eventosPresupuesto,
      fechaAnalisis: new Date().toISOString()
    }
  }

  private cargarDatos(): void {
    // TODO: Cargar desde archivos JSON o base de datos
    console.log('📁 Cargando datos del sistema de acciones')
  }

  private guardarDatos(): void {
    // TODO: Guardar en archivos JSON o base de datos
    console.log('💾 Guardando datos del sistema de acciones')
  }

  private inicializarReglasDefecto(): void {
    // Reglas de ejemplo para demostración
    this.reglasAutomaticas = [
      {
        id: '1',
        nombre: 'Cliente Muy Interesado',
        descripcion: 'Cliente ha visto el presupuesto varias veces y tiene tiempo alto de engagement',
        activa: true,
        prioridad: 'alta',
        requiereAprobacion: true,
        condiciones: [
          { tipo: 'evento', campo: 'presupuesto_abierto', operador: '>=', valor: 3, unidad: 'veces' },
          { tipo: 'evento', campo: 'tiempo_total_en_pagina', operador: '>', valor: 10, unidad: 'minutos' }
        ],
        accionesResultado: [
          {
            tipo: 'asignar_etiqueta',
            parametros: {
              etiquetaNombre: 'muy_interesado',
              etiquetaCategoria: 'interes'
            }
          },
          {
            tipo: 'activar_descuento',
            parametros: {
              descuentoPorcentaje: 5,
              descuentoValidoHasta: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
            }
          }
        ]
      }
    ]
  }

  // 📊 GETTERS PARA DASHBOARD
  
  async obtenerAccionesPendientes(): Promise<AccionPendiente[]> {
    return this.accionesPendientes.filter(a => a.estado === 'pendiente')
  }

  async obtenerEtiquetasPresupuesto(presupuestoId: string): Promise<EtiquetaPresupuesto[]> {
    return this.etiquetas.filter(e => e.presupuestoId === presupuestoId && e.activa)
  }

  async getEventosPresupuesto(presupuestoId: string): Promise<EventoPresupuesto[]> {
    return this.eventos.filter(e => e.presupuestoId === presupuestoId)
  }

  async registrarEvento(evento: Omit<EventoPresupuesto, 'id'>): Promise<string> {
    const nuevoEvento: EventoPresupuesto = {
      id: Date.now().toString(),
      ...evento
    }

    let eventos = await this.getEventosPresupuesto(evento.presupuestoId)
    eventos.push(nuevoEvento)
    this.eventos = [...this.eventos.filter(e => e.presupuestoId !== evento.presupuestoId), ...eventos]
    
    // Evaluar reglas automáticamente después de registrar el evento
    await this.evaluarReglasParaPresupuesto(evento.presupuestoId)
    
    return nuevoEvento.id
  }

  // Nueva función: Registrar evento de opción de producto
  async registrarEventoOpcionProducto(
    presupuestoId: string,
    accion: 'activada' | 'desactivada',
    datos: {
      productoId: string
      nombreProducto: string
      opcionNombre: string
      opcionValor: string
      opcionPrecio: number
      cambiosPrecio: number
      sesionId?: string
    }
  ): Promise<string> {
    const tipo: TipoEvento = accion === 'activada' ? 'opcion_producto_activada' : 'opcion_producto_desactivada'
    
    return await this.registrarEvento({
      presupuestoId,
      tipo,
      fecha: new Date().toISOString(),
      datos: {
        ...datos,
        tipoOpcion: 'caracteristica_seleccionable'
      }
    })
  }

  // Nueva función: Registrar evento de opción global
  async registrarEventoOpcionGlobal(
    presupuestoId: string,
    accion: 'activada' | 'desactivada',
    datos: {
      opcionNombre: string
      opcionValor: string
      opcionPrecio: number
      cambiosPrecio: number
      sesionId?: string
    }
  ): Promise<string> {
    const tipo: TipoEvento = accion === 'activada' ? 'opcion_global_activada' : 'opcion_global_desactivada'
    
    return await this.registrarEvento({
      presupuestoId,
      tipo,
      fecha: new Date().toISOString(),
      datos: {
        ...datos,
        tipoOpcion: 'opcion_global'
      }
    })
  }

  // Nueva función: Registrar apertura de personalización
  async registrarPersonalizacionAbierta(
    presupuestoId: string,
    datos: {
      productoId: string
      nombreProducto: string
      opcionesDisponibles: number
      tiempoEnPresupuesto?: number
      sesionId?: string
    }
  ): Promise<string> {
    return await this.registrarEvento({
      presupuestoId,
      tipo: 'personalizacion_abierta',
      fecha: new Date().toISOString(),
      datos
    })
  }

  // Nueva función: Analizar comportamiento con opciones
  async analizarComportamientoOpciones(presupuestoId: string): Promise<{
    opcionesActivadas: number
    opcionesDesactivadas: number
    personalizacionesRealizadas: number
    incrementoPromedioPrecio: number
    opcionesPreferidas: string[]
    patrones: string[]
  }> {
    const eventos = await this.getEventosPresupuesto(presupuestoId)
    
    const eventosOpciones = eventos.filter(e => 
      ['opcion_producto_activada', 'opcion_producto_desactivada', 'opcion_global_activada', 'opcion_global_desactivada']
        .includes(e.tipo)
    )
    
    const personalizaciones = eventos.filter(e => e.tipo === 'personalizacion_abierta')
    
    let opcionesActivadas = 0
    let opcionesDesactivadas = 0
    let incrementoTotalPrecio = 0
    const opcionesConteo: Record<string, number> = {}
    const patrones: string[] = []
    
    eventosOpciones.forEach(evento => {
      if (evento.tipo.includes('activada')) {
        opcionesActivadas++
        if (evento.datos?.cambiosPrecio) {
          incrementoTotalPrecio += evento.datos.cambiosPrecio
        }
      } else {
        opcionesDesactivadas++
        if (evento.datos?.cambiosPrecio) {
          incrementoTotalPrecio -= evento.datos.cambiosPrecio
        }
      }
      
      if (evento.datos?.opcionNombre) {
        opcionesConteo[evento.datos.opcionNombre] = (opcionesConteo[evento.datos.opcionNombre] || 0) + 1
      }
    })
    
    // Detectar patrones
    if (opcionesActivadas > opcionesDesactivadas * 2) {
      patrones.push('tiende_a_añadir_opciones')
    }
    if (opcionesDesactivadas > opcionesActivadas) {
      patrones.push('tiende_a_quitar_opciones')
    }
    if (personalizaciones.length > 3) {
      patrones.push('explora_mucho_opciones')
    }
    if (incrementoTotalPrecio > 1000) {
      patrones.push('acepta_opciones_premium')
    }
    if (incrementoTotalPrecio < 0) {
      patrones.push('busca_reducir_precio')
    }
    
    const opcionesPreferidas = Object.entries(opcionesConteo)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([opcion]) => opcion)
    
    return {
      opcionesActivadas,
      opcionesDesactivadas,
      personalizacionesRealizadas: personalizaciones.length,
      incrementoPromedioPrecio: incrementoTotalPrecio / Math.max(eventosOpciones.length, 1),
      opcionesPreferidas,
      patrones
    }
  }

  // Reglas específicas para comportamiento con opciones
  private reglasOpcionesInteligentes(): ReglaAutomatica[] {
    return [
      {
        id: 'cliente_opciones_premium',
        nombre: 'Cliente prefiere opciones premium',
        descripcion: 'Detecta clientes que activan opciones de alto valor',
        activa: true,
        condiciones: {
          opcionesActivadas: 3,
          incrementoPrecioMin: 500,
          horasUltimaActividad: 48
        },
        acciones: {
          etiquetasAgregar: ['opciones_premium', 'calidad_premium'],
          enviarEmail: {
            plantilla: 'cliente_premium',
            asunto: '✨ Opciones Premium Seleccionadas - Oferta Especial',
            personalizacion: {
              incluirOpcionesActivadas: true,
              incluirSugerenciasOpciones: true
            }
          }
        }
      },
      {
        id: 'cliente_personaliza_mucho',
        nombre: 'Cliente que personaliza mucho',
        descripcion: 'Cliente que explora muchas opciones sin decidirse',
        activa: true,
        condiciones: {
          personalizacionesRealizadas: 5,
          opcionesActivadas: 2,
          opcionesDesactivadas: 3
        },
        acciones: {
          etiquetasAgregar: ['indeciso_opciones', 'personaliza_mucho'],
          crearTarea: {
            titulo: 'Cliente indeciso - Necesita asesoramiento',
            descripcion: 'Cliente ha explorado muchas opciones sin decidirse. Recomendar llamada de asesoramiento.',
            prioridad: 'media',
            plazo: 2
          }
        }
      },
      {
        id: 'cliente_busca_precio_ajustado',
        nombre: 'Cliente sensible al precio',
        descripción: 'Cliente que desactiva opciones para reducir precio',
        activa: true,
        condiciones: {
          opcionesDesactivadas: 3,
          cambiosPrecioNegativos: 2,
          incrementoPrecioMax: -200
        },
        acciones: {
          etiquetasAgregar: ['precio_sensible', 'busca_descuentos'],
          aplicarDescuento: {
            tipo: 'porcentaje',
            valor: 5,
            descripcion: 'Descuento por optimización de presupuesto',
            opcionesAfectadas: []
          }
        }
      },
      {
        id: 'cliente_decisivo_opciones',
        nombre: 'Cliente decisivo con opciones',
        descripcion: 'Cliente que toma decisiones rápidas sobre opciones',
        activa: true,
        condiciones: {
          opcionesActivadas: 4,
          personalizacionesRealizadas: 2,
          horasUltimaActividad: 24
        },
        acciones: {
          etiquetasAgregar: ['decisivo_opciones', 'interés_alto'],
          enviarEmail: {
            plantilla: 'cliente_decisivo',
            asunto: '🎯 Perfecto! Tu configuración está lista',
            personalizacion: {
              incluirOpcionesActivadas: true,
              incluirComparativaPrecio: true
            }
          }
        }
      },
      {
        id: 'opciones_servicio_completo',
        nombre: 'Cliente interesado en servicio completo',
        descripcion: 'Cliente que activa opciones de servicios adicionales',
        activa: true,
        condiciones: {
          opcionesEspecificas: ['transporte', 'instalacion', 'garantia', 'medicion'],
          opcionesActivadas: 2
        },
        acciones: {
          etiquetasAgregar: ['servicio_completo', 'valor_agregado'],
          aplicarDescuento: {
            tipo: 'opciones_gratis',
            valor: 1,
            descripcion: 'Servicio adicional gratuito por pack completo',
            opcionesAfectadas: ['transporte', 'instalacion']
          }
        }
      },
      {
        id: 'reactivar_opciones_abandonadas',
        nombre: 'Reactivar cliente que abandonó opciones',
        descripcion: 'Cliente que exploró opciones pero no las activó',
        activa: true,
        condiciones: {
          personalizacionesRealizadas: 3,
          opcionesActivadas: 1,
          horasUltimaActividad: 72
        },
        acciones: {
          etiquetasAgregar: ['seguimiento_requerido'],
          enviarEmail: {
            plantilla: 'reactivacion_opciones',
            asunto: '💡 ¿Dudas sobre las opciones? Te ayudamos',
            personalizacion: {
              incluirSugerenciasOpciones: true
            }
          },
          crearTarea: {
            titulo: 'Seguimiento opciones no completadas',
            descripcion: 'Cliente exploró opciones pero no completó personalización',
            prioridad: 'alta',
            plazo: 1
          }
        }
      }
    ]
  }

  // 🔗 FUNCIONES DE INTEGRACIÓN PARA COMPONENTES

  // Función helper para integrar con el componente PersonalizacionModal
  async integrarPersonalizacionModal(
    presupuestoId: string,
    productoId: string,
    nombreProducto: string,
    opcionesDisponibles: number,
    sesionId: string = Date.now().toString()
  ): Promise<void> {
    await this.registrarPersonalizacionAbierta(presupuestoId, {
      productoId,
      nombreProducto,
      opcionesDisponibles,
      sesionId
    })
  }

  // Función helper para integrar con CaracteristicasSeleccionables
  async integrarCambioOpcionProducto(
    presupuestoId: string,
    productoId: string,
    nombreProducto: string,
    cambios: {
      nombre: string
      valorAnterior?: any
      valorNuevo: any
      precioAnterior?: number
      precioNuevo?: number
      activadaAnterior?: boolean
      activadaNueva: boolean
    },
    sesionId?: string
  ): Promise<void> {
    const cambiosPrecio = (cambios.precioNuevo || 0) - (cambios.precioAnterior || 0)
    
    // Registrar activación/desactivación
    if (cambios.activadaAnterior !== cambios.activadaNueva) {
      const accion = cambios.activadaNueva ? 'activada' : 'desactivada'
      
      await this.registrarEventoOpcionProducto(presupuestoId, accion, {
        productoId,
        nombreProducto,
        opcionNombre: cambios.nombre,
        opcionValor: cambios.valorNuevo,
        opcionPrecio: cambios.precioNuevo || 0,
        cambiosPrecio,
        sesionId
      })
    }
    
    // Si solo cambió el valor pero sigue activada, registrar como modificación
    if (cambios.activadaNueva && cambios.valorAnterior !== cambios.valorNuevo) {
      await this.registrarEvento({
        presupuestoId,
        tipo: 'configuracion_modificada',
        fecha: new Date().toISOString(),
        datos: {
          productoId,
          nombreProducto,
          opcionNombre: cambios.nombre,
          opcionValor: cambios.valorNuevo,
          opcionPrecio: cambios.precioNuevo || 0,
          tipoOpcion: 'caracteristica_seleccionable',
          cambiosPrecio,
          sesionId
        }
      })
    }
  }

  // Función helper para integrar con OpcionesGlobales
  async integrarCambioOpcionGlobal(
    presupuestoId: string,
    cambios: {
      nombre: string
      descripcion?: string
      precioAnterior?: number
      precioNuevo?: number
      activadaAnterior?: boolean
      activadaNueva: boolean
    },
    sesionId?: string
  ): Promise<void> {
    if (cambios.activadaAnterior !== cambios.activadaNueva) {
      const accion = cambios.activadaNueva ? 'activada' : 'desactivada'
      const cambiosPrecio = (cambios.precioNuevo || 0) - (cambios.precioAnterior || 0)
      
      await this.registrarEventoOpcionGlobal(presupuestoId, accion, {
        opcionNombre: cambios.nombre,
        opcionValor: cambios.descripcion || cambios.nombre,
        opcionPrecio: cambios.precioNuevo || 0,
        cambiosPrecio,
        sesionId
      })
    }
  }

  // Función helper para detectar patrones en tiempo real
  async detectarPatronesEnTiempoReal(presupuestoId: string): Promise<{
    etiquetasSugeridas: TipoEtiqueta[]
    alertas: string[]
    recomendaciones: string[]
  }> {
    const analisis = await this.analizarComportamientoOpciones(presupuestoId)
    const etiquetasSugeridas: TipoEtiqueta[] = []
    const alertas: string[] = []
    const recomendaciones: string[] = []

    // Detectar comportamiento según patrones
    if (analisis.patrones.includes('tiende_a_añadir_opciones')) {
      etiquetasSugeridas.push('personaliza_mucho', 'calidad_prioriza')
      recomendaciones.push('Ofrecer package premium con descuento')
    }

    if (analisis.patrones.includes('acepta_opciones_premium')) {
      etiquetasSugeridas.push('opciones_premium', 'valor_agregado')
      recomendaciones.push('Cliente ideal para upselling')
    }

    if (analisis.patrones.includes('busca_reducir_precio')) {
      etiquetasSugeridas.push('precio_sensible', 'busca_descuentos')
      alertas.push('Cliente sensible al precio - considerar descuento')
    }

    if (analisis.personalizacionesRealizadas > 5 && analisis.opcionesActivadas < 2) {
      etiquetasSugeridas.push('indeciso_opciones')
      alertas.push('Cliente indeciso - necesita asesoramiento')
      recomendaciones.push('Programar llamada de consultoría')
    }

    return { etiquetasSugeridas, alertas, recomendaciones }
  }

  // Función para obtener insights del presupuesto
  async obtenerInsightsPresupuesto(presupuestoId: string): Promise<{
    puntuacion: number
    probabilidadCierre: number
    proximaAccion: string
    etiquetasActivas: EtiquetaPresupuesto[]
    comportamientoOpciones: any
    recomendacionesIA: string[]
  }> {
    const etiquetas = await this.obtenerEtiquetasPresupuesto(presupuestoId)
    const comportamiento = await this.analizarComportamientoOpciones(presupuestoId)
    const patrones = await this.detectarPatronesEnTiempoReal(presupuestoId)

    // Calcular puntuación basada en múltiples factores
    let puntuacion = 50 // Base

    // Factores positivos
    if (comportamiento.opcionesActivadas > 2) puntuacion += 15
    if (comportamiento.incrementoPromedioPrecio > 0) puntuacion += 10
    if (etiquetas.find(e => e.nombre === 'interés_alto')) puntuacion += 20
    if (etiquetas.find(e => e.nombre === 'decisivo_opciones')) puntuacion += 15

    // Factores negativos
    if (comportamiento.personalizacionesRealizadas > 5 && comportamiento.opcionesActivadas < 2) puntuacion -= 20
    if (etiquetas.find(e => e.nombre === 'precio_sensible')) puntuacion -= 10
    if (patrones.alertas.length > 0) puntuacion -= 5

    puntuacion = Math.max(0, Math.min(100, puntuacion))

    // Probabilidad de cierre basada en puntuación y patrones
    let probabilidadCierre = puntuacion * 0.8
    if (comportamiento.opcionesActivadas > 3) probabilidadCierre += 10
    if (comportamiento.incrementoPromedioPrecio > 500) probabilidadCierre += 5
    
    probabilidadCierre = Math.max(0, Math.min(100, probabilidadCierre))

    // Determinar próxima acción recomendada
    let proximaAccion = 'Seguimiento estándar'
    if (puntuacion > 80) proximaAccion = 'Cerrar venta - cliente listo'
    else if (puntuacion > 60) proximaAccion = 'Enviar propuesta final'
    else if (patrones.alertas.length > 0) proximaAccion = 'Llamada de consultoría'
    else if (comportamiento.personalizacionesRealizadas > 3) proximaAccion = 'Asesoramiento personalizado'

    return {
      puntuacion,
      probabilidadCierre,
      proximaAccion,
      etiquetasActivas: etiquetas,
      comportamientoOpciones: comportamiento,
      recomendacionesIA: patrones.recomendaciones
    }
  }

  // 🏷️ GESTIÓN MANUAL DE ETIQUETAS Y ACCIONES

  async actualizarEtiquetasManualmente(
    presupuestoId: string,
    tiposEtiquetas: TipoEtiqueta[]
  ): Promise<EtiquetaPresupuesto[]> {
    // Desactivar todas las etiquetas existentes del presupuesto
    this.etiquetas = this.etiquetas.map(etiqueta => 
      etiqueta.presupuestoId === presupuestoId 
        ? { ...etiqueta, activa: false }
        : etiqueta
    )

    // Crear nuevas etiquetas activas
    const nuevasEtiquetas: EtiquetaPresupuesto[] = tiposEtiquetas.map(tipo => ({
      id: `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      presupuestoId,
      tipo,
      valor: this.obtenerNombreEtiqueta(tipo),
      fechaCreacion: new Date().toISOString(),
      creadaPor: 'admin_manual',
      activa: true
    }))

    // Agregar las nuevas etiquetas
    this.etiquetas.push(...nuevasEtiquetas)

    // Guardar cambios
    this.guardarDatos()

    // Registrar evento de actualización manual
    await this.registrarEvento({
      presupuestoId,
      tipo: 'etiquetas_actualizadas_manualmente',
      fecha: new Date().toISOString(),
      datos: {
        etiquetasAnteriores: this.etiquetas
          .filter(e => e.presupuestoId === presupuestoId && !e.activa)
          .map(e => e.tipo),
        etiquetasNuevas: tiposEtiquetas,
        totalEtiquetas: tiposEtiquetas.length,
        administrador: 'admin_manual'
      }
    })

    console.log(`🏷️ Etiquetas actualizadas manualmente para presupuesto ${presupuestoId}:`, tiposEtiquetas)
    
    return nuevasEtiquetas
  }

  async crearAccionManual(
    presupuestoId: string,
    tipo: TipoAccion,
    detalles: {
      titulo: string
      descripcion?: string
      parametros?: any
    },
    prioridad: PrioridadAccion = 'media'
  ): Promise<AccionPendiente> {
    const nuevaAccion: AccionPendiente = {
      id: `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      presupuestoId,
      tipo,
      estado: 'pendiente',
      prioridad,
      fechaCreacion: new Date().toISOString(),
      titulo: detalles.titulo,
      descripcion: detalles.descripcion || `Acción manual: ${detalles.titulo}`,
      parametros: detalles.parametros || {},
      reglaTriggered: 'MANUAL',
      razonamiento: `Acción creada manualmente por el administrador: ${detalles.titulo}`,
      creadoPor: 'admin_manual'
    }

    this.accionesPendientes.push(nuevaAccion)
    this.guardarDatos()

    // Registrar evento de creación manual
    await this.registrarEvento({
      presupuestoId,
      tipo: 'accion_creada_manualmente',
      fecha: new Date().toISOString(),
      datos: {
        accionId: nuevaAccion.id,
        tipoAccion: tipo,
        titulo: detalles.titulo,
        prioridad,
        administrador: 'admin_manual'
      }
    })

    console.log(`⚡ Acción manual creada para presupuesto ${presupuestoId}:`, detalles.titulo)
    
    return nuevaAccion
  }

  // Helper para obtener nombres legibles de etiquetas
  private obtenerNombreEtiqueta(tipo: TipoEtiqueta): string {
    const nombres: Record<TipoEtiqueta, string> = {
      'nuevo_lead': '🆕 Nuevo Lead',
      'interes_alto': '🔥 Interés Alto',
      'interes_medio': '🟡 Interés Medio',
      'precio_sensible': '💰 Sensible al Precio',
      'comparando_competencia': '⚖️ Comparando Competencia',
      'muy_interesado': '⭐ Muy Interesado',
      'opciones_premium': '✨ Opciones Premium',
      'personaliza_mucho': '🔧 Personaliza Mucho',
      'personaliza_poco': '🔒 Personaliza Poco',
      'indeciso_opciones': '🤔 Indeciso con Opciones',
      'servicio_completo': '🎯 Servicio Completo',
      'urgencia_real': '🚨 Urgencia Real',
      'cliente_recurrente': '🔄 Cliente Recurrente',
      'negociador': '🤝 Negociador',
      'decisivo_opciones': '⚡ Decisivo con Opciones',
      'calidad_prioriza': '👑 Prioriza Calidad',
      'valor_agregado': '💎 Busca Valor Agregado',
      'busca_descuentos': '🎯 Busca Descuentos',
      'web_form': '🌐 Formulario Web',
      'llamada_telefonica': '📞 Llamada Telefónica',
      'recomendacion': '👥 Recomendación',
      'evento_presencial': '🏢 Evento Presencial'
    }
    
    return nombres[tipo] || tipo
  }
}

export const accionesService = new AccionesService()
export default accionesService 