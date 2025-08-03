// Servicio para gestionar conocimiento autorizado de la IA
import fs from 'fs/promises';
import path from 'path';
import { CSVService } from './csvService';

interface ConfiguracionTarifa {
  puedeProporcionarPrecios: boolean;
  porcentajeRecarga: number;  // Porcentaje de recarga sobre precio base
  precioInstalacionPorUnidad: number; // Precio de instalación por unidad
}

interface FuenteConocimiento {
  id: string;
  tipo: 'web' | 'pdf' | 'documento';
  titulo: string;
  contenido: string;
  fuente: string; // URL o nombre del archivo
  fechaSubida: string;
  fechaActualizacion: string;
  activo: boolean;
  proveedor?: string; // Si es de proveedor, especificar cuál
  prioridad: number; // 1 = Máxima (web oficial), 2 = Alta (docs propios), 3 = Media (proveedores), 4 = Baja
  categoria?: string; // Para organizar por temas (ventanas, climatización, etc.)
  esTarifa?: boolean; // Indica si el documento es una tarifa
  configuracionTarifa?: ConfiguracionTarifa; // Configuración específica para tarifas
  rutaCSV?: string; // Ruta al archivo CSV si es una tarifa
  tieneCSV?: boolean; // Indica si tiene un archivo CSV asociado
}

interface BusquedaConocimiento {
  query: string;
  resultados: Array<{
    contenido: string;
    fuente: string;
    relevancia: number;
    prioridad: number;
    categoria?: string;
    tipo: string;
    proveedor?: string;
    esTarifa?: boolean;
    configuracionTarifa?: ConfiguracionTarifa;
  }>;
}

export class ConocimientoService {
  private static baseDir = path.join(process.cwd(), 'src/data/ia-knowledge');
  private static fuentesFile = path.join(this.baseDir, 'fuentes-datos.json');

