// Servicio de email para notificaciones de comentarios
// Similar al sistema de WordPress

export interface EmailNotificacion {
  to: string
  subject: string
  content: string
  type: 'nuevo_comentario_admin' | 'nuevo_comentario_cliente' | 'respuesta_comentario' | 'solicitud_actualizacion' | 'aprobacion_oferta' | 'oferta_cliente'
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

export interface DatosSolicitudActualizacion {
  presupuestoId: string
  presupuestoNumero: string
  clienteNombre: string
  clienteEmail: string
  fechaCaducidad: string
  enlacePresupuestoAdmin: string
}

export interface DatosOferta {
  presupuestoId: string
  presupuestoNumero: string
  clienteNombre: string
  clienteEmail: string
  totalPresupuesto: number
  descuentoPropuesto: {
    tipo: string
    valor: number
    nombre: string
  }
  totalConDescuento: number
  etiquetas: string[]
  urgencia?: string
  tokenAprobacion: string
  enlaceAprobar: string
  enlaceRechazar: string
}

export class EmailService {
  
  // Email del administrador configurado
  private static readonly EMAIL_ADMIN = 'quimrp2008@yahoo.es'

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
      to: this.EMAIL_ADMIN, // Email del admin configurado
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

  // Email al administrador para aprobar oferta
  static crearEmailAprobacionOferta(datos: DatosOferta): EmailNotificacion {
    const subject = `🎁 Aprobar Oferta - Presupuesto #${datos.presupuestoNumero}`
    
    const urgenciaLabel = datos.urgencia === 'critico' ? '🚨 CRÍTICO' : 
                         datos.urgencia === 'urgente' ? '⚠️ URGENTE' : 
                         datos.urgencia === 'vencido' ? '📞 VENCIDO' : ''
    
    const content = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Aprobar Oferta</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; border-radius: 8px 8px 0 0; text-align: center; }
        .urgencia { background: #dc2626; color: white; padding: 10px; text-align: center; font-weight: bold; }
        .content { background: white; padding: 30px; border: 1px solid #e2e8f0; }
        .info-box { background: #f8fafc; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 4px; }
        .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #64748b; }
        .value { color: #1e293b; font-weight: 500; }
        .descuento-box { background: #dcfce7; padding: 20px; border-left: 4px solid #10b981; margin: 20px 0; border-radius: 4px; }
        .total-box { background: #dbeafe; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .total-original { font-size: 18px; color: #64748b; text-decoration: line-through; }
        .total-descuento { font-size: 32px; color: #10b981; font-weight: bold; margin: 10px 0; }
        .etiquetas { margin: 15px 0; }
        .etiqueta { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 5px 12px; border-radius: 15px; margin: 3px; font-size: 12px; }
        .buttons { text-align: center; margin: 30px 0; }
        .button { display: inline-block; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 10px; font-size: 16px; }
        .button-aprobar { background: #10b981; color: white; }
        .button-aprobar:hover { background: #059669; }
        .button-rechazar { background: #ef4444; color: white; }
        .button-rechazar:hover { background: #dc2626; }
        .footer { background: #64748b; color: white; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; }
        .warning { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        ${datos.urgencia ? `<div class="urgencia">${urgenciaLabel} - Requiere Atención Inmediata</div>` : ''}
        
        <div class="header">
            <h1>🎁 Solicitud de Aprobación de Oferta</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Sistema de Automatización de Descuentos</p>
        </div>
        
        <div class="content">
            <p><strong>Hola Administrador,</strong></p>
            
            <p>El sistema ha detectado una oportunidad para aplicar una oferta automática. Por favor, revisa y aprueba o rechaza esta oferta:</p>
            
            <div class="info-box">
                <h3 style="margin-top: 0; color: #667eea;">📋 Información del Presupuesto</h3>
                <div class="info-row">
                    <span class="label">Presupuesto:</span>
                    <span class="value">#${datos.presupuestoNumero}</span>
                </div>
                <div class="info-row">
                    <span class="label">Cliente:</span>
                    <span class="value">${datos.clienteNombre}</span>
                </div>
                <div class="info-row">
                    <span class="label">Email:</span>
                    <span class="value">${datos.clienteEmail}</span>
                </div>
                <div class="info-row">
                    <span class="label">Total Presupuesto:</span>
                    <span class="value">${datos.totalPresupuesto.toFixed(2)} €</span>
                </div>
            </div>
            
            ${datos.etiquetas.length > 0 ? `
            <div class="etiquetas">
                <strong>🏷️ Etiquetas:</strong><br>
                ${datos.etiquetas.map(et => `<span class="etiqueta">${et}</span>`).join('')}
            </div>
            ` : ''}
            
            <div class="descuento-box">
                <h3 style="margin-top: 0; color: #10b981;">💰 Descuento Propuesto</h3>
                <div class="info-row">
                    <span class="label">Nombre:</span>
                    <span class="value">${datos.descuentoPropuesto.nombre}</span>
                </div>
                <div class="info-row">
                    <span class="label">Tipo:</span>
                    <span class="value">${datos.descuentoPropuesto.tipo === 'porcentaje' ? `${datos.descuentoPropuesto.valor}%` : `${datos.descuentoPropuesto.valor}€`}</span>
                </div>
            </div>
            
            <div class="total-box">
                <div class="total-original">Total Original: ${datos.totalPresupuesto.toFixed(2)} €</div>
                <div class="total-descuento">${datos.totalConDescuento.toFixed(2)} €</div>
                <div style="color: #10b981; font-weight: bold;">
                    Ahorro: ${(datos.totalPresupuesto - datos.totalConDescuento).toFixed(2)} €
                </div>
            </div>
            
            <div class="warning">
                <strong>⏰ Acción Requerida:</strong><br>
                Si apruebas esta oferta, se enviará automáticamente un email al cliente con los botones para activar la oferta. El cliente podrá aceptar o rechazar.
            </div>
            
            <div class="buttons">
                <a href="${datos.enlaceAprobar}" class="button button-aprobar">
                    ✅ Aprobar y Enviar al Cliente
                </a>
                <br>
                <a href="${datos.enlaceRechazar}" class="button button-rechazar">
                    ❌ Rechazar Oferta
                </a>
            </div>
            
            <p style="text-align: center; color: #64748b; font-size: 14px; margin-top: 30px;">
                <em>💡 Tip: Las ofertas aprobadas generan mayor tasa de conversión. Revisa la información del cliente antes de decidir.</em>
            </p>
        </div>
        
        <div class="footer">
            Sistema de Automatización de Descuentos<br>
            Este email fue enviado automáticamente. No responder a este email.
        </div>
    </div>
</body>
</html>
    `.trim()

    return {
      to: this.EMAIL_ADMIN,
      subject,
      content,
      type: 'aprobacion_oferta'
    }
  }

  // Nueva función para notificar solicitud de actualización
  static async notificarSolicitudActualizacion(datos: DatosSolicitudActualizacion): Promise<EmailNotificacion> {
    const email: EmailNotificacion = {
      to: this.EMAIL_ADMIN,
      subject: `🔄 Solicitud de Actualización - Presupuesto #${datos.presupuestoNumero}`,
      content: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #dc3545; margin: 0;">⚠️ Solicitud de Actualización de Presupuesto</h2>
          </div>
          
          <div style="background-color: white; padding: 20px; border: 1px solid #dee2e6; border-radius: 8px;">
            <h3 style="color: #495057;">Detalles del Presupuesto:</h3>
            <ul style="color: #6c757d; line-height: 1.6;">
              <li><strong>Número de Presupuesto:</strong> #${datos.presupuestoNumero}</li>
              <li><strong>Cliente:</strong> ${datos.clienteNombre}</li>
              <li><strong>Email del Cliente:</strong> ${datos.clienteEmail}</li>
              <li><strong>Fecha de Caducidad:</strong> ${datos.fechaCaducidad}</li>
              <li><strong>ID del Presupuesto:</strong> ${datos.presupuestoId}</li>
            </ul>
            
            <div style="margin: 20px 0; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
              <p style="margin: 0; color: #856404;">
                <strong>📋 Acción Requerida:</strong><br>
                El cliente ha solicitado una actualización de este presupuesto caducado. 
                Revisa y actualiza los precios si es necesario.
              </p>
            </div>
            
            <div style="text-align: center; margin: 25px 0;">
              <a href="${datos.enlacePresupuestoAdmin}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                🔗 Ver Presupuesto en el Panel de Administración
              </a>
            </div>
            
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #dee2e6; color: #6c757d; font-size: 14px;">
              <p><strong>Fecha de Solicitud:</strong> ${new Date().toLocaleString('es-ES')}</p>
              <p>Este email se envió automáticamente desde el sistema de presupuestos.</p>
            </div>
          </div>
        </div>
      `,
      type: 'solicitud_actualizacion'
    }

    // Simular envío (aquí integrarías con tu servicio de email real)
    console.log('📧 EMAIL DE SOLICITUD DE ACTUALIZACIÓN:', {
      to: email.to,
      subject: email.subject,
      presupuesto: datos.presupuestoNumero,
      cliente: datos.clienteNombre
    })

    return email
  }

  // Función principal para enviar email (con Nodemailer)
  static async enviarEmail(notificacion: EmailNotificacion): Promise<boolean> {
    try {
      console.log('📧 Enviando email:', {
        to: notificacion.to,
        subject: notificacion.subject,
        type: notificacion.type
      })

      // Importar nodemailer de forma dinámica
      const nodemailer = await import('nodemailer')
      
      // Configurar transporter con credenciales de Yahoo
      const transporter = nodemailer.default.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false, // true para 465, false para otros puertos
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })

      // Enviar email
      const info = await transporter.sendMail({
        from: `"Sistema de Presupuestos" <${process.env.SMTP_FROM}>`,
        to: notificacion.to,
        subject: notificacion.subject,
        html: notificacion.content,
      })
      
      console.log('✅ Email enviado exitosamente:', info.messageId)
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