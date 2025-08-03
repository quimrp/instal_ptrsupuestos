'use client'

import { useState, useEffect, Fragment } from 'react'
import { Button } from '@/components/catalyst/button'
import { Heading } from '@/components/catalyst/heading'
import { Badge } from '@/components/catalyst/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
import { Input } from '@/components/catalyst/input'
import { Select } from '@/components/catalyst/select'
import { 
  ChartBarIcon, 
  DocumentArrowDownIcon, 
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  CpuChipIcon
} from '@heroicons/react/20/solid'

interface ConsultaIA {
  id: string
  timestamp: string
  consulta: string
  respuesta: string
  fuentesUsadas: string[]
  tiempoRespuesta: number
  precioEstructurado: boolean
  informacionEncontrada: boolean
  metricas: {
    totalFuentes: number
    fuentesActivas: number
    resultadosRelevantes: number
    resultadosFinales: number
    fuentesPorPrioridad: Record<string, number>
  }
  parametrosDetectados?: {
    esPreguntaPrecio: boolean
    modelo?: string
    ancho?: number
    alto?: number
    acabado?: string
    medidaInvalida?: boolean
  }
}

interface EstadisticasConsultas {
  totalConsultas: number
  consultasUltimos7Dias: number
  consultasConPrecio: number
  tiempoPromedioRespuesta: number
  fuentesMasUsadas: Array<{fuente: string, veces: number}>
  erroresFrecuentes: Array<{error: string, veces: number}>
  consultasPopulares: Array<{consulta: string, veces: number}>
}