  // Obtener todas las fuentes autorizadas
  static async obtenerFuentesAutorizadas(): Promise<FuenteConocimiento[]> {
    try {
      const data = await fs.readFile(this.fuentesFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return []; // Archivo no existe aún
    }
  }

  // Buscar información específica en fuentes autorizadas CON SISTEMA DE PRIORIDADES
  static async buscarInformacion(query: string): Promise<BusquedaConocimiento> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    const fuentesActivas = fuentes.filter(f => f.activo);
    
    console.log(`🔍 Búsqueda IA: "${query}"`);
    console.log(`📊 Total fuentes: ${fuentes.length}, Activas: ${fuentesActivas.length}`);
    
    // Debug por prioridades
    const fuentesPorPrioridad = fuentesActivas.reduce((acc: any, f) => {
      acc[f.prioridad] = (acc[f.prioridad] || 0) + 1;
      return acc;
    }, {});
    console.log(`📋 Fuentes activas por prioridad:`, fuentesPorPrioridad);
    
    // Debug de proveedores
    const fuentesConProveedor = fuentesActivas.filter(f => f.proveedor);
    console.log(`🏭 Fuentes con proveedor: ${fuentesConProveedor.length}`);
    fuentesConProveedor.forEach(f => {
      console.log(`  - ${f.titulo} (Proveedor: ${f.proveedor}, Prioridad: ${f.prioridad})`);
    });
    
    const resultadosConPrioridad = fuentesActivas
      .map(fuente => {
        const relevancia = this.calcularRelevancia(query, fuente.contenido);
        return {
          contenido: fuente.contenido,
          fuente: `${fuente.titulo} (${fuente.fuente})`,
          relevancia,
          prioridad: fuente.prioridad || 4,
          categoria: fuente.categoria,
          tipo: fuente.tipo,
          proveedor: fuente.proveedor
        };
      })
      .filter(r => r.relevancia > 0.3); // Solo resultados relevantes

    console.log(`🎯 Resultados relevantes (>0.3): ${resultadosConPrioridad.length}`);
    // Debug detallado comentado para reducir logs
    // resultadosConPrioridad.forEach(r => {
    //   console.log(`  - ${r.fuente} (Relevancia: ${r.relevancia.toFixed(2)}, Prioridad: ${r.prioridad}${r.proveedor ? ', Proveedor: ' + r.proveedor : ''})`);
    // });

    // NUEVO ALGORITMO: Incluir las mejores fuentes de cada prioridad
    const resultadosPorPrioridad = resultadosConPrioridad.reduce((acc: any, resultado) => {
      if (!acc[resultado.prioridad]) {
        acc[resultado.prioridad] = [];
      }
      acc[resultado.prioridad].push(resultado);
      return acc;
    }, {});

    // Ordenar cada prioridad por relevancia
    Object.keys(resultadosPorPrioridad).forEach(prioridad => {
      resultadosPorPrioridad[prioridad].sort((a: any, b: any) => b.relevancia - a.relevancia);
    });

    // PASO 1: Buscar coincidencias exactas perfectas (relevancia 1.00) en cualquier prioridad
    const coincidenciasExactasPerfectas = resultadosConPrioridad.filter(r => {
      const titulo = r.fuente.toLowerCase();
      const queryLower = query.toLowerCase();
      
      // Buscar que el query esté exactamente en el título Y tenga relevancia perfecta
      if (r.relevancia >= 0.99 && (titulo.includes(queryLower) || queryLower.includes(titulo.split('(')[0].trim().toLowerCase()))) {
        console.log(`🎯 COINCIDENCIA EXACTA PERFECTA: ${r.fuente} (R:${r.relevancia})`);
        return true;
      }
      return false;
    });

    // Seleccionar resultados balanceando prioridades
    const resultadosOrdenados = [...coincidenciasExactasPerfectas]; // Empezar con coincidencias exactas
    const prioridades = [1, 2, 3, 4]; // Orden de importancia
    
    // PASO 2: Agregar fuentes balanceadas por prioridad (evitando duplicados)
    const idsYaIncluidos = new Set(coincidenciasExactasPerfectas.map(r => r.fuente));
    
    for (const prioridad of prioridades) {
      const fuentesDisponibles = (resultadosPorPrioridad[prioridad] || [])
        .filter((f: any) => !idsYaIncluidos.has(f.fuente)); // Evitar duplicados
        
      if (fuentesDisponibles.length === 0) continue;
      
      let limite = 1; // Por defecto 1 fuente por prioridad
      if (prioridad === 1) limite = 2; // Dominios principales: máximo 2
      if (prioridad === 2) limite = 2; // Catálogos/PDFs: máximo 2 (CRÍTICO para tarifas)
      if (prioridad === 3) limite = 2; // Proveedores: máximo 2
      
      // Tomar las mejores fuentes disponibles
      const fuentesAgregar = fuentesDisponibles.slice(0, limite);
      resultadosOrdenados.push(...fuentesAgregar);
      
      // Marcar como incluidas
      fuentesAgregar.forEach((f: any) => idsYaIncluidos.add(f.fuente));
      
      if (resultadosOrdenados.length >= 5) break; // Máximo 5 resultados total
    }
    
    // Mantener orden final: coincidencias exactas primero, luego por prioridad y relevancia
    const resultadosFinales = resultadosOrdenados
      .sort((a, b) => {
        // Las coincidencias exactas perfectas van primero
        const aEsExacta = coincidenciasExactasPerfectas.includes(a);
        const bEsExacta = coincidenciasExactasPerfectas.includes(b);
        
        if (aEsExacta && !bEsExacta) return -1;
        if (!aEsExacta && bEsExacta) return 1;
        
        // Luego por prioridad
        if (a.prioridad !== b.prioridad) {
          return a.prioridad - b.prioridad;
        }
        // Finalmente por relevancia
        return b.relevancia - a.relevancia;
      })
      .slice(0, 5); // Máximo 5 resultados

    console.log(`✅ Resultados finales enviados a IA: ${resultadosFinales.length}`);
    if (coincidenciasExactasPerfectas.length > 0) {
      console.log(`🎯 Coincidencias exactas incluidas: ${coincidenciasExactasPerfectas.length}`);
    }
    resultadosFinales.forEach((r, i) => {
      const esExacta = coincidenciasExactasPerfectas.includes(r) ? " ⭐" : "";
      console.log(`  ${i + 1}. ${r.fuente} (P${r.prioridad}, R${r.relevancia.toFixed(2)}${r.proveedor ? ', ' + r.proveedor : ''})${esExacta}`);
    });

    return {
      query,
      resultados: resultadosFinales
    };
  }

