export type OpcionGlobalPresupuesto = {
  id: string
  nombre: string
  descripcion: string
  precio: number
  activada: boolean
}

// Tipos auxiliares
export interface Cliente {
  id: string
  nombre: string
  email: string
  telefono?: string
  direccion?: string
}

export interface LineaPresupuesto {
  id: string
  productoId: string
  cantidad: number
  medidas?: { ancho: number; alto: number }
  caracteristicas?: Record<string, any>
  precioUnitario: number
  subtotal: number
}

export interface VersionPresupuesto {
  version: number
  fechaCreacion: string
  cambios: string
  total: number
}

export interface Presupuesto {
  id: string
  numero: string
  clienteId?: string
  datosCliente?: Cliente
  fechaCreacion: string
  fechaCaducidad?: string
  estado: 'borrador' | 'enviado' | 'aceptado' | 'rechazado' | 'en_negociacion' | 'cerrado' | 'descartado'
  
  // NUEVA ESTRUCTURA: Productos Fijos y Opcionales
  productosFijos: ProductoFijo[]
  productosOpcionales: ProductoOpcional[]
  
  // Opciones globales (mantener)
  opcionesGlobales: OpcionGlobalPresupuesto[]
  descripcionOpcionesGlobales?: string
  
  // Ofertas vinculadas a productos opcionales
  ofertasActivas: OfertaProductoOpcional[]
  
  // Campos calculados
  subtotalFijos: number
  subtotalOpcionales: number
  subtotalOfertas: number
  total: number
  
  // Campos existentes (mantener compatibilidad)
  lineas: LineaPresupuesto[]
  observaciones?: string
  version?: number
  historialVersiones?: VersionPresupuesto[]
}

// PRODUCTOS FIJOS - Seguros que se van a hacer
export interface ProductoFijo {
  id: string
  nombre: string
  descripcion: string
  cantidad: number
  precioUnitario: number
  precioTotal: number
  caracteristicas: CaracteristicaProducto[]
  categoria: string // 'ventanas', 'puertas', 'persianas', etc.
}

// PRODUCTOS OPCIONALES - Puede que sí, puede que no
export interface ProductoOpcional {
  id: string
  nombre: string
  descripcion: string
  cantidad: number
  precioUnitario: number
  precioTotal: number
  caracteristicas: CaracteristicaProducto[]
  categoria: string
  
  // Estado del producto opcional
  activado: boolean
  motivoDesactivacion?: string // 'precio', 'no_necesario', 'mas_adelante'
  
  // Vinculación con ofertas
  ofertasDisponibles: string[] // IDs de ofertas que se activan con este producto
  comunicacionOferta?: string // "Si activas esta ventana, tienes 10% descuento"
  
  // NUEVA FUNCIONALIDAD: Modificaciones automáticas de características
  modificacionesAutomaticas?: ModificacionAutomatica[]
}

// NUEVA INTERFAZ: Modificaciones automáticas cuando se activa un pack
export interface ModificacionAutomatica {
  productoObjetivo: 'todos' | 'categoria' | string[] // 'todos', 'ventanas', o IDs específicos
  caracteristicasACambiar: {
    [nombreCaracteristica: string]: {
      nuevoValor: string | number
      aplicarSolo: 'si_no_configurado' | 'siempre' // Si respetar configuración previa
      razonCambio: string // "Pack energético requiere perfil 76mm"
    }
  }
  mensajeCliente: string // "✅ Pack energético aplicado: perfil mejorado a 76mm y vidrio triple"
}

// OFERTAS VINCULADAS A PRODUCTOS OPCIONALES
export interface OfertaProductoOpcional {
  id: string
  nombre: string
  descripcion: string
  tipo: 'porcentaje' | 'fijo' | 'pack'
  valor: number
  
  // Condiciones para activar la oferta
  productosRequeridos: string[] // IDs de productos opcionales que deben estar activos
  cantidadMinima?: number
  
  // Estado de la oferta
  activa: boolean
  fechaActivacion?: string
  fechaExpiracion?: string
  
  // Comunicación al cliente
  mensajeOferta: string // "¡Activa Cocina + Baño y obtén 10% descuento!"
  mensajeDescripcion: string // "Ahorra 150€ en tu pedido"
  
  // Vinculación con acciones
  accionesVinculadas: string[] // IDs de acciones que se ejecutan cuando se activa
}

// CARACTERÍSTICA DE PRODUCTO (mejorada)
export interface CaracteristicaProducto {
  id: string
  nombre: string
  valor: string | number
  precio: number
  tipo: 'fija' | 'seleccionable'
  categoria: string // 'medidas', 'color', 'material', 'extras'
  obligatoria: boolean
} 