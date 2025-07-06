export type TipoDescuento = 'porcentaje' | 'fijo' | 'pack_gratuito' | 'urgencia_temporal'
export type EstadoDescuento = 'pendiente' | 'validado' | 'rechazado' | 'aplicado'

export type ConfiguracionUrgencia = {
  diasAntes5: number   // % descuento 5 días antes
  diasAntes2: number   // % descuento 2 días antes  
  diasDespues5: number // % descuento 5 días después
  activo: boolean
}

export type Descuento = {
  id: string
  nombre: string
  descripcion: string
  tipo: TipoDescuento
  valor: number // 10 para 10%, 200 para 200€, etc.
  fechaInicio: string // ISO date string
  fechaFin: string // ISO date string
  condicion: string // ej. "quedan 5 días para vencer el presupuesto"
  estado: EstadoDescuento
  presupuestoId?: string | null
  packId?: string | null
  creadoPor: string // id del administrador
  aplicadoEn: string | null // fecha y hora de aplicación (ISO string)
  configuracionUrgencia?: ConfiguracionUrgencia // Solo para tipo 'urgencia_temporal'
  fecha_creacion: string // ISO date string
  notas_admin?: string // notas internas del administrador
}

export interface DescuentoAplicado {
  id_descuento: string
  id_presupuesto: string
  fecha_aplicacion: string
  valor_aplicado: number // valor real aplicado al presupuesto
  aplicado_por: string // id del administrador que lo aplicó
}

// Para cálculos y validaciones
export interface ValidacionDescuento {
  esValido: boolean
  razon?: string
  dias_restantes?: number
  puede_aplicarse: boolean
}