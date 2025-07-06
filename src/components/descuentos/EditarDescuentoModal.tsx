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

type EditarDescuentoModalProps = {
  isOpen: boolean
  onClose: () => void
  onActualizar: (id: string, descuento: Partial<Descuento>) => Promise<void>
  descuento: Descuento | null
}

export function EditarDescuentoModal({ isOpen, onClose, onActualizar, descuento }: EditarDescuentoModalProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    tipo: 'porcentaje' as TipoDescuento,
    valor: 0,
    fechaInicio: '',
    fechaFin: '',
    condicion: '',
    estado: 'pendiente' as EstadoDescuento,
    presupuestoId: '',
    packId: '',
    notas_admin: ''
  })

  const [configuracionUrgencia, setConfiguracionUrgencia] = useState<ConfiguracionUrgencia>({
    diasAntes5: 10,
    diasAntes2: 15,
    diasDespues5: 0,
    activo: true
  })

  const [guardando, setGuardando] = useState(false)

  // Cargar datos del descuento cuando se abre el modal
  useEffect(() => {
    if (descuento && isOpen) {
      setFormData({
        nombre: descuento.nombre,
        descripcion: descuento.descripcion,
        tipo: descuento.tipo,
        valor: descuento.valor,
        fechaInicio: descuento.fechaInicio.split('T')[0],
        fechaFin: descuento.fechaFin.split('T')[0],
        condicion: descuento.condicion,
        estado: descuento.estado,
        presupuestoId: descuento.presupuestoId || '',
        packId: descuento.packId || '',
        notas_admin: descuento.notas_admin || ''
      })

      if (descuento.configuracionUrgencia) {
        setConfiguracionUrgencia(descuento.configuracionUrgencia)
      }
    }
  }, [descuento, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!descuento) return

    setGuardando(true)

    try {
      const datosActualizados: Partial<Descuento> = {
        ...formData,
        presupuestoId: formData.presupuestoId || null,
        packId: formData.packId || null,
        configuracionUrgencia: formData.tipo === 'urgencia_temporal' ? configuracionUrgencia : undefined
      }

      await onActualizar(descuento.id, datosActualizados)
      onClose()
    } catch (error) {
      console.error('Error actualizando descuento:', error)
      alert('Error al actualizar el descuento')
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

  if (!descuento) return null

  return (
    <Dialog open={isOpen} onClose={onClose} size="3xl">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Editar Descuento: {descuento.nombre}</DialogTitle>
        
        <DialogBody className="space-y-6">
          {/* Información del Descuento */}
          <div className="bg-zinc-50 p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge color="blue">ID: {descuento.id.slice(-8)}</Badge>
              <Badge color={descuento.estado === 'validado' ? 'green' : 'yellow'}>
                {descuento.estado}
              </Badge>
              <span className="text-sm text-zinc-600">
                Creado: {new Date(descuento.fecha_creacion).toLocaleDateString()}
              </span>
            </div>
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
                <option value="aplicado">Aplicado</option>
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
                disabled={formData.estado === 'aplicado'}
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
                  disabled={formData.estado === 'aplicado'}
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
                    disabled={formData.estado === 'aplicado'}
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
                    disabled={formData.estado === 'aplicado'}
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
                    disabled={formData.estado === 'aplicado'}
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

          {/* Información de Aplicación */}
          {descuento.aplicadoEn && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Información de Aplicación</h3>
              <p className="text-sm text-green-700">
                Aplicado el: {new Date(descuento.aplicadoEn).toLocaleString()}
                <br />
                Por: {descuento.creadoPor}
              </p>
              <p className="text-sm text-green-600 mt-2">
                <strong>Nota:</strong> Los descuentos aplicados tienen campos limitados para edición para mantener la integridad de los datos.
              </p>
            </div>
          )}
        </DialogBody>

        <DialogActions>
          <Button plain onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" disabled={guardando}>
            {guardando ? 'Actualizando...' : 'Actualizar Descuento'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
