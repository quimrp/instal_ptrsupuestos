import { NextRequest, NextResponse } from 'next/server';
import { ProductosService } from '@/services/productosService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ancho, alto, modelo, acabado, color, incluir_instalacion } = body;

    // Validar datos mínimos
    if (!ancho || !alto) {
      return NextResponse.json({
        error: 'Se requieren las medidas: ancho y alto en centímetros'
      }, { status: 400 });
    }

    const consulta = {
      modelo: modelo || 'mosquitera',
      ancho_cm: parseInt(ancho),
      alto_cm: parseInt(alto),
      acabado: acabado || color,
      tipo: 'enrollable',
      incluirInstalacion: incluir_instalacion || false
    };

    console.log('🔍 Nueva consulta de precio:', consulta);

    const resultado = await ProductosService.consultarPrecio(consulta);
    
    return NextResponse.json({
      exito: true,
      consulta,
      resultado
    });
    
  } catch (error) {
    console.error('❌ Error en consulta de precios:', error);
    return NextResponse.json({
      error: 'Error interno del servidor',
      detalles: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const accion = searchParams.get('accion');

    if (accion === 'estadisticas') {
      // TODO: Implementar obtenerEstadisticas en ProductosService
      const productos = await ProductosService.obtenerProductos();
      const configuraciones = await ProductosService.obtenerConfiguraciones();
      return NextResponse.json({
        productosDisponibles: productos.length,
        configuracionesActivas: configuraciones.length,
        sistema: 'Sistema de consulta de precios activo'
      });
    }

    return NextResponse.json({
      message: 'Sistema de consulta de precios activo',
      endpoints: {
        'POST /': 'Consultar precio por medidas',
        'GET /?accion=estadisticas': 'Obtener estadísticas del sistema'
      }
    });
    
  } catch (error) {
    console.error('❌ Error en GET consulta-precios:', error);
    return NextResponse.json({
      error: 'Error interno del servidor'
    }, { status: 500 });
  }
} 