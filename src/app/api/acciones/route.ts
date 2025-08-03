import { NextRequest, NextResponse } from 'next/server'
import accionesService from '@/services/accionesService'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tipo = searchParams.get('tipo')
    const presupuestoId = searchParams.get('presupuestoId')

    if (tipo === 'dashboard') {
      const dashboard = await accionesService.obtenerDashboardAcciones()
      return NextResponse.json(dashboard)
    }

    if (presupuestoId && tipo === 'etiquetas') {
      const etiquetas = await accionesService.obtenerEtiquetasPresupuesto(presupuestoId)
      return NextResponse.json(etiquetas)
    }

    const accionesPendientes = await accionesService.obtenerAccionesPendientes()
    return NextResponse.json(accionesPendientes)

  } catch (error) {
    console.error('❌ Error obteniendo acciones:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { accion, ...datos } = body

    switch (accion) {
      case 'aprobar':
        const aprobadas = await accionesService.aprobarAcciones(datos.accionesIds, datos.adminId)
        return NextResponse.json({ 
          success: true, 
          aprobadas,
          mensaje: `${aprobadas} acciones aprobadas y ejecutadas`
        })

      case 'rechazar':
        const rechazadas = await accionesService.rechazarAcciones(
          datos.accionesIds, 
          datos.adminId, 
          datos.comentario
        )
        return NextResponse.json({ 
          success: true, 
          rechazadas,
          mensaje: `${rechazadas} acciones rechazadas`
        })

      case 'registrar_evento':
        const eventoId = await accionesService.registrarEvento(datos.evento)
        return NextResponse.json({ 
          success: true, 
          eventoId,
          mensaje: 'Evento registrado y reglas evaluadas'
        })

      // Nuevos endpoints para opciones
      case 'registrar_opcion_producto':
        const eventoProductoId = await accionesService.registrarEventoOpcionProducto(
          datos.presupuestoId,
          datos.accionOpcion, // 'activada' | 'desactivada'
          datos.datosOpcion
        )
        return NextResponse.json({ 
          success: true, 
          eventoId: eventoProductoId,
          mensaje: 'Evento de opción de producto registrado'
        })

      case 'registrar_opcion_global':
        const eventoGlobalId = await accionesService.registrarEventoOpcionGlobal(
          datos.presupuestoId,
          datos.accionOpcion, // 'activada' | 'desactivada'
          datos.datosOpcion
        )
        return NextResponse.json({ 
          success: true, 
          eventoId: eventoGlobalId,
          mensaje: 'Evento de opción global registrado'
        })

      case 'registrar_personalizacion':
        const personalizacionId = await accionesService.registrarPersonalizacionAbierta(
          datos.presupuestoId,
          datos.datosPersonalizacion
        )
        return NextResponse.json({ 
          success: true, 
          eventoId: personalizacionId,
          mensaje: 'Apertura de personalización registrada'
        })

      case 'analizar_comportamiento_opciones':
        const analisis = await accionesService.analizarComportamientoOpciones(datos.presupuestoId)
        return NextResponse.json({ 
          success: true, 
          analisis,
          mensaje: 'Análisis de comportamiento completado'
        })

      case 'evaluar_reglas':
        await accionesService.evaluarReglas(datos.presupuestoId)
        return NextResponse.json({ 
          success: true,
          mensaje: 'Reglas evaluadas para el presupuesto'
        })

      // Nuevos endpoints para gestión manual
      case 'actualizar_etiquetas':
        const etiquetasActualizadas = await accionesService.actualizarEtiquetasManualmente(
          datos.presupuestoId,
          datos.etiquetas
        )
        return NextResponse.json({ 
          success: true, 
          etiquetas: etiquetasActualizadas,
          mensaje: 'Etiquetas actualizadas correctamente'
        })

      case 'crear_accion_manual':
        const accionCreada = await accionesService.crearAccionManual(
          datos.presupuestoId,
          datos.tipo,
          {
            titulo: datos.titulo,
            descripcion: datos.descripcion,
            parametros: datos.parametros
          },
          datos.prioridad
        )
        return NextResponse.json({ 
          success: true, 
          accion: accionCreada,
          mensaje: 'Acción manual creada y agregada a pendientes'
        })

      default:
        return NextResponse.json(
          { error: 'Acción no reconocida' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('❌ Error en POST /api/acciones:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 