'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { Button } from '@/components/catalyst/button'
import { Alert } from '@/components/catalyst/alert'
import { CheckIcon, ExclamationTriangleIcon } from '@heroicons/react/20/solid'

interface PackEnergeticoHandlerProps {
  presupuestoId: string
  lineas: any[]
  onLineasUpdate: (nuevasLineas: any[]) => void
  packActivado: boolean
  onPackToggle: (activado: boolean) => void
}

export function PackEnergeticoHandler({
  presupuestoId,
  lineas,
  onLineasUpdate,
  packActivado,
  onPackToggle
}: PackEnergeticoHandlerProps) {
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)
  const [cambiosPropuestos, setCambiosPropuestos] = useState<any[]>([])
  const [aplicandoCambios, setAplicandoCambios] = useState(false)

  // Calcular cambios que se aplicarían
  const calcularCambiosPack = () => {
    const cambios: any[] = []
    
    lineas.forEach(linea => {
      if (linea.producto.categoria === 'ventana') {
        const caracteristicasActuales = linea.caracteristicasSeleccionables || {}
        
        // Verificar cambio de cristal
        const cristalActual = caracteristicasActuales.cristal?.valor
        if (!cristalActual || cristalActual !== 'Triple') {
          cambios.push({
            productoId: linea.producto.id,
            productoNombre: linea.producto.nombre,
            caracteristica: 'cristal',
            valorActual: cristalActual || 'Sin configurar',
            valorNuevo: 'Triple',
            razon: 'Pack energético requiere vidrio triple',
            incrementoPrecio: 180 // precio del vidrio triple
          })
        }
        
        // Verificar cambio de serie/perfil
        const serieActual = caracteristicasActuales.serie?.valor
        if (!serieActual || serieActual !== 'Serie 80') {
          cambios.push({
            productoId: linea.producto.id,
            productoNombre: linea.producto.nombre,
            caracteristica: 'serie',
            valorActual: serieActual || 'Serie 60',
            valorNuevo: 'Serie 80',
            razon: 'Pack energético incluye perfil premium',
            incrementoPrecio: 120 // diferencia de precio serie 80 vs 60
          })
        }
      }
    })
    
    return cambios
  }

  const handleActivarPack = () => {
    const cambios = calcularCambiosPack()
    
    if (cambios.length > 0) {
      setCambiosPropuestos(cambios)
      setMostrarConfirmacion(true)
    } else {
      // No hay cambios, activar directamente
      onPackToggle(true)
      registrarActivacionPack([])
    }
  }

  const aplicarCambiosPack = async () => {
    setAplicandoCambios(true)
    
    try {
      const nuevasLineas = lineas.map(linea => {
        if (linea.producto.categoria === 'ventana') {
          const caracteristicasActualizadas = { ...linea.caracteristicasSeleccionables }
          
          // Aplicar vidrio triple si no está configurado o es inferior
          const cristalActual = caracteristicasActualizadas.cristal?.valor
          if (!cristalActual || cristalActual !== 'Triple') {
            caracteristicasActualizadas.cristal = {
              valor: 'Triple',
              precio: 180,
              activada: true,
              razonCambio: 'Pack Energético'
            }
          }
          
          // Aplicar Serie 80 siempre (pack premium)
          caracteristicasActualizadas.serie = {
            valor: 'Serie 80',
            precio: undefined, // Se calcula en el precio base
            activada: true,
            razonCambio: 'Pack Energético'
          }
          
          return {
            ...linea,
            caracteristicasSeleccionables: caracteristicasActualizadas
          }
        }
        return linea
      })
      
      // Actualizar líneas
      onLineasUpdate(nuevasLineas)
      
      // Activar pack
      onPackToggle(true)
      
      // Registrar en sistema de acciones
      await registrarActivacionPack(cambiosPropuestos)
      
      // Cerrar modal
      setMostrarConfirmacion(false)
      
    } catch (error) {
      console.error('Error aplicando Pack Energético:', error)
    } finally {
      setAplicandoCambios(false)
    }
  }

  const registrarActivacionPack = async (cambios: any[]) => {
    try {
      await fetch('/api/acciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'registrar_evento',
          evento: {
            presupuestoId,
            tipo: 'pack_energetico_activado',
            fecha: new Date().toISOString(),
            datos: {
              tipoEvento: 'pack_energetico',
              cambiosAplicados: cambios.length,
              productosAfectados: cambios.map(c => c.productoId),
              incrementoTotal: cambios.reduce((total, c) => total + c.incrementoPrecio, 0),
              sesionId: `pack_energetico_${Date.now()}`
            }
          }
        })
      })
    } catch (error) {
      console.warn('Error registrando activación de Pack Energético:', error)
    }
  }

  const handleDesactivarPack = () => {
    onPackToggle(false)
    // Aquí podrías revertir los cambios si es necesario
  }

  const totalIncremento = cambiosPropuestos.reduce((total, cambio) => total + cambio.incrementoPrecio, 0)

  return (
    <>
      {/* Botón para activar/desactivar pack */}
      <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
        <div>
          <h3 className="font-medium text-green-900">Pack Energético</h3>
          <p className="text-sm text-green-700">
            Mejora automáticamente vidrio y perfil de todas las ventanas
          </p>
        </div>
        
        <Button
          color={packActivado ? 'red' : 'green'}
          onClick={packActivado ? handleDesactivarPack : handleActivarPack}
          disabled={aplicandoCambios}
        >
          {packActivado ? 'Desactivar Pack' : 'Activar Pack Energético'}
        </Button>
      </div>

      {/* Información del pack activado */}
      {packActivado && (
        <Alert color="green" className="mt-4">
          <CheckIcon />
          <strong>Pack Energético Activo</strong>
          <br />
          Todas las ventanas tienen vidrio triple y perfil Serie 80 premium.
        </Alert>
      )}

      {/* Modal de confirmación */}
      <Dialog open={mostrarConfirmacion} onClose={() => setMostrarConfirmacion(false)}>
        <DialogTitle>Confirmar Pack Energético</DialogTitle>
        <DialogBody>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              El Pack Energético realizará los siguientes cambios automáticos:
            </p>
            
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="space-y-3">
                {cambiosPropuestos.map((cambio, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div>
                      <strong>{cambio.productoNombre}</strong> - {cambio.caracteristica}
                      <br />
                      <span className="text-gray-500">
                        {cambio.valorActual} → {cambio.valorNuevo}
                      </span>
                    </div>
                    <div className="text-right">
                      +{cambio.incrementoPrecio}€
                    </div>
                  </div>
                ))}
                
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total incremento:</span>
                  <span>+{totalIncremento}€</span>
                </div>
              </div>
            </div>
            
            <Alert color="amber">
              <ExclamationTriangleIcon />
              Los cambios sobrescribirán configuraciones existentes de perfil, 
              pero respetarán configuraciones de vidrio si ya están configuradas con Triple.
            </Alert>
          </div>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setMostrarConfirmacion(false)}>
            Cancelar
          </Button>
          <Button 
            color="green" 
            onClick={aplicarCambiosPack}
            disabled={aplicandoCambios}
          >
            {aplicandoCambios ? 'Aplicando...' : 'Confirmar Pack Energético'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
} 