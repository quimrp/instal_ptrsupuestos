import type { Descuento, ConfiguracionUrgencia } from '@/types/descuentos'

// Función para calcular descuentos de urgencia temporal
export function calcularDescuentoUrgencia(
  presupuesto: any, 
  configuracion: ConfiguracionUrgencia
): { aplica: boolean; porcentaje: number; razon: string } {
  
  if (!configuracion.activo || !presupuesto.fechaLimite) {
    return { aplica: false, porcentaje: 0, razon: 'Sin fecha límite o configuración inactiva' }
  }
  
  const ahora = new Date()
  const fechaLimite = new Date(presupuesto.fechaLimite)
  const diferenciaDias = Math.ceil((fechaLimite.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diferenciaDias <= -5) {
    return { aplica: false, porcentaje: 0, razon: 'Más de 5 días vencido' }
  } else if (diferenciaDias <= 0) {
    return { 
      aplica: true, 
      porcentaje: configuracion.diasDespues5, 
      razon: `Presupuesto vencido hace ${Math.abs(diferenciaDias)} días` 
    }
  } else if (diferenciaDias <= 2) {
    return { 
      aplica: true, 
      porcentaje: configuracion.diasAntes2, 
      razon: `Quedan solo ${diferenciaDias} días para vencer` 
    }
  } else if (diferenciaDias <= 5) {
    return { 
      aplica: true, 
      porcentaje: configuracion.diasAntes5, 
      razon: `Quedan ${diferenciaDias} días para vencer` 
    }
  }
  
  return { aplica: false, porcentaje: 0, razon: 'Más de 5 días restantes' }
}

// Función para obtener todos los descuentos aplicables a un presupuesto
export async function obtenerDescuentosAplicables(
  presupuestoId: string,
  totalPresupuesto: number,
  presupuesto: any
): Promise<Array<Descuento & { valorCalculado: number; razonUrgencia?: string }>> {
  
  try {
    const response = await fetch(`/api/descuentos?estado=validado`)
    const descuentos: Descuento[] = await response.json()
    
    const descuentosAplicables = []
    
    for (const descuento of descuentos) {
      let aplicable = false
      let valorCalculado = 0
      let razonUrgencia = ''
      
      // Verificar si es específico para este presupuesto
      if (descuento.presupuestoId && descuento.presupuestoId !== presupuestoId) {
        continue
      }
      
      // Verificar fechas de vigencia
      const ahora = new Date()
      const fechaInicio = new Date(descuento.fechaInicio)
      const fechaFin = new Date(descuento.fechaFin)
      
      if (ahora < fechaInicio || ahora > fechaFin) {
        continue
      }
      
      switch (descuento.tipo) {
        case 'porcentaje':
          aplicable = true
          valorCalculado = totalPresupuesto * (descuento.valor / 100)
          break
          
        case 'fijo':
          aplicable = true
          valorCalculado = descuento.valor
          break
          
        case 'pack_gratuito':
          aplicable = true
          valorCalculado = 0 // Se manejará en la lógica de packs
          break
          
        case 'urgencia_temporal':
          if (descuento.configuracionUrgencia) {
            const resultadoUrgencia = calcularDescuentoUrgencia(presupuesto, descuento.configuracionUrgencia)
            if (resultadoUrgencia.aplica) {
              aplicable = true
              valorCalculado = totalPresupuesto * (resultadoUrgencia.porcentaje / 100)
              razonUrgencia = resultadoUrgencia.razon
            }
          }
          break
      }
      
      if (aplicable) {
        descuentosAplicables.push({
          ...descuento,
          valorCalculado,
          razonUrgencia
        })
      }
    }
    
    return descuentosAplicables
    
  } catch (error) {
    console.error('Error obteniendo descuentos aplicables:', error)
    return []
  }
}
