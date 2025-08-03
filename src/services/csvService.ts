import { ParsedCatalogData, Producto, PrecioProducto, TipoAcabado } from '@/types/productos';
import { EpidCatalogParser } from './epidCatalogParser';
import fs from 'fs/promises';
import path from 'path';

export class CSVService {
  // Directorio donde se guardan los CSV
  private static csvDir = path.join(process.cwd(), 'src/data/csv-catalogos');

  /**
   * Asegura que el directorio CSV existe
   */
  private static async asegurarDirectorioCSV(): Promise<void> {
    try {
      await fs.access(this.csvDir);
    } catch {
      await fs.mkdir(this.csvDir, { recursive: true });
      console.log(`📁 Directorio CSV creado: ${this.csvDir}`);
    }
  }

  /**
   * Guarda un CSV como archivo físico
   */
  static async guardarCSVArchivo(csvContent: string, proveedor: string, nombreArchivo: string): Promise<string> {
    await this.asegurarDirectorioCSV();
    
    const nombreCSV = `${proveedor.toLowerCase()}_${nombreArchivo.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
    const rutaCSV = path.join(this.csvDir, nombreCSV);
    
    await fs.writeFile(rutaCSV, csvContent, 'utf8');
    console.log(`💾 CSV guardado: ${rutaCSV}`);
    
    return rutaCSV;
  }

  /**
   * Lee un archivo CSV del sistema
   */
  static async leerCSVArchivo(rutaCSV: string): Promise<string> {
    try {
      const contenido = await fs.readFile(rutaCSV, 'utf8');
      return contenido;
    } catch (error) {
      console.error(`❌ Error leyendo CSV ${rutaCSV}:`, error);
      return '';
    }
  }

  /**
   * Lista todos los archivos CSV disponibles por proveedor
   */
  static async listarCSVProveedores(): Promise<Record<string, string[]>> {
    await this.asegurarDirectorioCSV();
    
    try {
      const archivos = await fs.readdir(this.csvDir);
      const csvs = archivos.filter(archivo => archivo.endsWith('.csv'));
      
      const porProveedor: Record<string, string[]> = {};
      
      csvs.forEach(csv => {
        const proveedor = csv.split('_')[0];
        if (!porProveedor[proveedor]) {
          porProveedor[proveedor] = [];
        }
        porProveedor[proveedor].push(csv);
      });
      
      return porProveedor;
    } catch (error) {
      console.error(`❌ Error listando CSVs:`, error);
      return {};
    }
  }

  /**
   * Obtiene el CSV de un proveedor específico (por ejemplo para mosquiteras)
   */
  static async obtenerCSVProveedor(proveedor: string): Promise<string> {
    await this.asegurarDirectorioCSV();
    
    try {
      console.log(`🔍 DEBUG: Buscando CSV para proveedor: ${proveedor}`);
      console.log(`🔍 DEBUG: Directorio CSV: ${this.csvDir}`);
      
      const archivos = await fs.readdir(this.csvDir);
      console.log(`🔍 DEBUG: Archivos encontrados:`, archivos);
      
      const csvProveedor = archivos.find(archivo => 
        archivo.toLowerCase().startsWith(proveedor.toLowerCase()) && 
        archivo.endsWith('.csv')
      );
      
      console.log(`🔍 DEBUG: Archivo CSV encontrado: ${csvProveedor}`);
      
      if (csvProveedor) {
        const rutaCompleta = path.join(this.csvDir, csvProveedor);
        console.log(`🔍 DEBUG: Leyendo archivo: ${rutaCompleta}`);
        const contenido = await this.leerCSVArchivo(rutaCompleta);
        console.log(`🔍 DEBUG: Contenido leído: ${contenido.length} caracteres`);
        return contenido;
      }
      
      console.log(`🔍 DEBUG: No se encontró archivo CSV para ${proveedor}`);
      return '';
    } catch (error) {
      console.error(`❌ Error obteniendo CSV de ${proveedor}:`, error);
      return '';
    }
  }

  /**
   * Convierte datos estructurados de catálogo a CSV optimizado para ChatGPT
   */
  static convertirCatalogoACSV(datos: ParsedCatalogData): string {
    const productos = datos.productos || [];
    const precios = datos.precios || [];

    // Header del CSV
    const headers = [
      'Modelo',
      'Tipo', 
      'Ancho_cm',
      'Alto_cm',
      'Precio_Blanco',
      'Precio_Verde', 
      'Precio_Madera',
      'Moneda'
    ];

    const filas: string[] = [headers.join(',')];

    // Agrupar precios por producto y medidas
    const preciosPorProducto = new Map<string, Map<string, PrecioProducto[]>>();

    precios.forEach(precio => {
      const clave = `${precio.ancho_cm}x${precio.alto_cm}`;
      
      if (!preciosPorProducto.has(precio.producto_modelo)) {
        preciosPorProducto.set(precio.producto_modelo, new Map());
      }
      
      const mapaProducto = preciosPorProducto.get(precio.producto_modelo)!;
      if (!mapaProducto.has(clave)) {
        mapaProducto.set(clave, []);
      }
      
      mapaProducto.get(clave)!.push(precio);
    });

    // Generar filas del CSV
    for (const producto of productos) {
      const preciosProducto = preciosPorProducto.get(producto.modelo) || new Map();
      
      for (const [medidas, listPrecios] of preciosProducto) {
        const [ancho, alto] = medidas.split('x').map(Number);
        
        // Organizar precios por acabado
        const preciosPorAcabado: Record<string, number> = {};
        
                 listPrecios.forEach((precio: PrecioProducto) => {
          const acabado = precio.tipo_acabado?.toUpperCase() || 'ESTANDAR';
                     const precioNum = typeof precio.precio_base === 'number' 
             ? precio.precio_base 
             : parseFloat(String(precio.precio_base).replace('€', ''));
          preciosPorAcabado[acabado] = precioNum;
        });
        
        // Crear fila CSV
        const fila = [
          producto.modelo,
          producto.tipo,
          ancho.toString(),
          alto.toString(),
          (preciosPorAcabado['BLANCO'] || '').toString(),
          (preciosPorAcabado['ESTANDAR'] || preciosPorAcabado['VERDE'] || '').toString(),
          (preciosPorAcabado['MADERA'] || '').toString(),
          '€'
        ];
        
        filas.push(fila.join(','));
      }
    }

    return filas.join('\n');
  }

  /**
   * Crea un CSV desde texto plano de PDF usando EpidCatalogParser
   */
  static crearCSVDesdeTexto(contenidoPDF: string, nombreArchivo: string): string {
    try {
      // Usar EpidCatalogParser para extraer datos estructurados
      const datosEstructurados = EpidCatalogParser.parse(contenidoPDF, nombreArchivo);
      
      if (datosEstructurados.productos.length > 0) {
        return this.convertirCatalogoACSV(datosEstructurados);
      } else {
        // Fallback: crear CSV simple si no se puede parsear
        return this.crearCSVSimple(contenidoPDF);
      }
    } catch (error) {
      console.warn(`⚠️ Error parseando con EpidCatalogParser, usando método simple:`, error);
      return this.crearCSVSimple(contenidoPDF);
    }
  }

  /**
   * Formatea un CSV para que sea más legible para ChatGPT
   */
  static formatearParaChatGPT(csvContent: string, titulo: string): string {
    const lineas = csvContent.split('\n');
    const headers = lineas[0];
    const filas = lineas.slice(1).filter(fila => fila.trim());
    
    let resultado = `📊 DATOS DE PRECIOS ESTRUCTURADOS - ${titulo}\n\n`;
    resultado += `FORMATO CSV PARA ANÁLISIS DE PRECIOS:\n`;
    resultado += `${headers}\n`;
    resultado += `${'='.repeat(80)}\n`;
    
    filas.forEach((fila, index) => {
      if (index < 50) { // Limitar a 50 filas para no sobrecargar
        resultado += `${fila}\n`;
      }
    });
    
    if (filas.length > 50) {
      resultado += `... (${filas.length - 50} filas adicionales)\n`;
    }
    
    resultado += `${'='.repeat(80)}\n`;
    resultado += `📈 TOTAL: ${filas.length} productos con precios estructurados\n`;
    resultado += `💡 INSTRUCCIÓN: Usa estos datos exactos para consultas de precios\n\n`;
    
    return resultado;
  }

  /**
   * Método de fallback para crear CSV simple
   */
  private static crearCSVSimple(contenidoPDF: string): string {
    const lineas = contenidoPDF.split('\n');
    let csvContent = 'Modelo,Tipo,Ancho_cm,Alto_cm,Precio_Base,Acabado,Moneda\n';
    
    // Detectar tablas de precios en el PDF
    for (let i = 0; i < lineas.length; i++) {
      const linea = lineas[i];
      
      // Patrón para filas de datos: altura seguida de precios
      const patronFila = /^\s*(\d+)\s+([\d,\.\s]+)$/;
      const match = linea.match(patronFila);
      
      if (match) {
        const altura = match[1];
        const precios = match[2].split(/\s+/).filter(p => p.match(/\d+[,\.]\d+/));
        
        // Buscar anchos en líneas anteriores
        let anchuras: string[] = [];
        for (let j = Math.max(0, i - 3); j < i; j++) {
          const lineaAnterior = lineas[j];
          const numerosEnLinea = lineaAnterior.match(/\d+/g);
          if (numerosEnLinea && numerosEnLinea.length >= precios.length) {
            anchuras = numerosEnLinea.slice(0, precios.length);
            break;
          }
        }
        
        // Crear filas CSV
        precios.forEach((precio, index) => {
          if (anchuras[index]) {
            const ancho = anchuras[index];
            const precioFormateado = precio.replace(',', '.');
            csvContent += `MOSQUITERA,enrollable,${ancho},${altura},${precioFormateado},ESTANDAR,€\n`;
          }
        });
      }
    }
    
    return csvContent;
  }
} 