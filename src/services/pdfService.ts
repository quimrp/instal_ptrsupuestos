import pdf from 'pdf-parse';

interface ContenidoPDF {
  titulo: string;
  contenido: string;
  totalPaginas: number;
  metadatos: {
    autor?: string;
    creador?: string;
    fechaCreacion?: string;
    tamaño: number;
    nombreArchivo: string;
  };
  error?: string;
}

export class PDFService {
  
  // Extraer contenido de un archivo PDF
  static async extraerContenidoPDF(
    buffer: Buffer, 
    nombreArchivo: string,
    opciones: {
      limpiarTexto?: boolean;
      extraerMetadatos?: boolean;
    } = {}
  ): Promise<ContenidoPDF> {
    const { limpiarTexto = true, extraerMetadatos = true } = opciones;

    try {
      console.log(`📄 Procesando PDF: ${nombreArchivo}`);
      
      // Parsear el PDF
      const data = await pdf(buffer);
      
      let contenido = data.text;
      
      // Limpiar texto si está habilitado
      if (limpiarTexto) {
        contenido = this.limpiarTextoPDF(contenido);
      }

      // Extraer título (usar nombre del archivo o primera línea significativa)
      let titulo = nombreArchivo.replace(/\.pdf$/i, '');
      const primerasLineas = contenido.split('\n').slice(0, 5);
      const posibleTitulo = primerasLineas.find(linea => 
        linea.trim().length > 5 && 
        linea.trim().length < 100 &&
        !linea.includes('http') &&
        !linea.includes('@')
      );
      
      if (posibleTitulo) {
        titulo = posibleTitulo.trim();
      }

      // Extraer metadatos
      const metadatos: ContenidoPDF['metadatos'] = {
        tamaño: buffer.length,
        nombreArchivo
      };

      if (extraerMetadatos && data.info) {
        metadatos.autor = data.info.Author || undefined;
        metadatos.creador = data.info.Creator || undefined;
        metadatos.fechaCreacion = data.info.CreationDate || undefined;
      }

      const resultado: ContenidoPDF = {
        titulo,
        contenido,
        totalPaginas: data.numpages,
        metadatos
      };

      console.log(`✅ PDF procesado: ${titulo} (${data.numpages} páginas, ${Math.round(buffer.length / 1024)}KB)`);
      
      return resultado;

    } catch (error) {
      console.error('❌ Error procesando PDF:', error);
      
      // Manejo específico para errores comunes de PDF
      let errorMessage = `Error al procesar PDF: ${error}`;
      if (error.toString().includes('bad XRef entry')) {
        errorMessage = 'El archivo PDF parece estar dañado o tiene un formato no compatible. Por favor, prueba con un PDF diferente generado por una aplicación confiable.';
      } else if (error.toString().includes('ENOENT')) {
        errorMessage = 'Error del sistema al acceder al archivo PDF.';
      }
      
      return {
        titulo: nombreArchivo.replace(/\.pdf$/i, ''),
        contenido: '',
        totalPaginas: 0,
        metadatos: {
          tamaño: buffer.length,
          nombreArchivo
        },
        error: errorMessage
      };
    }
  }

  // Limpiar texto extraído del PDF
  private static limpiarTextoPDF(texto: string): string {
    return texto
      // Normalizar saltos de línea
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      
      // Remover espacios en blanco excesivos
      .replace(/[ \t]+/g, ' ')
      
      // Normalizar múltiples saltos de línea
      .replace(/\n\s*\n\s*\n/g, '\n\n')
      
      // Remover líneas muy cortas que suelen ser ruido
      .split('\n')
      .filter(linea => linea.trim().length > 2)
      .join('\n')
      
      // Trim general
      .trim();
  }

  // Validar que el archivo sea un PDF válido
  static validarPDF(buffer: Buffer): { valido: boolean; error?: string } {
    try {
      // Verificar el header PDF
      const header = buffer.toString('ascii', 0, 4);
      if (header !== '%PDF') {
        return { valido: false, error: 'El archivo no es un PDF válido' };
      }

      // Verificar tamaño mínimo
      if (buffer.length < 100) {
        return { valido: false, error: 'El archivo PDF está dañado o vacío' };
      }

      // Verificar tamaño máximo (50MB)
      if (buffer.length > 50 * 1024 * 1024) {
        return { valido: false, error: 'El archivo PDF es demasiado grande (máximo 50MB)' };
      }

      return { valido: true };

    } catch (error) {
      return { valido: false, error: `Error validando PDF: ${error}` };
    }
  }

  // Convertir archivo a base64 para almacenamiento
  static convertirABase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  // Convertir base64 de vuelta a buffer
  static convertirDesdeBase64(base64: string): Buffer {
    return Buffer.from(base64, 'base64');
  }

  // Extraer información básica sin procesar todo el contenido
  static async obtenerInfoPDF(buffer: Buffer): Promise<{
    paginas: number;
    tamaño: number;
    valido: boolean;
    error?: string;
  }> {
    try {
      const validacion = this.validarPDF(buffer);
      if (!validacion.valido) {
        return {
          paginas: 0,
          tamaño: buffer.length,
          valido: false,
          error: validacion.error
        };
      }

      const data = await pdf(buffer);
      
      return {
        paginas: data.numpages,
        tamaño: buffer.length,
        valido: true
      };

    } catch (error) {
      return {
        paginas: 0,
        tamaño: buffer.length,
        valido: false,
        error: `Error obteniendo info: ${error}`
      };
    }
  }
} 