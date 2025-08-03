'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Textarea } from '@/components/catalyst/textarea'
import { Badge } from '@/components/catalyst/badge'

export default function AITestPage() {
  const [message, setMessage] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState<any>(null)
  const [fuentesUsadas, setFuentesUsadas] = useState<string[]>([])
  const [informacionEncontrada, setInformacionEncontrada] = useState<boolean>(false)
  const [estadisticasConocimiento, setEstadisticasConocimiento] = useState<any>(null)

  useEffect(() => {
    cargarEstadisticasConocimiento()
  }, [])

  const cargarEstadisticasConocimiento = async () => {
    try {
      const response = await fetch('/api/ai-test')
      const data = await response.json()
      setEstadisticasConocimiento(data.conocimiento)
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return

    setLoading(true)
    setResponse('')
    
    try {
      const res = await fetch('/api/ai-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })

      const data = await res.json()
      
      if (data.success) {
        setResponse(data.response)
        setUsage(data.usage)
        setFuentesUsadas(data.fuentesUsadas || [])
        setInformacionEncontrada(data.informacionEncontrada || false)
      } else {
        setResponse('Error: ' + data.error)
      }
    } catch (error) {
      setResponse('Error de conexión: ' + error)
    } finally {
      setLoading(false)
    }
  }

  const clearAll = () => {
    setMessage('')
    setResponse('')
    setUsage(null)
    setFuentesUsadas([])
    setInformacionEncontrada(false)
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🤖 Prueba de IA - Asesor de Ventanas
        </h1>
        <p className="text-gray-600">
          Haz preguntas sobre ventanas, cristales, instalaciones y presupuestos
        </p>
      </div>

      {/* Estado del Conocimiento */}
      {estadisticasConocimiento && (
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">
            📊 Estado del Conocimiento IA
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {estadisticasConocimiento.fuentesActivas}
              </div>
              <div className="text-sm text-gray-600">Fuentes Activas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {estadisticasConocimiento.fuentesWeb}
              </div>
              <div className="text-sm text-gray-600">Páginas Web</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {estadisticasConocimiento.fuentesPDF}
              </div>
              <div className="text-sm text-gray-600">PDFs Proveedores</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {estadisticasConocimiento.proveedores?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Proveedores</div>
            </div>
          </div>
          
          {estadisticasConocimiento.fuentesActivas === 0 && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ No hay fuentes de conocimiento configuradas. 
                Ve a <strong>Conocimiento IA</strong> para agregar contenido de tu web y PDFs de proveedores.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulario de Pregunta */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            💬 Tu Pregunta
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ejemplo: ¿Qué tipos de ventanas recomendáis para una casa nueva?"
                rows={4}
                className="w-full"
                disabled={loading}
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={loading || !message.trim()}
                className="flex-1"
              >
                {loading ? '🤔 Pensando...' : '🚀 Preguntar'}
              </Button>
              
              <Button 
                type="button" 
                onClick={clearAll}
                color="zinc"
              >
                🗑️ Limpiar
              </Button>
            </div>
          </form>

          {/* Estadísticas de Uso */}
          {usage && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-2">📊 Estadísticas:</h3>
              <div className="flex gap-2 flex-wrap">
                <Badge color="blue">
                  Tokens: {usage.total_tokens}
                </Badge>
                <Badge color="green">
                  Prompt: {usage.prompt_tokens}
                </Badge>
                <Badge color="purple">
                  Respuesta: {usage.completion_tokens}
                </Badge>
              </div>
            </div>
          )}
        </div>

        {/* Respuesta de la IA */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            🎯 Respuesta de la IA
          </h2>
          
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin text-4xl">🤖</div>
              <span className="ml-3 text-gray-600">Generando respuesta...</span>
            </div>
          )}
          
          {response && !loading && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {response}
                </div>
              </div>
              
              {/* Estado del conocimiento */}
              <div className="flex items-center gap-2">
                <Badge color={informacionEncontrada ? 'green' : 'red'}>
                  {informacionEncontrada ? '✅ Fuentes autorizadas usadas' : '❌ Sin fuentes autorizadas'}
                </Badge>
              </div>
              
              {/* Fuentes usadas */}
              {fuentesUsadas.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    📚 Fuentes consultadas:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    {fuentesUsadas.map((fuente, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-600">•</span>
                        <span>{fuente}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          
          {!response && !loading && (
            <div className="text-center py-8 text-gray-500">
              Haz una pregunta para ver la respuesta aquí
            </div>
          )}
        </div>
      </div>

      {/* Ejemplos de Preguntas */}
      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          💡 Ejemplos de Preguntas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            "¿Qué tipos de ventanas recomendáis?",
            "¿Cuánto cuesta instalar ventanas de PVC?",
            "¿Qué diferencia hay entre doble y triple acristalamiento?",
            "¿Qué ventanas son mejores para el ruido?",
            "¿Cómo puedo mejorar el aislamiento térmico?",
            "¿Qué incluye la instalación de ventanas?"
          ].map((ejemplo, index) => (
            <button
              key={index}
              onClick={() => setMessage(ejemplo)}
              className="text-left p-2 text-blue-700 hover:bg-blue-100 rounded transition-colors text-sm"
              disabled={loading}
            >
              "{ejemplo}"
            </button>
          ))}
        </div>
      </div>
    </div>
  )
} 