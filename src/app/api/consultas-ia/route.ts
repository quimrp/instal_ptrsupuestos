import { NextRequest, NextResponse } from 'next/server';
import { ConsultasService } from '@/services/consultasService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const accion = searchParams.get('accion');

    switch (accion) {
      case 'estadisticas':
        const estadisticas = await ConsultasService.generarEstadisticas();
        return NextResponse.json(estadisticas);

      case 'exportar-csv':
        const csv = await ConsultasService.exportarACSV();
        return new NextResponse(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': 'attachment; filename="consultas-ia.csv"'
          }
        });

      case 'buscar':
        const filtros = {
          desde: searchParams.get('desde') || undefined,
          hasta: searchParams.get('hasta') || undefined,
          conPrecio: searchParams.get('conPrecio') === 'true',
          fuenteEspecifica: searchParams.get('fuente') || undefined,
          palabraClave: searchParams.get('palabra') || undefined
        };
        
        const resultados = await ConsultasService.buscarConsultas(filtros);
        return NextResponse.json({
          resultados,
          total: resultados.length
        });

      case 'errores':
        const errores = await ConsultasService.obtenerErrores();
        return NextResponse.json(errores);

      default:
        // Devolver todas las consultas (limitadas)
        const consultas = await ConsultasService.obtenerTodasConsultas();
        const consultasRecientes = consultas.slice(-50); // Últimas 50
        
        return NextResponse.json({
          consultas: consultasRecientes,
          total: consultas.length,
          mostradas: consultasRecientes.length
        });
    }

  } catch (error) {
    console.error('❌ Error en API consultas-ia:', error);
    return NextResponse.json({
      success: false,
      error: 'Error al procesar solicitud',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
}

// Endpoint para registrar errores manuales si es necesario
export async function POST(request: NextRequest) {
  try {
    const { consulta, tipoError, mensaje, stack } = await request.json();

    await ConsultasService.registrarError({
      consulta,
      tipoError,
      mensaje,
      stack
    });

    return NextResponse.json({ 
      success: true,
      message: 'Error registrado correctamente'
    });

  } catch (error) {
    console.error('❌ Error registrando error:', error);
    return NextResponse.json({
      success: false,
      error: 'Error al registrar error'
    }, { status: 500 });
  }
} 