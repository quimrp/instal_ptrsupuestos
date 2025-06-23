'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Dialog } from '@/components/catalyst/dialog'
import { Textarea } from '@/components/catalyst/textarea'
import { Input } from '@/components/catalyst/input'
import { Select } from '@/components/catalyst/select'
import type { Ticket, Comentario, EstadoTicket, TipoUsuario } from '@/types/comentarios'

interface SistemaComunicacionProps {
  presupuestoId: string
  clienteId: string
  esAdmin?: boolean
}

const estadosTicket = [
  { value: 'abierto', label: 'Abierto', color: 'green' },
  { value: 'en_curso', label: 'En Curso', color: 'yellow' },
  { value: 'resuelto', label: 'Resuelto', color: 'blue' },
  { value: 'cerrado', label: 'Cerrado', color: 'gray' }
]

const prioridades = [
  { value: 'baja', label: 'Baja', color: 'gray' },
  { value: 'media', label: 'Media', color: 'yellow' },
  { value: 'alta', label: 'Alta', color: 'orange' },
  { value: 'urgente', label: 'Urgente', color: 'red' }
]

export function SistemaComunicacion({ presupuestoId, clienteId, esAdmin = false }: SistemaComunicacionProps) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [ticketSeleccionado, setTicketSeleccionado] = useState<Ticket | null>(null)
  const [comentarios, setComentarios] = useState<Comentario[]>([])
  const [nuevoComentario, setNuevoComentario] = useState('')
  const [respondidoA, setRespondidoA] = useState<string | null>(null)
  const [mostrarNuevoTicket, setMostrarNuevoTicket] = useState(false)
  const [nuevoTicketTitulo, setNuevoTicketTitulo] = useState('')
  const [nuevoTicketDescripcion, setNuevoTicketDescripcion] = useState('')
  const [cargando, setCargando] = useState(false)

  // Cargar tickets al montar el componente
  useEffect(() => {
    cargarTickets()
  }, [presupuestoId])

  // Cargar comentarios cuando se selecciona un ticket
  useEffect(() => {
    if (ticketSeleccionado) {
      cargarComentarios(ticketSeleccionado.id)
    }
  }, [ticketSeleccionado])

  const cargarTickets = async () => {
    try {
      const response = await fetch(`/api/tickets?presupuestoId=${presupuestoId}`)
      if (response.ok) {
        const data = await response.json()
        setTickets(data.tickets)
        
        // Si hay tickets y no hay uno seleccionado, seleccionar el primero
        if (data.tickets.length > 0 && !ticketSeleccionado) {
          setTicketSeleccionado(data.tickets[0])
        }
      }
    } catch (error) {
      console.error('Error al cargar tickets:', error)
    }
  }

  const cargarComentarios = async (ticketId: string) => {
    try {
      const response = await fetch(`/api/comentarios?ticketId=${ticketId}`)
      if (response.ok) {
        const data = await response.json()
        setComentarios(data.comentarios)
      }
    } catch (error) {
      console.error('Error al cargar comentarios:', error)
    }
  }

  const crearTicket = async () => {
    if (!nuevoTicketTitulo.trim()) return

    setCargando(true)
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presupuestoId,
          titulo: nuevoTicketTitulo,
          descripcion: nuevoTicketDescripcion,
          prioridad: 'media'
        })
      })

      if (response.ok) {
        const data = await response.json()
        setTickets(prev => [data.ticket, ...prev])
        setTicketSeleccionado(data.ticket)
        setMostrarNuevoTicket(false)
        setNuevoTicketTitulo('')
        setNuevoTicketDescripcion('')
      }
    } catch (error) {
      console.error('Error al crear ticket:', error)
    } finally {
      setCargando(false)
    }
  }

  const enviarComentario = async () => {
    if (!nuevoComentario.trim() || !ticketSeleccionado) return

    setCargando(true)
    try {
      const response = await fetch('/api/comentarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticketSeleccionado.id,
          contenido: nuevoComentario,
          respondidoA
        })
      })

      if (response.ok) {
        const data = await response.json()
        setComentarios(data.comentarios)
        setNuevoComentario('')
        setRespondidoA(null)
        
        // Actualizar ticket en la lista
        setTickets(prev => prev.map(t => 
          t.id === data.ticket.id ? data.ticket : t
        ))
      }
    } catch (error) {
      console.error('Error al enviar comentario:', error)
    } finally {
      setCargando(false)
    }
  }

  const cambiarEstadoTicket = async (ticketId: string, nuevoEstado: EstadoTicket) => {
    try {
      const response = await fetch('/api/tickets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          estado: nuevoEstado
        })
      })

      if (response.ok) {
        const data = await response.json()
        setTickets(prev => prev.map(t => 
          t.id === ticketId ? data.ticket : t
        ))
        if (ticketSeleccionado?.id === ticketId) {
          setTicketSeleccionado(data.ticket)
        }
      }
    } catch (error) {
      console.error('Error al cambiar estado:', error)
    }
  }

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderComentario = (comentario: Comentario, nivel = 0) => {
    const esAutor = esAdmin ? comentario.autor.tipo === 'admin' : comentario.autor.tipo === 'cliente'
    
    return (
      <div key={comentario.id} className={`mb-4 ${nivel > 0 ? 'ml-8 border-l-2 border-zinc-200 pl-4' : ''}`}>
        <div className={`p-4 rounded-lg ${esAutor ? 'bg-blue-50 border-l-4 border-blue-500' : 'bg-zinc-50'}`}>
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2">
              <span className="font-medium">{comentario.autor.nombre}</span>
              <Badge color={comentario.autor.tipo === 'admin' ? 'blue' : 'green'}>
                {comentario.autor.tipo === 'admin' ? 'Admin' : 'Cliente'}
              </Badge>
            </div>
            <span className="text-xs text-zinc-500">
              {formatearFecha(comentario.fechaCreacion)}
            </span>
          </div>
          
          <p className="text-zinc-700 mb-2">{comentario.contenido}</p>
          
          {comentario.editado && (
            <p className="text-xs text-zinc-500 italic">
              Editado el {formatearFecha(comentario.editado.fecha)}
            </p>
          )}
          
          <div className="flex gap-2 mt-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setRespondidoA(comentario.id)}
            >
              Responder
            </Button>
          </div>
        </div>
        
        {/* Comentarios anidados */}
        {comentario.respuestas && comentario.respuestas.map(respuesta => 
          renderComentario(respuesta, nivel + 1)
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Lista de Tickets */}
      <div className="lg:col-span-1 border border-zinc-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">💬 Conversaciones</h3>
          <Button size="sm" onClick={() => setMostrarNuevoTicket(true)}>
            Nueva consulta
          </Button>
        </div>
        
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {tickets.map(ticket => (
            <div
              key={ticket.id}
              className={`p-3 rounded-lg cursor-pointer border transition-colors ${
                ticketSeleccionado?.id === ticket.id
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-white border-zinc-200 hover:bg-zinc-50'
              }`}
              onClick={() => setTicketSeleccionado(ticket)}
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-sm truncate">{ticket.titulo}</h4>
                <Badge color={estadosTicket.find(e => e.value === ticket.estado)?.color as any}>
                  {estadosTicket.find(e => e.value === ticket.estado)?.label}
                </Badge>
              </div>
              <p className="text-xs text-zinc-500">
                {formatearFecha(ticket.fechaUltimaActividad)}
              </p>
              <p className="text-xs text-zinc-600">
                {ticket.comentarios.length} mensaje{ticket.comentarios.length !== 1 ? 's' : ''}
              </p>
            </div>
          ))}
          
          {tickets.length === 0 && (
            <div className="text-center text-zinc-500 py-8">
              <p>No hay conversaciones</p>
              <p className="text-sm">Crea una nueva consulta para empezar</p>
            </div>
          )}
        </div>
      </div>

      {/* Conversación */}
      <div className="lg:col-span-2 border border-zinc-200 rounded-lg flex flex-col">
        {ticketSeleccionado ? (
          <>
            {/* Header del ticket */}
            <div className="border-b border-zinc-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-medium">{ticketSeleccionado.titulo}</h3>
                  {ticketSeleccionado.descripcion && (
                    <p className="text-sm text-zinc-600 mt-1">{ticketSeleccionado.descripcion}</p>
                  )}
                </div>
                {esAdmin && (
                  <Select
                    value={ticketSeleccionado.estado}
                    onChange={(e) => cambiarEstadoTicket(ticketSeleccionado.id, e.target.value as EstadoTicket)}
                  >
                    {estadosTicket.map(estado => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            </div>

            {/* Comentarios */}
            <div className="flex-1 p-4 overflow-y-auto">
              {comentarios.length > 0 ? (
                <div className="space-y-4">
                  {comentarios.map(comentario => renderComentario(comentario))}
                </div>
              ) : (
                <div className="text-center text-zinc-500 py-8">
                  <p>No hay mensajes en esta conversación</p>
                  <p className="text-sm">Sé el primero en escribir</p>
                </div>
              )}
            </div>

            {/* Formulario de nuevo comentario */}
            <div className="border-t border-zinc-200 p-4">
              {respondidoA && (
                <div className="mb-2 p-2 bg-blue-50 rounded text-sm">
                  <span className="text-blue-600">Respondiendo a un mensaje</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setRespondidoA(null)}
                    className="ml-2"
                  >
                    Cancelar
                  </Button>
                </div>
              )}
              
              <div className="flex gap-2">
                <Textarea
                  value={nuevoComentario}
                  onChange={(e) => setNuevoComentario(e.target.value)}
                  placeholder="Escribe tu mensaje..."
                  rows={2}
                  className="flex-1"
                />
                <Button
                  onClick={enviarComentario}
                  disabled={!nuevoComentario.trim() || cargando}
                >
                  Enviar
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-zinc-500">
            <div className="text-center">
              <p>Selecciona una conversación</p>
              <p className="text-sm">para ver los mensajes</p>
            </div>
          </div>
        )}
      </div>

      {/* Modal nuevo ticket */}
      <Dialog open={mostrarNuevoTicket} onClose={() => setMostrarNuevoTicket(false)}>
        <div className="p-6">
          <h3 className="text-lg font-medium mb-4">Nueva Consulta</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Asunto</label>
              <Input
                value={nuevoTicketTitulo}
                onChange={(e) => setNuevoTicketTitulo(e.target.value)}
                placeholder="¿Sobre qué quieres consultar?"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Descripción (opcional)</label>
              <Textarea
                value={nuevoTicketDescripcion}
                onChange={(e) => setNuevoTicketDescripcion(e.target.value)}
                placeholder="Describe tu consulta con más detalle..."
                rows={3}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setMostrarNuevoTicket(false)}>
              Cancelar
            </Button>
            <Button
              onClick={crearTicket}
              disabled={!nuevoTicketTitulo.trim() || cargando}
            >
              Crear Consulta
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
} 