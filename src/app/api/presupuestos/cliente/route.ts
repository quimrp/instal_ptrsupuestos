import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // Verificar sesión con la configuración correcta
    const session = await getServerSession(authOptions)
    
    console.log('🔍 Sesión en API cliente:', session)
    
    if (!session?.user?.clienteId) {
      console.log('❌ No hay sesión o clienteId')
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Obtener presupuestos directamente desde archivo JSON
    console.log('🌐 Cargando presupuestos desde archivo...')
    const fs = require('fs')
    const path = require('path')
    
    try {
      const presupuestosPath = path.join(process.cwd(), 'src/data/presupuestos.json')
      const presupuestosData = JSON.parse(fs.readFileSync(presupuestosPath, 'utf8'))
      const todosPresupuestos = presupuestosData.presupuestos || []
      
      console.log('📊 Total presupuestos obtenidos:', todosPresupuestos.length)

      // Si es admin, puede ver todos
      if (session.user.email === 'admin@presupuestos.com') {
        return NextResponse.json({ presupuestos: todosPresupuestos })
      }

      // Para clientes, solo sus presupuestos
      const presupuestosCliente = todosPresupuestos.filter(
        (p: any) => p.clienteId === session.user.clienteId || 
        (p.datosCliente && p.datosCliente.id === session.user.clienteId)
      )

      console.log('📊 Presupuestos del cliente:', presupuestosCliente.length)
      console.log('🔍 IDs encontrados:', presupuestosCliente.map((p: any) => ({ id: p.id, clienteId: p.clienteId, email: p.datosCliente?.email })))

      return NextResponse.json({ 
        presupuestos: presupuestosCliente,
        clienteId: session.user.clienteId 
      })
    } catch (fileError) {
      console.error('💥 Error leyendo archivo de presupuestos:', fileError)
      return NextResponse.json({ error: 'Error al leer presupuestos' }, { status: 500 })
    }
  } catch (error) {
    console.error('💥 Error al obtener presupuestos del cliente:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
} 