import { NextRequest, NextResponse } from 'next/server';
import { PDFService } from '@/services/pdfService';
import { ConocimientoService } from '@/services/conocimientoService';
import { EpidCatalogParser } from '@/services/epidCatalogParser';
import { ProductosService } from '@/services/productosService';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const archivo = formData.get('archivo') as File;
    let prioridad = parseInt(formData.get('prioridad') as string) || 2;
    
    const proveedor = (formData.get('proveedor') as string) || '';
    const categoria = (formData.get('categoria') as string) || '';
    
    // Campos de configuración de tarifa
    const esTarifa = formData.get('esTarifa') === 'true';
    
    // 🎯 TARIFAS OFICIALES = PRIORIDAD 1 (máxima autoridad)
    if (esTarifa) {
      prioridad = 1; // Sobrescribir prioridad para tarifas oficiales
      console.log('🏆 Tarifa oficial detectada - asignando PRIORIDAD 1 (máxima)');
    }
    const puedeProporcionarPrecios = formData.get('puedeProporcionarPrecios') === 'true';
    const porcentajeRecarga = parseFloat(formData.get('porcentajeRecarga') as string) || 0;
    const precioInstalacionPorUnidad = parseFloat(formData.get('precioInstalacionPorUnidad') as string) || 0;

    if (!archivo) {
      return NextResponse.json(
        { error: 'No se ha proporcionado ningún archivo' },
        { status: 400 }
      );
    }

    // Validar que sea un PDF
    if (!archivo.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { error: 'Solo se permiten archivos PDF' },
        { status: 400 }
      );
    }

    // Convertir archivo a buffer
    const arrayBuffer = await archivo.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    console.log(`📤 Subida PDF: ${archivo.name} (${Math.round(buffer.length / 1024)}KB)`);

    // Validar PDF
    const validacion = PDFService.validarPDF(buffer);
    if (!validacion.valido) {
      return NextResponse.json(
        { error: validacion.error },
        { status: 400 }
      );
    }

    // Extraer contenido del PDF
    const contenidoPDF = await PDFService.extraerContenidoPDF(buffer, archivo.name, {
      limpiarTexto: true,
      extraerMetadatos: true
    });

    if (contenidoPDF.error) {
      return NextResponse.json(
        { error: contenidoPDF.error },
        { status: 400 }
      );
    }

    // Preparar configuración de tarifa si aplica
    let configuracionTarifa = undefined;
    if (esTarifa) {
      configuracionTarifa = {
        puedeProporcionarPrecios,
        porcentajeRecarga,
        precioInstalacionPorUnidad
      };
    }

    // Si es una tarifa y es del proveedor EPID, usar el parser específico
    if (esTarifa && proveedor.toLowerCase() === 'epid') {
      try {
        console.log('🎯 Detectado catálogo EPID - usando parser específico...');
        
        // Parsear con el parser específico de EPID
        const datosParsificados = EpidCatalogParser.parse(contenidoPDF.contenido, archivo.name, configuracionTarifa);
        
        // Actualizar configuración con los datos del formulario
        if (configuracionTarifa) {
          datosParsificados.configuracion = {
            ...datosParsificados.configuracion,
            ...configuracionTarifa
          };
        }
        
        // Guardar datos estructurados
        await ProductosService.guardarDatosCatalogo(datosParsificados, proveedor);
        
        // TAMBIÉN guardar en fuentes de conocimiento para la IA
        await ConocimientoService.agregarPDFProveedor(
          contenidoPDF.titulo,
          contenidoPDF.contenido,
          archivo.name,
          proveedor,
          prioridad,
          undefined, // categoria
          undefined, // metadatos
          esTarifa,
          configuracionTarifa
        );
        
        console.log(`✅ Catálogo EPID procesado: ${datosParsificados.productos.length} productos, ${datosParsificados.precios.length} precios`);
        console.log(`✅ Catálogo EPID también guardado en fuentes de conocimiento IA`);
        
        return NextResponse.json({
          success: true,
          mensaje: 'Catálogo EPID procesado exitosamente (estructurado + IA)',
          tipo: 'tarifa_estructurada',
          archivo: archivo.name,
          estadisticas: datosParsificados.estadisticas,
          datosEstructurados: {
            productos: datosParsificados.productos.length,
            precios: datosParsificados.precios.length,
            acabados: datosParsificados.acabados.length
          }
        });
        
      } catch (error) {
        console.error('❌ Error procesando catálogo EPID:', error);
        // Si falla el parser específico, continuar con el flujo normal
      }
    }

    // Flujo normal para otros PDFs o si falla el parser específico
    await ConocimientoService.agregarPDFProveedor(
      contenidoPDF.titulo,
      contenidoPDF.contenido,
      archivo.name,
      proveedor,
      prioridad,
      categoria,
      contenidoPDF.metadatos,
      esTarifa,
      configuracionTarifa
    );

    return NextResponse.json({
      success: true,
      mensaje: 'PDF procesado y agregado correctamente',
      resultado: {
        titulo: contenidoPDF.titulo,
        totalPaginas: contenidoPDF.totalPaginas,
        tamaño: Math.round(contenidoPDF.metadatos.tamaño / 1024),
        autor: contenidoPDF.metadatos.autor,
        palabras: contenidoPDF.contenido.split(' ').length,
        prioridad,
        proveedor: proveedor || 'Sin especificar',
        categoria: categoria || 'General'
      }
    });

  } catch (error) {
    console.error('❌ Error procesando PDF:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Error interno del servidor al procesar el PDF' 
      },
      { status: 500 }
    );
  }
}

// GET - Información sobre el servicio de PDFs
export async function GET() {
  return NextResponse.json({
    success: true,
    info: {
      formatosPermitidos: ['PDF'],
      tamañoMaximo: '50MB',
      caracteristicas: [
        'Extracción automática de texto',
        'Detección automática de título',
        'Extracción de metadatos',
        'Limpieza inteligente de texto',
        'Validación de archivos',
        'Sistema de prioridades'
      ]
    },
    estadisticas: {
      // Aquí podrías agregar estadísticas de PDFs procesados
      totalProcesados: 0,
      ultimoProcesamiento: null
    }
  });
} 