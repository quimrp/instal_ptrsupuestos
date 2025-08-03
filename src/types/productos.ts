// Tipos para el sistema de productos y tarifas estructuradas

export interface Producto {
  id: string;
  modelo: string; // ej: "600410"
  nombre: string; // ej: "MOSQUITERA AUTOENROLLABLE VERTICAL 45mm"
  descripcion: string;
  tipo: 'enrollable' | 'plisada' | 'corredera' | 'practicable' | 'fija';
  categoria: string; // ej: "ENROLLABLES"
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  caracteristicas?: {
    cajetinMm?: number; // ej: 45mm
    orientacion?: 'vertical' | 'lateral' | 'horizontal';
    sistemaOperacion?: string;
    medidaMaxima?: {
      ancho: number;
      alto: number;
    };
    huecoMinimo?: number;
  };
}

export interface TipoAcabado {
  id: string;
  codigo: string; // ej: "BLANCO", "ESTANDAR", "MADERA"
  nombre: string;
  descripcion: string;
  factor_precio: number; // multiplicador de precio base
  colores_disponibles: string[];
  activo: boolean;
}

export interface PrecioProducto {
  id: string;
  producto_modelo: string; // FK al modelo del producto
  tipo_acabado: string; // FK al tipo de acabado
  ancho_cm: number;
  alto_cm: number;
  precio_base: number; // precio sin recargos
  precio_final?: number; // precio con recargos aplicados
  disponible: boolean;
  fecha_actualizacion: string;
}

export interface ConfiguracionTarifa {
  id: string;
  proveedor: string; // ej: "EPID"
  nombre_tarifa: string;
  archivo_fuente: string; // nombre del PDF
  puedeProporcionarPrecios: boolean;
  porcentajeRecarga: number; // % de recarga sobre precio base
  precioInstalacionPorUnidad: number; // precio adicional de instalación
  tipoRecargo: 'porcentaje' | 'fijo' | 'por_unidad';
  activa: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  configuracionEspecial?: {
    descuentosVolumen?: Array<{
      cantidadMinima: number;
      porcentajeDescuento: number;
    }>;
    acabadosEspeciales?: Array<{
      codigo: string;
      incrementoPorcentaje: number;
      incrementoFijo: number;
    }>;
  };
}

export interface ConsultaPrecio {
  modelo?: string;
  tipo?: string;
  ancho_cm: number;
  alto_cm: number;
  acabado?: string;
  color?: string;
  incluirInstalacion?: boolean;
  cantidad?: number;
}

export interface ResultadoPrecio {
  encontrado: boolean;
  coincidenciaExacta: boolean;
  producto?: Producto;
  precio?: {
    base: number;
    recargo: number;
    instalacion: number;
    total: number;
    moneda: string;
  };
  medidas: {
    solicitadas: { ancho: number; alto: number };
    disponibles?: { ancho: number; alto: number };
  };
  acabado?: TipoAcabado;
  alternativasSimilares?: Array<{
    producto: Producto;
    precio: number;
    medidas: { ancho: number; alto: number };
    similitud: number; // 0-1
  }>;
  opciones?: Array<{
    modelo: string;
    nombre: string;
    caracteristicas?: any;
  }>;
  mensaje?: string;
  tarifaAplicada?: string;
  fechaConsulta: string;
}

export interface ParsedCatalogData {
  productos: Producto[];
  acabados: TipoAcabado[];
  precios: PrecioProducto[];
  configuracion: ConfiguracionTarifa;
  errores?: string[];
  estadisticas?: {
    productosExtraidos: number;
    preciosExtraidos: number;
    tablasProcessadas: number;
  };
} 