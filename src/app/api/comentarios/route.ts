import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import fs from 'fs'
import path from 'path'
import type { Comentario } from '@/types/comentarios'
import { EmailService, extraerDatosComentario } from '@/lib/emailService'

// GET - Obtener comentarios de un presupuesto
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const presupuestoId = searchParams.get('presupuestoId')
    const todos = searchParams.get('todos') === 'true'

    if (!presupuestoId && !todos) {
      return NextResponse.json({ error: 'presupuestoId requerido o usar todos=true' }, { status: 400 })
    }

    const comentariosPath = path.join(process.cwd(), 'src/data/comentarios.json')
    let comentariosData: Comentario[] = []
    
    try {
      comentariosData = JSON.parse(fs.readFileSync(comentariosPath, 'utf8'))
    } catch (error) {
      comentariosData = []
    }

    let comentariosFiltrados: Comentario[]
    
    if (todos) {
      // Devolver todos los comentarios para la gestión centralizada
      comentariosFiltrados = comentariosData
      console.log(`📊 Comentarios totales encontrados: ${comentariosFiltrados.length}`)
    } else {
      // Filtrar por presupuesto específico
      comentariosFiltrados = comentariosData.filter(c => c.presupuestoId === presupuestoId)
      console.log(`📊 Comentarios encontrados para presupuesto ${presupuestoId}: ${comentariosFiltrados.length}`)
    }

    // Organizar comentarios anidados solo si es para un presupuesto específico
    if (!todos && presupuestoId) {
      const comentariosAnidados = organizarComentariosAnidados(comentariosFiltrados)
      return NextResponse.json({ 
        comentarios: comentariosAnidados,
        total: comentariosFiltrados.length 
      })
    }

    // Para la vista de todos los comentarios, devolver estructura plana
    return NextResponse.json({ 
      comentarios: comentariosFiltrados,
      total: comentariosFiltrados.length 
    })

  } catch (error) {
    console.error('Error al obtener comentarios:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST - Crear nuevo comentario
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { presupuestoId, contenido, respondidoA } = await request.json()

    if (!presupuestoId || !contenido?.trim()) {
      return NextResponse.json({ error: 'presupuestoId y contenido requeridos' }, { status: 400 })
    }

    // Leer comentarios existentes
    const comentariosPath = path.join(process.cwd(), 'src/data/comentarios.json')
    let comentariosData: Comentario[] = []
    
    try {
      comentariosData = JSON.parse(fs.readFileSync(comentariosPath, 'utf8'))
    } catch (error) {
      comentariosData = []
    }

    // Crear nuevo comentario
    const nuevoComentario: Comentario = {
      id: `comentario_${presupuestoId}_${String(Date.now()).slice(-6)}`,
      presupuestoId,
      autor: {
        id: session.user.clienteId,
        nombre: session.user.name || 'Usuario',
        tipo: session.user.clienteId === 'admin' ? 'admin' : 'cliente',
        ...(session.user.email && { email: session.user.email })
      },
      contenido,
      fechaCreacion: new Date().toISOString(),
      ...(respondidoA && { respondidoA })
    }

    console.log(`💬 Nuevo comentario creado:`, {
      id: nuevoComentario.id,
      autor: nuevoComentario.autor.nombre,
      tipo: nuevoComentario.autor.tipo,
      respondidoA: respondidoA || 'ninguno'
    })

    // Añadir comentario
    comentariosData.push(nuevoComentario)

    // NUEVO: Crear notificaciones (WhatsApp y Email)
    await Promise.all([
      crearNotificacionWhatsApp(nuevoComentario, presupuestoId),
      enviarNotificacionEmail(nuevoComentario, presupuestoId)
    ])

    // Guardar cambios
    fs.writeFileSync(comentariosPath, JSON.stringify(comentariosData, null, 2))

    // Filtrar y organizar comentarios del presupuesto
    const comentariosPresupuesto = comentariosData.filter(c => c.presupuestoId === presupuestoId)
    const comentariosAnidados = organizarComentariosAnidados(comentariosPresupuesto)

    return NextResponse.json({ comentarios: comentariosAnidados })

  } catch (error) {
    console.error('Error al crear comentario:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// PUT - Editar comentario
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id, contenido } = await request.json()

    if (!id || !contenido?.trim()) {
      return NextResponse.json({ error: 'id y contenido requeridos' }, { status: 400 })
    }

    // Leer comentarios existentes
    const comentariosPath = path.join(process.cwd(), 'src/data/comentarios.json')
    let comentariosData: Comentario[] = []
    
    try {
      comentariosData = JSON.parse(fs.readFileSync(comentariosPath, 'utf8'))
    } catch (error) {
      comentariosData = []
    }

    // Buscar y actualizar el comentario
    const comentarioIndex = comentariosData.findIndex(c => c.id === id)
    if (comentarioIndex === -1) {
      return NextResponse.json({ error: 'Comentario no encontrado' }, { status: 404 })
    }

    // Verificar que el usuario puede editar este comentario
    const comentario = comentariosData[comentarioIndex]
    if (comentario.autor.id !== session.user.clienteId && session.user.clienteId !== 'admin') {
      return NextResponse.json({ error: 'No tienes permisos para editar este comentario' }, { status: 403 })
    }

    // Actualizar el comentario
    comentariosData[comentarioIndex] = {
      ...comentario,
      contenido,
      fechaModificacion: new Date().toISOString()
    }

    console.log(`✏️ Comentario editado:`, {
      id: comentario.id,
      autor: comentario.autor.nombre,
      nuevoContenido: contenido.substring(0, 50) + '...'
    })

    // Guardar cambios
    fs.writeFileSync(comentariosPath, JSON.stringify(comentariosData, null, 2))

    return NextResponse.json({ success: true, comentario: comentariosData[comentarioIndex] })

  } catch (error) {
    console.error('Error al editar comentario:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// DELETE - Borrar comentario
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'id requerido' }, { status: 400 })
    }

    // Leer comentarios existentes
    const comentariosPath = path.join(process.cwd(), 'src/data/comentarios.json')
    let comentariosData: Comentario[] = []
    
    try {
      comentariosData = JSON.parse(fs.readFileSync(comentariosPath, 'utf8'))
    } catch (error) {
      comentariosData = []
    }

    // Buscar el comentario
    const comentarioIndex = comentariosData.findIndex(c => c.id === id)
    if (comentarioIndex === -1) {
      return NextResponse.json({ error: 'Comentario no encontrado' }, { status: 404 })
    }

    const comentario = comentariosData[comentarioIndex]

    // Verificar que el usuario puede borrar este comentario
    if (comentario.autor.id !== session.user.clienteId && session.user.clienteId !== 'admin') {
      return NextResponse.json({ error: 'No tienes permisos para borrar este comentario' }, { status: 403 })
    }

    console.log(`🗑️ Comentario borrado:`, {
      id: comentario.id,
      autor: comentario.autor.nombre,
      contenido: comentario.contenido.substring(0, 50) + '...'
    })

    // Eliminar el comentario y todas sus respuestas
    comentariosData = comentariosData.filter(c => c.id !== id && c.respondidoA !== id)

    // Guardar cambios
    fs.writeFileSync(comentariosPath, JSON.stringify(comentariosData, null, 2))

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error al borrar comentario:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// Función auxiliar para organizar comentarios en estructura anidada tipo WordPress
function organizarComentariosAnidados(comentarios: Comentario[]): Comentario[] {
  const comentariosMap = new Map<string, Comentario>()
  const comentariosPrincipales: Comentario[] = []

  // Crear un mapa de todos los comentarios
  comentarios.forEach(comentario => {
    comentariosMap.set(comentario.id, { ...comentario, respuestas: [] })
  })

  // Organizar la jerarquía
  comentarios.forEach(comentario => {
    const comentarioConRespuestas = comentariosMap.get(comentario.id)!
    
    if (comentario.respondidoA) {
      const padre = comentariosMap.get(comentario.respondidoA)
      if (padre) {
        padre.respuestas = padre.respuestas || []
        padre.respuestas.push(comentarioConRespuestas)
      }
    } else {
      comentariosPrincipales.push(comentarioConRespuestas)
    }
  })

  // Ordenar por fecha (más antiguos primero, como WordPress)
  comentariosPrincipales.sort((a, b) => 
    new Date(a.fechaCreacion).getTime() - new Date(b.fechaCreacion).getTime()
  )

  return comentariosPrincipales
}

