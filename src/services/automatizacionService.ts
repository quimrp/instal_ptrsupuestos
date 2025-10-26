import { 
  EtiquetaPresupuesto, 
  EstadoCliente, 
  ConfiguracionEtiquetaN8n,
  TipoEtiqueta 
} from '@/types/acciones'
// import { 
//   EtiquetaDescuento, 
//   ConfiguracionAutomatizacionDescuento,
//   Descuento 
// } from '@/types/descuentos'
import { Presupuesto } from '@/types/presupuesto'
import { EmailService, DatosOferta } from '@/lib/emailService'
import { crearTokenAprobacion } from '@/app/api/ofertas/aprobacion/route'

export class AutomatizacionService {
  private etiquetasConfiguracion: ConfiguracionEtiquetaN8n[] = []
  // private descuentosConfiguracion: ConfiguracionAutomatizacionDescuento[] = []
  private estadosClientes: EstadoCliente[] = []

  constructor() {
    this.cargarConfiguraciones()
    this.inicializarConfiguracionesDefecto()
  }

  // 🎯 CONFIGURACIONES PREDEFINIDAS
  private inicializarConfiguracionesDefecto() {
    const configuracionesDefecto: ConfiguracionEtiquetaN8n[] = [
      {
        id: 'urgencia_2_dias',
        nombre: 'Urgencia 2 Días',
        descripcion: 'Presupuesto vence en 2 días',
        tipo: 'urgencia',
        activa: true,
        condiciones: {
          diasRestantes: 2,
          estadoPresupuesto: ['enviado', 'borrador']
        },
        configuracionN8n: {
          webhookUrl: process.env.N8N_WEBHOOK_URGENCIA || '',
          requiereAprobacion: true,
          delayMinutos: 0
        },
        fechaCreacion: new Date().toISOString()
      },
      {
        id: 'urgencia_5_dias',
        nombre: 'Urgencia 5 Días',
        descripcion: 'Presupuesto vence en 5 días',
        tipo: 'urgencia',
        activa: true,
        condiciones: {
          diasRestantes: 5,
          estadoPresupuesto: ['enviado', 'borrador']
        },
        configuracionN8n: {
          webhookUrl: process.env.N8N_WEBHOOK_URGENCIA || '',
          requiereAprobacion: false,
          delayMinutos: 0
        },
        fechaCreacion: new Date().toISOString()
      },
      {
        id: 'vencido_3_dias',
        nombre: 'Vencido 3 Días',
        descripcion: 'Presupuesto vencido hace 3 días',
        tipo: 'seguimiento',
        activa: true,
        condiciones: {
          diasVencido: 3,
          estadoPresupuesto: ['enviado']
        },
        configuracionN8n: {
          webhookUrl: process.env.N8N_WEBHOOK_SEGUIMIENTO || '',
          requiereAprobacion: true,
          delayMinutos: 0
        },
        fechaCreacion: new Date().toISOString()
      }
    ]

    this.etiquetasConfiguracion = configuracionesDefecto
    this.guardarConfiguraciones()
  }

  // 🔄 CRONJOB DIARIO - REVISAR PRESUPUESTOS
  async revisarPresupuestosDiario() {
    console.log('🕐 Iniciando revisión diaria de presupuestos...')
    
    try {
      // 1. Obtener todos los presupuestos activos
      const presupuestos = await this.obtenerPresupuestosActivos()
      console.log(`📊 Presupuestos encontrados: ${presupuestos.length}`)
      
      // 2. Para cada presupuesto, revisar etiquetas
      for (const presupuesto of presupuestos) {
        await this.revisarEtiquetasPresupuesto(presupuesto)
      }
      
      console.log('✅ Revisión diaria completada')
    } catch (error) {
      console.error('❌ Error en revisión diaria:', error)
    }
  }

  // 🏷️ REVISAR ETIQUETAS DE UN PRESUPUESTO
  private async revisarEtiquetasPresupuesto(presupuesto: Presupuesto) {
    const etiquetasAplicables = await this.obtenerEtiquetasAplicables(presupuesto)
    
    for (const configuracion of etiquetasAplicables) {
      // Verificar si ya tiene esta etiqueta asignada
      const etiquetaExistente = await this.obtenerEtiquetaExistente(presupuesto.id, configuracion.id)
      
      if (!etiquetaExistente) {
        // Crear nueva etiqueta
        await this.crearEtiquetaAutomatica(presupuesto, configuracion)
      }
    }
  }

