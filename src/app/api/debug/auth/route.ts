import { NextRequest, NextResponse } from 'next/server'
import { dataService } from '@/services/dataService'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    
    console.log('🔍 Debug Auth - Email:', email)
    console.log('🔍 Debug Auth - Password:', password)
    
    // Verificar admin
    if (email === 'admin@presupuestos.com' && password === 'admin123') {
      return NextResponse.json({
        success: true,
        user: { type: 'admin', email, name: 'Administrador' },
        message: 'Admin login correcto'
      })
    }
    
    // Verificar clientes
    const clientes = await dataService.getClientes()
    console.log('📊 Total clientes:', clientes.length)
    
    const cliente = clientes.find(c => c.email === email)
    console.log('🔍 Cliente encontrado:', cliente ? 'SÍ' : 'NO')
    
    if (cliente) {
      console.log('👤 Datos del cliente:', cliente.nombre, cliente.email)
      
      if (password === 'cliente123') {
        return NextResponse.json({
          success: true,
          user: { 
            type: 'cliente', 
            email: cliente.email, 
            name: `${cliente.nombre} ${cliente.apellidos}`,
            id: cliente.id 
          },
          message: 'Cliente login correcto'
        })
      } else {
        return NextResponse.json({
          success: false,
          message: 'Contraseña incorrecta (debe ser: cliente123)'
        })
      }
    }
    
    return NextResponse.json({
      success: false,
      message: 'Email no encontrado',
      availableEmails: clientes.map(c => c.email)
    })
    
  } catch (error) {
    console.error('💥 Error en debug auth:', error)
    return NextResponse.json({
      success: false,
      message: 'Error interno',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
} 