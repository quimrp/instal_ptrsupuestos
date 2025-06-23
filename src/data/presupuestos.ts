import type { Presupuesto } from '@/services/dataService'

// Datos de ejemplo para desarrollo
export const presupuestosData: Presupuesto[] = [
  {
    id: '1748725765973',
    numero: '20250001',
    version: 1,
    fecha: '2025-01-01',
    clienteId: 'cliente-1',
    cliente: 'Juan Pérez',
    datosCliente: {
      id: 'cliente-1',
      nombre: 'Juan',
      apellidos: 'Pérez',
      nif: '12345678A',
      direccion: 'Calle Ejemplo 123',
      telefono: '666777888',
      email: 'juan@ejemplo.com',
      tipoCliente: 'particular'
    },
    lineas: [],
    total: 0,
    estado: 'borrador',
    opcionesGlobales: []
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