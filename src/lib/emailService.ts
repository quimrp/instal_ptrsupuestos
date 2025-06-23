// Servicio de email para notificaciones de comentarios
// Similar al sistema de WordPress

export interface EmailNotificacion {
  to: string
  subject: string
  content: string
  type: 'nuevo_comentario_admin' | 'nuevo_comentario_cliente' | 'respuesta_comentario'
}

export interface DatosComentario {
  autorNombre: string
  autorEmail?: string
  contenido: string
  presupuestoId: string
  presupuestoNumero: string
  clienteNombre: string
  fechaCreacion: string
  enlacePresupuesto: string
}

export class EmailService {
  
  // Plantilla para notificar al admin de nuevo comentario de cliente
  static crearEmailNuevoComentarioAdmin(datos: DatosComentario): EmailNotificacion {
    const subject = `[Presupuestos] Nuevo comentario de ${datos.autorNombre}`
    
    const content = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Nuevo comentario</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
        .comment { background: white; padding: 15px; border-left: 4px solid #10b981; margin: 15px 0; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
        .footer { background: #64748b; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💬 Nuevo comentario recibido</h1>
        </div>
        
        <div class="content">
            <p><strong>Hola Administrador,</strong></p>
            
            <p>Has recibido un nuevo comentario en el presupuesto <strong>#${datos.presupuestoNumero}</strong>:</p>
            
            <div class="comment">
                <p><strong>Cliente:</strong> ${datos.clienteNombre}</p>
                <p><strong>De:</strong> ${datos.autorNombre}</p>
                <p><strong>Fecha:</strong> ${new Date(datos.fechaCreacion).toLocaleString('es-ES')}</p>
                <hr>
                <p><strong>Comentario:</strong></p>
                <p>${datos.contenido}</p>
            </div>
            
            <p>Para responder al comentario, accede al presupuesto:</p>
            
            <a href="${datos.enlacePresupuesto}" class="button">👁️ Ver y Responder</a>
            
            <p><em>💡 Tip: Es importante responder pronto para mantener una buena comunicación con el cliente.</em></p>
        </div>
        
        <div class="footer">
            Sistema de Gestión de Presupuestos<br>
            Este email fue enviado automáticamente. No responder a este email.
        </div>
    </div>
</body>
</html>
    `.trim()

    return {
      to: 'admin@presupuestos.com', // Email del admin
      subject,
      content,
      type: 'nuevo_comentario_admin'
    }
  }

  // Plantilla para notificar al cliente de nueva respuesta del admin
  static crearEmailRespuestaCliente(datos: DatosComentario): EmailNotificacion {
    const subject = `[Presupuestos] Nueva respuesta a tu comentario`
    
    const content = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Nueva respuesta</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f0fdf4; padding: 20px; border: 1px solid #bbf7d0; }
        .response { background: white; padding: 15px; border-left: 4px solid #2563eb; margin: 15px 0; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
        .footer { background: #64748b; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Nueva respuesta a tu comentario</h1>
        </div>
        
        <div class="content">
            <p><strong>Hola ${datos.clienteNombre},</strong></p>
            
            <p>Hemos respondido a tu comentario en el presupuesto <strong>#${datos.presupuestoNumero}</strong>:</p>
            
            <div class="response">
                <p><strong>Respuesta de nuestro equipo:</strong></p>
                <p>${datos.contenido}</p>
                <hr>
                <p><em>Respondido el ${new Date(datos.fechaCreacion).toLocaleString('es-ES')}</em></p>
            </div>
            
            <p>Puedes ver la respuesta completa y continuar la conversación:</p>
            
            <a href="${datos.enlacePresupuesto}" class="button">👁️ Ver Respuesta</a>
            
            <p><em>💬 Si tienes más preguntas, no dudes en responder. Estamos aquí para ayudarte.</em></p>
        </div>
        
        <div class="footer">
            Sistema de Gestión de Presupuestos<br>
            Este email fue enviado automáticamente. Puedes responder directamente en la plataforma.
        </div>
    </div>
</body>
</html>
    `.trim()

    return {
      to: datos.autorEmail || '',
      subject,
      content,
      type: 'respuesta_comentario'
    }
  }

  // Función principal para enviar email (simulada por ahora)
  static async enviarEmail(notificacion: EmailNotificacion): Promise<boolean> {
    try {
      console.log('📧 Enviando email:', {
        to: notificacion.to,
        subject: notificacion.subject,
        type: notificacion.type
      })

      // AQUÍ SE INTEGRARÍA CON UN SERVICIO REAL DE EMAIL
      // Ejemplos: SendGrid, Mailgun, Amazon SES, Nodemailer con SMTP
      
      // Por ahora solo simulamos el envío
      await new Promise(resolve => setTimeout(resolve, 500))
      
      console.log('✅ Email enviado exitosamente')
      return true
      
    } catch (error) {
      console.error('❌ Error al enviar email:', error)
      return false
    }
  }

  // Configuración de integración con servicios reales
  static configurarServicioEmail() {
    // TODO: Implementar configuración real
    // 
    // Para SendGrid:
    // import sgMail from '@sendgrid/mail'
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY)
    //
    // Para Nodemailer:
    // import nodemailer from 'nodemailer'
    // const transporter = nodemailer.createTransporter({...})
    //
    // Para Amazon SES:
    // import AWS from 'aws-sdk'
    // const ses = new AWS.SES({...})
  }
}

// Funciones auxiliares para extraer datos de comentarios
export function extraerDatosComentario(
  comentario: any, 
  presupuesto: any
): DatosComentario {
  return {
    autorNombre: comentario.autor.nombre,
    autorEmail: comentario.autor.email,
    contenido: comentario.contenido,
    presupuestoId: comentario.presupuestoId,
    presupuestoNumero: presupuesto?.numero ? `${presupuesto.numero}/${presupuesto.version || 1}` : 'Sin número',
    clienteNombre: presupuesto?.datosCliente?.nombre || presupuesto?.cliente || 'Cliente',
    fechaCreacion: comentario.fechaCreacion,
    enlacePresupuesto: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/p/${comentario.presupuestoId}`
  }
} 