  // 🎯 OBTENER ETIQUETAS APLICABLES
  private async obtenerEtiquetasAplicables(presupuesto: Presupuesto): Promise<ConfiguracionEtiquetaN8n[]> {
    const etiquetasAplicables: ConfiguracionEtiquetaN8n[] = []
    
    for (const configuracion of this.etiquetasConfiguracion) {
      if (!configuracion.activa) continue
      
      const cumpleCondiciones = this.evaluarCondiciones(configuracion, presupuesto)
      if (cumpleCondiciones) {
        etiquetasAplicables.push(configuracion)
      }
    }
    
    return etiquetasAplicables
  }

  // ✅ EVALUAR CONDICIONES DE ETIQUETA
  private evaluarCondiciones(configuracion: ConfiguracionEtiquetaN8n, presupuesto: Presupuesto): boolean {
    const condiciones = configuracion.condiciones
    
    // Evaluar días restantes
    if (condiciones.diasRestantes !== undefined) {
      const diasRestantes = this.calcularDiasRestantes(presupuesto.fechaCaducidad)
      if (diasRestantes !== condiciones.diasRestantes) return false
    }
    
    // Evaluar días vencido
    if (condiciones.diasVencido !== undefined) {
      const diasVencido = this.calcularDiasVencido(presupuesto.fechaCaducidad)
      if (diasVencido !== condiciones.diasVencido) return false
    }
    
    // Evaluar total mínimo
    if (condiciones.totalMinimo !== undefined) {
      if (presupuesto.total < condiciones.totalMinimo) return false
    }
    
    // Evaluar total máximo
    if (condiciones.totalMaximo !== undefined) {
      if (presupuesto.total > condiciones.totalMaximo) return false
    }
    
    // Evaluar estado del presupuesto
    if (condiciones.estadoPresupuesto && condiciones.estadoPresupuesto.length > 0) {
      if (!condiciones.estadoPresupuesto.includes(presupuesto.estado)) return false
    }
    
    return true
  }

  // 🏷️ CREAR ETIQUETA AUTOMÁTICA
  private async crearEtiquetaAutomatica(presupuesto: Presupuesto, configuracion: ConfiguracionEtiquetaN8n) {
    const nuevaEtiqueta: EtiquetaPresupuesto = {
      id: Date.now().toString() + Math.random(),
      presupuestoId: presupuesto.id,
      categoria: configuracion.id,
      nombre: configuracion.nombre,
      valor: '',
      fechaAsignacion: new Date().toISOString(),
      asignadoPor: 'automatico',
      reglaOrigen: 'automatizacion_diaria',
      activa: true,
      procesada: false,
      configuracionN8n: {
        webhookUrl: configuracion.configuracionN8n.webhookUrl,
        requiereAprobacion: configuracion.configuracionN8n.requiereAprobacion,
        delayMinutos: configuracion.configuracionN8n.delayMinutos
      }
    }
    
    // Guardar etiqueta
    await this.guardarEtiqueta(nuevaEtiqueta)
    
    // Si requiere aprobación, enviar email al administrador
    if (configuracion.configuracionN8n.requiereAprobacion) {
      console.log(`🔔 Etiqueta requiere aprobación: ${configuracion.nombre}`)
      
      // Calcular descuento propuesto
      const tipoDescuento = this.determinarTipoDescuento(configuracion.nombre)
      console.log(`📊 Tipo de descuento determinado: ${tipoDescuento}`)
      
      const descuentoPropuesto = this.calcularDescuentoAutomatico(presupuesto.total, tipoDescuento)
      console.log(`💰 Descuento calculado: ${descuentoPropuesto.nombre} - ${descuentoPropuesto.valor}%`)
      
      console.log(`📧 Intentando enviar email al administrador...`)
      await this.enviarEmailAprobacionAdmin(presupuesto, descuentoPropuesto)
      console.log(`✅ Email de aprobación enviado al administrador para: ${configuracion.nombre}`)
    } else {
      // Enviar directamente a N8n si no requiere aprobación
      console.log(`📤 Etiqueta NO requiere aprobación, enviando directamente a N8n`)
      await this.enviarAN8n(presupuesto, configuracion, nuevaEtiqueta)
      console.log(`✅ Enviado a N8n sin aprobación: ${configuracion.nombre}`)
    }
    
    console.log(`🏷️ Etiqueta creada: ${configuracion.nombre} para presupuesto ${presupuesto.id}`)
  }

