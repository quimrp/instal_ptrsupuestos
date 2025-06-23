'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'
import { Textarea } from '@/components/catalyst/textarea'
import type { Comentario } from '@/types/comentarios'

interface ComentariosWordPressProps {
  presupuestoId: string
  clienteId: string
  esAdmin?: boolean
}

const COMENTARIOS_POR_PAGINA = 3

export function ComentariosWordPress({ presupuestoId, clienteId, esAdmin = false }: ComentariosWordPressProps) {
  const [comentarios, setComentarios] = useState<Comentario[]>([])
  const [comentariosMostrados, setComentariosMostrados] = useState(COMENTARIOS_POR_PAGINA)
  const [nuevoComentario, setNuevoComentario] = useState('')
  const [respondidoA, setRespondidoA] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [cargandoMas, setCargandoMas] = useState(false)

  useEffect(() => {
    cargarComentarios()
  }, [presupuestoId])

  const cargarComentarios = async () => {
    try {
      const response = await fetch(`/api/comentarios?presupuestoId=${presupuestoId}`)
      if (response.ok) {
        const data = await response.json()
        setComentarios(data.comentarios || [])
      }
    } catch (error) {
      console.error('Error al cargar comentarios:', error)
    }
  }

  const enviarComentario = async () => {
    if (!nuevoComentario.trim()) return

    setCargando(true)
    try {
      const response = await fetch('/api/comentarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presupuestoId,
          contenido: nuevoComentario,
          respondidoA
        })
      })

      if (response.ok) {
        const data = await response.json()
        setComentarios(data.comentarios)
        setNuevoComentario('')
        setRespondidoA(null)
        setComentariosMostrados(Math.max(COMENTARIOS_POR_PAGINA, data.comentarios.length))
      }
    } catch (error) {
      console.error('Error al enviar comentario:', error)
    } finally {
      setCargando(false)
    }
  }

  const cargarMasComentarios = () => {
    setCargandoMas(true)
    setTimeout(() => {
      setComentariosMostrados(prev => prev + COMENTARIOS_POR_PAGINA)
      setCargandoMas(false)
    }, 500)
  }

  const formatearFecha = (fecha: string) => {
    const ahora = new Date()
    const fechaComentario = new Date(fecha)
    const diferencia = ahora.getTime() - fechaComentario.getTime()
    
    const minutos = Math.floor(diferencia / (1000 * 60))
    const horas = Math.floor(diferencia / (1000 * 60 * 60))
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24))
    
    if (minutos < 1) return 'Ahora mismo'
    if (minutos < 60) return `Hace ${minutos} minuto${minutos > 1 ? 's' : ''}`
    if (horas < 24) return `Hace ${horas} hora${horas > 1 ? 's' : ''}`
    if (dias < 7) return `Hace ${dias} día${dias > 1 ? 's' : ''}`
    
    return fechaComentario.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderComentario = (comentario: Comentario, nivel = 0) => {
    const esAutor = esAdmin ? comentario.autor.tipo === 'admin' : comentario.autor.tipo === 'cliente'
    const comentarioRespondido = comentarios.find(c => c.id === comentario.respondidoA)
    
    return (
      <div key={comentario.id} className={`mb-4 ${nivel > 0 ? 'ml-8 border-l-2 border-zinc-200 pl-4' : ''}`}>
        {comentarioRespondido && nivel === 0 && (
          <div className="mb-2 p-2 bg-zinc-50 border-l-3 border-zinc-300 rounded-r text-sm">
            <span className="text-zinc-500">
              ↳ Respondiendo a <strong>{comentarioRespondido.autor.nombre}</strong>: 
              "{comentarioRespondido.contenido.substring(0, 80)}..."
            </span>
          </div>
        )}

        <div className={`p-3 rounded border ${
          esAutor ? 'bg-blue-50 border-blue-200' : 'bg-white border-zinc-200'
        }`}>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium ${
                comentario.autor.tipo === 'admin' ? 'bg-blue-500' : 'bg-green-500'
              }`}>
                {comentario.autor.nombre.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-sm">{comentario.autor.nombre}</span>
              <Badge color={comentario.autor.tipo === 'admin' ? 'blue' : 'green'} className="text-xs">
                {comentario.autor.tipo === 'admin' ? 'Equipo' : 'Cliente'}
              </Badge>
            </div>
            <span className="text-xs text-zinc-500">
              {formatearFecha(comentario.fechaCreacion)}
            </span>
          </div>
          
          <p className="text-sm text-zinc-700 leading-relaxed mb-2">
            {comentario.contenido}
          </p>
          
          {comentario.archivos && comentario.archivos.length > 0 && (
            <div className="mb-2 p-2 bg-zinc-50 rounded text-xs">
              <span className="text-zinc-600">📎 {comentario.archivos.length} archivo(s) adjunto(s)</span>
              {comentario.archivos.map(archivo => (
                <div key={archivo.id} className="flex items-center justify-between mt-1">
                  <span>{archivo.nombre}</span>
                  <Button size="sm" variant="outline" className="text-xs py-1 px-2">
                    Descargar
                  </Button>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex items-center gap-2 text-xs">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setRespondidoA(comentario.id)
                document.getElementById('comentario-form')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="text-zinc-600 hover:text-blue-600 p-1"
            >
              💬 Responder
            </Button>
            <span className="text-zinc-400">#{comentario.id.slice(-6)}</span>
          </div>
        </div>
        
        {comentario.respuestas && comentario.respuestas.length > 0 && (
          <div className="mt-2">
            {comentario.respuestas.map(respuesta => 
              renderComentario(respuesta, nivel + 1)
            )}
          </div>
        )}
      </div>
    )
  }

  const comentariosAMostrar = comentarios.slice(0, comentariosMostrados)
  const hayMasComentarios = comentarios.length > comentariosMostrados

  return (
    <div className="bg-white rounded-lg border border-zinc-200 p-6">
      <div className="border-b border-zinc-200 pb-4 mb-6">
        <h2 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
          💬 Comentarios
          {comentarios.length > 0 && (
            <span className="text-sm text-zinc-500 font-normal">
              ({comentarios.length})
            </span>
          )}
        </h2>
        <p className="text-sm text-zinc-600 mt-1">
          Comparte tus ideas y haz preguntas sobre este presupuesto
        </p>
      </div>

      {comentariosAMostrar.length > 0 ? (
        <div className="space-y-4 mb-6">
          {comentariosAMostrar.map(comentario => renderComentario(comentario))}
          
          {hayMasComentarios && (
            <div className="text-center py-4 border-t border-zinc-100">
              <Button
                onClick={cargarMasComentarios}
                disabled={cargandoMas}
                variant="outline"
                className="text-sm"
              >
                {cargandoMas ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                    Cargando...
                  </span>
                ) : (
                  `Ver más comentarios (${comentarios.length - comentariosMostrados} restantes)`
                )}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 mb-6">
          <div className="text-4xl mb-3">💭</div>
          <h3 className="text-lg font-medium text-zinc-600 mb-2">
            Sé el primero en comentar
          </h3>
          <p className="text-zinc-500 text-sm">
            Comparte tus ideas o haz preguntas sobre este presupuesto
          </p>
        </div>
      )}

      <div id="comentario-form" className="border-t border-zinc-200 pt-6">
        <h3 className="text-lg font-medium text-zinc-900 mb-4">
          {respondidoA ? '💬 Escribir respuesta' : '✍️ Escribir comentario'}
        </h3>
        
        {respondidoA && (
          <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-sm font-medium text-blue-700">
                  Respondiendo a: {comentarios.find(c => c.id === respondidoA)?.autor.nombre}
                </span>
                <p className="text-sm text-blue-600 mt-1">
                  "{comentarios.find(c => c.id === respondidoA)?.contenido.substring(0, 100)}..."
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setRespondidoA(null)}
                className="text-blue-600 hover:text-blue-800"
              >
                ✕
              </Button>
            </div>
          </div>
        )}
        
        <div className="space-y-3">
          <Textarea
            value={nuevoComentario}
            onChange={(e) => setNuevoComentario(e.target.value)}
            placeholder={
              respondidoA 
                ? "Escribe tu respuesta..." 
                : "Comparte tus ideas, preguntas o comentarios sobre este presupuesto..."
            }
            rows={3}
            className="w-full"
          />
          
          <div className="flex justify-between items-center">
            <div className="text-xs text-zinc-500">
              💡 Tip: Sé claro y específico en tus comentarios
            </div>
            
            <div className="flex gap-2">
              {respondidoA && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setRespondidoA(null)
                    setNuevoComentario('')
                  }}
                  className="text-sm"
                >
                  Cancelar
                </Button>
              )}
              <Button
                onClick={enviarComentario}
                disabled={!nuevoComentario.trim() || cargando}
                className="text-sm px-4"
              >
                {cargando ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : (
                  respondidoA ? 'Responder' : 'Publicar comentario'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
