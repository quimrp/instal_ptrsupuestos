'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Heading } from '@/components/catalyst/heading'
import { Text } from '@/components/catalyst/text'
import { Badge } from '@/components/catalyst/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
// Card component not available, using div with Tailwind classes
import { 
  ChartBarIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ExclamationTriangleIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/20/solid'

interface DashboardStats {
  presupuestosActivos: number
  etiquetasAsignadas: number
  descuentosAplicados: number
  clientesInteresados: number
  clientesNoInteresados: number
  automatizacionesPendientes: number
}

interface PresupuestoAutomatizacion {
  id: string
  numero: string
  cliente: string
  total: number
  estado: string
  estadoCliente: string
  etiquetas: Array<{
    id: string
    nombre: string
    tipo: string
    procesada: boolean
    fechaAsignacion: string
  }>
  descuentos: Array<{
    id: string
    nombre: string
    tipo: string
    valor: number
    aplicado: boolean
  }>
  diasRestantes?: number
  urgencia: 'normal' | 'urgente' | 'critico' | 'vencido'
}

export default function AutomatizacionDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    presupuestosActivos: 0,
    etiquetasAsignadas: 0,
    descuentosAplicados: 0,
    clientesInteresados: 0,
    clientesNoInteresados: 0,
    automatizacionesPendientes: 0
  })
  
  const [presupuestos, setPresupuestos] = useState<PresupuestoAutomatizacion[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroUrgencia, setFiltroUrgencia] = useState<string>('todos')

  useEffect(() => {
    cargarDashboard()
  }, [])

  const cargarDashboard = async () => {
    try {
      setLoading(true)
      
      // Cargar estadísticas
      const statsResponse = await fetch('/api/automatizacion/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
      
      // Cargar presupuestos con automatización
      const presupuestosResponse = await fetch('/api/automatizacion/presupuestos')
      if (presupuestosResponse.ok) {
        const presupuestosData = await presupuestosResponse.json()
        setPresupuestos(presupuestosData)
      }
      
    } catch (error) {
      console.error('Error cargando dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const ejecutarCronjob = async () => {
    try {
      const response = await fetch('/api/cronjob/revisar-presupuestos', {
        method: 'POST'
      })
      
      if (response.ok) {
        alert('✅ Cronjob ejecutado correctamente')
        cargarDashboard()
      } else {
        alert('❌ Error ejecutando cronjob')
      }
    } catch (error) {
      console.error('Error ejecutando cronjob:', error)
      alert('❌ Error ejecutando cronjob')
    }
  }

  const getUrgenciaColor = (urgencia: string): 'zinc' | 'blue' | 'yellow' | 'red' => {
    switch (urgencia) {
      case 'critico':
        return 'red'
      case 'urgente':
        return 'yellow'
      case 'vencido':
        return 'red'
      default:
        return 'zinc'
    }
  }

  const getUrgenciaIcon = (urgencia: string) => {
    switch (urgencia) {
      case 'critico':
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
      case 'urgente':
        return <ClockIcon className="h-4 w-4 text-yellow-500" />
      case 'vencido':
        return <XCircleIcon className="h-4 w-4 text-red-500" />
      default:
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />
    }
  }

  const presupuestosFiltrados = filtroUrgencia === 'todos' 
    ? presupuestos 
    : presupuestos.filter(p => p.urgencia === filtroUrgencia)

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center">Cargando dashboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Heading>Dashboard de Automatización</Heading>
          <Text className="text-zinc-600 dark:text-zinc-400">
            Gestión de etiquetas, descuentos y estados de clientes
          </Text>
        </div>
        <div className="flex gap-2">
          <Button onClick={cargarDashboard} color="blue">
            🔄 Actualizar
          </Button>
          <Button onClick={ejecutarCronjob} color="green">
            <PlayIcon className="h-4 w-4 mr-2" />
            Ejecutar Cronjob
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">Presupuestos Activos</Text>
              <Text className="text-2xl font-bold">{stats.presupuestosActivos}</Text>
            </div>
            <ChartBarIcon className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">Etiquetas Asignadas</Text>
              <Text className="text-2xl font-bold">{stats.etiquetasAsignadas}</Text>
            </div>
            <Badge color="blue" className="text-lg">🏷️</Badge>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">Descuentos Aplicados</Text>
              <Text className="text-2xl font-bold">{stats.descuentosAplicados}</Text>
            </div>
            <Badge color="green" className="text-lg">💰</Badge>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">Clientes Interesados</Text>
              <Text className="text-2xl font-bold text-green-600">{stats.clientesInteresados}</Text>
            </div>
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">No Interesados</Text>
              <Text className="text-2xl font-bold text-red-600">{stats.clientesNoInteresados}</Text>
            </div>
            <XCircleIcon className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">Automatizaciones Pendientes</Text>
              <Text className="text-2xl font-bold text-yellow-600">{stats.automatizacionesPendientes}</Text>
            </div>
            <ClockIcon className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-4 items-center">
        <Text className="font-medium">Filtrar por urgencia:</Text>
        <select 
          value={filtroUrgencia} 
          onChange={(e) => setFiltroUrgencia(e.target.value)}
          className="px-3 py-2 border border-zinc-300 rounded-md"
        >
          <option value="todos">Todos</option>
          <option value="critico">Crítico</option>
          <option value="urgente">Urgente</option>
          <option value="vencido">Vencido</option>
          <option value="normal">Normal</option>
        </select>
      </div>

      {/* Tabla de Presupuestos */}
      <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <Heading level={3}>Presupuestos con Automatización</Heading>
          <Text className="text-sm text-zinc-600">
            {presupuestosFiltrados.length} presupuestos
          </Text>
        </div>

        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>ID</TableHeader>
              <TableHeader>Cliente</TableHeader>
              <TableHeader>Total</TableHeader>
              <TableHeader>Estado</TableHeader>
              <TableHeader>Urgencia</TableHeader>
              <TableHeader>Días Restantes</TableHeader>
              <TableHeader>Etiquetas</TableHeader>
              <TableHeader>Descuentos</TableHeader>
              <TableHeader>Estado Cliente</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {presupuestosFiltrados.map((presupuesto) => (
              <TableRow key={presupuesto.id}>
                <TableCell className="font-medium">
                  {presupuesto.numero}
                </TableCell>
                <TableCell>
                  <Text>{presupuesto.cliente}</Text>
                </TableCell>
                <TableCell className="font-medium">
                  {presupuesto.total.toFixed(2)} €
                </TableCell>
                <TableCell>
                  <Badge color="blue">
                    {presupuesto.estado}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getUrgenciaIcon(presupuesto.urgencia)}
                    <Badge color={getUrgenciaColor(presupuesto.urgencia)}>
                      {presupuesto.urgencia}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  {presupuesto.diasRestantes !== undefined ? (
                    <Text className={presupuesto.diasRestantes < 0 ? 'text-red-600' : presupuesto.diasRestantes <= 2 ? 'text-yellow-600' : ''}>
                      {presupuesto.diasRestantes < 0 ? `Vencido ${Math.abs(presupuesto.diasRestantes)} días` : `${presupuesto.diasRestantes} días`}
                    </Text>
                  ) : (
                    <Text className="text-zinc-400">-</Text>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {presupuesto.etiquetas.slice(0, 2).map((etiqueta) => (
                      <Badge 
                        key={etiqueta.id} 
                        color={etiqueta.procesada ? 'green' : 'blue'} 
                        className="text-xs"
                      >
                        {etiqueta.nombre}
                      </Badge>
                    ))}
                    {presupuesto.etiquetas.length > 2 && (
                      <Badge color="zinc" className="text-xs">
                        +{presupuesto.etiquetas.length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {presupuesto.descuentos.slice(0, 1).map((descuento) => (
                      <Badge 
                        key={descuento.id} 
                        color={descuento.aplicado ? 'green' : 'yellow'} 
                        className="text-xs"
                      >
                        {descuento.tipo === 'porcentaje' ? `${descuento.valor}%` : `${descuento.valor}€`}
                      </Badge>
                    ))}
                    {presupuesto.descuentos.length > 1 && (
                      <Badge color="zinc" className="text-xs">
                        +{presupuesto.descuentos.length - 1}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge color={
                    presupuesto.estadoCliente === 'interesado' ? 'green' :
                    presupuesto.estadoCliente === 'no_interesado' ? 'red' :
                    presupuesto.estadoCliente === 'pendiente' ? 'yellow' : 'zinc'
                  }>
                    {presupuesto.estadoCliente || 'Pendiente'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