// Función para crear notificaciones WhatsApp
async function crearNotificacionWhatsApp(comentario: Comentario, presupuestoId: string) {
  try {
    // Solo enviar notificación si es un comentario de admin a cliente
    if (comentario.autor.tipo !== 'admin') {
      console.log('📱 No se envía notificación WhatsApp: comentario no es de admin')
      return
    }

    // Cargar datos del presupuesto para obtener info del cliente
    const presupuestosPath = path.join(process.cwd(), 'src/data/presupuestos.json')
    const presupuestosContent = fs.readFileSync(presupuestosPath, 'utf8')
    let presupuestosData
    
    try {
      presupuestosData = JSON.parse(presupuestosContent)
      
      // Si el archivo exporta un objeto con propiedad 'presupuestos', usar esa
      if (presupuestosData.presupuestos) {
        presupuestosData = presupuestosData.presupuestos
      }
      
      // Asegurar que es un array
      if (!Array.isArray(presupuestosData)) {
        console.log('❌ Error: presupuestosData no es un array:', typeof presupuestosData)
        return
      }
    } catch (parseError) {
      console.log('❌ Error al parsear presupuestos.json:', parseError)
      return
    }
    
    const presupuesto = presupuestosData.find((p: any) => p.id === presupuestoId)
    
    if (!presupuesto || !presupuesto.datosCliente?.telefono) {
      console.log('❌ No se puede enviar WhatsApp: falta teléfono del cliente')
      return
    }

    // Crear notificación WhatsApp
    const notificacion = {
      id: `whatsapp_${Date.now()}`,
      presupuestoId,
      clienteId: presupuesto.clienteId || presupuesto.datosCliente.id,
      telefono: presupuesto.datosCliente.telefono,
      tipo: 'nuevo_comentario',
      estado: 'pendiente',
      fechaCreacion: new Date().toISOString(),
      mensaje: `Tienes una nueva respuesta en tu presupuesto: ${comentario.contenido.substring(0, 100)}...`,
      enlacePresupuesto: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/p/${presupuestoId}`
    }

    console.log('📱 Notificación WhatsApp creada:', {
      cliente: presupuesto.datosCliente.nombre,
      telefono: presupuesto.datosCliente.telefono,
      mensaje: notificacion.mensaje.substring(0, 50) + '...'
    })

    // Aquí se integraría con la API de WhatsApp Business
    // Por ahora solo logueamos la notificación
    
    // TODO: Implementar envío real de WhatsApp
    // await enviarWhatsApp(notificacion)
    
    return notificacion
  } catch (error) {
    console.error('❌ Error al crear notificación WhatsApp:', error)
  }
}

// NUEVA: Función para enviar notificaciones por email
async function enviarNotificacionEmail(comentario: Comentario, presupuestoId: string) {
  try {
    // Cargar datos del presupuesto
    const presupuestosPath = path.join(process.cwd(), 'src/data/presupuestos.json')
    const presupuestosContent = fs.readFileSync(presupuestosPath, 'utf8')
    let presupuestosData
    
    try {
      presupuestosData = JSON.parse(presupuestosContent)
      
      // Si el archivo exporta un objeto con propiedad 'presupuestos', usar esa
      if (presupuestosData.presupuestos) {
        presupuestosData = presupuestosData.presupuestos
      }
      
      // Asegurar que es un array
      if (!Array.isArray(presupuestosData)) {
        console.log('❌ Error: presupuestosData no es un array para email')
        return
      }
    } catch (parseError) {
      console.log('❌ Error al parsear presupuestos.json para email:', parseError)
      return
    }
    
    const presupuesto = presupuestosData.find((p: any) => p.id === presupuestoId)
    
    if (!presupuesto) {
      console.log('❌ No se puede enviar email: presupuesto no encontrado')
      return
    }

    // Extraer datos para el email
    const datosComentario = extraerDatosComentario(comentario, presupuesto)

    if (comentario.autor.tipo === 'cliente') {
      // Comentario de cliente → Notificar al admin
      const emailAdmin = EmailService.crearEmailNuevoComentarioAdmin(datosComentario)
      await EmailService.enviarEmail(emailAdmin)
      
      console.log('📧 Email enviado al admin por comentario de cliente')
      
    } else if (comentario.autor.tipo === 'admin') {
      // Respuesta del admin → Notificar al cliente
      if (presupuesto.datosCliente?.email) {
        const datosParaCliente = {
          ...datosComentario,
          autorEmail: presupuesto.datosCliente.email
        }
        const emailCliente = EmailService.crearEmailRespuestaCliente(datosParaCliente)
        await EmailService.enviarEmail(emailCliente)
        
        console.log('📧 Email enviado al cliente por respuesta del admin')
      } else {
        console.log('❌ No se puede enviar email al cliente: falta email')
      }
    }
    
  } catch (error) {
    console.error('❌ Error al enviar notificación por email:', error)
  }
}
