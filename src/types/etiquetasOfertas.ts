// Tipos para el sistema de etiquetas inteligente
export interface EtiquetaOferta {
  id: string
  nombre: string
  descripcion: string
  tipo: 'urgencia' | 'descuento' | 'pack' | 'seguimiento' | 'valoracion'
  activa: boolean
  condiciones: CondicionesEtiqueta
  configuracionN8n: ConfiguracionN8n
  fechaCreacion: string
  fechaExpiracion?: string
  creadoPor: string
}

export interface CondicionesEtiqueta {
  // Condiciones de tiempo
  diasRestantes?: number // "Activar cuando queden X días"
  diasVencido?: number // "Activar cuando lleve X días vencido"
  
  // Condiciones de presupuesto
  totalMinimo?: number // "Solo para presupuestos > X€"
  totalMaximo?: number // "Solo para presupuestos < X€"
  estadoPresupuesto?: string[] // "Solo para estados específicos"
  
  // Condiciones de cliente
  tipoCliente?: ('particular' | 'empresa')[] // "Solo para tipos específicos"
  clienteNuevo?: boolean // "Solo para clientes nuevos"
  
  // Condiciones de comportamiento
  haAbiertoPresupuesto?: number // "Ha abierto el presupuesto X veces"
  tiempoEnPresupuesto?: number // "Ha estado X días en el presupuesto"
}

export interface ConfiguracionN8n {
  webhookUrl: string // URL del webhook de N8n
  payloadTemplate: any // Template del payload
  requiereAprobacion: boolean // Si necesita aprobación humana
  delayMinutos?: number // Delay antes de enviar (opcional)
}

export interface EtiquetaAsignada {
  id: string
  presupuestoId: string
  etiquetaId: string
  fechaAsignacion: string
  activa: boolean
  procesada: boolean // Si ya se envió a N8n
  fechaProcesado?: string
  respuestaCliente?: 'aceptar' | 'rechazar' | 'no_interesa'
  fechaRespuesta?: string
}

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
