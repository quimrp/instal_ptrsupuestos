'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Heading } from '@/components/catalyst/heading'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
import { Badge } from '@/components/catalyst/badge'
import { Input } from '@/components/catalyst/input'
import { Select } from '@/components/catalyst/select'
import { Field, Label } from '@/components/catalyst/fieldset'
import { Checkbox } from '@/components/catalyst/checkbox'
import { CrearDescuentoModal } from '@/components/descuentos/CrearDescuentoModal'
import { EditarDescuentoModal } from '@/components/descuentos/EditarDescuentoModal'
import type { Descuento, EstadoDescuento } from '@/types/descuentos'

export default function DescuentosPage() {
  const [descuentos, setDescuentos] = useState<Descuento[]>([])
  const [descuentosFiltrados, setDescuentosFiltrados] = useState<Descuento[]>([])
  const [loading, setLoading] = useState(true)
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false)
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false)
  const [descuentoSeleccionado, setDescuentoSeleccionado] = useState<Descuento | null>(null)
  
  // Filtros y búsqueda
  const [filtroEstado, setFiltroEstado] = useState<EstadoDescuento | 'todos'>('todos')
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')
  const [busqueda, setBusqueda] = useState('')
  
  // Selección masiva
  const [descuentosSeleccionados, setDescuentosSeleccionados] = useState<Set<string>>(new Set())
  const [modoSeleccionMasiva, setModoSeleccionMasiva] = useState(false)

  useEffect(() => {
    cargarDescuentos()
  }, [])

  useEffect(() => {
    filtrarDescuentos()
  }, [descuentos, filtroEstado, filtroTipo, busqueda])

  const cargarDescuentos = async () => {
    try {
      const response = await fetch('/api/descuentos')
      const data = await response.json()
      setDescuentos(data)
    } catch (error) {
      console.error('Error cargando descuentos:', error)
    } finally {
      setLoading(false)
    }
  }

  const filtrarDescuentos = () => {
    let filtrados = descuentos

    // Filtrar por estado
    if (filtroEstado !== 'todos') {
      filtrados = filtrados.filter(d => d.estado === filtroEstado)
    }

    // Filtrar por tipo
    if (filtroTipo !== 'todos') {
      filtrados = filtrados.filter(d => d.tipo === filtroTipo)
    }

    // Filtrar por búsqueda
    if (busqueda) {
      const termino = busqueda.toLowerCase()
      filtrados = filtrados.filter(d => 
        d.nombre.toLowerCase().includes(termino) ||
        d.descripcion.toLowerCase().includes(termino) ||
        d.condicion.toLowerCase().includes(termino)
      )
    }

    setDescuentosFiltrados(filtrados)
  }

  const crearDescuento = async (nuevoDescuento: Omit<Descuento, 'id' | 'aplicadoEn'>) => {
    try {
      const response = await fetch('/api/descuentos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(nuevoDescuento),
      })

      if (!response.ok) {
        throw new Error('Error al crear descuento')
      }

      const descuentoCreado = await response.json()
      
      // Actualizar la lista local
      setDescuentos(prev => [...prev, descuentoCreado])
      
      console.log('✅ Descuento creado exitosamente:', descuentoCreado.nombre)
    } catch (error) {
      console.error('❌ Error creando descuento:', error)
      throw error
    }
  }

  const editarDescuento = async (id: string, datosActualizados: Partial<Descuento>) => {
    try {
      const response = await fetch('/api/descuentos', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...datosActualizados }),
      })

      if (!response.ok) {
        throw new Error('Error al actualizar descuento')
      }

      const descuentoActualizado = await response.json()
      
      // Actualizar la lista local
      setDescuentos(prev => prev.map(d => d.id === id ? descuentoActualizado : d))
      
      console.log('✅ Descuento actualizado exitosamente:', descuentoActualizado.nombre)
    } catch (error) {
      console.error('❌ Error actualizando descuento:', error)
      throw error
    }
  }

  const eliminarDescuento = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este descuento?')) {
      return
    }

    try {
      const response = await fetch(`/api/descuentos?id=${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Error al eliminar descuento')
      }

      // Actualizar la lista local
      setDescuentos(prev => prev.filter(d => d.id !== id))
      
      console.log('✅ Descuento eliminado exitosamente')
    } catch (error) {
      console.error('❌ Error eliminando descuento:', error)
      alert('Error al eliminar el descuento')
    }
  }

  const cambiarEstadoMasivo = async (nuevoEstado: EstadoDescuento) => {
    if (descuentosSeleccionados.size === 0) {
      alert('No hay descuentos seleccionados')
      return
    }

    if (!confirm(`¿Cambiar el estado de ${descuentosSeleccionados.size} descuento(s) a "${nuevoEstado}"?`)) {
      return
    }

    try {
      const promesas = Array.from(descuentosSeleccionados).map(id => 
        editarDescuento(id, { estado: nuevoEstado })
      )
      
      await Promise.all(promesas)
      
      setDescuentosSeleccionados(new Set())
      setModoSeleccionMasiva(false)
      
      console.log(`✅ ${descuentosSeleccionados.size} descuentos actualizados a estado: ${nuevoEstado}`)
    } catch (error) {
      console.error('❌ Error en actualización masiva:', error)
      alert('Error en la actualización masiva')
    }
  }

  const toggleSeleccionDescuento = (id: string) => {
    const nuevaSeleccion = new Set(descuentosSeleccionados)
    if (nuevaSeleccion.has(id)) {
      nuevaSeleccion.delete(id)
    } else {
      nuevaSeleccion.add(id)
    }
    setDescuentosSeleccionados(nuevaSeleccion)
  }

  const seleccionarTodos = () => {
    if (descuentosSeleccionados.size === descuentosFiltrados.length) {
      setDescuentosSeleccionados(new Set())
    } else {
      setDescuentosSeleccionados(new Set(descuentosFiltrados.map(d => d.id)))
    }
  }

  const abrirEditar = (descuento: Descuento) => {
    setDescuentoSeleccionado(descuento)
    setModalEditarAbierto(true)
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'yellow'
      case 'validado': return 'green'
      case 'rechazado': return 'red'
      case 'aplicado': return 'blue'
      default: return 'zinc'
    }
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'porcentaje': return 'blue'
      case 'fijo': return 'green'
      case 'pack_gratuito': return 'purple'
      case 'urgencia_temporal': return 'amber'
      default: return 'zinc'
    }
  }

  const calcularEstadisticas = () => {
    const total = descuentos.length
    const pendientes = descuentos.filter(d => d.estado === 'pendiente').length
    const validados = descuentos.filter(d => d.estado === 'validado').length
    const aplicados = descuentos.filter(d => d.estado === 'aplicado').length
    const rechazados = descuentos.filter(d => d.estado === 'rechazado').length

    return { total, pendientes, validados, aplicados, rechazados }
  }

  const stats = calcularEstadisticas()

  if (loading) {
    return <div className="p-6">Cargando descuentos...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Heading>Gestión de Descuentos</Heading>
        <div className="flex items-center gap-3">
          <Button 
            plain 
            onClick={() => setModoSeleccionMasiva(!modoSeleccionMasiva)}
            color={modoSeleccionMasiva ? 'blue' : 'zinc'}
          >
            {modoSeleccionMasiva ? 'Salir de Selección' : 'Selección Masiva'}
          </Button>
          <Button onClick={() => setModalCrearAbierto(true)}>
            Crear Descuento
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
        <div className="bg-white p-4 rounded-lg border border-zinc-200">
          <div className="text-2xl font-bold text-zinc-900">{stats.total}</div>
          <div className="text-sm text-zinc-600">Total</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <div className="text-2xl font-bold text-yellow-900">{stats.pendientes}</div>
          <div className="text-sm text-yellow-700">Pendientes</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-2xl font-bold text-green-900">{stats.validados}</div>
          <div className="text-sm text-green-700">Validados</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-2xl font-bold text-blue-900">{stats.aplicados}</div>
          <div className="text-sm text-blue-700">Aplicados</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="text-2xl font-bold text-red-900">{stats.rechazados}</div>
          <div className="text-sm text-red-700">Rechazados</div>
        </div>
      </div>

      {/* Filtros y Búsqueda */}
      <div className="bg-white p-4 rounded-lg border border-zinc-200">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Field>
            <Label>Búsqueda</Label>
            <Input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, descripción..."
            />
          </Field>
          
          <Field>
            <Label>Estado</Label>
            <Select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as EstadoDescuento | 'todos')}
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="validado">Validado</option>
              <option value="rechazado">Rechazado</option>
              <option value="aplicado">Aplicado</option>
            </Select>
          </Field>

          <Field>
            <Label>Tipo</Label>
            <Select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
            >
              <option value="todos">Todos los tipos</option>
              <option value="porcentaje">Porcentaje</option>
              <option value="fijo">Cantidad Fija</option>
              <option value="pack_gratuito">Pack Gratuito</option>
              <option value="urgencia_temporal">Urgencia Temporal</option>
            </Select>
          </Field>

          <div className="flex items-end">
            <Button 
              plain 
              onClick={() => {
                setFiltroEstado('todos')
                setFiltroTipo('todos')
                setBusqueda('')
              }}
            >
              Limpiar Filtros
            </Button>
          </div>
        </div>
      </div>

      {/* Acciones Masivas */}
      {modoSeleccionMasiva && descuentosSeleccionados.size > 0 && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-blue-900 font-medium">
              {descuentosSeleccionados.size} descuento(s) seleccionado(s)
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => cambiarEstadoMasivo('validado')}>
                Validar
              </Button>
              <Button size="sm" onClick={() => cambiarEstadoMasivo('rechazado')}>
                Rechazar
              </Button>
              <Button size="sm" onClick={() => cambiarEstadoMasivo('pendiente')}>
                Marcar Pendiente
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de Descuentos */}
      <Table>
        <TableHead>
          <TableRow>
            {modoSeleccionMasiva && (
              <TableHeader>
                <Checkbox
                  checked={descuentosSeleccionados.size === descuentosFiltrados.length && descuentosFiltrados.length > 0}
                  onChange={seleccionarTodos}
                />
              </TableHeader>
            )}
            <TableHeader>Nombre</TableHeader>
            <TableHeader>Tipo</TableHeader>
            <TableHeader>Valor</TableHeader>
            <TableHeader>Estado</TableHeader>
            <TableHeader>Válido hasta</TableHeader>
            <TableHeader>Presupuesto</TableHeader>
            <TableHeader>Creado por</TableHeader>
            <TableHeader>Acciones</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {descuentosFiltrados.map((descuento) => (
            <TableRow key={descuento.id}>
              {modoSeleccionMasiva && (
                <TableCell>
                  <Checkbox
                    checked={descuentosSeleccionados.has(descuento.id)}
                    onChange={() => toggleSeleccionDescuento(descuento.id)}
                  />
                </TableCell>
              )}
              <TableCell className="font-medium">
                <div>
                  <div>{descuento.nombre}</div>
                  <div className="text-sm text-zinc-500">{descuento.descripcion}</div>
                </div>
              </TableCell>
              <TableCell>
                <Badge color={getTipoColor(descuento.tipo) as any}>
                  {descuento.tipo}
                </Badge>
              </TableCell>
              <TableCell>
                {descuento.tipo === 'urgencia_temporal' ? (
                  <div className="text-sm">
                    <div>{descuento.configuracionUrgencia?.diasAntes5}% (5d)</div>
                    <div>{descuento.configuracionUrgencia?.diasAntes2}% (2d)</div>
                  </div>
                ) : descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : 
                  descuento.tipo === 'fijo' ? `${descuento.valor}€` : 
                  `${descuento.valor}€ (gratuito)`}
              </TableCell>
              <TableCell>
                <Badge color={getEstadoColor(descuento.estado) as any}>
                  {descuento.estado}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(descuento.fechaFin).toLocaleDateString()}
              </TableCell>
              <TableCell>
                {descuento.presupuestoId ? (
                  <Badge color="blue">#{descuento.presupuestoId.slice(-6)}</Badge>
                ) : (
                  <span className="text-zinc-500">Global</span>
                )}
              </TableCell>
              <TableCell>
                <span className="text-sm text-zinc-600">{descuento.creadoPor}</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    plain
                    onClick={() => abrirEditar(descuento)}
                  >
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    plain
                    onClick={() => eliminarDescuento(descuento.id)}
                    className="text-red-600"
                  >
                    Eliminar
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {descuentosFiltrados.length === 0 && (
        <div className="text-center py-12">
          <p className="text-zinc-500 mb-4">
            {descuentos.length === 0 
              ? 'No hay descuentos registrados' 
              : 'No se encontraron descuentos con los filtros aplicados'
            }
          </p>
          {descuentos.length === 0 && (
            <Button onClick={() => setModalCrearAbierto(true)}>
              Crear el primer descuento
            </Button>
          )}
        </div>
      )}

      {/* Modales */}
      <CrearDescuentoModal
        isOpen={modalCrearAbierto}
        onClose={() => setModalCrearAbierto(false)}
        onCrear={crearDescuento}
      />

      <EditarDescuentoModal
        isOpen={modalEditarAbierto}
        onClose={() => {
          setModalEditarAbierto(false)
          setDescuentoSeleccionado(null)
        }}
        onActualizar={editarDescuento}
        descuento={descuentoSeleccionado}
      />
    </div>
  )
}
