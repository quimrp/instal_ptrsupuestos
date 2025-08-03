import fs from 'fs/promises';
import path from 'path';

interface ConsultaIA {
  id: string;
  timestamp: string;
  consulta: string;
  respuesta: string;
  fuentesUsadas: string[];
  tiempoRespuesta: number;
  precioEstructurado: boolean;
  informacionEncontrada: boolean;
  metricas: {
    totalFuentes: number;
    fuentesActivas: number;
    resultadosRelevantes: number;
    resultadosFinales: number;
    fuentesPorPrioridad: Record<string, number>;
  };
  parametrosDetectados?: {
    esPreguntaPrecio: boolean;
    modelo?: string;
    ancho?: number;
    alto?: number;
    acabado?: string;
    medidaInvalida?: boolean;
  };
}

interface EstadisticasConsultas {
  totalConsultas: number;
  consultasUltimos7Dias: number;
  consultasConPrecio: number;
  tiempoPromedioRespuesta: number;
  fuentesMasUsadas: Array<{fuente: string, veces: number}>;
  erroresFrecuentes: Array<{error: string, veces: number}>;
  consultasPopulares: Array<{consulta: string, veces: number}>;
}

export class ConsultasService {
  private static consultasFile = path.join(process.cwd(), 'src/data/consultas-ia.json');
  private static erroresFile = path.join(process.cwd(), 'src/data/errores-ia.json');

