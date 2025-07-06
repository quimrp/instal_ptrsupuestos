'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { CrearDescuentoModal } from './CrearDescuentoModal'
import type { Descuento } from '@/types/descuentos'

export type DescuentoAplicadoFormulario = {
  id: string
  tipo: 'porcentaje' | 'fijo' | 'pack_gratuito' | 'urgencia_temporal'
  valor: number
  nombre: string
  descripcion: string
  aplicado: boolean
  ahorro_calculado: number
}

type DescuentosFormularioProps = {
  presupuestoId?: string
  subtotal: number
  descuentosAplicados: DescuentoAplicadoFormulario[]
  onDescuentosChange: (descuentos: DescuentoAplicadoFormulario[]) => void
  readonly?: boolean
}

export default function DescuentosFormulario({
  presupuestoId,
  subtotal,
  descuentosAplicados,
  onDescuentosChange,
  readonly = false
}: DescuentosFormularioProps) {
  const [descuentosDisponibles, setDescuentosDisponibles] = useState<Descuento[]>([])
  const [descuentosUrgencia, setDescuentosUrgencia] = useState<any[]>([])
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarDescuentos()
  }, [presupuestoId])

  const cargarDescuentos = async () => {
    try {
      // Cargar descuentos validados
      let url = '/api/descuentos?estado=validado'
      
      const response = await fetch(url)
      const descuentos = await response.json()
      
      // Filtrar descuentos aplicables
      const aplicables = descuentos.filter((d: Descuento) => {
        if (d.presupuestoId && d.presupuestoId !== presupuestoId) return false
        
        const ahora = new Date()
        const fechaFin = new Date(d.fechaFin)
        const fechaInicio = new Date(d.fechaInicio)
        
        return ahora >= fechaInicio && ahora <= fechaFin
      })
      
      setDescuentosDisponibles(aplicables)
      
      // Calcular descuentos de urgencia temporal si hay presupuesto
      if (presupuestoId) {
        calcularDescuentosUrgencia()
      }
    } catch (error) {
      console.error('Error cargando descuentos:', error)
    } finally {
      setLoading(false)
    }
  }

  const calcularDescuentosUrgencia = async () => {
    try {
      const response = await fetch('/api/presupuestos')
      const presupuestos = await response.json()
      
      const presupuesto = presupuestos.find((p: any) => p.id === presupuestoId)
      if (!presupuesto?.fechaCaducidad) return
      
      const ahora = new Date()
      const fechaLimite = new Date(presupuesto.fechaCaducidad)
      const horasRestantes = (fechaLimite.getTime() - ahora.getTime()) / (1000 * 60 * 60)
      
      if (horasRestantes > 0 && horasRestantes <= (5 * 24)) {
        let porcentajeDescuento = 0
        let nombre = ''
        
        if (horasRestantes <= 48) {
          porcentajeDescuento = 15
          nombre = 'Urgencia Temporal (2 días restantes)'
        } else if (horasRestantes <= 120) {
          porcentajeDescuento = 10
          nombre = 'Urgencia Temporal (5 días restantes)'
        }
        
        if (porcentajeDescuento > 0) {
          const descuentoUrgencia = {
            id: 'urgencia_temporal_auto',
            tipo: 'urgencia_temporal' as const,
            valor: porcentajeDescuento,
            nombre,
            descripcion: `Descuento automático por proximidad a fecha límite (${Math.ceil(horasRestantes / 24)} días restantes)`,
            aplicado: true,
            ahorro_calculado: subtotal * (porcentajeDescuento / 100)
          }
          
          setDescuentosUrgencia([descuentoUrgencia])
        }
      }
    } catch (error) {
      console.error('Error calculando descuentos de urgencia:', error)
    }
  }

  const aplicarDescuento = (descuento: Descuento) => {
    const yaAplicado = descuentosAplicados.find(d => d.id === descuento.id)
    if (yaAplicado) return
    
    let ahorroCalculado = 0
    
    switch (descuento.tipo) {
      case 'porcentaje':
        ahorroCalculado = subtotal * (descuento.valor / 100)
        break
      case 'fijo':
        ahorroCalculado = Math.min(descuento.valor, subtotal)
        break
      case 'pack_gratuito':
        ahorroCalculado = descuento.valor
        break
      case 'urgencia_temporal':
        if (descuento.configuracionUrgencia) {
          const porcentaje = descuento.configuracionUrgencia.diasAntes2 || 15
          ahorroCalculado = subtotal * (porcentaje / 100)
        }
        break
    }
    
    const nuevoDescuento: DescuentoAplicadoFormulario = {
      id: descuento.id,
      tipo: descuento.tipo,
      valor: descuento.valor,
      nombre: descuento.nombre,
      descripcion: descuento.descripcion,
      aplicado: true,
      ahorro_calculado: ahorroCalculado
    }
    
    onDescuentosChange([...descuentosAplicados, nuevoDescuento])
  }

  const quitarDescuento = (id: string) => {
    const nuevosDescuentos = descuentosAplicados.filter(d => d.id !== id)
    onDescuentosChange(nuevosDescuentos)
  }

  const crearDescuentoEspecifico = async (nuevoDescuento: Omit<Descuento, 'id' | 'aplicadoEn'>) => {
    try {
      const descuentoEspecifico = {
        ...nuevoDescuento,
        presupuestoId: presupuestoId || null,
        estado: 'validado' as const
      }
      
      const response = await fetch('/api/descuentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(descuentoEspecifico)
      })
      
      if (!response.ok) throw new Error('Error al crear descuento')
      
      const descuentoCreado = await response.json()
      
      await cargarDescuentos()
      aplicarDescuento(descuentoCreado)
      
      console.log('✅ Descuento específico creado:', descuentoCreado.nombre)
    } catch (error) {
      console.error('❌ Error creando descuento específico:', error)
      throw error
    }
  }

  // Calcular el mejor descuento (regla universal: mayor provecho para el cliente)
  const calcularMejorDescuento = () => {
    const todosDescuentos = [...descuentosAplicados, ...descuentosUrgencia]
    const descuentosActivos = todosDescuentos.filter(d => d.aplicado)
    
    if (descuentosActivos.length === 0) return null
    
    return descuentosActivos.reduce((mejor, actual) => 
      actual.ahorro_calculado > mejor.ahorro_calculado ? actual : mejor
    )
  }

  const mejorDescuento = calcularMejorDescuento()
  const totalDescuento = mejorDescuento?.ahorro_calculado || 0
  const totalFinal = Math.max(0, subtotal - totalDescuento)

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
    return <div className="p-4 bg-zinc-50 rounded-lg">Cargando descuentos...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Descuentos Aplicables</h3>
          <p className="text-sm text-zinc-600">
            Solo se aplica el descuento de mayor provecho para el cliente
          </p>
        </div>
        {!readonly && (
          <Button 
            plain 
            onClick={() => setModalCrearAbierto(true)}
            size="sm"
          >
            Crear Descuento Específico
          </Button>
        )}
      </div>

      {/* Descuentos de Urgencia Temporal */}
      {descuentosUrgencia.length > 0 && (
        <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
          <div className="flex items-center gap-2 mb-3">
            <Badge color="amber">⚡ Urgencia Temporal</Badge>
            <span className="text-sm text-amber-700">Activado automáticamente</span>
          </div>
          {descuentosUrgencia.map((descuento) => (
            <div key={descuento.id} className="flex items-center justify-between">
              <div>
                <div className="font-medium text-amber-900">{descuento.nombre}</div>
                <div className="text-sm text-amber-700">{descuento.descripcion}</div>
              </div>
              <div className="text-right">
                <div className="font-medium text-amber-900">
                  -{descuento.ahorro_calculado.toFixed(2)}€
                </div>
                <div className="text-sm text-amber-600">
                  {descuento.valor}% descuento
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Descuentos Disponibles */}
      {descuentosDisponibles.length > 0 && !readonly && (
        <div className="bg-white border border-zinc-200 rounded-lg">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h4 className="font-medium">Descuentos Disponibles</h4>
          </div>
          <div className="p-4 space-y-3">
            {descuentosDisponibles.map((descuento) => {
              const yaAplicado = descuentosAplicados.find(d => d.id === descuento.id)
              
              return (
                <div key={descuento.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{descuento.nombre}</span>
                      <Badge color={getTipoColor(descuento.tipo) as any} size="sm">
                        {descuento.tipo}
                      </Badge>
                    </div>
                    <div className="text-sm text-zinc-600 mt-1">
                      {descuento.descripcion}
                    </div>
                    <div className="text-sm text-zinc-500">
                      {descuento.tipo === 'porcentaje' && `${descuento.valor}% de descuento`}
                      {descuento.tipo === 'fijo' && `${descuento.valor}€ de descuento`}
                      {descuento.tipo === 'pack_gratuito' && `Pack valorado en ${descuento.valor}€`}
                    </div>
                  </div>
                  <div className="ml-4">
                    {yaAplicado ? (
                      <Button
                        size="sm"
                        plain
                        onClick={() => quitarDescuento(descuento.id)}
                        color="red"
                      >
                        Quitar
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => aplicarDescuento(descuento)}
                      >
                        Aplicar
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Descuentos Aplicados */}
      {descuentosAplicados.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-lg">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h4 className="font-medium">Descuentos Aplicados</h4>
          </div>
          <div className="p-4 space-y-3">
            {descuentosAplicados.map((descuento) => (
              <div key={descuento.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-green-900">{descuento.nombre}</span>
                    <Badge color={getTipoColor(descuento.tipo) as any} size="sm">
                      {descuento.tipo}
                    </Badge>
                    {mejorDescuento?.id === descuento.id && (
                      <Badge color="green" size="sm">APLICADO</Badge>
                    )}
                  </div>
                  <div className="text-sm text-green-700 mt-1">
                    {descuento.descripcion}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-medium text-green-900">
                      -{descuento.ahorro_calculado.toFixed(2)}€
                    </div>
                  </div>
                  {!readonly && (
                    <Button
                      size="sm"
                      plain
                      onClick={() => quitarDescuento(descuento.id)}
                      color="red"
                    >
                      Quitar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resumen de Descuentos */}
      <div className="bg-zinc-50 p-4 rounded-lg border border-zinc-200">
        <div className="space-y-3">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="font-medium">{subtotal.toFixed(2)}€</span>
          </div>
          
          {mejorDescuento && (
            <div className="flex justify-between text-green-600">
              <span>Descuento aplicado ({mejorDescuento.nombre}):</span>
              <span className="font-medium">-{totalDescuento.toFixed(2)}€</span>
            </div>
          )}
          
          {descuentosAplicados.length > 1 && (
            <div className="text-sm text-zinc-500">
              <p>
                <strong>Nota:</strong> Se aplica automáticamente el descuento de mayor provecho.
                {descuentosAplicados.filter(d => d.id !== mejorDescuento?.id).length > 0 && 
                  ' Los otros descuentos están disponibles pero no se aplicarán.'
                }
              </p>
            </div>
          )}
          
          <hr className="border-zinc-300" />
          
          <div className="flex justify-between text-lg font-bold">
            <span>Total Final:</span>
            <span className={totalDescuento > 0 ? 'text-green-600' : ''}>
              {totalFinal.toFixed(2)}€
            </span>
          </div>
        </div>
      </div>

      {/* Estado sin descuentos */}
      {descuentosDisponibles.length === 0 && descuentosAplicados.length === 0 && descuentosUrgencia.length === 0 && (
        <div className="text-center py-8 bg-zinc-50 rounded-lg">
          <p className="text-zinc-500 mb-3">No hay descuentos disponibles para este presupuesto</p>
          {!readonly && (
            <Button 
              plain 
              onClick={() => setModalCrearAbierto(true)}
              size="sm"
            >
              Crear Descuento Específico
            </Button>
          )}
        </div>
      )}

      {/* Modal Crear Descuento Específico */}
      <CrearDescuentoModal
        isOpen={modalCrearAbierto}
        onClose={() => setModalCrearAbierto(false)}
        onCrear={crearDescuentoEspecifico}
      />
    </div>
  )
} 