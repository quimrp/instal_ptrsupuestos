'use client'

import { useState, useEffect } from 'react'

interface CountdownTimerProps {
  fechaValidez: Date
  descuentosUrgentes?: Array<{
    id: string
    nombre: string
    fechaFin: Date
    tipo: 'urgencia_temporal'
  }>
  onPresupuestoCaducado?: () => void
}

interface TiempoRestante {
  dias: number
  horas: number
  minutos: number
  segundos: number
}

export function CountdownTimer({ 
  fechaValidez, 
  descuentosUrgentes = [], 
  onPresupuestoCaducado 
}: CountdownTimerProps) {
  const [tiempoRestante, setTiempoRestante] = useState<TiempoRestante>({
    dias: 0,
    horas: 0,
    minutos: 0,
    segundos: 0
  })
  const [tipoContador, setTipoContador] = useState<'presupuesto' | 'descuento'>('presupuesto')
  const [descuentoActivo, setDescuentoActivo] = useState<string>('')
  const [haCaducado, setHaCaducado] = useState(false)

  useEffect(() => {
    const calcularTiempoRestante = () => {
      const ahora = new Date().getTime()
      
      // Verificar si hay descuentos urgentes activos
      const descuentoUrgente = descuentosUrgentes.find(d => {
        const fechaFin = new Date(d.fechaFin).getTime()
        return fechaFin > ahora
      })
      
      let fechaObjetivo: number
      let tipoActual: 'presupuesto' | 'descuento' = 'presupuesto'
      let nombreDescuento = ''
      
      if (descuentoUrgente) {
        fechaObjetivo = new Date(descuentoUrgente.fechaFin).getTime()
        tipoActual = 'descuento'
        nombreDescuento = descuentoUrgente.nombre
      } else {
        fechaObjetivo = new Date(fechaValidez).getTime()
      }
      
      const diferencia = fechaObjetivo - ahora
      
      if (diferencia <= 0) {
        setHaCaducado(true)
        setTiempoRestante({ dias: 0, horas: 0, minutos: 0, segundos: 0 })
        if (tipoActual === 'presupuesto' && onPresupuestoCaducado) {
          onPresupuestoCaducado()
        }
        return
      }
      
      const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24))
      const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60))
      const segundos = Math.floor((diferencia % (1000 * 60)) / 1000)
      
      setTiempoRestante({ dias, horas, minutos, segundos })
      setTipoContador(tipoActual)
      setDescuentoActivo(nombreDescuento)
      setHaCaducado(false)
    }
    
    calcularTiempoRestante()
    const intervalo = setInterval(calcularTiempoRestante, 1000)
    
    return () => clearInterval(intervalo)
  }, [fechaValidez, descuentosUrgentes, onPresupuestoCaducado])

  // Función para obtener el mensaje de llamada a la acción
  const obtenerMensajeCTA = () => {
    const esUrgente = tipoContador === 'descuento'
    const esUltimasHoras = tiempoRestante.dias === 0 && tiempoRestante.horas < 24
    const esUltimosDias = tiempoRestante.dias <= 2 && tiempoRestante.dias > 0

    if (esUrgente) {
      // Mensajes para ofertas especiales/descuentos urgentes
      if (esUltimasHoras) {
        return {
          titulo: "🚨 ¡ÚLTIMAS HORAS DE LA OFERTA! 🚨",
          mensaje: "Esta oferta especial termina muy pronto. ¡No dejes pasar esta oportunidad única!",
          boton: "💰 APROVECHAR OFERTA AHORA",
          urgencia: "extreme"
        }
      } else if (esUltimosDias) {
        return {
          titulo: "⚡ ¡OFERTA POR TIEMPO LIMITADO! ⚡",
          mensaje: "Quedan pocos días para disfrutar de esta oferta especial. ¡Actúa ahora!",
          boton: "🔥 CONSEGUIR DESCUENTO",
          urgencia: "high"
        }
      } else {
        return {
          titulo: "🎯 OFERTA ESPECIAL ACTIVA",
          mensaje: "Aprovecha esta oportunidad única mientras esté disponible.",
          boton: "✨ VER OFERTA COMPLETA",
          urgencia: "medium"
        }
      }
    } else {
      // Mensajes para presupuesto próximo a caducar
      if (esUltimasHoras) {
        return {
          titulo: "⏰ ¡PRESUPUESTO CADUCA HOY! ⏰",
          mensaje: "Tu presupuesto caduca en pocas horas. Contacta con nosotros para confirmarlo o solicitar una extensión.",
          boton: "📞 CONTACTAR AHORA",
          urgencia: "extreme"
        }
      } else if (esUltimosDias) {
        return {
          titulo: "📅 PRESUPUESTO PRÓXIMO A CADUCAR",
          mensaje: "Tu presupuesto caduca en pocos días. ¡No pierdas esta oportunidad!",
          boton: "✅ CONFIRMAR PRESUPUESTO",
          urgencia: "high"
        }
      } else {
        return {
          titulo: "💼 PRESUPUESTO DISPONIBLE",
          mensaje: "¿Tienes alguna duda? Estamos aquí para ayudarte con tu presupuesto.",
          boton: "💬 HACER CONSULTA",
          urgencia: "low"
        }
      }
    }
  }

  // No mostrar nada si ha caducado
  if (haCaducado) {
    return null
  }

  const esUrgente = tipoContador === 'descuento'
  const esUltimasHoras = tiempoRestante.dias === 0 && tiempoRestante.horas < 24
  const mensajeCTA = obtenerMensajeCTA()

  return (
    <div className={`mx-auto max-w-4xl rounded-xl p-8 shadow-lg ${
      esUrgente 
        ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' 
        : 'bg-gray-900 text-white'
    }`}>
      
      {/* Título */}
      <div className="text-center mb-8">
        {esUrgente ? (
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold">
              🔥 OFERTA ESPECIAL 🔥
            </h1>
            <p className="text-xl font-semibold text-yellow-200">
              "{descuentoActivo}"
            </p>
            <p className="text-lg">
              ¡Termina en:
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold">
              ⏰ TIEMPO RESTANTE
            </h1>
            <p className="text-lg text-gray-300">
              Validez del presupuesto
            </p>
          </div>
        )}
      </div>

      {/* Contador principal */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {/* Días */}
        <div className="text-center">
          <div className={`mx-auto w-20 h-20 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-4xl md:text-5xl font-bold ${
            esUrgente 
              ? 'bg-white/20 backdrop-blur-sm border-2 border-white/30' 
              : 'bg-blue-600 border-2 border-blue-400'
          }`}>
            {tiempoRestante.dias.toString().padStart(2, '0')}
          </div>
          <p className="mt-3 text-sm md:text-base font-semibold uppercase tracking-wide">
            Días
          </p>
        </div>

        {/* Horas */}
        <div className="text-center">
          <div className={`mx-auto w-20 h-20 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-4xl md:text-5xl font-bold ${
            esUrgente 
              ? 'bg-white/20 backdrop-blur-sm border-2 border-white/30' 
              : 'bg-blue-600 border-2 border-blue-400'
          } ${esUltimasHoras ? 'animate-pulse' : ''}`}>
            {tiempoRestante.horas.toString().padStart(2, '0')}
          </div>
          <p className="mt-3 text-sm md:text-base font-semibold uppercase tracking-wide">
            Horas
          </p>
        </div>

        {/* Minutos */}
        <div className="text-center">
          <div className={`mx-auto w-20 h-20 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-4xl md:text-5xl font-bold ${
            esUrgente 
              ? 'bg-white/20 backdrop-blur-sm border-2 border-white/30' 
              : 'bg-blue-600 border-2 border-blue-400'
          } ${esUltimasHoras ? 'animate-pulse' : ''}`}>
            {tiempoRestante.minutos.toString().padStart(2, '0')}
          </div>
          <p className="mt-3 text-sm md:text-base font-semibold uppercase tracking-wide">
            Minutos
          </p>
        </div>

        {/* Segundos */}
        <div className="text-center">
          <div className={`mx-auto w-20 h-20 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-4xl md:text-5xl font-bold ${
            esUrgente 
              ? 'bg-white/20 backdrop-blur-sm border-2 border-white/30' 
              : 'bg-blue-600 border-2 border-blue-400'
          } animate-pulse`}>
            {tiempoRestante.segundos.toString().padStart(2, '0')}
          </div>
          <p className="mt-3 text-sm md:text-base font-semibold uppercase tracking-wide">
            Segundos
          </p>
        </div>
      </div>

      {/* Mensaje adicional */}
      {esUltimasHoras && (
        <div className="text-center mb-8">
          <div className={`inline-block px-6 py-3 rounded-lg font-bold text-lg ${
            esUrgente 
              ? 'bg-yellow-400 text-red-600' 
              : 'bg-blue-500 text-white'
          }`}>
            {esUrgente ? '⚡ ¡ÚLTIMAS HORAS! ⚡' : '⏰ ¡Tiempo limitado! ⏰'}
          </div>
        </div>
      )}

      {/* Llamada a la acción */}
      <div className="text-center space-y-6">
        {/* Título del CTA */}
        <h2 className={`text-2xl md:text-3xl font-bold ${
          mensajeCTA.urgencia === 'extreme' ? 'animate-pulse' : ''
        }`}>
          {mensajeCTA.titulo}
        </h2>

        {/* Mensaje del CTA */}
        <p className="text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          {mensajeCTA.mensaje}
        </p>

        {/* Botón de acción */}
        <div className="pt-4">
          <button 
            className={`
              inline-flex items-center justify-center px-8 py-4 text-lg md:text-xl font-bold rounded-lg 
              transform transition-all duration-300 hover:scale-105 active:scale-95
              ${mensajeCTA.urgencia === 'extreme' 
                ? 'bg-yellow-400 text-black hover:bg-yellow-300 shadow-lg shadow-yellow-400/50 animate-pulse' 
                : mensajeCTA.urgencia === 'high'
                ? 'bg-white text-red-600 hover:bg-gray-100 shadow-lg shadow-white/30'
                : mensajeCTA.urgencia === 'medium'
                ? 'bg-white text-orange-600 hover:bg-gray-100 shadow-lg shadow-white/20'
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/30'
              }
            `}
            onClick={() => {
              // Aquí se puede añadir la lógica de acción específica
              if (esUrgente) {
                // Scroll hacia los descuentos o abrir modal de descuentos
                const descuentosSection = document.getElementById('descuentos-section')
                if (descuentosSection) {
                  descuentosSection.scrollIntoView({ behavior: 'smooth' })
                }
              } else {
                // Scroll hacia el formulario de contacto o abrir modal de contacto
                const contactoSection = document.getElementById('contacto-section')
                if (contactoSection) {
                  contactoSection.scrollIntoView({ behavior: 'smooth' })
                }
              }
            }}
          >
            {mensajeCTA.boton}
          </button>
        </div>

        {/* Información adicional según el contexto */}
        <div className="pt-4 text-sm md:text-base opacity-90">
          {esUrgente ? (
            <div className="space-y-2">
              <p>✅ Descuento aplicado automáticamente</p>
              <p>🔒 Precio garantizado hasta el final de la oferta</p>
              <p>📞 Atención personalizada disponible</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p>📧 Respuesta garantizada en 24 horas</p>
              <p>💬 Consultas sin compromiso</p>
              <p>🔄 Posibilidad de modificar presupuesto</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}