  // 💾 Guardar consulta completa con todas las métricas
  static async guardarConsulta(datos: {
    consulta: string;
    respuesta: string;
    fuentesUsadas: string[];
    tiempoRespuesta: number;
    precioEstructurado: boolean;
    informacionEncontrada: boolean;
    metricas: {
      totalFuentes: number;
      fuentesActivas: number;
      resultadosRelevantes: number;
      resultadosFinales: number;
      fuentesPorPrioridad: Record<string, number>;
    };
    parametrosDetectados?: any;
  }): Promise<void> {
    try {
      const consulta: ConsultaIA = {
        id: `consulta_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        ...datos
      };

      // Leer consultas existentes
      const consultasExistentes = await this.obtenerTodasConsultas();
      consultasExistentes.push(consulta);

      // Mantener solo las últimas 1000 consultas para no sobrecargar
      const consultasLimitadas = consultasExistentes.slice(-1000);

      await fs.writeFile(this.consultasFile, JSON.stringify(consultasLimitadas, null, 2));
      
      console.log(`💾 Consulta guardada: ${consulta.id}`);
    } catch (error) {
      console.error('❌ Error guardando consulta:', error);
    }
  }

  // 📊 Obtener todas las consultas
  static async obtenerTodasConsultas(): Promise<ConsultaIA[]> {
    try {
      const data = await fs.readFile(this.consultasFile, 'utf-8');
      return JSON.parse(data);
    } catch {
      return []; // Archivo no existe aún
    }
  }

  // 📈 Generar estadísticas completas
  static async generarEstadisticas(): Promise<EstadisticasConsultas> {
    const consultas = await this.obtenerTodasConsultas();
    const ahora = new Date();
    const hace7Dias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Consultas de los últimos 7 días
    const consultasRecientes = consultas.filter(c => 
      new Date(c.timestamp) > hace7Dias
    );

    // Consultas con precio encontrado
    const consultasConPrecio = consultas.filter(c => c.precioEstructurado);

    // Tiempo promedio de respuesta
    const tiempoPromedio = consultas.length > 0 
      ? consultas.reduce((sum, c) => sum + c.tiempoRespuesta, 0) / consultas.length
      : 0;

    // Fuentes más usadas
    const fuentesConteo: Record<string, number> = {};
    consultas.forEach(c => {
      c.fuentesUsadas.forEach(fuente => {
        fuentesConteo[fuente] = (fuentesConteo[fuente] || 0) + 1;
      });
    });

    const fuentesMasUsadas = Object.entries(fuentesConteo)
      .map(([fuente, veces]) => ({ fuente, veces }))
      .sort((a, b) => b.veces - a.veces)
      .slice(0, 10);

    // Consultas más populares (agrupadas por similitud)
    const consultasConteo: Record<string, number> = {};
    consultas.forEach(c => {
      // Normalizar consulta para agrupar similares
      const consultaNormalizada = c.consulta
        .toLowerCase()
        .replace(/\d+/g, 'X') // Reemplazar números por X
        .replace(/[^\w\s]/g, '') // Quitar puntuación
        .trim();
      
      consultasConteo[consultaNormalizada] = (consultasConteo[consultaNormalizada] || 0) + 1;
    });

    const consultasPopulares = Object.entries(consultasConteo)
      .map(([consulta, veces]) => ({ consulta, veces }))
      .sort((a, b) => b.veces - a.veces)
      .slice(0, 10);

    return {
      totalConsultas: consultas.length,
      consultasUltimos7Dias: consultasRecientes.length,
      consultasConPrecio: consultasConPrecio.length,
      tiempoPromedioRespuesta: Math.round(tiempoPromedio),
      fuentesMasUsadas,
      erroresFrecuentes: [], // TODO: Implementar desde logs de errores
      consultasPopulares
    };
  }

  // 🔍 Buscar consultas por criterios
  static async buscarConsultas(filtros: {
    desde?: string;
    hasta?: string;
    conPrecio?: boolean;
    fuenteEspecifica?: string;
    palabraClave?: string;
  }): Promise<ConsultaIA[]> {
    const consultas = await this.obtenerTodasConsultas();
    
    return consultas.filter(c => {
      // Filtro por fecha
      if (filtros.desde && new Date(c.timestamp) < new Date(filtros.desde)) return false;
      if (filtros.hasta && new Date(c.timestamp) > new Date(filtros.hasta)) return false;
      
      // Filtro por precio encontrado
      if (filtros.conPrecio !== undefined && c.precioEstructurado !== filtros.conPrecio) return false;
      
      // Filtro por fuente específica
      if (filtros.fuenteEspecifica && !c.fuentesUsadas.some(f => 
        f.toLowerCase().includes(filtros.fuenteEspecifica!.toLowerCase())
      )) return false;
      
      // Filtro por palabra clave
      if (filtros.palabraClave && !c.consulta.toLowerCase().includes(filtros.palabraClave.toLowerCase())) return false;
      
      return true;
    });
  }

  // 📋 Exportar consultas a CSV para análisis
  static async exportarACSV(): Promise<string> {
    const consultas = await this.obtenerTodasConsultas();
    
    const headers = [
      'ID', 'Timestamp', 'Consulta', 'PrecioEncontrado', 'TiempoRespuesta', 
      'TotalFuentes', 'FuentesUsadas', 'ResultadosRelevantes'
    ];
    
    const csvRows = [
      headers.join(','),
      ...consultas.map(c => [
        c.id,
        c.timestamp,
        `"${c.consulta.replace(/"/g, '""')}"`, // Escapar comillas
        c.precioEstructurado,
        c.tiempoRespuesta,
        c.metricas.totalFuentes,
        `"${c.fuentesUsadas.join('; ')}"`,
        c.metricas.resultadosRelevantes
      ].join(','))
    ];
    
    return csvRows.join('\n');
  }

  // 🚨 Registrar error para análisis
  static async registrarError(error: {
    consulta: string;
    tipoError: string;
    mensaje: string;
    stack?: string;
  }): Promise<void> {
    try {
      const errorData = {
        id: `error_${Date.now()}`,
        timestamp: new Date().toISOString(),
        ...error
      };

      const erroresExistentes = await this.obtenerErrores();
      erroresExistentes.push(errorData);

      // Mantener solo los últimos 500 errores
      const erroresLimitados = erroresExistentes.slice(-500);

      await fs.writeFile(this.erroresFile, JSON.stringify(erroresLimitados, null, 2));
    } catch (e) {
      console.error('❌ Error guardando error:', e);
    }
  }

  // 📊 Obtener errores registrados
  static async obtenerErrores(): Promise<any[]> {
    try {
      const data = await fs.readFile(this.erroresFile, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
} 