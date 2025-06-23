// Tipos para el sistema de comentarios/tickets y notificaciones WhatsApp

export type TipoArchivo = 'imagen' | 'pdf' | 'video' | 'audio' | 'documento'

export type ArchivoAdjunto = {
  id: string
  nombre: string
  tipo: TipoArchivo
  url: string
  tamaño: number
  fechaSubida: string
}

export type TipoUsuario = 'admin' | 'cliente'

export type EstadoTicket = 'abierto' | 'en_curso' | 'resuelto' | 'cerrado'

export type Comentario = {
  id: string
  ticketId?: string // Opcional para compatibilidad con sistema de tickets
  presupuestoId: string // ID del presupuesto al que pertenece
  autor: {
    id: string
    nombre: string
    tipo: TipoUsuario
    email?: string
  }
  contenido: string
  archivos?: ArchivoAdjunto[]
  fechaCreacion: string
  fechaModificacion?: string // Fecha de última modificación
  editado?: {
    fecha: string
    razon?: string
  }
  respondidoA?: string // ID del comentario al que responde (para comentarios anidados)
  respuestas?: Comentario[] // Comentarios anidados
}

export type Ticket = {
  id: string
  presupuestoId: string
  clienteId: string
  titulo: string
  descripcion?: string
  estado: EstadoTicket
  prioridad: 'baja' | 'media' | 'alta' | 'urgente'
  fechaCreacion: string
  fechaUltimaActividad: string
  fechaCierre?: string
  comentarios: Comentario[]
  etiquetas?: string[]
  tiempoRespuestaPromedio?: number // en minutos
  satisfaccionCliente?: number // 1-5 estrellas
  creadoPorNotificacion?: boolean // Si fue creado automáticamente por una notificación WhatsApp
}

// Tipos para notificaciones WhatsApp
export type TipoNotificacion = 
  | 'presupuesto_actualizado'
  | 'presupuesto_aprobado'
  | 'presupuesto_rechazado'
  | 'nuevo_comentario'
  | 'ticket_resuelto'
  | 'recordatorio_cita'
  | 'recordatorio_respuesta'

export type PlantillaWhatsApp = {
  id: string
  tipo: TipoNotificacion
  nombre: string
  contenido: string
  parametros: string[] // Variables como {{1}}, {{2}}, etc.
  aprobada: boolean
  fechaAprobacion?: string
}

export type NotificacionWhatsApp = {
  id: string
  presupuestoId: string
  clienteId: string
  telefono: string
  tipo: TipoNotificacion
  plantillaId: string
  parametros: Record<string, string>
  estado: 'pendiente' | 'enviada' | 'entregada' | 'leida' | 'fallida'
  fechaEnvio?: string
  fechaEntrega?: string
  fechaLectura?: string
  mensajeError?: string
  webhookId?: string // ID del webhook de WhatsApp
  enlacePresupuesto?: string // URL directa al presupuesto
}

// Estadísticas de comunicación
export type EstadisticasComunicacion = {
  presupuestoId: string
  totalTickets: number
  ticketsAbiertos: number
  ticketsResueltos: number
  tiempoRespuestaPromedio: number // en minutos
  satisfaccionPromedio?: number
  totalMensajes: number
  archivosCompartidos: number
  llamadasRealizadas: number
  notificacionesEnviadas: number
  ultimaActividad: string
}

// Configuración de comunicación para cada presupuesto
export type ConfiguracionComunicacion = {
  whatsappHabilitado: boolean
  notificacionesAutomaticas: boolean
  recordatoriosActivos: boolean
  tiempoRespuestaMaximo?: number // en horas
  plantillasPersonalizadas?: Record<TipoNotificacion, string>
}

// Respuestas rápidas predefinidas
export type RespuestaRapida = {
  id: string
  titulo: string
  contenido: string
  categoria: 'consulta' | 'precio' | 'tecnica' | 'entrega' | 'general'
  activa: boolean
}

// Para el contexto de la ventana de 24h de WhatsApp
export type VentanaWhatsApp = {
  clienteId: string
  ultimoMensajeCliente: string // timestamp
  ventanaAbierta: boolean
  expiraEn?: string // timestamp cuando expira la ventana
} 