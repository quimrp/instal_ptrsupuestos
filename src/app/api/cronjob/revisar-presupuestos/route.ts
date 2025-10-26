import { NextRequest, NextResponse } from 'next/server'
import { automatizacionService } from '@/services/automatizacionService'

export async function POST(request: NextRequest) {
  try {
    console.log('🕐 Iniciando cronjob de revisión de presupuestos...')
    
    // Verificar autenticación (opcional)
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CRONJOB_SECRET_TOKEN
    
    if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Ejecutar revisión diaria
    await automatizacionService.revisarPresupuestosDiario()
    
    return NextResponse.json({ 
      success: true, 
      message: 'Revisión diaria completada',
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Error en cronjob:', error)
    return NextResponse.json({ 
      error: 'Error ejecutando cronjob',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// También permitir GET para pruebas
export async function GET() {
  try {
    console.log('🧪 Ejecutando cronjob de prueba...')
    await automatizacionService.revisarPresupuestosDiario()
    
    return NextResponse.json({ 
      success: true, 
      message: 'Cronjob de prueba ejecutado',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('❌ Error en cronjob de prueba:', error)
    return NextResponse.json({ 
      error: 'Error ejecutando cronjob de prueba',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
