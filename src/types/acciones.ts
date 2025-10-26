export interface AccionPendiente {
  id: string
  presupuestoId: string
  tipo: TipoAccion
  estado: EstadoAccion
  prioridad: PrioridadAccion
  fechaCreacion: string
  fechaVencimiento?: string
  reglaTriggered: string
  razonamiento: string
  datosPrevios: any
  
  // Datos específicos según el tipo de acción
  parametros: ParametrosAccion
  
  // Control administrativo
  revisadoPor?: string
  fechaRevision?: string
  comentarioAdmin?: string
}

export type TipoAccion = 
  | 'enviar_email'
  | 'activar_descuento' 
  | 'enviar_whatsapp'
  | 'asignar_etiqueta'
  | 'eliminar_etiqueta'
  | 'cambiar_prioridad'
  | 'alerta_comercial'
  | 'encuesta_inteligente'
  | 'llamada_sugerida'

export type EstadoAccion = 
  | 'pendiente'
  | 'aprobada'
  | 'rechazada'
  | 'ejecutada'
  | 'fallida'
  | 'cancelada'

export type PrioridadAccion = 
  | 'baja'
  | 'media' 
  | 'alta'
  | 'critica'

export interface ParametrosAccion {
  // Para emails
  emailTemplate?: string
  emailSubject?: string
  emailVariables?: Record<string, any>
  
  // Para descuentos
  descuentoId?: string
  descuentoPorcentaje?: number
  descuentoFijo?: number
  descuentoValidoHasta?: string
  
  // Para WhatsApp
  whatsappMensaje?: string
  whatsappTemplate?: string
  
  // Para etiquetas
  etiquetaNombre?: string
  etiquetaCategoria?: string
  etiquetaValor?: any
  
  // Para alertas comerciales
  alertaTitulo?: string
  alertaDescripcion?: string
  comercialAsignado?: string
}

export interface ReglaAutomatica {
  id: string
  nombre: string
  descripcion: string
  activa: boolean
  condiciones: {
    // Condiciones temporales
    diasDesdePrimera?: number
    horasUltimaActividad?: number
    
    // Condiciones de comportamiento
    vecesAbierto?: number
    tiempoTotalMinutos?: number
    
    // Condiciones de interacción con opciones
    opcionesActivadas?: number
    opcionesDesactivadas?: number
    personalizacionesRealizadas?: number
    cambiosPrecioPositivos?: number
    cambiosPrecioNegativos?: number
    
    // Condiciones de productos específicos
    productoConOpciones?: string[]
    opcionesEspecificas?: string[]
    
    // Condiciones de valor
    incrementoPrecioMin?: number
    incrementoPrecioMax?: number
    
    // Condiciones de etiquetas existentes
    etiquetasRequeridas?: TipoEtiqueta[]
    etiquetasExcluidas?: TipoEtiqueta[]
    
    // Condiciones de estado del presupuesto
    estadoPresupuesto?: ('borrador' | 'enviado' | 'visto' | 'aceptado' | 'rechazado')[]
  }
  acciones: {
    // Acciones de etiquetado inteligente
    etiquetasAgregar?: TipoEtiqueta[]
    etiquetasRemover?: TipoEtiqueta[]
    
    // Acciones de comunicación
    enviarEmail?: {
      plantilla: string
      asunto: string
      personalizacion?: {
        incluirOpcionesActivadas?: boolean
        incluirSugerenciasOpciones?: boolean
        incluirComparativaPrecio?: boolean
      }
    }
    
    // Acciones de descuentos específicos por opciones
    aplicarDescuento?: {
      tipo: 'porcentaje' | 'fijo' | 'opciones_gratis'
      valor: number
      opcionesAfectadas?: string[]
      descripcion: string
    }
    
    // Acciones de seguimiento personalizado
    crearTarea?: {
      titulo: string
      descripcion: string
      prioridad: 'baja' | 'media' | 'alta'
      plazo: number // días
    }
  }
}

export interface CondicionRegla {
  tipo: 'etiqueta' | 'evento' | 'tiempo' | 'presupuesto' | 'cliente'
  campo: string
  operador: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'contains' | 'in' | 'not_in'
  valor: any
  unidad?: 'minutos' | 'horas' | 'dias' | 'veces'
}

export interface AccionTemplate {
  tipo: TipoAccion
  parametros: ParametrosAccion
  delay?: number // minutos de retraso antes de ejecutar
  requiereAprobacion?: boolean
}

