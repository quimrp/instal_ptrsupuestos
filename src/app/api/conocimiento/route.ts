import { NextRequest, NextResponse } from 'next/server';
import { ConocimientoService } from '@/services/conocimientoService';

// GET - Obtener fuentes y estadísticas
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const accion = url.searchParams.get('accion');

    if (accion === 'estadisticas') {
      const stats = await ConocimientoService.obtenerEstadisticas();
      return NextResponse.json(stats);
    }

    if (accion === 'buscar') {
      const query = url.searchParams.get('q');
      if (!query) {
        return NextResponse.json({ error: 'Query requerido' }, { status: 400 });
      }
      
      const resultado = await ConocimientoService.buscarInformacion(query);
      return NextResponse.json(resultado);
    }

    // Por defecto, devolver todas las fuentes
    const fuentes = await ConocimientoService.obtenerFuentesAutorizadas();
    return NextResponse.json(fuentes);

  } catch (error) {
    console.error('Error al obtener conocimiento:', error);
    return NextResponse.json(
      { error: 'Error al obtener información' },
      { status: 500 }
    );
  }
}

// POST - Agregar nueva fuente de conocimiento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tipo, titulo, contenido, fuente, proveedor, prioridad, categoria } = body;

    if (!tipo || !titulo || !contenido || !fuente) {
      return NextResponse.json(
        { error: 'Datos incompletos' },
        { status: 400 }
      );
    }

    if (tipo === 'web') {
      await ConocimientoService.agregarContenidoWeb(
        fuente, 
        contenido, 
        titulo, 
        prioridad || 4,
        categoria
      );
    } else if (tipo === 'pdf') {
      if (!proveedor) {
        return NextResponse.json(
          { error: 'Proveedor requerido para PDFs' },
          { status: 400 }
        );
      }
      await ConocimientoService.agregarPDFProveedor(
        fuente, 
        contenido, 
        proveedor, 
        titulo,
        prioridad || 2,
        categoria
      );
    }

    return NextResponse.json({ 
      message: 'Fuente agregada correctamente',
      tipo,
      titulo 
    });

  } catch (error) {
    console.error('Error al agregar conocimiento:', error);
    return NextResponse.json(
      { error: 'Error al agregar fuente' },
      { status: 500 }
    );
  }
}

// PUT - Editar fuente
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { accion, id, titulo, contenido, proveedor, categoria, prioridad } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID requerido' },
        { status: 400 }
      );
    }

    if (accion === 'editar') {
      if (!titulo || !contenido) {
        return NextResponse.json(
          { error: 'Título y contenido requeridos' },
          { status: 400 }
        );
      }

      await ConocimientoService.editarFuente(id, {
        titulo,
        contenido,
        proveedor,
        categoria,
        prioridad
      });
      
      return NextResponse.json({ 
        success: true,
        message: 'Fuente editada correctamente' 
      });
    }

    return NextResponse.json(
      { error: 'Acción no válida' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error al editar conocimiento:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error al editar fuente' 
      },
      { status: 500 }
    );
  }
}

// PATCH - Activar/Desactivar fuente
export async function PATCH(request: NextRequest) {
  try {
    const { accion, id, activo } = await request.json();

    if (!id || accion !== 'toggle') {
      return NextResponse.json(
        { error: 'Parámetros inválidos' },
        { status: 400 }
      );
    }

    await ConocimientoService.alternarFuente(id);

    return NextResponse.json({
      success: true,
      message: `Fuente ${activo ? 'desactivada' : 'activada'} correctamente`
    });

  } catch (error) {
    console.error('Error toggle fuente:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error interno del servidor' 
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar fuente
export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'ID requerido' },
        { status: 400 }
      );
    }

    await ConocimientoService.eliminarFuente(id);
    return NextResponse.json({ 
      success: true,
      message: 'Fuente eliminada correctamente' 
    });

  } catch (error) {
    console.error('Error al eliminar conocimiento:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error al eliminar fuente' 
      },
      { status: 500 }
    );
  }
} 