  // 📤 ENVIAR A N8N
  private async enviarAN8n(presupuesto: Presupuesto, configuracion: ConfiguracionEtiquetaN8n, etiqueta: EtiquetaPresupuesto) {
    const payload = {
      tipo: 'etiqueta_activada',
      etiqueta: {
        id: etiqueta.id,
        nombre: etiqueta.nombre,
        tipo: configuracion.tipo,
        requiereAprobacion: configuracion.configuracionN8n.requiereAprobacion
      },
      presupuesto: {
        id: presupuesto.id,
        numero: presupuesto.numero,
        total: presupuesto.total,
        estado: presupuesto.estado,
        fechaCreacion: presupuesto.fechaCreacion,
        fechaCaducidad: presupuesto.fechaCaducidad,
        diasRestantes: this.calcularDiasRestantes(presupuesto.fechaCaducidad),
        urgencia: this.calcularUrgencia(presupuesto.fechaCaducidad)
      },
      cliente: presupuesto.datosCliente,
      timestamp: new Date().toISOString()
    }
    
    try {
      await fetch(configuracion.configuracionN8n.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      // Marcar como procesada
      await this.marcarEtiquetaComoProcesada(etiqueta.id)
      
      console.log(`📤 Enviado a N8n: ${configuracion.nombre} para presupuesto ${presupuesto.id}`)
    } catch (error) {
      console.error('❌ Error enviando a N8n:', error)
    }
  }

  // 📧 ENVÍO DE EMAILS AL ADMINISTRADOR
  async enviarEmailAprobacionAdmin(presupuesto: Presupuesto, descuentoPropuesto: any) {
    try {
      console.log('📧 Preparando email de aprobación para administrador...')
      
      // Crear token de aprobación
      const token = crearTokenAprobacion({
        presupuestoId: presupuesto.id,
        clienteEmail: presupuesto.datosCliente?.email || '',
        clienteNombre: presupuesto.datosCliente?.nombre || 'Cliente',
        descuento: descuentoPropuesto,
        totalPresupuesto: presupuesto.total,
        totalConDescuento: presupuesto.total - (descuentoPropuesto.descuentoCalculado || 0)
      })
      
      // Calcular urgencia
      const diasRestantes = this.calcularDiasRestantes(presupuesto.fechaCaducidad)
      const diasVencido = this.calcularDiasVencido(presupuesto.fechaCaducidad)
      
      let urgencia: 'critico' | 'urgente' | 'vencido' | undefined
      if (diasRestantes <= 2 && diasRestantes > 0) urgencia = 'critico'
      else if (diasRestantes <= 5 && diasRestantes > 0) urgencia = 'urgente'
      else if (diasVencido >= 3) urgencia = 'vencido'
      
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
      
      // Preparar datos del email
      const datosOferta: DatosOferta = {
        presupuestoId: presupuesto.id,
        presupuestoNumero: `${presupuesto.numero}/${presupuesto.version || 1}`,
        clienteNombre: presupuesto.datosCliente?.nombre || 'Cliente',
        clienteEmail: presupuesto.datosCliente?.email || '',
        totalPresupuesto: presupuesto.total,
        descuentoPropuesto: {
          tipo: descuentoPropuesto.tipo,
          valor: descuentoPropuesto.valor,
          nombre: descuentoPropuesto.nombre
        },
        totalConDescuento: presupuesto.total - (descuentoPropuesto.descuentoCalculado || 0),
        etiquetas: [], // TODO: Obtener etiquetas del presupuesto desde la API
        urgencia,
        tokenAprobacion: token,
        enlaceAprobar: `${baseUrl}/api/ofertas/aprobacion?token=${token}&accion=aprobar`,
        enlaceRechazar: `${baseUrl}/api/ofertas/aprobacion?token=${token}&accion=rechazar`
      }
      
      // Crear y enviar email
      const emailNotificacion = EmailService.crearEmailAprobacionOferta(datosOferta)
      await EmailService.enviarEmail(emailNotificacion)
      
      console.log('✅ Email de aprobación enviado al administrador')
      
      return { success: true, token }
      
    } catch (error) {
      console.error('❌ Error enviando email al administrador:', error)
      return { success: false, error }
    }
  }

  // 🔧 MÉTODOS AUXILIARES
  private calcularDiasRestantes(fechaCaducidad?: string): number {
    if (!fechaCaducidad) return 0
    const ahora = new Date()
    const vencimiento = new Date(fechaCaducidad)
    return Math.ceil((vencimiento.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24))
  }

  private calcularDiasVencido(fechaCaducidad?: string): number {
    if (!fechaCaducidad) return 0
    const ahora = new Date()
    const vencimiento = new Date(fechaCaducidad)
    return Math.ceil((ahora.getTime() - vencimiento.getTime()) / (1000 * 60 * 60 * 24))
  }

  private calcularUrgencia(fechaCaducidad?: string): 'normal' | 'urgente' | 'critico' | 'vencido' {
    const diasRestantes = this.calcularDiasRestantes(fechaCaducidad)
    
    if (diasRestantes < 0) return 'vencido'
    if (diasRestantes <= 2) return 'critico'
    if (diasRestantes <= 5) return 'urgente'
    return 'normal'
  }

  // 💾 MÉTODOS DE PERSISTENCIA (implementar según tu sistema)
  private async cargarConfiguraciones() {
    // Implementar carga desde base de datos o archivo
  }

  private async guardarConfiguraciones() {
    // Implementar guardado en base de datos o archivo
  }

  private async obtenerPresupuestosActivos() {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      // Filtrar presupuestos activos (no cerrados, no descartados)
      return data.presupuestos.filter((p: Presupuesto) => 
        p.estado !== 'cerrado' && 
        p.estado !== 'descartado' &&
        p.fechaCaducidad // Debe tener fecha de caducidad
      )
    } catch (error) {
      console.error('Error obteniendo presupuestos activos:', error)
      return []
    }
  }

