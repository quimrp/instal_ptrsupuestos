import type { Presupuesto } from '@/services/dataService'

// Datos de ejemplo para desarrollo
export const presupuestosData: Presupuesto[] = [
  {
    id: '1748856453157',
    numero: '20250635',
    version: 1,
    fecha: '2025-01-23T09:30:00.000Z',
    clienteId: '1',
    cliente: 'Juan García López',
    datosCliente: {
      id: '1',
      nombre: 'Juan',
      apellidos: 'García López',
      nif: '12345678A',
      direccion: 'Calle Mayor 123, 28001 Madrid',
      telefono: '666123456',
      email: 'juan.garcia@email.com',
      tipoCliente: 'particular'
    },
    lineas: [
      {
        id: 'linea-1',
        tipo: 'existente',
        producto: {
          id: 'cocina-moderna',
          nombre: 'Cocina Moderna Premium',
          descripcion: 'Cocina completa con muebles de alta calidad y electrodomésticos integrados'
        },
        caracteristicasPermanentes: {
          estilo: { valor: 'Moderno' },
          material: { valor: 'Laminado' }
        },
        caracteristicasSeleccionables: {
          encimera: { valor: 'Granito', precio: 800, activada: true },
          electrodomesticos: { valor: 'Gama Alta', precio: 1200, activada: true },
          iluminacion: { valor: 'LED Premium', precio: 300, activada: false }
        },
        cantidad: 1,
        precio: 8500
      },
      {
        id: 'linea-2',
        tipo: 'existente',
        producto: {
          id: 'bano-completo',
          nombre: 'Baño Completo',
          descripcion: 'Reforma integral de baño con muebles y accesorios'
        },
        caracteristicasPermanentes: {
          tamaño: { valor: 'Estándar (6m²)' }
        },
        caracteristicasSeleccionables: {
          griferia: { valor: 'Cromada Premium', precio: 400, activada: true },
          mamparadeBañoo: { valor: 'Cristal Templado', precio: 300, activada: false },
          suelo: { valor: 'Porcelánico', precio: 500, activada: true }
        },
        cantidad: 1,
        precio: 4200
      }
    ],
    opcionesGlobales: [
      {
        id: 'transporte',
        nombre: 'Transporte e Instalación',
        descripcion: 'Servicio completo de transporte y montaje profesional',
        precio: 500,
        activada: true
      },
      {
        id: 'garantia',
        nombre: 'Garantía Extendida',
        descripcion: 'Garantía adicional de 3 años en todos los productos',
        precio: 300,
        activada: false
      }
    ],
    descripcionOpcionesGlobales: 'Servicios adicionales que mejoran tu experiencia',
    total: 13900,
    estado: 'enviado',
    versiones: []
  },
  {
    id: '1748856453158',
    numero: '20250636',
    version: 1,
    fecha: '2025-01-22T14:15:00.000Z',
    clienteId: '2',
    cliente: 'María Martínez Sánchez',
    datosCliente: {
      id: '2',
      nombre: 'María',
      apellidos: 'Martínez Sánchez',
      nif: '87654321B',
      direccion: 'Avenida Constitución 45, 08002 Barcelona',
      telefono: '677234567',
      email: 'maria.martinez@email.com',
      tipoCliente: 'particular'
    },
    lineas: [
      {
        id: 'linea-3',
        tipo: 'existente',
        producto: {
          id: 'salon-moderno',
          nombre: 'Salón Moderno',
          descripcion: 'Muebles de salón con diseño contemporáneo y funcional'
        },
        caracteristicasPermanentes: {
          estilo: { valor: 'Contemporáneo' },
          color: { valor: 'Blanco' }
        },
        caracteristicasSeleccionables: {
          mesaCentro: { valor: 'Cristal Premium', precio: 200, activada: true },
          iluminacion: { valor: 'Sistema Smart', precio: 400, activada: false },
          tapizado: { valor: 'Cuero Natural', precio: 600, activada: true }
        },
        cantidad: 1,
        precio: 3200
      }
    ],
    opcionesGlobales: [
      {
        id: 'transporte',
        nombre: 'Transporte e Instalación',
        descripcion: 'Servicio completo de transporte y montaje profesional',
        precio: 200,
        activada: true
      }
    ],
    descripcionOpcionesGlobales: 'Servicios complementarios disponibles',
    total: 4000,
    estado: 'borrador',
    versiones: []
  },
  {
    id: '1748856453159',
    numero: '20250637',
    version: 1,
    fecha: '2025-01-21T16:45:00.000Z',
    clienteId: '4',
    cliente: 'Pedro Rodríguez Fernández',
    datosCliente: {
      id: '4',
      nombre: 'Pedro',
      apellidos: 'Rodríguez Fernández',
      nif: '11223344C',
      direccion: 'Plaza España 7, 41001 Sevilla',
      telefono: '654345678',
      email: 'pedro.rodriguez@email.com',
      tipoCliente: 'particular'
    },
    lineas: [
      {
        id: 'linea-4',
        tipo: 'existente',
        producto: {
          id: 'dormitorio-matrimonio',
          nombre: 'Dormitorio Matrimonio',
          descripcion: 'Conjunto completo para dormitorio principal con armario empotrado'
        },
        caracteristicasPermanentes: {
          tamaño: { valor: 'King Size' },
          estilo: { valor: 'Clásico' }
        },
        caracteristicasSeleccionables: {
          colchon: { valor: 'Viscoelástico Premium', precio: 800, activada: true },
          mesitasNoche: { valor: 'Con Cajones', precio: 200, activada: true },
          cabecero: { valor: 'Tapizado Luxury', precio: 300, activada: false }
        },
        cantidad: 1,
        precio: 2800
      },
      {
        id: 'linea-5',
        tipo: 'existente',
        producto: {
          id: 'armario-empotrado',
          nombre: 'Armario Empotrado',
          descripcion: 'Armario a medida con puertas correderas y interior personalizable'
        },
        caracteristicasPermanentes: {
          anchura: { valor: '2.5 metros' },
          altura: { valor: '2.4 metros' }
        },
        caracteristicasSeleccionables: {
          puertas: { valor: 'Espejo Completo', precio: 400, activada: true },
          interior: { valor: 'Organización Premium', precio: 300, activada: false },
          iluminacion: { valor: 'LED Interior', precio: 150, activada: true }
        },
        cantidad: 1,
        precio: 1950
      }
    ],
    opcionesGlobales: [
      {
        id: 'medicion',
        nombre: 'Servicio de Medición',
        descripcion: 'Medición profesional a domicilio para ajuste perfecto',
        precio: 80,
        activada: true
      },
      {
        id: 'transporte',
        nombre: 'Transporte e Instalación',
        descripcion: 'Servicio completo de transporte y montaje profesional',
        precio: 350,
        activada: true
      }
    ],
    descripcionOpcionesGlobales: 'Servicios profesionales incluidos en tu reforma',
    total: 5180,
    estado: 'enviado',
    versiones: []
  }
]

// Funciones para manejar los datos
export function obtenerPresupuestos(): Presupuesto[] {
  return presupuestosData
}

export function obtenerPresupuesto(id: string): Presupuesto | null {
  return presupuestosData.find(p => p.id === id) || null
}

export function guardarPresupuesto(presupuesto: Presupuesto): void {
  const index = presupuestosData.findIndex(p => p.id === presupuesto.id)
  if (index >= 0) {
    presupuestosData[index] = presupuesto
  } else {
    presupuestosData.push(presupuesto)
  }
} 