  // Detectar conflictos entre fuentes de diferentes prioridades
  static async detectarConflictos(query: string): Promise<{
    hayConflictos: boolean;
    conflictos: Array<{
      tema: string;
      fuenteAlta: any;
      fuenteBaja: any;
    }>;
  }> {
    const busqueda = await this.buscarInformacion(query);
    const conflictos = [];
    
    // Comparar información de prioridad 1-2 vs 3-4
    const fuentesPrioritarias = busqueda.resultados.filter(r => r.prioridad <= 2);
    const fuentesSecundarias = busqueda.resultados.filter(r => r.prioridad >= 3);
    
    // Lógica simple de detección de conflictos (se puede mejorar)
    if (fuentesPrioritarias.length > 0 && fuentesSecundarias.length > 0) {
      conflictos.push({
        tema: query,
        fuenteAlta: fuentesPrioritarias[0],
        fuenteBaja: fuentesSecundarias[0]
      });
    }

    return {
      hayConflictos: conflictos.length > 0,
      conflictos
    };
  }

  // Agregar contenido de tu web con prioridad específica
  static async agregarContenidoWeb(
    url: string, 
    contenido: string, 
    titulo: string,
    prioridad: number = 4,
    categoria?: string
  ): Promise<void> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    
    const nuevaFuente: FuenteConocimiento = {
      id: `web_${Date.now()}`,
      tipo: 'web',
      titulo,
      contenido,
      fuente: url,
      fechaSubida: new Date().toISOString(),
      fechaActualizacion: new Date().toISOString(),
      activo: true,
      prioridad,
      categoria
    };

