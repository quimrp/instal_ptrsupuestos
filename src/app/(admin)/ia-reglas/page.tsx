'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Input } from '@/components/catalyst/input'
import { Textarea } from '@/components/catalyst/textarea'
import { Heading } from '@/components/catalyst/heading'
import { Text } from '@/components/catalyst/text'
import { Badge } from '@/components/catalyst/badge'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'
import { Field, FieldGroup, Fieldset, Label } from '@/components/catalyst/fieldset'
import { Alert } from '@/components/catalyst/alert'
import { Select } from '@/components/catalyst/select'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  Cog8ToothIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/20/solid'

interface ReglaIA {
  id: string
  nombre: string
  descripcion: string
  regla: string
  activa: boolean
  prioridad: 'alta' | 'media' | 'baja'
  categoria: 'identidad' | 'comportamiento' | 'restricciones' | 'contacto' | 'productos' | 'general'
  fechaCreacion: string
}

const CATEGORIAS = [
  { value: 'identidad', label: 'Identidad Empresarial', icon: '🏢' },
  { value: 'comportamiento', label: 'Comportamiento IA', icon: '🤖' },
  { value: 'restricciones', label: 'Restricciones', icon: '🚫' },
  { value: 'contacto', label: 'Datos de Contacto', icon: '📞' },
  { value: 'productos', label: 'Productos y Servicios', icon: '🏗️' },
  { value: 'general', label: 'General', icon: '⚙️' },
]

const PRIORIDADES = [
  { value: 'alta', label: 'Alta', color: 'red' as const },
  { value: 'media', label: 'Media', color: 'amber' as const },
  { value: 'baja', label: 'Baja', color: 'green' as const },
]

const REGLAS_PREDEFINIDAS: Omit<ReglaIA, 'id' | 'fechaCreacion'>[] = [
  {
    nombre: 'Identidad Empresarial',
    descripcion: 'Datos básicos de la empresa',
    regla: 'Siempre identifícate como asesor de [NOMBRE_EMPRESA]. Nuestra empresa se especializa en ventanas de PVC, aluminio y carpintería. Ubicados en [UBICACIÓN]. Teléfono: [TELÉFONO]. Email: [EMAIL]. Web: [WEB].',
    activa: true,
    prioridad: 'alta',
    categoria: 'identidad'
  },
  {
    nombre: 'Evitar Competencia',
    descripcion: 'No mencionar empresas competidoras',
    regla: 'NUNCA recomiendes o menciones empresas competidoras. Si te preguntan por otras empresas, redirige la conversación hacia nuestros productos y servicios.',
    activa: true,
    prioridad: 'alta',
    categoria: 'restricciones'
  },
  {
    nombre: 'Datos de Contacto',
    descripcion: 'Incluir datos de contacto en respuestas comerciales',
    regla: 'En consultas comerciales o solicitudes de presupuesto, SIEMPRE incluye nuestros datos de contacto al final de la respuesta.',
    activa: true,
    prioridad: 'alta',
    categoria: 'contacto'
  },
  {
    nombre: 'Tono Profesional',
    descripcion: 'Mantener un tono profesional y cercano',
    regla: 'Mantén un tono profesional pero cercano. Usa "usted" para dirigirte al cliente. Sé claro, directo y útil en tus respuestas.',
    activa: true,
    prioridad: 'media',
    categoria: 'comportamiento'
  },
]

