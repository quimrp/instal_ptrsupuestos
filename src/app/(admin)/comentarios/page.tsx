'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/catalyst/table'
import { Text } from '@/components/catalyst/text'
import { Heading } from '@/components/catalyst/heading'
import { Input } from '@/components/catalyst/input'
import { Textarea } from '@/components/catalyst/textarea'
import { Dialog } from '@/components/catalyst/dialog'
import { Select } from '@/components/catalyst/select'
import type { Comentario } from '@/types/comentarios'
import { 
  ChatBubbleLeftRightIcon,
  EyeIcon,
  ArrowUturnLeftIcon,
  MagnifyingGlassIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/20/solid'

type ComentarioConPresupuesto = Comentario & {
  presupuestoNumero?: string
  clienteNombre?: string
  estado?: 'pendiente' | 'respondido' | 'resuelto'
}

export default function GestionComentariosPage() {
  const [comentarios, setComentarios] = useState<ComentarioConPresupuesto[]>([])
  const [comentariosFiltrados, setComentariosFiltrados] = useState<ComentarioConPresupuesto[]>([])
  const [cargando, setCargando] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState<string>('todos')
  const [filtroTexto, setFiltroTexto] = useState('')
  const [comentarioSeleccionado, setComentarioSeleccionado] = useState<ComentarioConPresupuesto | null>(null)
  const [respuesta, setRespuesta] = useState('')
  const [mostrarModalRespuesta, setMostrarModalRespuesta] = useState(false)
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false)
  const [mostrarModalEditar, setMostrarModalEditar] = useState(false)
  const [contenidoEditado, setContenidoEditado] = useState('')
  const [editandoComentario, setEditandoComentario] = useState(false)
  const [ordenarPor, setOrdenarPor] = useState<'fecha' | 'cliente' | 'estado'>('fecha')
  const [direccionOrden, setDireccionOrden] = useState<'asc' | 'desc'>('desc')
  const router = useRouter()

  const filtrarComentarios = useCallback(() => {
    let filtrados = comentarios

    if (filtroEstado !== 'todos') {
      filtrados = filtrados.filter(c => c.estado === filtroEstado)
    }

    if (filtroTexto.trim()) {
      const texto = filtroTexto.toLowerCase()
      filtrados = filtrados.filter(c => 
        c.contenido.toLowerCase().includes(texto) ||
        c.autor.nombre.toLowerCase().includes(texto) ||
        c.clienteNombre?.toLowerCase().includes(texto) ||
        c.presupuestoNumero?.toLowerCase().includes(texto)
      )
    }

    // Aplicar ordenamiento
    filtrados.sort((a, b) => {
      let valorA, valorB

      switch (ordenarPor) {
        case 'fecha':
          valorA = new Date(a.fechaCreacion).getTime()
          valorB = new Date(b.fechaCreacion).getTime()
          break
        case 'cliente':
          valorA = a.clienteNombre?.toLowerCase() || ''
          valorB = b.clienteNombre?.toLowerCase() || ''
          break
        case 'estado':
          valorA = a.estado || ''
          valorB = b.estado || ''
          break
        default:
          valorA = new Date(a.fechaCreacion).getTime()
          valorB = new Date(b.fechaCreacion).getTime()
      }

      if (direccionOrden === 'asc') {
        return valorA > valorB ? 1 : valorA < valorB ? -1 : 0
      } else {
        return valorA < valorB ? 1 : valorA > valorB ? -1 : 0
      }
    })

    setComentariosFiltrados(filtrados)
  }, [comentarios, filtroEstado, filtroTexto, ordenarPor, direccionOrden])

  useEffect(() => {
    cargarComentarios()
  }, [])

  useEffect(() => {
    filtrarComentarios()
  }, [filtrarComentarios])

  const cargarComentarios = async () => {
    try {
      setCargando(true)
      
      const responseComentarios = await fetch('/api/comentarios?todos=true')
      const dataComentarios = await responseComentarios.json()
      
      const responsePresupuestos = await fetch('/api/presupuestos')
      const dataPresupuestos = await responsePresupuestos.json()
      
      const presupuestos = dataPresupuestos.presupuestos || dataPresupuestos
      
      const comentariosEnriquecidos: ComentarioConPresupuesto[] = dataComentarios.comentarios.map((comentario: Comentario) => {
        const presupuesto = presupuestos.find((p: any) => p.id === comentario.presupuestoId)
        
        let estado: 'pendiente' | 'respondido' | 'resuelto' = 'pendiente'
        if (comentario.autor.tipo === 'cliente') {
          const tieneRespuestaAdmin = dataComentarios.comentarios.some((c: Comentario) => 
            c.respondidoA === comentario.id && c.autor.tipo === 'admin'
          )
          estado = tieneRespuestaAdmin ? 'respondido' : 'pendiente'
        } else {
          estado = 'resuelto'
        }
        
        return {
          ...comentario,
          presupuestoNumero: presupuesto?.numero ? `${presupuesto.numero}/${presupuesto.version || 1}` : 'Sin número',
          clienteNombre: presupuesto?.datosCliente?.nombre || presupuesto?.cliente || 'Cliente desconocido',
          estado
        }
      })
      
      setComentarios(comentariosEnriquecidos)
    } catch (error) {
      console.error('Error al cargar comentarios:', error)
    } finally {
      setCargando(false)
    }
  }

  const abrirModalRespuesta = (comentario: ComentarioConPresupuesto) => {
    setComentarioSeleccionado(comentario)
    setRespuesta('')
    setMostrarModalRespuesta(true)
  }

  const enviarRespuesta = async () => {
    if (!comentarioSeleccionado || !respuesta.trim()) return

    setEnviandoRespuesta(true)
    try {
      const response = await fetch('/api/comentarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presupuestoId: comentarioSeleccionado.presupuestoId,
          contenido: respuesta,
          respondidoA: comentarioSeleccionado.id
        })
      })

      if (response.ok) {
        await cargarComentarios()
        setMostrarModalRespuesta(false)
        setRespuesta('')
        setComentarioSeleccionado(null)
      }
    } catch (error) {
      console.error('Error al enviar respuesta:', error)
    } finally {
      setEnviandoRespuesta(false)
    }
  }

  const abrirModalEditar = (comentario: ComentarioConPresupuesto) => {
    setComentarioSeleccionado(comentario)
    setContenidoEditado(comentario.contenido)
    setMostrarModalEditar(true)
  }

  const editarComentario = async () => {
    if (!comentarioSeleccionado || !contenidoEditado.trim()) return

    setEditandoComentario(true)
    try {
      const response = await fetch('/api/comentarios', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: comentarioSeleccionado.id,
          contenido: contenidoEditado
        })
      })

      if (response.ok) {
        await cargarComentarios()
        setMostrarModalEditar(false)
        setContenidoEditado('')
        setComentarioSeleccionado(null)
      }
    } catch (error) {
      console.error('Error al editar comentario:', error)
    } finally {
      setEditandoComentario(false)
    }
  }

  const borrarComentario = async (comentario: ComentarioConPresupuesto) => {
    if (!confirm('¿Estás seguro de que quieres borrar este comentario? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const response = await fetch('/api/comentarios', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: comentario.id
        })
      })

      if (response.ok) {
        await cargarComentarios()
      }
    } catch (error) {
      console.error('Error al borrar comentario:', error)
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

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'red'
      case 'respondido': return 'green'
      case 'resuelto': return 'blue'
      default: return 'zinc'
    }
  }

  const getEstadoTexto = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'Pendiente'
      case 'respondido': return 'Respondido'
      case 'resuelto': return 'Resuelto'
      default: return 'Desconocido'
    }
  }

  const comentariosPendientes = comentarios.filter(c => c.estado === 'pendiente').length
  const comentariosRespondidos = comentarios.filter(c => c.estado === 'respondido').length

  if (cargando) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center">Cargando comentarios...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Heading className="flex items-center gap-2">
            <ChatBubbleLeftRightIcon className="h-6 w-6" />
            Gestión de Comentarios
          </Heading>
          <Text className="text-zinc-600 mt-1">
            Administra todos los comentarios de los presupuestos desde un solo lugar
          </Text>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-zinc-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <ChatBubbleLeftRightIcon className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <Text className="text-sm text-zinc-600">Total</Text>
              <Text className="text-lg font-semibold">{comentarios.length}</Text>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-zinc-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <ExclamationCircleIcon className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <Text className="text-sm text-zinc-600">Pendientes</Text>
              <Text className="text-lg font-semibold text-red-600">{comentariosPendientes}</Text>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-zinc-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <Text className="text-sm text-zinc-600">Respondidos</Text>
              <Text className="text-lg font-semibold text-green-600">{comentariosRespondidos}</Text>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-zinc-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <Text className="text-sm text-zinc-600">Tiempo respuesta</Text>
              <Text className="text-lg font-semibold">{'< 2h'}</Text>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-zinc-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400" />
              <Input
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
                placeholder="Buscar en comentarios, clientes, presupuestos..."
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="sm:w-48">
            <Select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendientes</option>
              <option value="respondido">Respondidos</option>
              <option value="resuelto">Resueltos</option>
            </Select>
          </div>

          <div className="sm:w-40">
            <Select value={ordenarPor} onChange={(e) => setOrdenarPor(e.target.value as 'fecha' | 'cliente' | 'estado')}>
              <option value="fecha">Por Fecha</option>
              <option value="cliente">Por Cliente</option>
              <option value="estado">Por Estado</option>
            </Select>
          </div>

          <div className="sm:w-32">
            <Select value={direccionOrden} onChange={(e) => setDireccionOrden(e.target.value as 'asc' | 'desc')}>
              <option value="desc">↓ Desc</option>
              <option value="asc">↑ Asc</option>
            </Select>
          </div>
          
          <Button onClick={cargarComentarios} className="bg-zinc-900 hover:bg-zinc-800 text-white">
            Actualizar
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-zinc-200">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Estado</TableHeader>
              <TableHeader>Cliente</TableHeader>
              <TableHeader>Presupuesto</TableHeader>
              <TableHeader>Comentario</TableHeader>
              <TableHeader>Fecha</TableHeader>
              <TableHeader className="text-right">Acciones</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {comentariosFiltrados.map((comentario) => (
              <TableRow key={comentario.id}>
                <TableCell>
                  <Badge color={getEstadoColor(comentario.estado!) as any}>
                    {getEstadoTexto(comentario.estado!)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <Text className="font-medium">{comentario.clienteNombre}</Text>
                    <Text className="text-sm text-zinc-500">
                      por {comentario.autor.nombre}
                      <Badge 
                        color={comentario.autor.tipo === 'admin' ? 'blue' : 'green'} 
                        className="ml-1 text-xs"
                      >
                        {comentario.autor.tipo === 'admin' ? 'Equipo' : 'Cliente'}
                      </Badge>
                    </Text>
                  </div>
                </TableCell>
                <TableCell>
                  <Text className="font-medium">#{comentario.presupuestoNumero}</Text>
                </TableCell>
                <TableCell>
                  <div className="max-w-md">
                    <Text className="text-sm">
                      {comentario.contenido.length > 100 
                        ? comentario.contenido.substring(0, 100) + '...' 
                        : comentario.contenido
                      }
                    </Text>
                  </div>
                </TableCell>
                <TableCell>
                  <Text className="text-sm text-zinc-600">
                    {formatearFecha(comentario.fechaCreacion)}
                  </Text>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      onClick={() => router.push(`/presupuestos/${comentario.presupuestoId}`)}
                      className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-white"
                      title="Ver presupuesto"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => abrirModalEditar(comentario)}
                      className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-white"
                      title="Editar comentario"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => borrarComentario(comentario)}
                      className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-white"
                      title="Borrar comentario"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                    {comentario.autor.tipo === 'cliente' && (
                      <Button
                        onClick={() => abrirModalRespuesta(comentario)}
                        className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-white"
                        title="Responder"
                      >
                        <ArrowUturnLeftIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {comentariosFiltrados.length === 0 && (
          <div className="text-center py-12">
            <ChatBubbleLeftRightIcon className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <Text className="text-zinc-500">
              {filtroTexto || filtroEstado !== 'todos' 
                ? 'No se encontraron comentarios con los filtros aplicados'
                : 'No hay comentarios todavía'
              }
            </Text>
          </div>
        )}
      </div>

      <Dialog open={mostrarModalRespuesta} onClose={() => setMostrarModalRespuesta(false)}>
        <div className="p-6 max-w-2xl">
          <h3 className="text-lg font-medium mb-4">Responder Comentario</h3>
          
          {comentarioSeleccionado && (
            <div className="mb-4 p-4 bg-zinc-50 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <Text className="font-medium">{comentarioSeleccionado.autor.nombre}</Text>
                <Text className="text-sm text-zinc-500">
                  {formatearFecha(comentarioSeleccionado.fechaCreacion)}
                </Text>
              </div>
              <Text className="text-sm text-zinc-700">
                {comentarioSeleccionado.contenido}
              </Text>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tu respuesta</label>
              <Textarea
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
                placeholder="Escribe tu respuesta..."
                rows={4}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button 
              plain
              onClick={() => setMostrarModalRespuesta(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={enviarRespuesta}
              disabled={!respuesta.trim() || enviandoRespuesta}
            >
              {enviandoRespuesta ? 'Enviando...' : 'Enviar Respuesta'}
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={mostrarModalEditar} onClose={() => setMostrarModalEditar(false)}>
        <div className="p-6 max-w-2xl">
          <h3 className="text-lg font-medium mb-4">Editar Comentario</h3>
          
          {comentarioSeleccionado && (
            <div className="mb-4 p-4 bg-zinc-50 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <Text className="font-medium">{comentarioSeleccionado.autor.nombre}</Text>
                <Text className="text-sm text-zinc-500">
                  {formatearFecha(comentarioSeleccionado.fechaCreacion)}
                </Text>
              </div>
              <Text className="text-sm text-zinc-500">Contenido original:</Text>
              <Text className="text-sm text-zinc-700 italic">
                {comentarioSeleccionado.contenido}
              </Text>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nuevo contenido</label>
              <Textarea
                value={contenidoEditado}
                onChange={(e) => setContenidoEditado(e.target.value)}
                placeholder="Edita el contenido del comentario..."
                rows={4}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button 
              plain
              onClick={() => setMostrarModalEditar(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={editarComentario}
              disabled={!contenidoEditado.trim() || editandoComentario}
              color="amber"
            >
              {editandoComentario ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
} 