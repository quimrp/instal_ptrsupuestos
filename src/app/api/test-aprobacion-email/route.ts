import { NextRequest, NextResponse } from 'next/server'
import { automatizacionService } from '@/services/automatizacionService'
import { Presupuesto } from '@/types/presupuesto'

/**
 * 🧪 ENDPOINT DE PRUEBA - Enviar email de aprobación al administrador
 * 
 * Este endpoint simula la detección automática de una oferta y envía
 * un email al administrador con botones para aprobar o rechazar.
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Iniciando prueba de email de aprobación...')
    
    // Obtener parámetros de la URL
    const { searchParams } = new URL(request.url)
    const emailPrueba = searchParams.get('email') || 'quimrp2008@yahoo.es'
    const nombrePrueba = searchParams.get('nombre') || 'Quim RP'
    
    // Crear presupuesto de prueba (CON ID FIJO PARA PODER GUARDARLO)
        // 📋 Cargar presupuesto real desde el archivo JSON
        const fs = await import('fs')
        const path = await import('path')
        const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
        const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
        
        let presupuestoPrueba = data.presupuestos.find((p: any) => p.id === 'presup-test-ofertas')
        
        if (!presupuestoPrueba) {
          return NextResponse.json({
            success: false,
            mensaje: '❌ Presupuesto de prueba no encontrado. Por favor, crea uno primero.'
          }, { status: 404 })
        }
        
        // Actualizar el email del cliente si se proporciona uno diferente
        if (emailPrueba !== 'quimrp2008@yahoo.es') {
          presupuestoPrueba.datosCliente.email = emailPrueba
        }
        if (nombrePrueba !== 'Quim RP') {
          presupuestoPrueba.datosCliente.nombre = nombrePrueba
        }
    
    // Calcular descuento propuesto (urgencia crítica - 2 días)
    const descuentoPropuesto = {
      nombre: 'Descuento Urgencia Crítica',
      tipo: 'porcentaje',
      valor: 15,
      descuentoCalculado: presupuestoPrueba.total * 0.15
    }
    
    console.log('📋 Presupuesto de prueba creado:', {
      id: presupuestoPrueba.id,
      cliente: presupuestoPrueba.datosCliente.nombre,
      total: presupuestoPrueba.total,
      descuento: descuentoPropuesto.nombre
    })
    
    // Enviar email al administrador
    const resultado = await automatizacionService.enviarEmailAprobacionAdmin(
      presupuestoPrueba,
      descuentoPropuesto
    )
    
    if (resultado.success) {
      console.log('✅ Email de prueba enviado correctamente')
      console.log('🔑 Token de aprobación:', resultado.token)
      
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
      
      return NextResponse.json({
        success: true,
        mensaje: '✅ Email de aprobación enviado al administrador',
        presupuesto: {
          id: presupuestoPrueba.id,
          numero: `${presupuestoPrueba.numero}/${presupuestoPrueba.version}`,
          cliente: presupuestoPrueba.datosCliente.nombre,
          email: presupuestoPrueba.datosCliente.email,
          total: presupuestoPrueba.total,
          fechaCaducidad: presupuestoPrueba.fechaCaducidad
        },
        descuento: {
          nombre: descuentoPropuesto.nombre,
          valor: `${descuentoPropuesto.valor}%`,
          ahorro: `${descuentoPropuesto.descuentoCalculado.toFixed(2)} €`,
          totalConDescuento: `${(presupuestoPrueba.total - descuentoPropuesto.descuentoCalculado).toFixed(2)} €`
        },
        enlaces: {
          aprobar: `${baseUrl}/api/ofertas/aprobacion?token=${resultado.token}&accion=aprobar`,
          rechazar: `${baseUrl}/api/ofertas/aprobacion?token=${resultado.token}&accion=rechazar`
        },
        instrucciones: [
          '1. Revisa el email enviado a: quimrp2008@yahoo.es',
          '2. Haz clic en el botón "Aprobar y Enviar al Cliente" o "Rechazar Oferta"',
          '3. Si apruebas, se enviará un email automático al cliente',
          '4. Revisa los logs en la consola para ver el proceso completo'
        ]
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Error al enviar email de aprobación',
        detalles: resultado.error
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('❌ Error en prueba de email:', error)
    return NextResponse.json({
      success: false,
      error: 'Error al ejecutar la prueba',
      detalles: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}

