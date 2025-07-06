'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Heading } from '@/components/catalyst/heading'
import { Badge } from '@/components/catalyst/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
import { Checkbox } from '@/components/catalyst/checkbox'
import { CrearDescuentoModal } from '@/components/descuentos/CrearDescuentoModal'
import type { Descuento, EstadoDescuento } from '@/types/descuentos'
import Link from 'next/link'

export default function DashboardPage() {
  const [descuentos, setDescuentos] = useState<Descuento[]>([])
  const [presupuestos, setPresupuestos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false)
  const [descuentosSeleccionados, setDescuentosSeleccionados] = useState<Set<string>>(new Set())

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const [descuentosRes, presupuestosRes] = await Promise.all([
        fetch('/api/descuentos'),
        fetch('/api/presupuestos')
      ])
      
      const descuentosData = await descuentosRes.json()
      const presupuestosData = await presupuestosRes.json()
      
      setDescuentos(descuentosData)
      setPresupuestos(presupuestosData)
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setLoading(false)
    }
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
      setDescuentos(prev => [...prev, descuentoCreado])
      
      console.log('✅ Descuento creado exitosamente:', descuentoCreado.nombre)
    } catch (error) {
      console.error('❌ Error creando descuento:', error)
      throw error
    }
  }

  const cambiarEstadoMasivo = async (ids: string[], nuevoEstado: EstadoDescuento) => {
    if (ids.length === 0) return

    if (!confirm(`¿Cambiar el estado de ${ids.length} descuento(s) a "${nuevoEstado}"?`)) {
      return
    }

    try {
      const promesas = ids.map(id => 
        fetch('/api/descuentos', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, estado: nuevoEstado })
        })
      )
      
      await Promise.all(promesas)
      
      // Recargar datos
      await cargarDatos()
      setDescuentosSeleccionados(new Set())
      
      console.log(`✅ ${ids.length} descuentos actualizados a estado: ${nuevoEstado}`)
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

  // Filtrar descuentos por categorías del dashboard
  const descuentosPendientes = descuentos.filter(d => d.estado === 'pendiente')
  const descuentosActivos = descuentos.filter(d => d.estado === 'validado')
  const descuentosProximos = descuentos.filter(d => {
    const ahora = new Date()
    const fechaInicio = new Date(d.fechaInicio)
    const diasHastaInicio = Math.ceil((fechaInicio.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24))
    return d.estado === 'pendiente' && diasHastaInicio <= 7 && diasHastaInicio > 0
  })

  // Calcular descuentos por urgencia temporal automáticos
  const descuentosUrgenciaActivos = presupuestos.filter(presupuesto => {
    if (!presupuesto.fecha_limite) return false
    
    const ahora = new Date()
    const fechaLimite = new Date(presupuesto.fecha_limite)
    const horasRestantes = (fechaLimite.getTime() - ahora.getTime()) / (1000 * 60 * 60)
    
    return horasRestantes > 0 && horasRestantes <= (5 * 24) // 5 días en horas
  }).map(presupuesto => {
    const ahora = new Date()
    const fechaLimite = new Date(presupuesto.fecha_limite)
    const horasRestantes = (fechaLimite.getTime() - ahora.getTime()) / (1000 * 60 * 60)
    const diasRestantes = Math.ceil(horasRestantes / 24)
    
    let porcentajeDescuento = 0
    if (horasRestantes <= 48) { // 2 días
      porcentajeDescuento = 15
    } else if (horasRestantes <= 120) { // 5 días
      porcentajeDescuento = 10
    }

    return {
      ...presupuesto,
      dias_restantes: diasRestantes,
      horas_restantes: Math.ceil(horasRestantes),
      porcentaje_descuento: porcentajeDescuento
    }
  })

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

  if (loading) {
    return <div className="p-6">Cargando dashboard...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Heading>Dashboard de Descuentos</Heading>
          <p className="text-zinc-600 mt-1">
            Centro de control para gestión de descuentos y reglas automáticas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/descuentos">
            <Button plain>Ver Todos los Descuentos</Button>
          </Link>
          <Button onClick={() => setModalCrearAbierto(true)}>
            Crear Nuevo Descuento
          </Button>
        </div>
      </div>

      {/* Estadísticas Principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <div className="text-3xl font-bold text-yellow-900">{descuentosPendientes.length}</div>
          <div className="text-yellow-700 font-medium">Pendientes de Aprobación</div>
          <div className="text-sm text-yellow-600 mt-1">Requieren tu atención</div>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <div className="text-3xl font-bold text-green-900">{descuentosActivos.length}</div>
          <div className="text-green-700 font-medium">Descuentos Activos</div>
          <div className="text-sm text-green-600 mt-1">Aplicándose automáticamente</div>
        </div>
        
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <div className="text-3xl font-bold text-blue-900">{descuentosProximos.length}</div>
          <div className="text-blue-700 font-medium">Próximos a Activarse</div>
          <div className="text-sm text-blue-600 mt-1">En los próximos 7 días</div>
        </div>
        
        <div className="bg-amber-50 p-6 rounded-lg border border-amber-200">
          <div className="text-3xl font-bold text-amber-900">{descuentosUrgenciaActivos.length}</div>
          <div className="text-amber-700 font-medium">Urgencia Temporal</div>
          <div className="text-sm text-amber-600 mt-1">Presupuestos con descuento automático</div>
        </div>
      </div>

      {/* Descuentos Pendientes de Aprobación */}
      {descuentosPendientes.length > 0 && (
        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heading level={2}>⏳ Descuentos Pendientes de Aprobación</Heading>
                <Badge color="yellow">{descuentosPendientes.length}</Badge>
              </div>
              {descuentosSeleccionados.size > 0 && (
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    onClick={() => cambiarEstadoMasivo(Array.from(descuentosSeleccionados), 'validado')}
                  >
                    Aprobar ({descuentosSeleccionados.size})
                  </Button>
                  <Button 
                    size="sm" 
                    plain
                    onClick={() => cambiarEstadoMasivo(Array.from(descuentosSeleccionados), 'rechazado')}
                  >
                    Rechazar ({descuentosSeleccionados.size})
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>
                  <Checkbox
                    checked={descuentosSeleccionados.size === descuentosPendientes.length && descuentosPendientes.length > 0}
                    onChange={() => {
                      if (descuentosSeleccionados.size === descuentosPendientes.length) {
                        setDescuentosSeleccionados(new Set())
                      } else {
                        setDescuentosSeleccionados(new Set(descuentosPendientes.map(d => d.id)))
                      }
                    }}
                  />
                </TableHeader>
                <TableHeader>Descuento</TableHeader>
                <TableHeader>Tipo</TableHeader>
                <TableHeader>Valor</TableHeader>
                <TableHeader>Válido hasta</TableHeader>
                <TableHeader>Presupuesto</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {descuentosPendientes.map((descuento) => (
                <TableRow key={descuento.id}>
                  <TableCell>
                    <Checkbox
                      checked={descuentosSeleccionados.has(descuento.id)}
                      onChange={() => toggleSeleccionDescuento(descuento.id)}
                    />
                  </TableCell>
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
                    {descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : `${descuento.valor}€`}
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Descuentos Activos */}
      {descuentosActivos.length > 0 && (
        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200">
            <div className="flex items-center gap-3">
              <Heading level={2}>✅ Descuentos Activos</Heading>
              <Badge color="green">{descuentosActivos.length}</Badge>
            </div>
            <p className="text-zinc-600 mt-1">Descuentos validados que se están aplicando automáticamente</p>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {descuentosActivos.map((descuento) => (
                <div key={descuento.id} className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-green-900">{descuento.nombre}</div>
                      <div className="text-sm text-green-700 mt-1">{descuento.descripcion}</div>
                      <div className="flex items-center gap-2 mt-3">
                        <Badge color={getTipoColor(descuento.tipo) as any} size="sm">
                          {descuento.tipo}
                        </Badge>
                        <Badge color="green" size="sm">
                          {descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : `${descuento.valor}€`}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-green-600 mt-3">
                    Válido hasta: {new Date(descuento.fechaFin).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Urgencia Temporal Automática */}
      {descuentosUrgenciaActivos.length > 0 && (
        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200">
            <div className="flex items-center gap-3">
              <Heading level={2}>⚡ Descuentos de Urgencia Temporal Activos</Heading>
              <Badge color="amber">{descuentosUrgenciaActivos.length}</Badge>
            </div>
            <p className="text-zinc-600 mt-1">Presupuestos con descuentos automáticos por proximidad a fecha límite</p>
          </div>
          
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Presupuesto</TableHeader>
                <TableHeader>Cliente</TableHeader>
                <TableHeader>Total</TableHeader>
                <TableHeader>Tiempo Restante</TableHeader>
                <TableHeader>Descuento Aplicado</TableHeader>
                <TableHeader>Nuevo Total</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {descuentosUrgenciaActivos.map((presupuesto) => {
                const descuentoEuros = (presupuesto.total || 0) * (presupuesto.porcentaje_descuento / 100)
                const nuevoTotal = (presupuesto.total || 0) - descuentoEuros
                
                return (
                  <TableRow key={presupuesto.id}>
                    <TableCell>
                      <Link href={`/presupuestos/${presupuesto.id}`} className="font-medium text-blue-600 hover:text-blue-800">
                        #{presupuesto.id.slice(-6)}
                      </Link>
                    </TableCell>
                    <TableCell>{presupuesto.cliente?.nombre || 'Sin cliente'}</TableCell>
                    <TableCell>{presupuesto.total?.toFixed(2) || '0.00'}€</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium text-red-600">
                          {presupuesto.dias_restantes} día{presupuesto.dias_restantes !== 1 ? 's' : ''}
                        </div>
                        <div className="text-zinc-500">
                          ({presupuesto.horas_restantes}h restantes)
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge color="amber">
                        {presupuesto.porcentaje_descuento}% (-{descuentoEuros.toFixed(2)}€)
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-green-600">
                      {nuevoTotal.toFixed(2)}€
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Próximos Descuentos */}
      {descuentosProximos.length > 0 && (
        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200">
            <div className="flex items-center gap-3">
              <Heading level={2}>📅 Próximos Descuentos a Activarse</Heading>
              <Badge color="blue">{descuentosProximos.length}</Badge>
            </div>
            <p className="text-zinc-600 mt-1">Descuentos que se activarán en los próximos 7 días</p>
          </div>
          
          <div className="p-6">
            <div className="space-y-3">
              {descuentosProximos.map((descuento) => {
                const fechaInicio = new Date(descuento.fechaInicio)
                const ahora = new Date()
                const diasHastaInicio = Math.ceil((fechaInicio.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24))
                
                return (
                  <div key={descuento.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <div className="font-medium text-blue-900">{descuento.nombre}</div>
                      <div className="text-sm text-blue-700">{descuento.descripcion}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-blue-900">
                        En {diasHastaInicio} día{diasHastaInicio !== 1 ? 's' : ''}
                      </div>
                      <div className="text-sm text-blue-600">
                        {fechaInicio.toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Estado sin datos */}
      {descuentosPendientes.length === 0 && descuentosActivos.length === 0 && descuentosProximos.length === 0 && descuentosUrgenciaActivos.length === 0 && (
        <div className="bg-white rounded-lg border border-zinc-200 p-12 text-center">
          <div className="text-6xl mb-4">🎯</div>
          <Heading level={2} className="mb-2">Todo bajo control</Heading>
          <p className="text-zinc-600 mb-6">
            No hay descuentos pendientes ni actividades urgentes. ¡Perfecto momento para crear nuevas estrategias!
          </p>
          <Button onClick={() => setModalCrearAbierto(true)}>
            Crear Nuevo Descuento
          </Button>
        </div>
      )}

      {/* Modal de Crear Descuento */}
      <CrearDescuentoModal
        isOpen={modalCrearAbierto}
        onClose={() => setModalCrearAbierto(false)}
        onCrear={crearDescuento}
      />
    </div>
  )
} 