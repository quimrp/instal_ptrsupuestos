import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import fs from 'fs/promises'
import path from 'path'
import type { Ticket, Comentario, EstadoTicket } from '@/types/comentarios'

const TICKETS_FILE = path.join(process.cwd(), 'src/data/tickets.json')

// Función para leer tickets
async function leerTickets(): Promise<Ticket[]> {
  try {
    const data = await fs.readFile(TICKETS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    // Si el archivo no existe, devolver array vacío
    return []
  }
}

// Función para guardar tickets
async function guardarTickets(tickets: Ticket[]): Promise<void> {
  await fs.writeFile(TICKETS_FILE, JSON.stringify(tickets, null, 2))
}

// GET - Obtener tickets de un presupuesto
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const presupuestoId = searchParams.get('presupuestoId')

    if (!presupuestoId) {
      return NextResponse.json({ error: 'presupuestoId requerido' }, { status: 400 })
    }

    const tickets = await leerTickets()
    const ticketsPresupuesto = tickets.filter(ticket => ticket.presupuestoId === presupuestoId)

    // Si es cliente, solo mostrar sus tickets
    if (session.user.clienteId) {
      const ticketsCliente = ticketsPresupuesto.filter(ticket => ticket.clienteId === session.user.clienteId)
      return NextResponse.json({ tickets: ticketsCliente })
    }

    // Si es admin, mostrar todos los tickets del presupuesto
    return NextResponse.json({ tickets: ticketsPresupuesto })

  } catch (error) {
    console.error('Error al obtener tickets:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST - Crear nuevo ticket
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { presupuestoId, titulo, descripcion, prioridad = 'media' } = body

    if (!presupuestoId || !titulo) {
      return NextResponse.json({ error: 'presupuestoId y titulo son requeridos' }, { status: 400 })
    }

    const tickets = await leerTickets()
    
    const nuevoTicket: Ticket = {
      id: `ticket_${Date.now()}`,
      presupuestoId,
      clienteId: session.user.clienteId || 'admin',
      titulo,
      descripcion,
      estado: 'abierto',
      prioridad,
      fechaCreacion: new Date().toISOString(),
      fechaUltimaActividad: new Date().toISOString(),
      comentarios: [],
      etiquetas: []
    }

    tickets.push(nuevoTicket)
    await guardarTickets(tickets)

    return NextResponse.json({ ticket: nuevoTicket }, { status: 201 })

  } catch (error) {
    console.error('Error al crear ticket:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT - Actualizar estado de ticket
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { ticketId, estado, satisfaccionCliente } = body

    if (!ticketId) {
      return NextResponse.json({ error: 'ticketId requerido' }, { status: 400 })
    }

    const tickets = await leerTickets()
    const ticketIndex = tickets.findIndex(ticket => ticket.id === ticketId)

    if (ticketIndex === -1) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 })
    }

    const ticket = tickets[ticketIndex]

    // Verificar permisos
    if (session.user.clienteId && ticket.clienteId !== session.user.clienteId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Actualizar ticket
    if (estado) {
      ticket.estado = estado as EstadoTicket
      ticket.fechaUltimaActividad = new Date().toISOString()
      
      if (estado === 'cerrado' || estado === 'resuelto') {
        ticket.fechaCierre = new Date().toISOString()
      }
    }

    if (satisfaccionCliente) {
      ticket.satisfaccionCliente = satisfaccionCliente
    }

    tickets[ticketIndex] = ticket
    await guardarTickets(tickets)

    return NextResponse.json({ ticket })

  } catch (error) {
    console.error('Error al actualizar ticket:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
} 