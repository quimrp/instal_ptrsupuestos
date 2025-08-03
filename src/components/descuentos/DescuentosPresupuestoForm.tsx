'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { CrearDescuentoModal } from './CrearDescuentoModal'
import type { Descuento } from '@/types/descuentos'

export interface DescuentoAplicadoFormulario {
  id: string
  tipo: string
  valor: number
  activo: boolean
}

interface Props {
  presupuestoId?: string
  descuentosIniciales?: DescuentoAplicadoFormulario[]
  onDescuentosChange?: (descuentos: DescuentoAplicadoFormulario[]) => void
}

export default function DescuentosPresupuestoForm({ 
  presupuestoId, 
  descuentosIniciales = [], 
  onDescuentosChange 
}: Props) {
  // Componente temporal para evitar errores de compilación
  // TODO: Implementar funcionalidad completa de descuentos
  
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h3 className="text-sm font-medium text-gray-700 mb-2">
        🏷️ Descuentos del Presupuesto
      </h3>
      <p className="text-xs text-gray-500">
        Componente en desarrollo. Funcionalidad temporal.
      </p>
    </div>
  )
}