export interface EtiquetaPresupuesto {
  id: string
  presupuestoId: string
  categoria: string
  nombre: string
  valor: any
  fechaAsignacion: string
  asignadoPor: 'automatico' | 'manual'
  reglaOrigen?: string
  activa: boolean
  // 🎯 NUEVOS CAMPOS PARA AUTOMATIZACIÓN N8N
  procesada?: boolean // Si ya se envió a N8n
  fechaProcesado?: string
  respuestaCliente?: 'aceptar' | 'rechazar' | 'no_interesa'
  fechaRespuesta?: string
  configuracionN8n?: {
    webhookUrl?: string
    requiereAprobacion?: boolean
    delayMinutos?: number
  }
}

export type TipoEvento = 
  | 'presupuesto_abierto'
  | 'presupuesto_compartido'
  | 'respuesta_recibida'
  | 'descuento_aplicado'
  | 'correo_enviado'
  | 'whatsapp_enviado'
  | 'llamada_realizada'
  | 'visita_programada'
  | 'cliente_interesado'
  | 'cliente_no_interesado'
  | 'opcion_producto_activada'
  | 'opcion_producto_desactivada'
  | 'opcion_global_activada'
  | 'opcion_global_desactivada'
  | 'personalizacion_abierta'
  | 'tiempo_presupuesto'
  | 'configuracion_modificada'

export interface EventoPresupuesto {
  id: string
  presupuestoId: string
  tipo: TipoEvento
  fecha: string
  datos?: {
    // Eventos generales
    duracion?: number
    detalles?: string
    metodo?: 'email' | 'whatsapp' | 'telefono' | 'presencial'
    
    // Eventos específicos de opciones
    productoId?: string
    nombreProducto?: string
    opcionNombre?: string
    opcionValor?: string
    opcionPrecio?: number
    tipoOpcion?: 'caracteristica_seleccionable' | 'opcion_global'
    
    // Datos de personalización
    opcionesActivadas?: number
    opcionesDesactivadas?: number
    cambiosPrecio?: number
    
    // Contexto temporal
    tiempoEnPresupuesto?: number
    sesionId?: string
  }
}

export type TipoEtiqueta = 
  | 'nuevo_lead'
  | 'interés_alto'
  | 'interés_medio'
  | 'interés_bajo'
  | 'precio_sensible'
  | 'calidad_prioriza'
  | 'muy_interesado'
  | 'comparando_opciones'
  | 'decision_final'
  | 'perdido'
  | 'ganado'
  | 'seguimiento_requerido'
  | 'respuesta_rapida'
  | 'respuesta_lenta'
  | 'no_responde'
  | 'web_form'
  | 'referencia'
  | 'repetidor'
  
  // Nuevas etiquetas basadas en comportamiento con opciones
  | 'opciones_premium'
  | 'opciones_basicas'
  | 'personaliza_mucho'
  | 'personaliza_poco'
  | 'indeciso_opciones'
  | 'decisivo_opciones'
  | 'busca_descuentos'
  | 'valor_agregado'
  | 'servicio_completo'
  | 'precio_ajustado'
  | 'calidad_premium'
  | 'funcional_basico'
  
  // 🎯 NUEVAS ETIQUETAS PARA AUTOMATIZACIÓN N8N
  | 'urgencia_2_dias'
  | 'urgencia_5_dias'
  | 'vencido_3_dias'
  | 'oferta_disponible'
  | 'valoracion_interes'
  | 'no_interesado'
  | 'interesado'
  | 'pendiente_respuesta'

// 🎯 NUEVAS INTERFACES PARA AUTOMATIZACIÓN N8N
export interface EstadoCliente {
  id: string
  clienteId: string
  presupuestoId: string
  estado: 'interesado' | 'no_interesado' | 'pendiente' | 'no_responde'
  motivo: string
  fechaEstado: string
  automatizacionesActivas: boolean
  fechaUltimaComunicacion?: string
  intentosComunicacion: number
}

export interface ConfiguracionEtiquetaN8n {
  id: string
  nombre: string
  descripcion: string
  tipo: 'urgencia' | 'descuento' | 'pack' | 'seguimiento' | 'valoracion'
  activa: boolean
  condiciones: {
    diasRestantes?: number
    diasVencido?: number
    totalMinimo?: number
    totalMaximo?: number
    estadoPresupuesto?: string[]
    tipoCliente?: ('particular' | 'empresa')[]
  }
  configuracionN8n: {
    webhookUrl: string
    requiereAprobacion: boolean
    delayMinutos?: number
  }
  fechaCreacion: string
  fechaExpiracion?: string
}

// Dashboard data
export interface DashboardAcciones {
  pendientes: AccionPendiente[]
  ejecutadasHoy: AccionPendiente[]
  rechazadasHoy: AccionPendiente[]
  estadisticas: {
    totalPendientes: number
    porTipo: Record<TipoAccion, number>
    porPrioridad: Record<PrioridadAccion, number>
    tasaAprobacion: number
  }
} 