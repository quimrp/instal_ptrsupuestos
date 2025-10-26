import { NextRequest, NextResponse } from 'next/server'
import { EmailService } from '@/lib/emailService'
import fs from 'fs'
import path from 'path'

// 📁 Ruta del archivo de tokens persistentes
const TOKENS_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'tokens-aprobacion.json')

// 🔧 Funciones para gestionar tokens persistentes
function cargarTokens(): Map<string, {
  presupuestoId: string
  clienteEmail: string
  clienteNombre: string
  descuento: any
  totalPresupuesto: number
  totalConDescuento: number
  fechaCreacion: string
  estado: 'pendiente' | 'aprobado' | 'rechazado'
}> {
  try {
    if (fs.existsSync(TOKENS_FILE_PATH)) {
      const data = JSON.parse(fs.readFileSync(TOKENS_FILE_PATH, 'utf-8'))
      return new Map(Object.entries(data))
    }
  } catch (error) {
    console.error('❌ Error cargando tokens:', error)
  }
  return new Map()
}

function guardarTokens(tokens: Map<string, any>) {
  try {
    const obj = Object.fromEntries(tokens)
    fs.writeFileSync(TOKENS_FILE_PATH, JSON.stringify(obj, null, 2), 'utf-8')
  } catch (error) {
    console.error('❌ Error guardando tokens:', error)
  }
}

// Almacenamiento temporal de tokens de aprobación
// Ahora se persiste en archivo JSON
const tokensAprobacion = cargarTokens()

// Funciones auxiliares para guardar en presupuestos.json
async function guardarAprobacionEnPresupuesto(presupuestoId: string, descuento: any) {
  try {
    const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
    const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
    
    const presupuesto = data.presupuestos.find((p: any) => p.id === presupuestoId)
    if (!presupuesto) {
      console.error('❌ Presupuesto no encontrado:', presupuestoId)
      return false
    }
    
    // 1. Cambiar estado a "en_negociacion"
    presupuesto.estado = 'en_negociacion'
    
    // 2. Agregar etiqueta "oferta_aprobada"
    if (!presupuesto.etiquetas) presupuesto.etiquetas = []
    presupuesto.etiquetas.push({
      id: `etiqueta-${Date.now()}`,
      categoria: 'estado',
      nombre: 'oferta_aprobada',
      fechaAsignacion: new Date().toISOString(),
      asignadoPor: 'sistema_automatizacion'
    })
    
    // 3. Guardar el descuento aplicado
    if (!presupuesto.descuentos) presupuesto.descuentos = []
    presupuesto.descuentos.push({
      id: `descuento-${Date.now()}`,
      nombre: descuento.nombre,
      tipo: descuento.tipo,
      valor: descuento.valor,
      descuentoCalculado: descuento.descuentoCalculado,
      aplicadoAutomaticamente: true,
      fechaAplicacion: new Date().toISOString(),
      aprobadoPor: 'admin'
    })
    
    // 4. Agregar nota
    if (!presupuesto.observaciones) presupuesto.observaciones = ''
    presupuesto.observaciones += `\n\n[${new Date().toLocaleString('es-ES')}] Oferta aprobada por administrador. Descuento aplicado: ${descuento.nombre} (${descuento.valor}${descuento.tipo === 'porcentaje' ? '%' : '€'})`
    
    // Guardar archivo
    fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
    
    console.log('✅ Aprobación guardada en presupuesto:', presupuestoId)
    return true
    
  } catch (error) {
    console.error('❌ Error guardando aprobación:', error)
    return false
  }
}

async function guardarRechazoEnPresupuesto(presupuestoId: string) {
  try {
    const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
    const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
    
    const presupuesto = data.presupuestos.find((p: any) => p.id === presupuestoId)
    if (!presupuesto) {
      console.error('❌ Presupuesto no encontrado:', presupuestoId)
      return false
    }
    
    // 1. Agregar etiqueta "oferta_rechazada"
    if (!presupuesto.etiquetas) presupuesto.etiquetas = []
    presupuesto.etiquetas.push({
      id: `etiqueta-${Date.now()}`,
      categoria: 'estado',
      nombre: 'oferta_rechazada',
      fechaAsignacion: new Date().toISOString(),
      asignadoPor: 'admin'
    })
    
    // 2. Agregar nota
    if (!presupuesto.observaciones) presupuesto.observaciones = ''
    presupuesto.observaciones += `\n\n[${new Date().toLocaleString('es-ES')}] Oferta rechazada por administrador. No se enviará email al cliente.`
    
    // Guardar archivo
    fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
    
    console.log('✅ Rechazo guardado en presupuesto:', presupuestoId)
    return true
    
  } catch (error) {
    console.error('❌ Error guardando rechazo:', error)
    return false
  }
}

