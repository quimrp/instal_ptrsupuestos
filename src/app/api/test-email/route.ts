import { NextRequest, NextResponse } from 'next/server'
import { EmailService, type DatosSolicitudActualizacion } from '@/lib/emailService'

export async function GET(request: NextRequest) {
  try {
    console.log('🔬 Iniciando prueba de email...')
    
    // Datos de prueba para la solicitud de actualización
    const datosPrueba: DatosSolicitudActualizacion = {
      presupuestoId: '1748856453157',
      presupuestoNumero: 'PRES-2025-001',
      clienteNombre: 'Juan García López',
      clienteEmail: 'juan.garcia@email.com',
      fechaCaducidad: '22/01/2025',
      enlacePresupuestoAdmin: 'http://localhost:3000/presupuestos/1748856453157'
    }
    
    console.log('📧 Creando notificación de email...')
    console.log('Datos de prueba:', datosPrueba)
    
    // Crear la notificación de email
    const notificacion = await EmailService.notificarSolicitudActualizacion(datosPrueba)
    
    console.log('✉️ Email creado:', {
      to: notificacion.to,
      subject: notificacion.subject,
      type: notificacion.type
    })
    
    // Enviar el email (simulado)
    console.log('📮 Enviando email...')
    const resultado = await EmailService.enviarEmail(notificacion)
    
    if (resultado) {
      console.log('✅ Email enviado exitosamente!')
      return NextResponse.json({ 
        success: true, 
        message: 'Email de prueba enviado correctamente',
        notificacion: {
          to: notificacion.to,
          subject: notificacion.subject,
          type: notificacion.type
        }
      })
    } else {
      console.log('❌ Error al enviar email')
      return NextResponse.json({ 
        success: false, 
        message: 'Error al enviar email de prueba' 
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('💥 Error en prueba de email:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Error inesperado',
      error: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tipo = 'solicitud_actualizacion', datos } = body
    
    console.log(`🔬 Iniciando prueba de email tipo: ${tipo}`)
    console.log('Datos recibidos:', datos)
    
    let notificacion
    
    if (tipo === 'solicitud_actualizacion') {
      const datosSolicitud: DatosSolicitudActualizacion = {
        presupuestoId: datos?.presupuestoId || '1748856453157',
        presupuestoNumero: datos?.presupuestoNumero || 'PRES-2025-001',
        clienteNombre: datos?.clienteNombre || 'Cliente de Prueba',
        clienteEmail: datos?.clienteEmail || 'cliente@email.com',
        fechaCaducidad: datos?.fechaCaducidad || new Date().toLocaleDateString('es-ES'),
        enlacePresupuestoAdmin: datos?.enlacePresupuestoAdmin || 'http://localhost:3000/presupuestos/1748856453157'
      }
      
      notificacion = await EmailService.notificarSolicitudActualizacion(datosSolicitud)
    } else {
      return NextResponse.json({ 
        success: false, 
        message: `Tipo de email no soportado: ${tipo}` 
      }, { status: 400 })
    }
    
    console.log('📧 Email creado:', {
      to: notificacion.to,
      subject: notificacion.subject,
      type: notificacion.type
    })
    
    // Enviar el email
    const resultado = await EmailService.enviarEmail(notificacion)
    
    if (resultado) {
      console.log('✅ Email enviado exitosamente!')
      return NextResponse.json({ 
        success: true, 
        message: `Email de tipo '${tipo}' enviado correctamente`,
        notificacion: {
          to: notificacion.to,
          subject: notificacion.subject,
          type: notificacion.type
        }
      })
    } else {
      console.log('❌ Error al enviar email')
      return NextResponse.json({ 
        success: false, 
        message: 'Error al enviar email' 
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('💥 Error en prueba de email:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Error inesperado',
      error: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
} 