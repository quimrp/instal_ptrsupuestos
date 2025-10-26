'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'
import { Field, Label } from '@/components/catalyst/fieldset'
import { Select } from '@/components/catalyst/select'
import { Input } from '@/components/catalyst/input'
import { Textarea } from '@/components/catalyst/textarea'
import { Checkbox } from '@/components/catalyst/checkbox'
import { 
  TipoEtiqueta, 
  EtiquetaPresupuesto, 
  TipoAccion, 
  PrioridadAccion,
  AccionPendiente 
} from '@/types/acciones'

interface Props {
  presupuestoId: string
  etiquetasActuales: EtiquetaPresupuesto[]
  onEtiquetasActualizadas: (etiquetas: EtiquetaPresupuesto[]) => void
  onAccionCreada: (accion: AccionPendiente) => void
}

const TIPOS_ETIQUETAS: { value: TipoEtiqueta; label: string; description: string; color: string }[] = [
  { value: 'nuevo_lead', label: '🆕 Nuevo Lead', description: 'Cliente potencial reciente', color: 'blue' },
  { value: 'interés_alto', label: '🔥 Interés Alto', description: 'Muestra mucho interés', color: 'red' },
  { value: 'interés_medio', label: '🟡 Interés Medio', description: 'Interés moderado', color: 'yellow' },
  { value: 'precio_sensible', label: '💰 Sensible al Precio', description: 'Le preocupa el precio', color: 'orange' },
  { value: 'comparando_opciones', label: '⚖️ Comparando', description: 'Está comparando opciones', color: 'purple' },
  { value: 'muy_interesado', label: '⭐ Muy Interesado', description: 'Alto potencial de cierre', color: 'green' },
  { value: 'opciones_premium', label: '✨ Premium', description: 'Prefiere opciones premium', color: 'indigo' },
  { value: 'personaliza_mucho', label: '🔧 Personaliza Mucho', description: 'Explora muchas opciones', color: 'cyan' },
  { value: 'indeciso_opciones', label: '🤔 Indeciso', description: 'Cambia opciones frecuentemente', color: 'gray' },
  { value: 'servicio_completo', label: '🎯 Servicio Completo', description: 'Quiere servicios adicionales', color: 'teal' },
  { value: 'respuesta_rapida', label: '🚨 Urgencia Real', description: 'Necesidad urgente', color: 'red' },
  { value: 'repetidor', label: '🔄 Cliente Recurrente', description: 'Ya ha comprado antes', color: 'green' },
  
  // 🎯 NUEVAS ETIQUETAS PARA AUTOMATIZACIÓN N8N
  { value: 'urgencia_2_dias', label: '🚨 Urgencia 2 Días', description: 'Presupuesto vence en 2 días', color: 'red' },
  { value: 'urgencia_5_dias', label: '⚠️ Urgencia 5 Días', description: 'Presupuesto vence en 5 días', color: 'orange' },
  { value: 'vencido_3_dias', label: '📞 Vencido 3 Días', description: 'Presupuesto vencido hace 3 días', color: 'purple' },
  { value: 'oferta_disponible', label: '🎁 Oferta Disponible', description: 'Oferta especial disponible', color: 'green' },
  { value: 'valoracion_interes', label: '🤔 Valoración Interés', description: 'Evaluando interés del cliente', color: 'blue' },
  { value: 'no_interesado', label: '🚫 No Interesado', description: 'Cliente no está interesado', color: 'gray' },
  { value: 'interesado', label: '✅ Interesado', description: 'Cliente muestra interés', color: 'green' },
  { value: 'pendiente_respuesta', label: '⏳ Pendiente Respuesta', description: 'Esperando respuesta del cliente', color: 'yellow' },
]

const TIPOS_ACCIONES: { value: TipoAccion; label: string; description: string }[] = [
  { value: 'enviar_email', label: '📧 Enviar Email', description: 'Envío de email personalizado' },
  { value: 'activar_descuento', label: '💰 Activar Descuento', description: 'Aplicar descuento específico' },
  { value: 'enviar_whatsapp', label: '📱 Enviar WhatsApp', description: 'Mensaje por WhatsApp' },
  { value: 'alerta_comercial', label: '🔔 Alerta Comercial', description: 'Notificar al equipo comercial' },
  { value: 'encuesta_inteligente', label: '🧩 Encuesta', description: 'Enviar encuesta personalizada' },
  { value: 'llamada_sugerida', label: '☎️ Llamada', description: 'Programar llamada comercial' },
]

