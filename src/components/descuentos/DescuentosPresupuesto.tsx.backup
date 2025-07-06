'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/catalyst/badge'
import { Button } from '@/components/catalyst/button'
import type { Descuento } from '@/types/descuentos'

interface DescuentosPresupuestoProps {
  presupuestoId: string
  totalPresupuesto: number
  onDescuentoAplicado?: (descuento: Descuento, valorAplicado: number) => void
}

export default function DescuentosPresupuesto({ 
  presupuestoId, 
  totalPresupuesto, 
  onDescuentoAplicado 
}: DescuentosPresupuestoProps) {
  const [descuentos, setDescuentos] = useState<Descuento[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarDescuentos()
  }, [presupuestoId])

  const cargarDescuentos = async () => {
    try {
      const response = await fetch(`/api/descuentos?presupuestoId=${presupuestoId}&estado=validado`)
      const data = await response.json()
      setDescuentos(data)
    } catch (error) {
      console.error('Error cargando descuentos:', error)
    } finally {
      setLoading(false)
    }
  }

  const calcularDescuento = (descuento: Descuento) => {
    switch (descuento.tipo) {
      case 'porcentaje':
        return totalPresupuesto * (descuento.valor / 100)
      case 'fijo':
        return Math.min(descuento.valor, totalPresupuesto)
      default:
        return 0
    }
  }

  const aplicarDescuento = async (descuento: Descuento) => {
    try {
      const valorAplicado = calcularDescuento(descuento)
      
      // Actualizar estado del descuento
      await fetch('/api/descuentos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...descuento,
          estado: 'aplicado',
          aplicado_en: new Date().toISOString()
        })
      })

      // Callback para actualizar el presupuesto
      onDescuentoAplicado?.(descuento, valorAplicado)
      
      // Recargar descuentos
      cargarDescuentos()
    } catch (error) {
      console.error('Error aplicando descuento:', error)
    }
  }

  if (loading) return <div>Cargando descuentos...</div>

  if (descuentos.length === 0) return null

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
      <h3 className="font-medium text-green-800 mb-3">Descuentos Disponibles</h3>
      
      <div className="space-y-2">
        {descuentos.map((descuento) => (
          <div key={descuento.id} className="flex items-center justify-between bg-white p-3 rounded border">
            <div className="flex-1">
              <div className="font-medium">{descuento.nombre}</div>
              <div className="text-sm text-zinc-600">{descuento.descripcion}</div>
              <div className="text-sm text-green-600 font-medium">
                Ahorro: {descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : `${descuento.valor}€`}
                {' '}({calcularDescuento(descuento).toFixed(2)}€)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge color="green">{descuento.estado}</Badge>
              <Button 
                size="sm" 
                color="green"
                onClick={() => aplicarDescuento(descuento)}
              >
                Aplicar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 