async function enviarAN8n(datosOferta: any, tokenCliente: string) {
  try {
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL_OFERTAS_CLIENTE || 'https://instal.app.n8n.cloud/webhook/webhook/ofertas-cliente'
    
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    
    const payload = {
      tipo: 'oferta_aprobada_cliente',
      presupuesto: {
        id: datosOferta.presupuestoId,
        clienteNombre: datosOferta.clienteNombre,
        clienteEmail: datosOferta.clienteEmail,
        total: datosOferta.totalPresupuesto,
        totalConDescuento: datosOferta.totalConDescuento,
      },
      descuento: datosOferta.descuento,
      enlaces: {
        aceptar: `${baseUrl}/api/ofertas/respuesta?token=${tokenCliente}&accion=aceptar`,
        rechazar: `${baseUrl}/api/ofertas/respuesta?token=${tokenCliente}&accion=rechazar`,
        noInteresa: `${baseUrl}/api/ofertas/respuesta?token=${tokenCliente}&accion=no_interesa`
      },
      fechaAprobacion: new Date().toISOString()
    }
    
    console.log('📤 Enviando a N8n:', n8nWebhookUrl)
    console.log('📦 Payload:', JSON.stringify(payload, null, 2))
    
    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    
    console.log('📡 Respuesta de N8n - Status:', response.status)
    
    if (response.ok) {
      const responseData = await response.text()
      console.log('✅ Datos enviados a N8n exitosamente')
      console.log('📥 Respuesta de N8n:', responseData)
      return true
    } else {
      const errorText = await response.text()
      console.error('❌ Error enviando a N8n:', response.status)
      console.error('📄 Respuesta de error:', errorText)
      return false
    }
    
  } catch (error) {
    console.error('❌ Error conectando con N8n:', error)
    return false
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')
  const accion = searchParams.get('accion') as 'aprobar' | 'rechazar'

  console.log('📧 Solicitud de aprobación recibida:', { token, accion })

  if (!token || !accion) {
    return NextResponse.json(
      { error: 'Token y acción son requeridos' },
      { status: 400 }
    )
  }

  // 🔄 CARGAR tokens desde archivo en cada petición (más confiable)
  const tokensActualizados = cargarTokens()
  const datosOferta = tokensActualizados.get(token)
  
  if (!datosOferta) {
    return new NextResponse(
      `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Token Inválido</title>
      </head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; margin: 0;">
          <h2>❌ Token Inválido o Expirado</h2>
          <p>Este enlace de aprobación no es válido o ya ha sido utilizado.</p>
          <p><a href="/" style="color: #007bff; text-decoration: none;">Volver a la página principal</a></p>
        </body>
      </html>
      `,
      {
        headers: { 'Content-Type': 'text/html' }
      }
    )
  }

  // Verificar si ya fue procesado
  if (datosOferta.estado !== 'pendiente') {
    return new NextResponse(
      `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Ya Procesado</title>
      </head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; margin: 0;">
          <h2>⚠️ Ya Procesado</h2>
          <p>Esta oferta ya fue ${datosOferta.estado === 'aprobado' ? 'aprobada' : 'rechazada'} anteriormente.</p>
          <p><a href="/" style="color: #007bff; text-decoration: none;">Volver a la página principal</a></p>
        </body>
      </html>
      `,
      {
        headers: { 'Content-Type': 'text/html' }
      }
    )
  }

  try {
    if (accion === 'aprobar') {
      console.log('✅ Oferta aprobada por el administrador')
      
      // 1. Guardar aprobación en el presupuesto (JSON)
      await guardarAprobacionEnPresupuesto(datosOferta.presupuestoId, datosOferta.descuento)
      
      // 2. Actualizar estado en archivo
      datosOferta.estado = 'aprobado'
      tokensActualizados.set(token, datosOferta)
      guardarTokens(tokensActualizados) // 💾 Guardar en archivo
      
      // 3. Generar token para el cliente
      const tokenCliente = `cliente-${Date.now()}-${Math.random().toString(36).substring(7)}`
      
      // 4. Enviar datos a N8n para que envíe el email al cliente
      const enviado = await enviarAN8n(datosOferta, tokenCliente)
      
      if (enviado) {
        console.log('✅ Datos enviados a N8n - Email se enviará al cliente')
      } else {
        console.log('⚠️  Error enviando a N8n - Revisar configuración del webhook')
      }
      
      return new NextResponse(
        `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Oferta Aprobada</title>
        </head>
          <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; margin: 0;">
            <div style="background: white; padding: 40px; border-radius: 12px; max-width: 600px; margin: 0 auto; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
              <div style="font-size: 64px; margin-bottom: 20px;">✅</div>
              <h2 style="color: #10b981; margin-bottom: 20px;">Oferta Aprobada</h2>
              <p style="color: #64748b; font-size: 18px; line-height: 1.6;">
                La oferta ha sido aprobada exitosamente.<br>
                Se ha enviado un email automático al cliente <strong>${datosOferta.clienteNombre}</strong> 
                con los detalles de la oferta.
              </p>
              <div style="background: #dcfce7; padding: 20px; border-radius: 8px; margin: 30px 0;">
                <p style="margin: 5px 0;"><strong>Cliente:</strong> ${datosOferta.clienteNombre}</p>
                <p style="margin: 5px 0;"><strong>Email:</strong> ${datosOferta.clienteEmail}</p>
                <p style="margin: 5px 0;"><strong>Descuento:</strong> ${datosOferta.descuento.nombre}</p>
                <p style="margin: 5px 0;"><strong>Total con descuento:</strong> ${datosOferta.totalConDescuento.toFixed(2)} €</p>
              </div>
              <p style="color: #64748b; font-size: 14px;">
                El cliente recibirá un email con botones para aceptar o rechazar la oferta.
              </p>
              <a href="/automatizacion" style="display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
                📊 Ir al Dashboard de Automatización
              </a>
            </div>
          </body>
        </html>
        `,
        {
          headers: { 'Content-Type': 'text/html' }
        }
      )
      
    } else if (accion === 'rechazar') {
      console.log('❌ Oferta rechazada por el administrador')
      
      // 1. Guardar rechazo en el presupuesto (JSON)
      await guardarRechazoEnPresupuesto(datosOferta.presupuestoId)
      
      // 2. Actualizar estado en archivo
      datosOferta.estado = 'rechazado'
      tokensActualizados.set(token, datosOferta)
      guardarTokens(tokensActualizados) // 💾 Guardar en archivo
      
      return new NextResponse(
        `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Oferta Rechazada</title>
        </head>
          <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background: linear-gradient(135deg, #f87171 0%, #dc2626 100%); min-height: 100vh; margin: 0;">
            <div style="background: white; padding: 40px; border-radius: 12px; max-width: 600px; margin: 0 auto; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
              <div style="font-size: 64px; margin-bottom: 20px;">❌</div>
              <h2 style="color: #dc2626; margin-bottom: 20px;">Oferta Rechazada</h2>
              <p style="color: #64748b; font-size: 18px; line-height: 1.6;">
                Has rechazado la oferta para el presupuesto.<br>
                No se enviará ningún email al cliente.
              </p>
              <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 30px 0;">
                <p style="margin: 5px 0;"><strong>Cliente:</strong> ${datosOferta.clienteNombre}</p>
                <p style="margin: 5px 0;"><strong>Email:</strong> ${datosOferta.clienteEmail}</p>
              </div>
              <p style="color: #64748b; font-size: 14px;">
                La oferta ha sido marcada como rechazada y no se tomará ninguna acción adicional.
              </p>
              <a href="/automatizacion" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
                📊 Ir al Dashboard de Automatización
              </a>
            </div>
          </body>
        </html>
        `,
        {
          headers: { 'Content-Type': 'text/html' }
        }
      )
    }

  } catch (error) {
    console.error('❌ Error procesando aprobación:', error)
    return NextResponse.json(
      { error: 'Error al procesar la solicitud' },
      { status: 500 }
    )
  }

  return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
}

// Función auxiliar para crear token de aprobación
export function crearTokenAprobacion(datos: {
  presupuestoId: string
  clienteEmail: string
  clienteNombre: string
  descuento: any
  totalPresupuesto: number
  totalConDescuento: number
}): string {
  const token = `admin-${Date.now()}-${Math.random().toString(36).substring(7)}`
  
  tokensAprobacion.set(token, {
    ...datos,
    fechaCreacion: new Date().toISOString(),
    estado: 'pendiente'
  })
  guardarTokens(tokensAprobacion) // 💾 Guardar en archivo
  
  // Limpiar tokens viejos (más de 24 horas)
  for (const [key, value] of tokensAprobacion.entries()) {
    const fechaCreacion = new Date(value.fechaCreacion)
    const ahora = new Date()
    const diffHoras = (ahora.getTime() - fechaCreacion.getTime()) / (1000 * 60 * 60)
    
    if (diffHoras > 24) {
      tokensAprobacion.delete(key)
    }
  }
  
  return token
}

