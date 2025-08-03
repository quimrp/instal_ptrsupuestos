import { NextRequest, NextResponse } from 'next/server';
import { WebScrapingService } from '@/services/webScrapingService';

// POST - Extraer contenido de una URL para revisión
export async function POST(request: NextRequest) {
  try {
    const { url, dominio, nombreDominio, prioridad } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL es requerida' },
        { status: 400 }
      );
    }

    // Configurar dominio autorizado temporalmente
    let dominioFinal = dominio;
    let nombreFinal = nombreDominio;
    let prioridadFinal = prioridad || 4;

    // Si no se proporciona dominio, extraerlo de la URL
    if (!dominioFinal) {
      try {
        const urlObj = new URL(url);
        dominioFinal = urlObj.hostname;
        nombreFinal = nombreFinal || `Sitio: ${dominioFinal}`;
      } catch (error) {
        return NextResponse.json(
          { error: 'URL inválida' },
          { status: 400 }
        );
      }
    }

    // Agregar el dominio sin reemplazar los existentes
    WebScrapingService.agregarDominioAutorizado({
      dominio: dominioFinal, 
      nombre: nombreFinal || `Sitio: ${dominioFinal}`, 
      prioridad: prioridadFinal
    });

    console.log(`🔧 Dominio agregado: ${dominioFinal} (${nombreFinal}) - Prioridad: ${prioridadFinal}`);

    // Extraer contenido
    const contenido = await WebScrapingService.extraerContenido(url);

    return NextResponse.json({
      success: true,
      contenido,
      mensaje: contenido.error ? 'Error al extraer contenido' : 'Contenido extraído exitosamente'
    });

  } catch (error) {
    console.error('Error en web scraping:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error interno del servidor al extraer contenido' 
      },
      { status: 500 }
    );
  }
}

// PUT - Scrapear dominio completo
export async function PUT(request: NextRequest) {
  try {
    const { 
      dominio, 
      opciones = {},
      accion = 'explorar' // 'explorar' o 'extraer'
    } = await request.json();

    if (!dominio) {
      return NextResponse.json(
        { error: 'Dominio es requerido' },
        { status: 400 }
      );
    }

    // Agregar el dominio como autorizado
    WebScrapingService.agregarDominioAutorizado({
      dominio, 
      nombre: `Dominio: ${dominio}`, 
      prioridad: opciones.prioridad || 3
    });

    if (accion === 'explorar') {
      // Solo encontrar URLs, no extraer contenido aún
      const resultado = await WebScrapingService.scrapearDominioCompleto(dominio, opciones);
      
      return NextResponse.json({
        success: true,
        dominio,
        urlsEncontradas: resultado.urlsEncontradas,
        totalUrls: resultado.urlsEncontradas.length,
        errores: resultado.errores,
        mensaje: `Encontradas ${resultado.urlsEncontradas.length} URLs en ${dominio}`
      });
      
    } else if (accion === 'extraer') {
      // Primero encontrar URLs
      const exploracion = await WebScrapingService.scrapearDominioCompleto(dominio, opciones);
      
      if (exploracion.urlsEncontradas.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'No se encontraron URLs para extraer'
        });
      }

      // Luego extraer contenido
      const extraccion = await WebScrapingService.extraerContenidoMasivo(
        exploracion.urlsEncontradas
      );

      return NextResponse.json({
        success: true,
        dominio,
        totalUrls: exploracion.urlsEncontradas.length,
        contenidosExtraidos: extraccion.contenidosExtraidos,
        urlsExitosas: extraccion.contenidosExtraidos.length,
        errores: [...exploracion.errores, ...extraccion.errores],
        mensaje: `Extraído contenido de ${extraccion.contenidosExtraidos.length}/${exploracion.urlsEncontradas.length} páginas`
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Acción no reconocida. Use "explorar" o "extraer"'
    }, { status: 400 });

  } catch (error) {
    console.error('Error en scraping de dominio completo:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error interno del servidor en scraping de dominio' 
      },
      { status: 500 }
    );
  }
}

// GET - Obtener dominios autorizados configurados
export async function GET() {
  try {
    // Obtener dominios autorizados del servicio
    const dominiosAutorizados = WebScrapingService.obtenerDominiosAutorizados();

    return NextResponse.json({
      success: true,
      dominios: dominiosAutorizados.map(d => ({
        dominio: d.dominio,
        nombre: d.nombre,
        prioridad: d.prioridad,
        descripcion: `Prioridad ${d.prioridad} - ${d.nombre}`
      })),
      total: dominiosAutorizados.length,
      mensaje: 'Dominios autorizados obtenidos'
    });

  } catch (error) {
    console.error('Error obteniendo dominios:', error);
    return NextResponse.json(
      { error: 'Error al obtener dominios autorizados' },
      { status: 500 }
    );
  }
} 