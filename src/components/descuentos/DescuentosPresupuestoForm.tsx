'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Text } from '@/components/catalyst/text'
import { Heading } from '@/components/catalyst/heading'
import { CrearDescuentoModal } from './CrearDescuentoModal'
import { 
  PlusIcon, 
  TrashIcon, 
  CheckIcon, 
  XMarkIcon,
  ClockIcon,
  SparklesIcon
} from '@heroicons/react/20/solid'
import type { Descuento } from '@/types/descuentos'

export interface DescuentoAplicadoFormulario {
  id: string
  tipo: 'porcentaje' | 'fijo' | 'pack_gratuito' | 'urgencia_temporal'
  valor: number
  nombre: string
  descripcion: string
  aplicado: boolean
  ahorro_calculado: number
  activo?: boolean
}

interface Props {
  presupuestoId?: string
  subtotal: number
  descuentosIniciales?: DescuentoAplicadoFormulario[]
  onDescuentosChange?: (descuentos: DescuentoAplicadoFormulario[]) => void
  readonly?: boolean
}

export default function DescuentosPresupuestoForm({ 
  presupuestoId, 
  subtotal,
  descuentosIniciales = [], 
  onDescuentosChange,
  readonly = false
}: Props) {
  const [descuentosDisponibles, setDescuentosDisponibles] = useState<Descuento[]>([])
  const [descuentosUrgencia, setDescuentosUrgencia] = useState<DescuentoAplicadoFormulario[]>([])
  const [descuentosAplicados, setDescuentosAplicados] = useState<DescuentoAplicadoFormulario[]>(descuentosIniciales)
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarDescuentos()
  }, [presupuestoId])

  useEffect(() => {
    if (onDescuentosChange) {
      onDescuentosChange(descuentosAplicados)
    }
  }, [descuentosAplicados, onDescuentosChange])

  const cargarDescuentos = async () => {
    try {
      setLoading(true)
      
      // Cargar descuentos validados
      let url = '/api/descuentos?estado=validado'
      if (presupuestoId) {
        url += `&presupuestoId=${presupuestoId}`
      }
      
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
          const descuentoUrgencia: DescuentoAplicadoFormulario = {
            id: 'urgencia_temporal_auto',
            tipo: 'urgencia_temporal',
            valor: porcentajeDescuento,
            nombre,
            descripcion: `Descuento automático por proximidad a fecha límite (${Math.ceil(horasRestantes / 24)} días restantes)`,
            aplicado: false,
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
    
    setDescuentosAplicados([...descuentosAplicados, nuevoDescuento])
  }

  const aplicarDescuentoUrgencia = (descuento: DescuentoAplicadoFormulario) => {
    const yaAplicado = descuentosAplicados.find(d => d.id === descuento.id)
    if (yaAplicado) return
    
    setDescuentosAplicados([...descuentosAplicados, { ...descuento, aplicado: true }])
  }

  const quitarDescuento = (id: string) => {
    setDescuentosAplicados(descuentosAplicados.filter(d => d.id !== id))
  }

  const crearDescuentoEspecifico = async (nuevoDescuento: Omit<Descuento, 'id' | 'aplicadoEn'>) => {
    try {
      const response = await fetch('/api/descuentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nuevoDescuento,
          presupuestoId,
          estado: 'validado'
        })
      })
      
      if (response.ok) {
        cargarDescuentos()
        setModalCrearAbierto(false)
      }
    } catch (error) {
      console.error('Error creando descuento:', error)
    }
  }

  const totalDescuentos = descuentosAplicados.reduce((total, descuento) => total + descuento.ahorro_calculado, 0)

  if (loading) {
    return (
      <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
        <Text className="text-zinc-600 dark:text-zinc-400">Cargando descuentos...</Text>
      </div>
    )
  }
  
  return (
    <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 space-y-4">
      <div className="flex justify-between items-center">
        <Heading level={4} className="text-zinc-900 dark:text-zinc-100">
          💰 Descuentos del Presupuesto
        </Heading>
        {!readonly && (
          <Button 
            onClick={() => setModalCrearAbierto(true)}
            color="blue"
            className="gap-2"
          >
            <PlusIcon className="h-4 w-4" />
            Crear Descuento
          </Button>
        )}
      </div>

      {/* Descuentos de Urgencia Automáticos */}
      {descuentosUrgencia.length > 0 && (
        <div className="space-y-2">
          <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            🚨 Descuentos de Urgencia Disponibles
          </Text>
          {descuentosUrgencia.map((descuento) => (
            <div key={descuento.id} className="flex items-center justify-between bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <ClockIcon className="h-4 w-4 text-yellow-600" />
                  <Text className="font-medium text-yellow-800 dark:text-yellow-200">
                    {descuento.nombre}
                  </Text>
                </div>
                <Text className="text-sm text-yellow-700 dark:text-yellow-300">
                  {descuento.descripcion}
                </Text>
                <Text className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  Ahorro: {descuento.ahorro_calculado.toFixed(2)}€
                </Text>
              </div>
              {!readonly && (
                <Button
                  onClick={() => aplicarDescuentoUrgencia(descuento)}
                  color="yellow"
                  className="gap-2"
                >
                  <CheckIcon className="h-4 w-4" />
                  Aplicar
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Descuentos Disponibles */}
      {descuentosDisponibles.length > 0 && (
        <div className="space-y-2">
          <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            🎁 Descuentos Disponibles
          </Text>
          <div className="space-y-2">
            {descuentosDisponibles.map((descuento) => {
              const yaAplicado = descuentosAplicados.find(d => d.id === descuento.id)
              const ahorroCalculado = descuento.tipo === 'porcentaje' 
                ? subtotal * (descuento.valor / 100)
                : descuento.tipo === 'fijo' 
                ? Math.min(descuento.valor, subtotal)
                : descuento.valor

              return (
                <div key={descuento.id} className="flex items-center justify-between bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 rounded-lg p-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge color={descuento.tipo === 'porcentaje' ? 'blue' : 'green'}>
                        {descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : `${descuento.valor}€`}
                      </Badge>
                      <Text className="font-medium text-zinc-900 dark:text-zinc-100">
                        {descuento.nombre}
                      </Text>
                    </div>
                    <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                      {descuento.descripcion}
                    </Text>
                    <Text className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      Ahorro: {ahorroCalculado.toFixed(2)}€
                    </Text>
                  </div>
                  {!readonly && (
                    <div className="flex gap-2">
                      {yaAplicado ? (
                        <Button
                          onClick={() => quitarDescuento(descuento.id)}
                          color="red"
                          className="gap-2"
                        >
                          <XMarkIcon className="h-4 w-4" />
                          Quitar
                        </Button>
                      ) : (
                        <Button
                          onClick={() => aplicarDescuento(descuento)}
                          color="green"
                          className="gap-2"
                        >
                          <CheckIcon className="h-4 w-4" />
                          Aplicar
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Descuentos Aplicados */}
      {descuentosAplicados.length > 0 && (
        <div className="space-y-2">
          <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            ✅ Descuentos Aplicados
          </Text>
          <div className="space-y-2">
            {descuentosAplicados.map((descuento) => (
              <div key={descuento.id} className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    <Text className="font-medium text-green-800 dark:text-green-200">
                      {descuento.nombre}
                    </Text>
                  </div>
                  <Text className="text-sm text-green-700 dark:text-green-300">
                    {descuento.descripcion}
                  </Text>
                  <Text className="text-sm font-medium text-green-800 dark:text-green-200">
                    Ahorro: {descuento.ahorro_calculado.toFixed(2)}€
                  </Text>
                </div>
                {!readonly && (
                  <Button
                    onClick={() => quitarDescuento(descuento.id)}
                    color="red"
                    className="gap-2"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Quitar
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resumen de Descuentos */}
      {totalDescuentos > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SparklesIcon className="h-5 w-5 text-blue-600" />
              <Text className="font-medium text-blue-800 dark:text-blue-200">
                Total Descuentos Aplicados
              </Text>
            </div>
            <Text className="text-lg font-bold text-blue-800 dark:text-blue-200">
              -{totalDescuentos.toFixed(2)}€
            </Text>
          </div>
        </div>
      )}

      {/* Modal para crear descuento */}
      {modalCrearAbierto && (
        <CrearDescuentoModal
          presupuestoId={presupuestoId}
          onDescuentoCreado={crearDescuentoEspecifico}
          onCerrar={() => setModalCrearAbierto(false)}
        />
      )}
    </div>
  )
}