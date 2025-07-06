'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogBody, DialogActions } from '@/components/catalyst/dialog'
import { Button } from '@/components/catalyst/button'
import { Input } from '@/components/catalyst/input'
import { Select } from '@/components/catalyst/select'
import { Textarea } from '@/components/catalyst/textarea'
import { Field, Label } from '@/components/catalyst/fieldset'
import { Switch, SwitchField } from '@/components/catalyst/switch'
import { Badge } from '@/components/catalyst/badge'
import type { Descuento, TipoDescuento, EstadoDescuento, ConfiguracionUrgencia } from '@/types/descuentos'

type CrearDescuentoModalProps = {
  isOpen: boolean
  onClose: () => void
  onCrear: (descuento: Omit<Descuento, 'id' | 'aplicadoEn'>) => Promise<void>
}

type PlantillaDescuento = {
  id: string
  nombre: string
  tipo: TipoDescuento
  valor: number
  descripcion: string
  condicion: string
  configuracionUrgencia?: ConfiguracionUrgencia
}

const PLANTILLAS_PREDEFINIDAS: PlantillaDescuento[] = [
  {
    id: 'urgencia_5_2',
    nombre: 'Urgencia Temporal Estándar',
    tipo: 'urgencia_temporal',
    valor: 0,
    descripcion: 'Descuento progresivo por proximidad a fecha de caducidad',
    condicion: 'Aplicación automática basada en tiempo restante',
    configuracionUrgencia: {
      diasAntes5: 10,
      diasAntes2: 15,
      diasDespues5: 0,
      activo: true
    }
  },
  {
    id: 'porcentaje_general',
    nombre: 'Descuento Porcentual General',
    tipo: 'porcentaje',
    valor: 10,
    descripcion: 'Descuento de porcentaje aplicable a cualquier presupuesto',
    condicion: 'Sin restricciones especiales'
  },
  {
    id: 'descuento_fijo_urgente',
    nombre: 'Descuento Fijo de Urgencia',
    tipo: 'fijo',
    valor: 100,
    descripcion: 'Descuento de cantidad fija para cerrar ventas rápidamente',
    condicion: 'Para presupuestos de alto valor o clientes VIP'
  },
  {
    id: 'pack_premium',
    nombre: 'Pack Premium Gratuito',
    tipo: 'pack_gratuito',
    valor: 200,
    descripcion: 'Pack premium gratuito para fidelizar clientes',
    condicion: 'Cliente con 3+ presupuestos anteriores'
  }
]

type ReglaActivacion = {
  tipo: 'tiempo' | 'comportamiento' | 'valor' | 'manual'
  configuracion: Record<string, any>
  activa: boolean
}

