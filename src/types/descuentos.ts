export type TipoDescuento = 'porcentaje' | 'fijo' | 'urgencia_temporal' | 'pack' | 'regla_opciones'
export type EstadoDescuento = 'pendiente' | 'validado' | 'rechazado' | 'aplicado'

export type ConfiguracionUrgencia = {
  diasAntes5: number   // % descuento 5 días antes
  diasAntes2: number   // % descuento 2 días antes  
  diasDespues5: number // % descuento 5 días después
  activo: boolean
}

export type OperadorLogico = 'AND' | 'OR'

export type CondicionOpcion = {
  opcionId: string
  nombreOpcion: string
  requerida: boolean // true = debe estar seleccionada, false = no debe estar seleccionada
}

export type GrupoCondiciones = {
  condiciones: CondicionOpcion[]
  operador: OperadorLogico // AND/OR entre condiciones del grupo
}

export type ReglaDescuento = {
  id: string
  nombre: string
  descripcion: string
  grupos: GrupoCondiciones[]
  operadorEntreGrupos: OperadorLogico // AND/OR entre grupos
  descuento: {
    tipo: 'porcentaje' | 'fijo'
    valor: number
  }
  prioridad: number // Para resolver conflictos cuando se cumplen múltiples reglas
  activo: boolean
  fechaCreacion: string
  fechaExpiracion?: string
}

export type DescuentoReglaOpciones = {
  id: string
  tipo: 'regla_opciones'
  regla: ReglaDescuento
  aplicadoEn?: string // timestamp cuando se aplicó
}

export type DescuentoPorcentaje = {
  id: string
  nombre: string
  descripcion: string
  tipo: 'porcentaje'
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

export type DescuentoFijo = {
  id: string
  nombre: string
  descripcion: string
  tipo: 'fijo'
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

export type DescuentoUrgenciaTemporal = {
  id: string
  nombre: string
  descripcion: string
  tipo: 'urgencia_temporal'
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

export type DescuentoPack = {
  id: string
  nombre: string
  descripcion: string
  tipo: 'pack'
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
  
  // NUEVA FUNCIONALIDAD: Modificaciones automáticas de productos
  modificacionesProductos?: {
    aplicarA: 'todos_productos' | 'solo_ventanas' | 'productos_especificos'
    caracteristicasACambiar: {
      [nombreCaracteristica: string]: {
        nuevoValor: string | number
        sobreescribir: boolean // Si cambiar incluso si ya está configurado
        mensaje: string // "Actualizado por Pack Energético"
      }
    }
    mensajeActivacion: string // "✅ Pack Energético activado: vidrio mejorado a triple"
  }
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