const PRIORIDADES: { value: PrioridadAccion; label: string; color: string }[] = [
  { value: 'critica', label: 'Crítica', color: 'red' },
  { value: 'alta', label: 'Alta', color: 'orange' },
  { value: 'media', label: 'Media', color: 'yellow' },
  { value: 'baja', label: 'Baja', color: 'blue' },
]

export default function GestionEtiquetasAcciones({ 
  presupuestoId, 
  etiquetasActuales, 
  onEtiquetasActualizadas,
  onAccionCreada 
}: Props) {
  const [mostrarModalEtiquetas, setMostrarModalEtiquetas] = useState(false)
  const [mostrarModalAcciones, setMostrarModalAcciones] = useState(false)
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState<TipoEtiqueta[]>([])
  const [loading, setLoading] = useState(false)

  // Estados para crear acción
  const [tipoAccion, setTipoAccion] = useState<TipoAccion>('enviar_email')
  const [prioridadAccion, setPrioridadAccion] = useState<PrioridadAccion>('media')
  const [tituloAccion, setTituloAccion] = useState('')
  const [descripcionAccion, setDescripcionAccion] = useState('')
  const [parametrosAccion, setParametrosAccion] = useState('')

  useEffect(() => {
    setEtiquetasSeleccionadas(etiquetasActuales.map(e => e.categoria as TipoEtiqueta))
  }, [etiquetasActuales])

  const toggleEtiqueta = (tipo: TipoEtiqueta) => {
    setEtiquetasSeleccionadas(prev => 
      prev.includes(tipo) 
        ? prev.filter(t => t !== tipo)
        : [...prev, tipo]
    )
  }

  const guardarEtiquetas = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/acciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'actualizar_etiquetas',
          presupuestoId,
          etiquetas: etiquetasSeleccionadas
        })
      })

      if (response.ok) {
        const nuevasEtiquetas: EtiquetaPresupuesto[] = etiquetasSeleccionadas.map(tipo => ({
          id: Date.now().toString() + Math.random(),
          presupuestoId,
          categoria: tipo,
          nombre: TIPOS_ETIQUETAS.find(t => t.value === tipo)?.label || tipo,
          valor: '',
          fechaAsignacion: new Date().toISOString(),
          asignadoPor: 'manual',
          activa: true
        }))
        
        onEtiquetasActualizadas(nuevasEtiquetas)
        setMostrarModalEtiquetas(false)
      }
    } catch (error) {
      console.error('Error guardando etiquetas:', error)
      alert('Error al guardar etiquetas')
    } finally {
      setLoading(false)
    }
  }

  const crearAccion = async () => {
    if (!tituloAccion.trim()) {
      alert('El título es obligatorio')
      return
    }

    setLoading(true)
    try {
      let parametros: any = {}
      
      // Parsear parámetros según el tipo de acción
      if (parametrosAccion.trim()) {
        try {
          parametros = JSON.parse(parametrosAccion)
        } catch {
          // Si no es JSON válido, usar como texto plano
          parametros = { mensaje: parametrosAccion }
        }
      }

      const response = await fetch('/api/acciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'crear_accion_manual',
          presupuestoId,
          tipo: tipoAccion,
          prioridad: prioridadAccion,
          titulo: tituloAccion,
          descripcion: descripcionAccion,
          parametros
        })
      })

      if (response.ok) {
        const nuevaAccion = await response.json()
        onAccionCreada(nuevaAccion)
        setMostrarModalAcciones(false)
        
        // Limpiar formulario
        setTituloAccion('')
        setDescripcionAccion('')
        setParametrosAccion('')
        setTipoAccion('enviar_email')
        setPrioridadAccion('media')
      }
    } catch (error) {
      console.error('Error creando acción:', error)
      alert('Error al crear acción')
    } finally {
      setLoading(false)
    }
  }

  const getEtiquetaInfo = (categoria: string) => {
    return TIPOS_ETIQUETAS.find(t => t.value === categoria) || {
      value: categoria as TipoEtiqueta,
      label: categoria,
      description: '',
      color: 'gray'
    }
  }

  const getPlaceholderParametros = () => {
    switch (tipoAccion) {
      case 'enviar_email':
        return '{"asunto": "Seguimiento presupuesto", "plantilla": "seguimiento", "datos": {"descuento": "10%"}}'
      case 'activar_descuento':
        return '{"tipo": "porcentaje", "valor": 10, "validoHasta": "2024-12-31"}'
      case 'enviar_whatsapp':
        return '{"mensaje": "Hola! Te escribo para hacer seguimiento de tu presupuesto..."}'
      case 'alerta_comercial':
        return '{"urgencia": "alta", "motivo": "Cliente muy interesado, contactar hoy"}'
      case 'llamada_sugerida':
        return '{"fecha": "2024-01-20", "hora": "10:00", "duracion": 30}'
      default:
        return '{"parametro": "valor"}'
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          🏷️ Gestión Manual de Etiquetas y Acciones
        </h3>
        <div className="flex gap-2">
          <Button 
            onClick={() => setMostrarModalEtiquetas(true)}
          >
            Gestionar Etiquetas
          </Button>
          <Button 
            color="green"
            onClick={() => setMostrarModalAcciones(true)}
          >
            Crear Acción
          </Button>
        </div>
      </div>

      {/* Etiquetas actuales */}
      <Field className="mb-4">
        <Label className="text-sm font-medium text-gray-700 mb-2 block">
          Etiquetas Actuales ({etiquetasActuales.length})
        </Label>
        <div data-slot="control" className="flex flex-wrap gap-2">
          {etiquetasActuales.length === 0 ? (
            <span className="text-gray-500 text-sm">No hay etiquetas asignadas</span>
          ) : (
            etiquetasActuales.map((etiqueta) => {
              const info = getEtiquetaInfo(etiqueta.categoria)
              return (
                <Badge key={etiqueta.id} color={info.color as any}>
                  {info.label}
                </Badge>
              )
            })
          )}
        </div>
      </Field>

      {/* Modal de Gestión de Etiquetas */}
      <Dialog open={mostrarModalEtiquetas} onClose={setMostrarModalEtiquetas}>
        <DialogTitle>🏷️ Gestionar Etiquetas del Presupuesto</DialogTitle>
        <DialogDescription>
          Selecciona las etiquetas que quieres asignar a este presupuesto. 
          Las etiquetas ayudan a clasificar y hacer seguimiento personalizado.
        </DialogDescription>
        <DialogBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TIPOS_ETIQUETAS.map((etiqueta) => (
              <div 
                key={etiqueta.value}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  etiquetasSeleccionadas.includes(etiqueta.value)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => toggleEtiqueta(etiqueta.value)}
              >
                <div className="flex items-center space-x-3">
                  <Checkbox
                    checked={etiquetasSeleccionadas.includes(etiqueta.value)}
                    onChange={() => toggleEtiqueta(etiqueta.value)}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{etiqueta.label}</div>
                    <div className="text-xs text-gray-500">{etiqueta.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setMostrarModalEtiquetas(false)}>
            Cancelar
          </Button>
          <Button onClick={guardarEtiquetas} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Etiquetas'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de Crear Acción */}
      <Dialog open={mostrarModalAcciones} onClose={setMostrarModalAcciones} size="2xl">
        <DialogTitle>⚡ Crear Acción Manual</DialogTitle>
        <DialogDescription>
          Crea una acción personalizada que será agregada a la cola de acciones pendientes 
          para su aprobación y ejecución.
        </DialogDescription>
        <DialogBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field>
              <Label>Tipo de Acción</Label>
              <Select 
                value={tipoAccion} 
                onChange={(e) => setTipoAccion(e.target.value as TipoAccion)}
              >
                {TIPOS_ACCIONES.map(tipo => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </Select>
              <div className="text-xs text-gray-500 mt-1">
                {TIPOS_ACCIONES.find(t => t.value === tipoAccion)?.description}
              </div>
            </Field>

            <Field>
              <Label>Prioridad</Label>
              <Select 
                value={prioridadAccion} 
                onChange={(e) => setPrioridadAccion(e.target.value as PrioridadAccion)}
              >
                {PRIORIDADES.map(prioridad => (
                  <option key={prioridad.value} value={prioridad.value}>
                    {prioridad.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field>
            <Label>Título de la Acción *</Label>
            <Input
              value={tituloAccion}
              onChange={(e) => setTituloAccion(e.target.value)}
              placeholder="Ej: Llamar cliente para cerrar venta"
            />
          </Field>

          <Field>
            <Label>Descripción</Label>
            <Textarea
              value={descripcionAccion}
              onChange={(e) => setDescripcionAccion(e.target.value)}
              placeholder="Descripción detallada de la acción a realizar..."
              rows={3}
            />
          </Field>

          <Field>
            <Label>Parámetros (JSON)</Label>
            <Textarea
              value={parametrosAccion}
              onChange={(e) => setParametrosAccion(e.target.value)}
              placeholder={getPlaceholderParametros()}
              rows={4}
              className="font-mono text-sm"
            />
            <div className="text-xs text-gray-500 mt-1">
              Parámetros específicos en formato JSON. Opcional según el tipo de acción.
            </div>
          </Field>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setMostrarModalAcciones(false)}>
            Cancelar
          </Button>
          <Button color="green" onClick={crearAccion} disabled={loading}>
            {loading ? 'Creando...' : 'Crear Acción'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
} 