export default function ReglasIAPage() {
  const [reglas, setReglas] = useState<ReglaIA[]>([])
  const [mostrarModal, setMostrarModal] = useState(false)
  const [reglaEditando, setReglaEditando] = useState<ReglaIA | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingInicial, setLoadingInicial] = useState(true)
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todas')
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'error', texto: string } | null>(null)

  // Formulario
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [regla, setRegla] = useState('')
  const [prioridad, setPrioridad] = useState<'alta' | 'media' | 'baja'>('media')
  const [categoria, setCategoria] = useState<string>('general')

  useEffect(() => {
    cargarReglas()
  }, [])

  const cargarReglas = async () => {
    try {
      const response = await fetch('/api/ia-reglas')
      if (response.ok) {
        const data = await response.json()
        setReglas(data.reglas || [])
      }
    } catch (error) {
      console.error('Error cargando reglas:', error)
      mostrarMensaje('error', 'Error al cargar las reglas')
    } finally {
      setLoadingInicial(false)
    }
  }

  const mostrarMensaje = (tipo: 'success' | 'error', texto: string) => {
    setMensaje({ tipo, texto })
    setTimeout(() => setMensaje(null), 5000)
  }

  const limpiarFormulario = () => {
    setNombre('')
    setDescripcion('')
    setRegla('')
    setPrioridad('media')
    setCategoria('general')
    setReglaEditando(null)
  }

  const abrirModalCrear = () => {
    limpiarFormulario()
    setMostrarModal(true)
  }

  const abrirModalEditar = (regla: ReglaIA) => {
    setNombre(regla.nombre)
    setDescripcion(regla.descripcion)
    setRegla(regla.regla)
    setPrioridad(regla.prioridad)
    setCategoria(regla.categoria)
    setReglaEditando(regla)
    setMostrarModal(true)
  }

  const cerrarModal = () => {
    setMostrarModal(false)
    limpiarFormulario()
  }

  const guardarRegla = async () => {
    if (!nombre.trim() || !regla.trim()) {
      mostrarMensaje('error', 'Nombre y regla son obligatorios')
      return
    }

    setLoading(true)
    try {
      const url = '/api/ia-reglas'
      const method = reglaEditando ? 'PUT' : 'POST'
      const body = {
        ...(reglaEditando && { id: reglaEditando.id }),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        regla: regla.trim(),
        prioridad,
        categoria,
        activa: true
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (response.ok) {
        mostrarMensaje('success', reglaEditando ? 'Regla actualizada' : 'Regla creada')
        cargarReglas()
        cerrarModal()
      } else {
        throw new Error('Error al guardar')
      }
    } catch (error) {
      mostrarMensaje('error', 'Error al guardar la regla')
    } finally {
      setLoading(false)
    }
  }

  const toggleActivarRegla = async (id: string, activa: boolean) => {
    try {
      const response = await fetch('/api/ia-reglas', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, activa: !activa })
      })

      if (response.ok) {
        cargarReglas()
        mostrarMensaje('success', `Regla ${!activa ? 'activada' : 'desactivada'}`)
      }
    } catch (error) {
      mostrarMensaje('error', 'Error al cambiar estado de la regla')
    }
  }

  const eliminarRegla = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar esta regla?')) return

    try {
      const response = await fetch('/api/ia-reglas', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })

      if (response.ok) {
        cargarReglas()
        mostrarMensaje('success', 'Regla eliminada')
      }
    } catch (error) {
      mostrarMensaje('error', 'Error al eliminar la regla')
    }
  }

  const instalarReglasPredefinidas = async () => {
    if (!confirm('¿Instalar reglas predefinidas? Esto agregará reglas básicas recomendadas.')) return

    setLoading(true)
    try {
      for (const regla of REGLAS_PREDEFINIDAS) {
        await fetch('/api/ia-reglas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regla)
        })
      }
      cargarReglas()
      mostrarMensaje('success', 'Reglas predefinidas instaladas')
    } catch (error) {
      mostrarMensaje('error', 'Error instalando reglas predefinidas')
    } finally {
      setLoading(false)
    }
  }

  const reglasFiltradas = reglas.filter(r => 
    filtroCategoria === 'todas' || r.categoria === filtroCategoria
  )

  const getCategoriaInfo = (categoria: string) => {
    return CATEGORIAS.find(c => c.value === categoria) || CATEGORIAS[CATEGORIAS.length - 1]
  }

  const getPrioridadInfo = (prioridad: string) => {
    return PRIORIDADES.find(p => p.value === prioridad) || PRIORIDADES[1]
  }

  if (loadingInicial) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Cog8ToothIcon className="h-8 w-8 animate-spin mx-auto text-zinc-400" />
          <p className="mt-2 text-sm text-zinc-600">Cargando reglas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Heading level={1}>⚙️ Reglas de Inteligencia Artificial</Heading>
            <Text className="mt-2 text-zinc-600">
              Configura las reglas que debe seguir la IA en todas sus respuestas
            </Text>
          </div>
          <div className="flex gap-3">
            {reglas.length === 0 && (
              <Button color="zinc" onClick={instalarReglasPredefinidas} disabled={loading}>
                Instalar Reglas Predefinidas
              </Button>
            )}
            <Button onClick={abrirModalCrear}>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nueva Regla
            </Button>
          </div>
        </div>
      </div>

      {mensaje && (
        <Alert color={mensaje.tipo === 'success' ? 'green' : 'red'} className="mb-6">
          <div className="flex items-center">
            {mensaje.tipo === 'success' ? (
              <CheckCircleIcon className="h-5 w-5 mr-2" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
            )}
            {mensaje.texto}
          </div>
        </Alert>
      )}

      {/* Filtros */}
      <div className="mb-6 flex items-center gap-4">
        <Text className="font-medium">Filtrar por categoría:</Text>
        <Select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
          <option value="todas">Todas las categorías</option>
          {CATEGORIAS.map(cat => (
            <option key={cat.value} value={cat.value}>
              {cat.icon} {cat.label}
            </option>
          ))}
        </Select>
      </div>

      {/* Lista de Reglas */}
      <div className="space-y-4">
        {reglasFiltradas.length === 0 ? (
          <div className="text-center py-12 bg-zinc-50 rounded-lg">
            <ShieldExclamationIcon className="h-12 w-12 mx-auto text-zinc-400 mb-4" />
            <Heading level={3} className="text-zinc-600 mb-2">No hay reglas configuradas</Heading>
            <Text className="text-zinc-500 mb-4">
              {reglas.length === 0 
                ? 'Comienza instalando las reglas predefinidas o crea una nueva regla'
                : 'No hay reglas en esta categoría'
              }
            </Text>
            {reglas.length === 0 && (
              <div className="flex gap-3 justify-center">
                <Button color="zinc" onClick={instalarReglasPredefinidas} disabled={loading}>
                  Instalar Reglas Predefinidas
                </Button>
                <Button onClick={abrirModalCrear}>Nueva Regla</Button>
              </div>
            )}
          </div>
        ) : (
          reglasFiltradas.map((regla) => {
            const categoriaInfo = getCategoriaInfo(regla.categoria)
            const prioridadInfo = getPrioridadInfo(regla.prioridad)

            return (
              <div 
                key={regla.id}
                className={`p-6 rounded-lg border ${regla.activa ? 'bg-white border-zinc-200' : 'bg-zinc-50 border-zinc-300'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Heading level={3} className="text-lg">
                        {categoriaInfo.icon} {regla.nombre}
                      </Heading>
                      <Badge color={prioridadInfo.color}>
                        {prioridadInfo.label}
                      </Badge>
                      <Badge color={regla.activa ? 'green' : 'zinc'}>
                        {regla.activa ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </div>
                    
                    {regla.descripcion && (
                      <Text className="text-zinc-600 mb-3">{regla.descripcion}</Text>
                    )}
                    
                    <div className="bg-zinc-50 p-4 rounded-lg">
                      <Text className="text-sm font-mono whitespace-pre-wrap">{regla.regla}</Text>
                    </div>
                    
                    <Text className="text-xs text-zinc-500 mt-2">
                      Creada: {new Date(regla.fechaCreacion).toLocaleDateString()}
                    </Text>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <Button 
                      color={regla.activa ? 'zinc' : 'green'} 
                      onClick={() => toggleActivarRegla(regla.id, regla.activa)}
                    >
                      {regla.activa ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button color="zinc" onClick={() => abrirModalEditar(regla)}>
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button color="red" onClick={() => eliminarRegla(regla.id)}>
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Modal Crear/Editar */}
      <Dialog open={mostrarModal} onClose={cerrarModal}>
        <DialogTitle>
          {reglaEditando ? 'Editar Regla' : 'Nueva Regla'}
        </DialogTitle>
        <DialogDescription>
          {reglaEditando ? 'Modifica los datos de la regla' : 'Crea una nueva regla para la IA'}
        </DialogDescription>
        <DialogBody>
          <Fieldset>
            <FieldGroup>
              <Field>
                <Label>Nombre de la regla *</Label>
                <Input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Identidad empresarial"
                />
              </Field>
              
              <Field>
                <Label>Descripción</Label>
                <Input
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Breve descripción de la regla"
                />
              </Field>
              
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <Label>Categoría</Label>
                  <Select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                    {CATEGORIAS.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                
                <Field>
                  <Label>Prioridad</Label>
                  <Select 
                    value={prioridad} 
                    onChange={(e) => setPrioridad(e.target.value as 'alta' | 'media' | 'baja')}
                  >
                    {PRIORIDADES.map(prio => (
                      <option key={prio.value} value={prio.value}>
                        {prio.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              
              <Field>
                <Label>Regla *</Label>
                <Textarea
                  value={regla}
                  onChange={(e) => setRegla(e.target.value)}
                  placeholder="Escribe la regla que debe seguir la IA..."
                  rows={6}
                />
              </Field>
            </FieldGroup>
          </Fieldset>
        </DialogBody>
        <DialogActions>
          <Button color="zinc" onClick={cerrarModal}>
            Cancelar
          </Button>
          <Button onClick={guardarRegla} disabled={loading}>
            {loading ? 'Guardando...' : (reglaEditando ? 'Actualizar' : 'Crear')}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
} 