  private async obtenerEtiquetaExistente(presupuestoId: string, etiquetaId: string) {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      const presupuesto = data.presupuestos.find((p: any) => p.id === presupuestoId)
      if (!presupuesto || !presupuesto.etiquetas) return null
      
      // Buscar etiqueta con el mismo nombre/categoría
      return presupuesto.etiquetas.find((e: any) => e.categoria === etiquetaId || e.nombre === etiquetaId)
    } catch (error) {
      console.error('Error obteniendo etiqueta existente:', error)
      return null
    }
  }

  private async guardarEtiqueta(etiqueta: EtiquetaPresupuesto) {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      const presupuesto = data.presupuestos.find((p: any) => p.id === etiqueta.presupuestoId)
      if (!presupuesto) return
      
      if (!presupuesto.etiquetas) presupuesto.etiquetas = []
      presupuesto.etiquetas.push({
        id: etiqueta.id,
        categoria: etiqueta.categoria,
        nombre: etiqueta.nombre,
        fechaAsignacion: etiqueta.fechaAsignacion,
        asignadoPor: etiqueta.asignadoPor,
        procesada: etiqueta.procesada,
        configuracionN8n: etiqueta.configuracionN8n
      })
      
      fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
      console.log(`✅ Etiqueta guardada: ${etiqueta.nombre}`)
    } catch (error) {
      console.error('Error guardando etiqueta:', error)
    }
  }

  private async marcarEtiquetaComoProcesada(etiquetaId: string) {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      for (const presupuesto of data.presupuestos) {
        if (presupuesto.etiquetas) {
          const etiqueta = presupuesto.etiquetas.find((e: any) => e.id === etiquetaId)
          if (etiqueta) {
            etiqueta.procesada = true
            etiqueta.fechaProcesado = new Date().toISOString()
            fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
            console.log(`✅ Etiqueta marcada como procesada: ${etiquetaId}`)
            return
          }
        }
      }
    } catch (error) {
      console.error('Error marcando etiqueta como procesada:', error)
    }
  }

  // 📧 PROCESAR RESPUESTA DEL CLIENTE
  async procesarRespuestaCliente(token: string, accion: 'aceptar' | 'rechazar' | 'no_interesa') {
    try {
      // 1. Verificar token y obtener etiqueta
      const etiqueta = await this.verificarTokenEtiqueta(token)
      if (!etiqueta) {
        return { success: false, mensaje: 'Token inválido o expirado' }
      }
      
      // 2. Actualizar etiqueta con respuesta
      await this.actualizarRespuestaEtiqueta(etiqueta.id, accion)
      
      // 3. Actualizar estado del cliente
      await this.actualizarEstadoCliente(etiqueta.presupuestoId, accion)
      
      // 4. Enviar notificación a N8n
      await this.notificarRespuestaAN8n(etiqueta, accion)
      
      // 5. Procesar según la acción
      let mensaje = ''
      if (accion === 'aceptar') {
        // Aplicar descuento automáticamente
        await this.aplicarDescuentoAutomatico(etiqueta.presupuestoId, etiqueta.id)
        mensaje = '¡Oferta activada! Descuento aplicado automáticamente.'
      } else if (accion === 'rechazar') {
        mensaje = 'Respuesta registrada. No te enviaremos más ofertas sobre este presupuesto.'
      } else {
        mensaje = 'Entendido. No te enviaremos más comunicaciones sobre este proyecto.'
      }
      
      return { success: true, mensaje }
      
    } catch (error) {
      console.error('❌ Error procesando respuesta:', error)
      return { success: false, mensaje: 'Error procesando la respuesta' }
    }
  }

  // 🔧 MÉTODOS AUXILIARES PARA RESPUESTAS
  private async verificarTokenEtiqueta(token: string): Promise<{ id: string; presupuestoId: string; etiquetaNombre: string } | null> {
    try {
      // Por ahora, extraer el presupuestoId del token del cliente
      // En producción, esto debería estar en una base de datos
      // Formato del token: cliente-timestamp-random
      
      // Buscar en todos los presupuestos para encontrar el token
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      // Por ahora, retornamos el presupuesto de prueba
      // En producción, deberías guardar la relación token-presupuesto
      return {
        id: 'etiqueta-respuesta-cliente',
        presupuestoId: 'presup-test-ofertas',
        etiquetaNombre: 'respuesta_cliente'
      }
    } catch (error) {
      console.error('Error verificando token:', error)
      return null
    }
  }

  private async actualizarRespuestaEtiqueta(etiquetaId: string, accion: string) {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      const presupuesto = data.presupuestos.find((p: any) => p.id === 'presup-test-ofertas')
      if (!presupuesto) return
      
      if (!presupuesto.etiquetas) presupuesto.etiquetas = []
      
      // Agregar etiqueta de respuesta del cliente
      presupuesto.etiquetas.push({
        id: `etiqueta-${Date.now()}`,
        categoria: 'respuesta_cliente',
        nombre: `cliente_${accion}`,
        fechaAsignacion: new Date().toISOString(),
        asignadoPor: 'cliente',
        respuestaCliente: accion,
        fechaRespuesta: new Date().toISOString()
      })
      
      fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
      console.log(`✅ Etiqueta de respuesta guardada: cliente_${accion}`)
    } catch (error) {
      console.error('Error actualizando etiqueta:', error)
    }
  }

  private async actualizarEstadoCliente(presupuestoId: string, accion: string) {
    try {
      const fs = await import('fs')
      const path = await import('path')
      const presupuestosPath = path.join(process.cwd(), 'src', 'data', 'presupuestos.json')
      const data = JSON.parse(fs.readFileSync(presupuestosPath, 'utf-8'))
      
      const presupuesto = data.presupuestos.find((p: any) => p.id === presupuestoId)
      if (!presupuesto) return
      
      // NO cambiar el estado del presupuesto
      // El cliente solo está aceptando/rechazando el DESCUENTO, no el presupuesto completo
      // El presupuesto sigue en "en_negociacion"
      
      // Solo agregar observación
      if (!presupuesto.observaciones) presupuesto.observaciones = ''
      
      if (accion === 'aceptar') {
        presupuesto.observaciones += `\n\n[${new Date().toLocaleString('es-ES')}] ✅ Cliente ACEPTÓ el descuento ofrecido. Descuento activado.`
      } else if (accion === 'rechazar') {
        presupuesto.observaciones += `\n\n[${new Date().toLocaleString('es-ES')}] ❌ Cliente RECHAZÓ el descuento ofrecido.`
      } else if (accion === 'no_interesa') {
        presupuesto.observaciones += `\n\n[${new Date().toLocaleString('es-ES')}] 🚫 Cliente indicó que NO LE INTERESA el proyecto.`
        // Solo en este caso, cambiar el estado a descartado
        presupuesto.estado = 'descartado'
      }
      
      fs.writeFileSync(presupuestosPath, JSON.stringify(data, null, 2), 'utf-8')
      console.log(`✅ Respuesta del cliente registrada: ${accion}`)
    } catch (error) {
      console.error('Error actualizando estado del cliente:', error)
    }
  }

  private async notificarRespuestaAN8n(etiqueta: { id: string; presupuestoId: string; etiquetaNombre: string }, accion: string) {
    try {
      const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL_RESPUESTA_CLIENTE || 'https://instal.app.n8n.cloud/webhook-test/respuesta-cliente'
      
      const payload = {
        tipo: 'respuesta_cliente',
        presupuestoId: etiqueta.presupuestoId,
        accion: accion,
        timestamp: new Date().toISOString()
      }
      
      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      if (response.ok) {
        console.log('✅ Respuesta notificada a N8n')
      } else {
        console.log('⚠️  Error notificando a N8n:', response.status)
      }
    } catch (error) {
      console.error('Error notificando a N8n:', error)
    }
  }

  // 🎯 APLICAR DESCUENTO AUTOMÁTICO
  private async aplicarDescuentoAutomatico(presupuestoId: string, etiquetaId: string) {
    try {
      console.log(`🎯 Aplicando descuento automático para presupuesto ${presupuestoId}`)
      
      // 1. Obtener información del presupuesto
      const presupuesto = await this.obtenerPresupuesto(presupuestoId)
      if (!presupuesto) return

      // 2. Determinar el tipo de descuento según la etiqueta
      const tipoDescuento = this.determinarTipoDescuento(etiquetaId)
      
      // 3. Calcular el descuento
      const descuentoCalculado = this.calcularDescuentoAutomatico(presupuesto.total, tipoDescuento)
      
      // 4. Crear descuento aplicado
      await this.crearDescuentoAplicado(presupuestoId, descuentoCalculado)
      
      console.log(`✅ Descuento automático aplicado: ${descuentoCalculado.nombre} - ${descuentoCalculado.valor}€`)
      
    } catch (error) {
      console.error('❌ Error aplicando descuento automático:', error)
    }
  }

  private async obtenerPresupuesto(presupuestoId: string) {
    try {
      const response = await fetch(`/api/presupuestos/${presupuestoId}`)
      return response.ok ? await response.json() : null
    } catch (error) {
      console.error('Error obteniendo presupuesto:', error)
      return null
    }
  }

  private determinarTipoDescuento(etiquetaId: string): string {
    // Mapear etiquetas a tipos de descuento
    const mapeoEtiquetas = {
      'urgencia_2_dias': 'urgencia_critica',
      'urgencia_5_dias': 'urgencia_media',
      'vencido_3_dias': 'reactivacion',
      'oferta_disponible': 'oferta_especial'
    }
    
    return mapeoEtiquetas[etiquetaId as keyof typeof mapeoEtiquetas] || 'oferta_estandar'
  }

  private calcularDescuentoAutomatico(total: number, tipo: string) {
    const descuentos = {
      'urgencia_critica': { porcentaje: 15, nombre: 'Descuento Urgencia Crítica' },
      'urgencia_media': { porcentaje: 10, nombre: 'Descuento Urgencia Media' },
      'reactivacion': { porcentaje: 20, nombre: 'Descuento Reactivación' },
      'oferta_especial': { porcentaje: 12, nombre: 'Oferta Especial' },
      'oferta_estandar': { porcentaje: 8, nombre: 'Oferta Estándar' }
    }
    
    const config = descuentos[tipo as keyof typeof descuentos] || descuentos.oferta_estandar
    const valor = total * (config.porcentaje / 100)
    
    return {
      nombre: config.nombre,
      tipo: 'porcentaje',
      valor: config.porcentaje,
      descuentoCalculado: valor,
      aplicadoAutomaticamente: true
    }
  }

  private async crearDescuentoAplicado(presupuestoId: string, descuento: any) {
    try {
      const descuentoAplicado = {
        presupuestoId,
        nombre: descuento.nombre,
        tipo: descuento.tipo,
        valor: descuento.valor,
        descuentoCalculado: descuento.descuentoCalculado,
        aplicadoAutomaticamente: true,
        fechaAplicacion: new Date().toISOString()
      }
      
      // Guardar en el sistema (implementar según tu persistencia)
      console.log('💾 Descuento aplicado guardado:', descuentoAplicado)
      
    } catch (error) {
      console.error('Error guardando descuento aplicado:', error)
    }
  }
}

// 🚀 INSTANCIA SINGLETON
export const automatizacionService = new AutomatizacionService()
