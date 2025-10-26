'use client'

import { useState } from 'react'
import { Heading } from '@/components/catalyst/heading'
import { Text } from '@/components/catalyst/text'
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'

export default function TestEmailsPage() {
  const [resultado, setResultado] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const enviarEmailPrueba = async () => {
    setLoading(true)
    setResultado(null)
    
    try {
      const response = await fetch('/api/test-aprobacion-email')
      const data = await response.json()
      setResultado(data)
    } catch (error) {
      setResultado({
        success: false,
        error: 'Error al enviar email de prueba',
        detalles: error instanceof Error ? error.message : 'Error desconocido'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <Heading>🧪 Prueba de Sistema de Emails</Heading>
        <Text>Prueba el envío de emails de aprobación al administrador</Text>
      </div>

      <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 space-y-4">
        <div>
          <Heading level={2}>Email de Aprobación al Administrador</Heading>
          <Text>
            Este test simula la detección automática de una oferta y envía un email
            al administrador (quimrp2008@yahoo.es) con botones para aprobar o rechazar.
          </Text>
        </div>

        <Button 
          onClick={enviarEmailPrueba} 
          disabled={loading}
          color="blue"
          className="w-full"
        >
          {loading ? '⏳ Enviando...' : '📧 Enviar Email de Prueba'}
        </Button>

        {resultado && (
          <div className={`p-6 rounded-lg ${
            resultado.success 
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200' 
              : 'bg-red-50 dark:bg-red-900/20 border border-red-200'
          }`}>
            <div className="space-y-4">
              {resultado.success ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">✅</span>
                    <Heading level={3} className="text-green-700 dark:text-green-300">
                      {resultado.mensaje}
                    </Heading>
                  </div>

                  <div className="bg-white dark:bg-zinc-800 p-4 rounded-lg space-y-3">
                    <div>
                      <Text className="font-semibold">Presupuesto:</Text>
                      <div className="ml-4 space-y-1">
                        <Text>📋 Número: <Badge color="blue">{resultado.presupuesto.numero}</Badge></Text>
                        <Text>👤 Cliente: {resultado.presupuesto.cliente}</Text>
                        <Text>📧 Email: {resultado.presupuesto.email}</Text>
                        <Text>💰 Total: {resultado.presupuesto.total} €</Text>
                      </div>
                    </div>

                    <div>
                      <Text className="font-semibold">Descuento Propuesto:</Text>
                      <div className="ml-4 space-y-1">
                        <Text>🎁 Nombre: {resultado.descuento.nombre}</Text>
                        <Text>📊 Valor: <Badge color="green">{resultado.descuento.valor}</Badge></Text>
                        <Text>💸 Ahorro: {resultado.descuento.ahorro}</Text>
                        <Text>💵 Total con descuento: <Badge color="lime">{resultado.descuento.totalConDescuento}</Badge></Text>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <Text className="font-semibold mb-2">🔗 Enlaces de Prueba:</Text>
                    <div className="space-y-2">
                      <a 
                        href={resultado.enlaces.aprobar} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block text-sm text-blue-600 dark:text-blue-400 hover:underline break-all"
                      >
                        ✅ Aprobar Oferta →
                      </a>
                      <a 
                        href={resultado.enlaces.rechazar} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block text-sm text-red-600 dark:text-red-400 hover:underline break-all"
                      >
                        ❌ Rechazar Oferta →
                      </a>
                    </div>
                  </div>

                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                    <Text className="font-semibold mb-2">📝 Instrucciones:</Text>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                      {resultado.instrucciones.map((inst: string, i: number) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">❌</span>
                    <Heading level={3} className="text-red-700 dark:text-red-300">
                      Error al Enviar Email
                    </Heading>
                  </div>
                  <Text className="text-red-600 dark:text-red-400">
                    {resultado.error}
                  </Text>
                  {resultado.detalles && (
                    <pre className="bg-red-100 dark:bg-red-900/30 p-3 rounded text-xs overflow-auto">
                      {JSON.stringify(resultado.detalles, null, 2)}
                    </pre>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-6 space-y-4">
        <Heading level={2}>ℹ️ Información del Sistema</Heading>
        
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <span>📧</span>
            <div>
              <Text className="font-semibold">Email del Administrador:</Text>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">quimrp2008@yahoo.es</Text>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span>🔄</span>
            <div>
              <Text className="font-semibold">Flujo del Sistema:</Text>
              <ol className="text-sm text-zinc-600 dark:text-zinc-400 list-decimal list-inside space-y-1 mt-1">
                <li>Sistema detecta oportunidad de oferta (cronjob diario)</li>
                <li>Se envía email al administrador con botones de aprobación</li>
                <li>Administrador aprueba o rechaza la oferta</li>
                <li>Si se aprueba, se envía email automático al cliente</li>
                <li>Cliente acepta, rechaza o indica "no me interesa"</li>
                <li>Sistema actualiza estado y aplica descuento si procede</li>
              </ol>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span>⚙️</span>
            <div>
              <Text className="font-semibold">Estado Actual:</Text>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                Email simulado (no se envía realmente). Para enviar emails reales, 
                configura un servicio como SendGrid, Mailgun o Amazon SES en 
                <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">src/lib/emailService.ts</code>
              </Text>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

