import { NextRequest, NextResponse } from 'next/server'
import { automatizacionService } from '@/services/automatizacionService'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')
  const accion = searchParams.get('accion') as 'aceptar' | 'rechazar' | 'no_interesa' | null
  
  if (!token || !accion) {
    return new Response('Parámetros requeridos: token y accion', { status: 400 })
  }
  
  // Validar que accion sea un valor válido
  if (accion !== 'aceptar' && accion !== 'rechazar' && accion !== 'no_interesa') {
    return new Response('Acción inválida. Debe ser: aceptar, rechazar o no_interesa', { status: 400 })
  }
  
  try {
    // Procesar respuesta del cliente
    const resultado = await automatizacionService.procesarRespuestaCliente(token, accion)
    
    if (resultado.success) {
      // Mostrar página de confirmación al cliente
      return new Response(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Respuesta Procesada</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              text-align: center; 
              padding: 50px; 
              background: #f8f9fa;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background: white;
              padding: 40px;
              border-radius: 10px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .success { color: #28a745; }
            .info { color: #17a2b8; }
            .btn {
              display: inline-block;
              padding: 10px 20px;
              background: #007bff;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2 class="${accion === 'aceptar' ? 'success' : 'info'}">
              ${accion === 'aceptar' ? '✅ Oferta Activada' : 
                accion === 'rechazar' ? '❌ Respuesta Registrada' : 
                '🚫 No Interesado'}
            </h2>
            <p>${resultado.mensaje}</p>
            <a href="/" class="btn">Volver al inicio</a>
          </div>
        </body>
        </html>
      `, {
        headers: { 'Content-Type': 'text/html' }
      })
    }
    
    return new Response('Error procesando la solicitud', { status: 400 })
    
  } catch (error) {
    console.error('❌ Error procesando respuesta:', error)
    return new Response('Error interno del servidor', { status: 500 })
  }
}
