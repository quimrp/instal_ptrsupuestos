import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Simular datos de presupuestos con automatización (implementar con tu base de datos)
    const presupuestos = [
      {
        id: '1',
        numero: '2024-001',
        cliente: 'Juan Pérez',
        total: 3500,
        estado: 'enviado',
        estadoCliente: 'interesado',
        etiquetas: [
          { id: '1', nombre: 'Urgencia 2 Días', tipo: 'urgencia', procesada: true, fechaAsignacion: '2024-01-15' },
          { id: '2', nombre: 'Oferta Disponible', tipo: 'descuento', procesada: false, fechaAsignacion: '2024-01-15' }
        ],
        descuentos: [
          { id: '1', nombre: 'Descuento Urgencia', tipo: 'porcentaje', valor: 10, aplicado: true }
        ],
        diasRestantes: 2,
        urgencia: 'critico'
      },
      {
        id: '2',
        numero: '2024-002',
        cliente: 'María García',
        total: 2800,
        estado: 'enviado',
        estadoCliente: 'pendiente',
        etiquetas: [
          { id: '3', nombre: 'Urgencia 5 Días', tipo: 'urgencia', procesada: false, fechaAsignacion: '2024-01-14' }
        ],
        descuentos: [],
        diasRestantes: 5,
        urgencia: 'urgente'
      },
      {
        id: '3',
        numero: '2024-003',
        cliente: 'Carlos López',
        total: 4200,
        estado: 'enviado',
        estadoCliente: 'no_interesado',
        etiquetas: [
          { id: '4', nombre: 'Vencido 3 Días', tipo: 'seguimiento', procesada: true, fechaAsignacion: '2024-01-10' }
        ],
        descuentos: [
          { id: '2', nombre: 'Descuento Seguimiento', tipo: 'fijo', valor: 200, aplicado: false }
        ],
        diasRestantes: -3,
        urgencia: 'vencido'
      }
    ]

    return NextResponse.json(presupuestos)
  } catch (error) {
    console.error('Error obteniendo presupuestos:', error)
    return NextResponse.json({ error: 'Error obteniendo presupuestos' }, { status: 500 })
  }
}