export function CrearDescuentoModal({ isOpen, onClose, onCrear }: CrearDescuentoModalProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    tipo: 'porcentaje' as TipoDescuento,
    valor: 0,
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    condicion: '',
    estado: 'pendiente' as EstadoDescuento,
    presupuestoId: '',
    packId: '',
    creadoPor: 'admin',
    notas_admin: ''
  })

  const [configuracionUrgencia, setConfiguracionUrgencia] = useState<ConfiguracionUrgencia>({
    diasAntes5: 10,
    diasAntes2: 15,
    diasDespues5: 0,
    activo: true
  })

  const [reglasActivacion, setReglasActivacion] = useState<ReglaActivacion[]>([
    {
      tipo: 'manual',
      configuracion: {},
      activa: true
    }
  ])

  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState<string>('')
  const [mostrarReglas, setMostrarReglas] = useState(false)
  const [guardando, setGuardando] = useState(false)

  // Aplicar plantilla seleccionada
  useEffect(() => {
    if (plantillaSeleccionada) {
      const plantilla = PLANTILLAS_PREDEFINIDAS.find(p => p.id === plantillaSeleccionada)
      if (plantilla) {
        setFormData(prev => ({
          ...prev,
          nombre: plantilla.nombre,
          tipo: plantilla.tipo,
          valor: plantilla.valor,
          descripcion: plantilla.descripcion,
          condicion: plantilla.condicion
        }))
        
        if (plantilla.configuracionUrgencia) {
          setConfiguracionUrgencia(plantilla.configuracionUrgencia)
        }
      }
    }
  }, [plantillaSeleccionada])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGuardando(true)

    try {
      const nuevoDescuento: Omit<Descuento, 'id' | 'aplicadoEn'> = {
        ...formData,
        presupuestoId: formData.presupuestoId || null,
        packId: formData.packId || null,
        fecha_creacion: new Date().toISOString(),
        configuracionUrgencia: formData.tipo === 'urgencia_temporal' ? configuracionUrgencia : undefined
      }

      await onCrear(nuevoDescuento)
      
      // Resetear formulario
      setFormData({
        nombre: '',
        descripcion: '',
        tipo: 'porcentaje',
        valor: 0,
        fechaInicio: new Date().toISOString().split('T')[0],
        fechaFin: '',
        condicion: '',
        estado: 'pendiente',
        presupuestoId: '',
        packId: '',
        creadoPor: 'admin',
        notas_admin: ''
      })
      setPlantillaSeleccionada('')
      setMostrarReglas(false)
      
      onClose()
    } catch (error) {
      console.error('Error creando descuento:', error)
      alert('Error al crear el descuento')
    } finally {
      setGuardando(false)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const agregarReglaActivacion = () => {
    setReglasActivacion(prev => [...prev, {
      tipo: 'tiempo',
      configuracion: {},
      activa: true
    }])
  }

  const actualizarReglaActivacion = (index: number, updates: Partial<ReglaActivacion>) => {
    setReglasActivacion(prev => prev.map((regla, i) => 
      i === index ? { ...regla, ...updates } : regla
    ))
  }

  const eliminarReglaActivacion = (index: number) => {
    setReglasActivacion(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={isOpen} onClose={onClose} size="4xl">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Crear Nuevo Descuento</DialogTitle>
        
        <DialogBody className="space-y-6">
          {/* Selector de Plantillas */}
          <div className="bg-zinc-50 p-4 rounded-lg">
            <Field>
              <Label>Usar Plantilla Predefinida (Opcional)</Label>
              <Select
                value={plantillaSeleccionada}
                onChange={(e) => setPlantillaSeleccionada(e.target.value)}
              >
                <option value="">-- Crear desde cero --</option>
                {PLANTILLAS_PREDEFINIDAS.map(plantilla => (
                  <option key={plantilla.id} value={plantilla.id}>
                    {plantilla.nombre} ({plantilla.tipo})
                  </option>
                ))}
              </Select>
              {plantillaSeleccionada && (
                <p className="text-sm text-zinc-600 mt-1">
                  {PLANTILLAS_PREDEFINIDAS.find(p => p.id === plantillaSeleccionada)?.descripcion}
                </p>
              )}
            </Field>
          </div>

          {/* Información Básica */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field>
              <Label>Nombre del Descuento</Label>
              <Input
                type="text"
                value={formData.nombre}
                onChange={(e) => handleChange('nombre', e.target.value)}
                placeholder="Ej: Descuento Black Friday"
                required
              />
            </Field>

            <Field>
              <Label>Tipo de Descuento</Label>
              <Select
                value={formData.tipo}
                onChange={(e) => handleChange('tipo', e.target.value as TipoDescuento)}
              >
                <option value="porcentaje">Porcentaje</option>
                <option value="fijo">Cantidad Fija</option>
                <option value="pack_gratuito">Pack Gratuito</option>
                <option value="urgencia_temporal">Urgencia Temporal</option>
              </Select>
            </Field>

            {formData.tipo !== 'urgencia_temporal' && (
              <Field>
                <Label>Valor</Label>
                <Input
                  type="number"
                  value={formData.valor}
                  onChange={(e) => handleChange('valor', Number(e.target.value))}
                  placeholder={formData.tipo === 'porcentaje' ? '10' : '50'}
                  required
                  min="0"
                  step={formData.tipo === 'porcentaje' ? '0.1' : '1'}
                />
                <p className="text-sm text-zinc-500 mt-1">
                  {formData.tipo === 'porcentaje' && 'Porcentaje sin el símbolo %'}
                  {formData.tipo === 'fijo' && 'Cantidad en euros'}
                  {formData.tipo === 'pack_gratuito' && 'Valor del pack gratuito en euros'}
                </p>
              </Field>
            )}

            <Field>
              <Label>Estado</Label>
              <Select
                value={formData.estado}
                onChange={(e) => handleChange('estado', e.target.value as EstadoDescuento)}
              >
                <option value="pendiente">Pendiente</option>
                <option value="validado">Validado</option>
                <option value="rechazado">Rechazado</option>
              </Select>
            </Field>

            <Field>
              <Label>Fecha de Inicio</Label>
              <Input
                type="date"
                value={formData.fechaInicio}
                onChange={(e) => handleChange('fechaInicio', e.target.value)}
                required
              />
            </Field>

            <Field>
              <Label>Fecha de Fin</Label>
              <Input
                type="date"
                value={formData.fechaFin}
                onChange={(e) => handleChange('fechaFin', e.target.value)}
                required
              />
            </Field>

            <Field>
              <Label>ID Presupuesto (Opcional)</Label>
              <Input
                type="text"
                value={formData.presupuestoId}
                onChange={(e) => handleChange('presupuestoId', e.target.value)}
                placeholder="Dejar vacío para descuento global"
              />
            </Field>

            {formData.tipo === 'pack_gratuito' && (
              <Field>
                <Label>ID del Pack</Label>
                <Input
                  type="text"
                  value={formData.packId}
                  onChange={(e) => handleChange('packId', e.target.value)}
                  placeholder="pack_premium_001"
                />
              </Field>
            )}
          </div>

          {/* Configuración Urgencia Temporal */}
          {formData.tipo === 'urgencia_temporal' && (
            <div className="bg-amber-50 p-4 rounded-lg space-y-4">
              <h3 className="font-medium text-amber-900">Configuración de Urgencia Temporal</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field>
                  <Label>% Descuento 5 días antes</Label>
                  <Input
                    type="number"
                    value={configuracionUrgencia.diasAntes5}
                    onChange={(e) => setConfiguracionUrgencia(prev => ({
                      ...prev,
                      diasAntes5: Number(e.target.value)
                    }))}
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </Field>
                <Field>
                  <Label>% Descuento 2 días antes</Label>
                  <Input
                    type="number"
                    value={configuracionUrgencia.diasAntes2}
                    onChange={(e) => setConfiguracionUrgencia(prev => ({
                      ...prev,
                      diasAntes2: Number(e.target.value)
                    }))}
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </Field>
                <SwitchField>
                  <Label>Activo</Label>
                  <Switch
                    checked={configuracionUrgencia.activo}
                    onChange={(checked) => setConfiguracionUrgencia(prev => ({
                      ...prev,
                      activo: checked
                    }))}
                  />
                </SwitchField>
              </div>
              <p className="text-sm text-amber-700">
                El descuento se aplica automáticamente basado en el tiempo restante hasta la fecha de caducidad del presupuesto.
              </p>
            </div>
          )}

          {/* Campos de texto */}
          <div className="space-y-4">
            <Field>
              <Label>Descripción</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => handleChange('descripcion', e.target.value)}
                placeholder="Descripción detallada del descuento"
                rows={3}
                required
              />
            </Field>

            <Field>
              <Label>Condiciones de Aplicación</Label>
              <Textarea
                value={formData.condicion}
                onChange={(e) => handleChange('condicion', e.target.value)}
                placeholder="Ej: Compra mínima de 500€, Cliente nuevo, etc."
                rows={2}
                required
              />
            </Field>

            <Field>
              <Label>Notas Administrativas (Internas)</Label>
              <Textarea
                value={formData.notas_admin}
                onChange={(e) => handleChange('notas_admin', e.target.value)}
                placeholder="Notas internas para el equipo de administración"
                rows={2}
              />
            </Field>
          </div>

          {/* Reglas de Activación Avanzadas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Reglas de Activación Automática</h3>
              <Button 
                type="button" 
                plain 
                onClick={() => setMostrarReglas(!mostrarReglas)}
              >
                {mostrarReglas ? 'Ocultar' : 'Configurar'} Reglas
              </Button>
            </div>

            {mostrarReglas && (
              <div className="bg-blue-50 p-4 rounded-lg space-y-4">
                {reglasActivacion.map((regla, index) => (
                  <div key={index} className="bg-white p-3 rounded border space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge color="blue">Regla {index + 1}</Badge>
                      {index > 0 && (
                        <Button 
                          type="button" 
                          plain 
                          onClick={() => eliminarReglaActivacion(index)}
                          className="text-red-600"
                        >
                          Eliminar
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field>
                        <Label>Tipo de Regla</Label>
                        <Select
                          value={regla.tipo}
                          onChange={(e) => actualizarReglaActivacion(index, { 
                            tipo: e.target.value as any 
                          })}
                        >
                          <option value="manual">Activación Manual</option>
                          <option value="tiempo">Basada en Tiempo</option>
                          <option value="comportamiento">Comportamiento Cliente</option>
                          <option value="valor">Valor del Presupuesto</option>
                        </Select>
                      </Field>

                      <SwitchField>
                        <Label>Regla Activa</Label>
                        <Switch
                          checked={regla.activa}
                          onChange={(checked) => actualizarReglaActivacion(index, { 
                            activa: checked 
                          })}
                        />
                      </SwitchField>
                    </div>

                    {/* Configuración específica por tipo de regla */}
                    {regla.tipo === 'tiempo' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field>
                          <Label>Días antes de caducidad</Label>
                          <Input
                            type="number"
                            placeholder="3"
                            min="0"
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, diasAntes: Number(e.target.value) }
                            })}
                          />
                        </Field>
                        <Field>
                          <Label>Hora específica</Label>
                          <Input
                            type="time"
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, hora: e.target.value }
                            })}
                          />
                        </Field>
                      </div>
                    )}

                    {regla.tipo === 'comportamiento' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field>
                          <Label>Número de visitas</Label>
                          <Input
                            type="number"
                            placeholder="3"
                            min="1"
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, visitas: Number(e.target.value) }
                            })}
                          />
                        </Field>
                        <Field>
                          <Label>Acción específica</Label>
                          <Select
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, accion: e.target.value }
                            })}
                          >
                            <option value="">Seleccionar acción</option>
                            <option value="descarga_pdf">Descarga PDF</option>
                            <option value="compartir">Compartir presupuesto</option>
                            <option value="comentario">Dejar comentario</option>
                          </Select>
                        </Field>
                      </div>
                    )}

                    {regla.tipo === 'valor' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field>
                          <Label>Valor mínimo (€)</Label>
                          <Input
                            type="number"
                            placeholder="500"
                            min="0"
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, valorMinimo: Number(e.target.value) }
                            })}
                          />
                        </Field>
                        <Field>
                          <Label>Valor máximo (€)</Label>
                          <Input
                            type="number"
                            placeholder="2000"
                            min="0"
                            onChange={(e) => actualizarReglaActivacion(index, {
                              configuracion: { ...regla.configuracion, valorMaximo: Number(e.target.value) }
                            })}
                          />
                        </Field>
                      </div>
                    )}
                  </div>
                ))}

                <Button 
                  type="button" 
                  plain 
                  onClick={agregarReglaActivacion}
                  className="w-full"
                >
                  + Agregar Nueva Regla
                </Button>
              </div>
            )}
          </div>
        </DialogBody>

        <DialogActions>
          <Button plain onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" disabled={guardando}>
            {guardando ? 'Creando...' : 'Crear Descuento'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