export default function ConsultasIAPage() {
  const [consultas, setConsultas] = useState<ConsultaIA[]>([])
  const [estadisticas, setEstadisticas] = useState<EstadisticasConsultas | null>(null)
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    fechaDesde: '',
    fechaHasta: '',
    conPrecio: '',
    palabraClave: '',
    fuente: ''
  })
  const [seccionActiva, setSeccionActiva] = useState<'resumen' | 'consultas' | 'estadisticas' | 'errores'>('resumen')
  const [consultaExpandida, setConsultaExpandida] = useState<string | null>(null)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const [consultasRes, estadisticasRes] = await Promise.all([
        fetch('/api/consultas-ia'),
        fetch('/api/consultas-ia?accion=estadisticas')
      ])
      
      const consultasData = await consultasRes.json()
      const estadisticasData = await estadisticasRes.json()
      
      setConsultas(consultasData.consultas || [])
      setEstadisticas(estadisticasData)
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const buscarConsultas = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('accion', 'buscar')
      
      if (filtros.fechaDesde) params.append('desde', filtros.fechaDesde)
      if (filtros.fechaHasta) params.append('hasta', filtros.fechaHasta)
      if (filtros.conPrecio) params.append('conPrecio', filtros.conPrecio)
      if (filtros.palabraClave) params.append('palabra', filtros.palabraClave)
      if (filtros.fuente) params.append('fuente', filtros.fuente)

      const response = await fetch(`/api/consultas-ia?${params}`)
      const data = await response.json()
      
      setConsultas(data.resultados || [])
    } catch (error) {
      console.error('Error buscando consultas:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportarCSV = async () => {
    try {
      const response = await fetch('/api/consultas-ia?accion=exportar-csv')
      const csvData = await response.text()
      
      const blob = new Blob([csvData], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `consultas-ia-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error exportando CSV:', error)
    }
  }

  const formatearTiempo = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    return `${(ms / 1000).toFixed(1)}s`
  }

  const formatearFecha = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTiempoColor = (tiempo: number) => {
    if (tiempo < 2000) return 'green'
    if (tiempo < 5000) return 'yellow'
    return 'red'
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <CpuChipIcon className="mx-auto h-12 w-12 text-gray-400 animate-pulse" />
          <p className="mt-2 text-gray-600">Analizando consultas de IA...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Heading>Análisis de Consultas IA</Heading>
          <p className="text-zinc-600 mt-1">
            Monitoreo y análisis de todas las consultas realizadas al sistema de IA
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={cargarDatos} plain>
            Actualizar
          </Button>
          <Button onClick={exportarCSV} color="green">
            <DocumentArrowDownIcon className="h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Pestañas */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'resumen', label: '📊 Resumen' },
            { id: 'consultas', label: '💬 Consultas' },
            { id: 'estadisticas', label: '📈 Estadísticas' },
            { id: 'errores', label: '🚨 Errores' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSeccionActiva(tab.id as any)}
              className={`${
                seccionActiva === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Contenido de Resumen */}
      {seccionActiva === 'resumen' && estadisticas && (
        <div className="space-y-6">
          {/* Estadísticas Principales */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ChartBarIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Consultas
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {estadisticas.totalConsultas}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ClockIcon className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Últimos 7 Días
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {estadisticas.consultasUltimos7Dias}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CheckCircleIcon className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Con Precio
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {estadisticas.consultasConPrecio}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ClockIcon className="h-6 w-6 text-orange-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Tiempo Promedio
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {formatearTiempo(estadisticas.tiempoPromedioRespuesta)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fuentes Más Usadas */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Fuentes Más Utilizadas
              </h3>
              <div className="space-y-3">
                {estadisticas.fuentesMasUsadas.slice(0, 8).map((fuente, index) => (
                  <div key={fuente.fuente} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center flex-1 min-w-0">
                      <span className="text-xs font-medium text-gray-500 mr-2">
                        #{index + 1}
                      </span>
                      <span className="text-sm text-gray-700 truncate" title={fuente.fuente}>
                        {fuente.fuente}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ 
                            width: `${Math.min(100, (fuente.veces / Math.max(...estadisticas.fuentesMasUsadas.map(f => f.veces))) * 100)}%` 
                          }}
                        ></div>
                      </div>
                      <Badge color="blue" className="text-xs">
                        {fuente.veces}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Consultas Populares */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Consultas Más Populares
              </h3>
              <div className="space-y-2">
                {estadisticas.consultasPopulares.slice(0, 5).map((consulta, index) => (
                  <div key={consulta.consulta} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 truncate flex-1">
                      {index + 1}. {consulta.consulta}
                    </span>
                    <Badge color="green">{consulta.veces}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contenido de Consultas */}
      {seccionActiva === 'consultas' && (
        <div className="space-y-6">
          {/* Filtros */}
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
              <Input
                type="date"
                value={filtros.fechaDesde}
                onChange={(e) => setFiltros({...filtros, fechaDesde: e.target.value})}
                placeholder="Fecha desde"
              />
              <Input
                type="date"
                value={filtros.fechaHasta}
                onChange={(e) => setFiltros({...filtros, fechaHasta: e.target.value})}
                placeholder="Fecha hasta"
              />
              <Select
                value={filtros.conPrecio}
                onChange={(e) => setFiltros({...filtros, conPrecio: e.target.value})}
              >
                <option value="">Todos</option>
                <option value="true">Con precio</option>
                <option value="false">Sin precio</option>
              </Select>
              <Input
                value={filtros.palabraClave}
                onChange={(e) => setFiltros({...filtros, palabraClave: e.target.value})}
                placeholder="Palabra clave..."
              />
              <Button onClick={buscarConsultas}>
                <MagnifyingGlassIcon className="h-4 w-4" />
                Buscar
              </Button>
            </div>
          </div>

          {/* Tabla de Consultas */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Fecha</TableHeader>
                  <TableHeader>Consulta</TableHeader>
                  <TableHeader>Respuesta</TableHeader>
                  <TableHeader>Fuentes Utilizadas</TableHeader>
                  <TableHeader>Precio</TableHeader>
                  <TableHeader>Tiempo</TableHeader>
                  <TableHeader>Estado</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {consultas.map((consulta) => (
                  <Fragment key={consulta.id}>
                    <TableRow 
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => setConsultaExpandida(
                        consultaExpandida === consulta.id ? null : consulta.id
                      )}
                    >
                      <TableCell className="text-sm">
                        {formatearFecha(consulta.timestamp)}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-gray-900 truncate" title={consulta.consulta}>
                          {consulta.consulta}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <div className="text-sm text-gray-700 truncate" title={consulta.respuesta}>
                          {consulta.respuesta}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-sm">
                        <div className="space-y-1">
                          {consulta.fuentesUsadas.slice(0, 3).map((fuente, index) => (
                            <div key={index} className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded truncate" title={fuente}>
                              {fuente}
                            </div>
                          ))}
                          {consulta.fuentesUsadas.length > 3 && (
                            <div className="text-xs text-gray-500">
                              +{consulta.fuentesUsadas.length - 3} más
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge color={consulta.precioEstructurado ? 'green' : 'gray'}>
                          {consulta.precioEstructurado ? 'Sí' : 'No'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge color={getTiempoColor(consulta.tiempoRespuesta)}>
                          {formatearTiempo(consulta.tiempoRespuesta)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-between">
                          {consulta.informacionEncontrada ? (
                            <CheckCircleIcon className="h-4 w-4 text-green-400" />
                          ) : (
                            <ExclamationTriangleIcon className="h-4 w-4 text-yellow-400" />
                          )}
                          <div className="text-xs text-gray-400 ml-2">
                            {consultaExpandida === consulta.id ? '▼' : '▶'}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                    
                    {/* Fila expandida con detalles completos */}
                    {consultaExpandida === consulta.id && (
                      <TableRow>
                        <TableCell colSpan={7} className="bg-gray-50 p-6">
                          <div className="space-y-6">
                            {/* Consulta completa */}
                            <div>
                              <h4 className="text-sm font-medium text-gray-900 mb-2">Consulta Original:</h4>
                              <div className="text-sm text-gray-700 bg-white p-3 rounded border">
                                {consulta.consulta}
                              </div>
                            </div>

                            {/* Respuesta completa */}
                            <div>
                              <h4 className="text-sm font-medium text-gray-900 mb-2">Respuesta de la IA:</h4>
                              <div className="text-sm text-gray-700 bg-white p-3 rounded border whitespace-pre-wrap">
                                {consulta.respuesta}
                              </div>
                            </div>

                            {/* Fuentes utilizadas */}
                            <div>
                              <h4 className="text-sm font-medium text-gray-900 mb-2">
                                Fuentes Utilizadas ({consulta.fuentesUsadas.length}):
                              </h4>
                              <div className="grid gap-2">
                                {consulta.fuentesUsadas.map((fuente, index) => (
                                  <div key={index} className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                                    {index + 1}. {fuente}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Métricas técnicas */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-medium text-gray-900 mb-2">Métricas de Búsqueda:</h4>
                                <div className="text-sm text-gray-600 bg-white p-3 rounded border space-y-1">
                                  <div>• Total fuentes: {consulta.metricas.totalFuentes}</div>
                                  <div>• Fuentes activas: {consulta.metricas.fuentesActivas}</div>
                                  <div>• Resultados relevantes: {consulta.metricas.resultadosRelevantes}</div>
                                  <div>• Resultados finales: {consulta.metricas.resultadosFinales}</div>
                                </div>
                              </div>
                              
                              {consulta.parametrosDetectados && (
                                <div>
                                  <h4 className="text-sm font-medium text-gray-900 mb-2">Parámetros Detectados:</h4>
                                  <div className="text-sm text-gray-600 bg-white p-3 rounded border space-y-1">
                                    <div>• Es consulta de precio: {consulta.parametrosDetectados.esPreguntaPrecio ? 'Sí' : 'No'}</div>
                                    {consulta.parametrosDetectados.modelo && (
                                      <div>• Modelo: {consulta.parametrosDetectados.modelo}</div>
                                    )}
                                    {consulta.parametrosDetectados.ancho && consulta.parametrosDetectados.alto && (
                                      <div>• Medidas: {consulta.parametrosDetectados.ancho}x{consulta.parametrosDetectados.alto}cm</div>
                                    )}
                                    {consulta.parametrosDetectados.acabado && (
                                      <div>• Acabado: {consulta.parametrosDetectados.acabado}</div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>

          {consultas.length === 0 && (
            <div className="text-center py-12">
              <CpuChipIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay consultas</h3>
              <p className="mt-1 text-sm text-gray-500">
                No se encontraron consultas con los filtros aplicados.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Contenido de Estadísticas */}
      {seccionActiva === 'estadisticas' && estadisticas && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Métricas Detalladas</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Rendimiento</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• Total de consultas: {estadisticas.totalConsultas}</li>
                  <li>• Consultas recientes: {estadisticas.consultasUltimos7Dias}</li>
                  <li>• Tasa de éxito con precio: {((estadisticas.consultasConPrecio / estadisticas.totalConsultas) * 100).toFixed(1)}%</li>
                  <li>• Tiempo promedio: {formatearTiempo(estadisticas.tiempoPromedioRespuesta)}</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Fuentes Utilizadas</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  {estadisticas.fuentesMasUsadas.slice(0, 3).map((fuente, index) => (
                    <li key={fuente.fuente}>
                      • {fuente.fuente}: {fuente.veces} veces
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contenido de Errores */}
      {seccionActiva === 'errores' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Análisis de Errores</h3>
            <p className="text-sm text-gray-600">
              Esta sección mostrará los errores registrados del sistema de IA cuando estén disponibles.
            </p>
          </div>
        </div>
      )}
    </div>
  )
} 