    fuentes.push(nuevaFuente);
    await this.guardarFuentes(fuentes);
  }

  // Agregar PDF de proveedor con prioridad específica
  static async agregarPDFProveedor(
    titulo: string,
    contenidoExtraido: string, 
    nombreArchivo: string,
    proveedor: string = '',
    prioridad: number = 2,
    categoria?: string,
    metadatos?: any,
    esTarifa?: boolean,
    configuracionTarifa?: ConfiguracionTarifa
  ): Promise<void> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    
    // 📊 GENERAR Y GUARDAR CSV SI ES TARIFA
    let rutaCSV: string | undefined;
    let contenidoFinal = contenidoExtraido;
    
    if (esTarifa && proveedor) {
      try {
        const csvGenerado = CSVService.crearCSVDesdeTexto(contenidoExtraido, nombreArchivo);
        
        // 💾 GUARDAR CSV COMO ARCHIVO FÍSICO
        rutaCSV = await CSVService.guardarCSVArchivo(csvGenerado, proveedor, nombreArchivo);
        
        const csvFormateado = CSVService.formatearParaChatGPT(
          csvGenerado, 
          `Catálogo ${proveedor.toUpperCase()} - ${nombreArchivo}`
        );
        
        // Ya NO agregamos CSV al contenido - solo guardamos referencia
        contenidoFinal = `📊 CATÁLOGO ESTRUCTURADO DISPONIBLE EN CSV\n\nArchivo CSV: ${rutaCSV}\n\n--- CONTENIDO ORIGINAL ---\n` + contenidoExtraido;
        
        console.log(`📊 CSV guardado para ${nombreArchivo}: ${csvGenerado.split('\n').length - 1} productos`);
        console.log(`💾 Ruta CSV: ${rutaCSV}`);
      } catch (error) {
        console.warn(`⚠️ Error generando CSV para ${nombreArchivo}:`, error);
      }
    }

    const nuevaFuente: FuenteConocimiento = {
      id: `pdf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tipo: 'pdf',
      titulo: titulo || `Catálogo ${proveedor || 'Sin nombre'}`,
      contenido: contenidoFinal,
      fuente: nombreArchivo,
      fechaSubida: new Date().toISOString(),
      fechaActualizacion: new Date().toISOString(),
      activo: true,
      proveedor: proveedor || undefined,
      prioridad,
      categoria,
      esTarifa: esTarifa || false,
      configuracionTarifa: configuracionTarifa,
      rutaCSV: rutaCSV,
      tieneCSV: esTarifa && proveedor ? true : false
    };

    fuentes.push(nuevaFuente);
    await this.guardarFuentes(fuentes);
    
    console.log(`✅ PDF agregado al conocimiento: ${titulo} (Prioridad: ${prioridad}, Proveedor: ${proveedor || 'Sin especificar'})`);
  }

  // Obtener respuesta usando SOLO fuentes autorizadas
  static async generarRespuestaAutorizada(pregunta: string): Promise<string> {
    const busqueda = await this.buscarInformacion(pregunta);
    
    if (busqueda.resultados.length === 0) {
      return "No tengo información autorizada sobre ese tema. Solo puedo consultar nuestro catálogo oficial y documentación de proveedores verificados.";
    }

    let respuesta = "";
    busqueda.resultados.forEach((resultado, index) => {
      respuesta += `**Según ${resultado.fuente}:**\n`;
      respuesta += `${resultado.contenido}\n\n`;
    });

    return respuesta.trim();
  }

  // Activar/desactivar fuente
  static async alternarFuente(id: string): Promise<void> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    const fuente = fuentes.find(f => f.id === id);
    
    if (fuente) {
      fuente.activo = !fuente.activo;
      fuente.fechaActualizacion = new Date().toISOString();
      await this.guardarFuentes(fuentes);
    }
  }

  // Eliminar fuente
  static async eliminarFuente(id: string): Promise<void> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    const fuentesFiltradas = fuentes.filter(f => f.id !== id);
    await this.guardarFuentes(fuentesFiltradas);
  }

  // Editar fuente
  static async editarFuente(id: string, datos: {
    titulo: string;
    contenido: string;
    proveedor?: string;
    categoria?: string;
    prioridad?: number;
  }): Promise<void> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    const fuente = fuentes.find(f => f.id === id);
    
    if (fuente) {
      fuente.titulo = datos.titulo;
      fuente.contenido = datos.contenido;
      fuente.proveedor = datos.proveedor || undefined;
      fuente.categoria = datos.categoria || undefined;
      fuente.prioridad = datos.prioridad || fuente.prioridad;
      fuente.fechaActualizacion = new Date().toISOString();
      
      await this.guardarFuentes(fuentes);
      console.log(`✅ Fuente editada: ${datos.titulo}`);
    }
  }

  // Métodos privados
  private static async guardarFuentes(fuentes: FuenteConocimiento[]): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
    await fs.writeFile(this.fuentesFile, JSON.stringify(fuentes, null, 2));
  }

  private static calcularRelevancia(query: string, contenido: string): number {
    const queryWords = query.toLowerCase().split(' ').filter(w => w.length > 2);
    const contenidoWords = contenido.toLowerCase().split(' ');
    
    let matches = 0;
    let relevanciaExtra = 0;
    const matchDetails: string[] = [];
    
    // Detectar consultas sobre precios y medidas
    const esConsultaPrecios = /\b(precio|cuesta|coste|euros?|€|tarifa)\b/i.test(query);
    const tienemedidas = /\b\d+\s*x\s*\d+\b/i.test(query);
    const esMosquitera = /\b(mosquitera|enrollable|plisada|corredera)\b/i.test(query);
    const tieneModelo = /\b(modelo|600\d+)\b/i.test(query);
    
    // Detectar si el contenido es un catálogo con tablas
    const esCatalogo = /\b(catálogo|tarifa|precio.*público)\b/i.test(contenido);
    const tieneTablasPrecios = /\b(anchura.*cms|altura.*cms|blanco|estándar|madera)\b/i.test(contenido);
    const tienePrecios = /\d+,\d+/.test(contenido);
    
    queryWords.forEach(word => {
      const found = contenidoWords.some(cw => cw.includes(word) || word.includes(cw));
      if (found) {
        matches++;
        matchDetails.push(word);
      }
    });
    
    const basica = matches / queryWords.length;
    
    // BONIFICACIONES ESPECÍFICAS PARA TABLAS DE PRECIOS:
    
    // Bonificación alta si es consulta de precios + catálogo con tablas
    if (esConsultaPrecios && esCatalogo && tieneTablasPrecios && tienePrecios) {
      relevanciaExtra += 0.95; // Bonificación muy alta para catálogos con tablas de precios
      matchDetails.push("💰 CATÁLOGO_CON_TABLAS_PRECIOS");
    }
    
    // Bonificación por mosquiteras + catálogo
    if (esMosquitera && esCatalogo) {
      relevanciaExtra += 0.80;
      matchDetails.push("🪟 MOSQUITERA_CATÁLOGO");
    }
    
    // Bonificación por medidas + tablas
    if (tienemedidas && tieneTablasPrecios) {
      relevanciaExtra += 0.60;
      matchDetails.push("📏 MEDIDAS_CON_TABLAS");
    }
    
    // Bonificación por modelo + catálogo
    if (tieneModelo && esCatalogo) {
      relevanciaExtra += 0.70;
      matchDetails.push("🔢 MODELO_CATÁLOGO");
    }
    
    // Bonificación original para consultas de precios
    if (esConsultaPrecios) {
      relevanciaExtra += 0.30;
      matchDetails.push("💰 CONSULTA_PRECIOS");
    }
    
    // Bonificación por medidas específicas
    if (tienemedidas) {
      relevanciaExtra += 0.25;
      matchDetails.push("📐 MEDIDAS_ESPECÍFICAS");
    }
    
    const relevanciaFinal = Math.min(basica + relevanciaExtra, 1.0);
    
    // Debug detallado para consultas de precios
    if (esConsultaPrecios && relevanciaFinal > 0.3) {
      console.log(`  💰 Consulta precios detectada: "${query.substring(0, 30)}..." vs "${contenido.substring(0, 30)}..."`);
      console.log(`    - Relevancia calculada: ${relevanciaFinal.toFixed(2)} (base: ${basica.toFixed(2)}, extra: ${relevanciaExtra.toFixed(2)})`);
      console.log(`    - Coincidencias: [${matchDetails.join(', ')}]`);
      console.log(`    - Es catálogo: ${esCatalogo}, Tiene tablas: ${tieneTablasPrecios}, Tiene precios: ${tienePrecios}`);
    }
    
    return relevanciaFinal;
  }

  // Validar que solo se usen fuentes autorizadas
  static async validarFuenteAutorizada(fuente: string): Promise<boolean> {
    const fuentesAutorizadas = await this.obtenerFuentesAutorizadas();
    return fuentesAutorizadas.some(f => 
      f.activo && (f.fuente === fuente || f.titulo === fuente)
    );
  }

  // Obtener estadísticas de uso
  static async obtenerEstadisticas(): Promise<{
    totalFuentes: number;
    fuentesActivas: number;
    fuentesWeb: number;
    fuentesPDF: number;
    proveedores: string[];
  }> {
    const fuentes = await this.obtenerFuentesAutorizadas();
    
    return {
      totalFuentes: fuentes.length,
      fuentesActivas: fuentes.filter(f => f.activo).length,
      fuentesWeb: fuentes.filter(f => f.tipo === 'web').length,
      fuentesPDF: fuentes.filter(f => f.tipo === 'pdf').length,
      proveedores: [...new Set(fuentes.filter(f => f.proveedor).map(f => f.proveedor!))]
    };
  }
} 