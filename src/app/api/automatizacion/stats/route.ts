import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Simular datos de estadísticas (implementar con tu base de datos)
    const stats = {
      presupuestosActivos: 25,
      etiquetasAsignadas: 45,
      descuentosAplicados: 12,
      clientesInteresados: 8,
      clientesNoInteresados: 3,
      automatizacionesPendientes: 5
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error)
    return NextResponse.json({ error: 'Error obteniendo estadísticas' }, { status: 500 })
  }
}
