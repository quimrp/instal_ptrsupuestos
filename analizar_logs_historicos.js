#!/usr/bin/env node

/**
 * 📈 Analizador de Logs Históricos
 * 
 * Analiza archivos de logs guardados para generar reportes y tendencias
 * 
 * Uso:
 * node analizar_logs_historicos.js archivo.log
 * node analizar_logs_historicos.js --directorio ./logs
 * node analizar_logs_historicos.js --tendencias
 */

const fs = require('fs');
const path = require('path');

class AnalizadorLogsHistoricos {
  constructor() {
    this.metricas = {
      consultas: [],
      errores: [],
      tiempos: [],
      relevancia: [],
      fuentes: { P1: 0, P2: 0, P3: 0, P4: 0 },
      tendencias: {
        consultasPorHora: {},
        erroresPorTipo: {},
        tiemposPorEndpoint: {}
      }
    };

    this.patrones = {
      timestamp: /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/,
      busqueda: /🔍 Búsqueda IA: "(.+)"/,
      consultaPrecio: /🔍 Consultando precio: {(.+)}/,
      relevancia: /Relevancia calculada: ([\d.]+)/,
      tiempoAPI: /POST (\/api\/[\w-]+) \d+ in (\d+)ms/,
      error: /❌ (.+)/,
      resultados: /🎯 Resultados relevantes \(>0\.3\): (\d+)/,
      finales: /✅ Resultados finales enviados a IA: (\d+)/,
      prioridad: /\(P(\d+), R([\d.]+)\)/
    };
  }

  analizarArchivo(rutaArchivo) {
    console.log(`📖 Analizando archivo: ${rutaArchivo}`);
    
    if (!fs.existsSync(rutaArchivo)) {
      console.error(`❌ Archivo no encontrado: ${rutaArchivo}`);
      return;
    }

    const contenido = fs.readFileSync(rutaArchivo, 'utf8');
    const lineas = contenido.split('\n');

    console.log(`📄 Procesando ${lineas.length} líneas...`);

    lineas.forEach((linea, indice) => {
      this.procesarLinea(linea, indice);
    });

    this.generarReporte(rutaArchivo);
  }

  analizarDirectorio(rutaDirectorio) {
    console.log(`📁 Analizando directorio: ${rutaDirectorio}`);
    
    if (!fs.existsSync(rutaDirectorio)) {
      console.error(`❌ Directorio no encontrado: ${rutaDirectorio}`);
      return;
    }

    const archivos = fs.readdirSync(rutaDirectorio)
      .filter(archivo => archivo.endsWith('.log') || archivo.endsWith('.txt'))
      .sort();

    console.log(`📚 Encontrados ${archivos.length} archivos de log`);

    archivos.forEach(archivo => {
      const rutaCompleta = path.join(rutaDirectorio, archivo);
      this.analizarArchivo(rutaCompleta);
    });

    this.generarReporteTendencias();
  }

  procesarLinea(linea, numeroLinea) {
    if (!linea.trim()) return;

    // Extraer timestamp si existe
    const timestampMatch = linea.match(this.patrones.timestamp);
    const timestamp = timestampMatch ? new Date(timestampMatch[1]) : null;

    // Analizar consultas
    const busquedaMatch = linea.match(this.patrones.busqueda);
    if (busquedaMatch) {
      this.metricas.consultas.push({
        linea: numeroLinea,
        timestamp,
        query: busquedaMatch[1]
      });

      if (timestamp) {
        const hora = timestamp.getHours();
        this.metricas.tendencias.consultasPorHora[hora] = 
          (this.metricas.tendencias.consultasPorHora[hora] || 0) + 1;
      }
    }

    // Analizar consultas de precios
    const precioMatch = linea.match(this.patrones.consultaPrecio);
    if (precioMatch) {
      try {
        // Intentar extraer parámetros básicos
        const params = precioMatch[1];
        const modeloMatch = params.match(/modelo: '([^']+)'/);
        const anchoMatch = params.match(/ancho_cm: (\d+)/);
        const altoMatch = params.match(/alto_cm: (\d+)/);
        
        this.metricas.consultas.push({
          linea: numeroLinea,
          timestamp,
          tipo: 'precio',
          modelo: modeloMatch ? modeloMatch[1] : 'desconocido',
          ancho: anchoMatch ? parseInt(anchoMatch[1]) : null,
          alto: altoMatch ? parseInt(altoMatch[1]) : null
        });
      } catch (e) {
        // Ignorar errores de parsing
      }
    }

    // Analizar relevancia
    const relevanciaMatch = linea.match(this.patrones.relevancia);
    if (relevanciaMatch) {
      this.metricas.relevancia.push({
        linea: numeroLinea,
        timestamp,
        valor: parseFloat(relevanciaMatch[1])
      });
    }

    // Analizar tiempos de API
    const tiempoMatch = linea.match(this.patrones.tiempoAPI);
    if (tiempoMatch) {
      const endpoint = tiempoMatch[1];
      const tiempo = parseInt(tiempoMatch[2]);
      
      this.metricas.tiempos.push({
        linea: numeroLinea,
        timestamp,
        endpoint,
        tiempo
      });

      // Tendencias por endpoint
      if (!this.metricas.tendencias.tiemposPorEndpoint[endpoint]) {
        this.metricas.tendencias.tiemposPorEndpoint[endpoint] = [];
      }
      this.metricas.tendencias.tiemposPorEndpoint[endpoint].push(tiempo);
    }

    // Analizar errores
    const errorMatch = linea.match(this.patrones.error);
    if (errorMatch) {
      const tipoError = this.clasificarError(errorMatch[1]);
      
      this.metricas.errores.push({
        linea: numeroLinea,
        timestamp,
        mensaje: errorMatch[1],
        tipo: tipoError
      });

      this.metricas.tendencias.erroresPorTipo[tipoError] = 
        (this.metricas.tendencias.erroresPorTipo[tipoError] || 0) + 1;
    }

    // Analizar prioridades
    const prioridadMatches = linea.matchAll(this.patrones.prioridad);
    for (const match of prioridadMatches) {
      const prioridad = `P${match[1]}`;
      this.metricas.fuentes[prioridad]++;
    }
  }

  clasificarError(mensajeError) {
    if (mensajeError.includes('TypeError')) return 'TypeError';
    if (mensajeError.includes('Error consultando precio')) return 'ErrorPrecio';
    if (mensajeError.includes('Error procesando PDF')) return 'ErrorPDF';
    if (mensajeError.includes('ENOENT')) return 'ArchivoNoEncontrado';
    if (mensajeError.includes('bad XRef entry')) return 'PDFCorrupto';
    return 'Otro';
  }

  generarReporte(archivoOrigen) {
    console.log('\n' + '='.repeat(70));
    console.log(`📊 REPORTE DE ANÁLISIS: ${path.basename(archivoOrigen)}`);
    console.log('='.repeat(70));

    // Resumen general
    console.log('\n📈 RESUMEN GENERAL:');
    console.log(`🔍 Total consultas: ${this.metricas.consultas.length}`);
    console.log(`❌ Total errores: ${this.metricas.errores.length}`);
    console.log(`⏱️  Mediciones de tiempo: ${this.metricas.tiempos.length}`);
    console.log(`🎯 Mediciones de relevancia: ${this.metricas.relevancia.length}`);

    if (this.metricas.consultas.length > 0 && this.metricas.errores.length > 0) {
      const tasaError = (this.metricas.errores.length / this.metricas.consultas.length * 100).toFixed(1);
      console.log(`📊 Tasa de error: ${tasaError}%`);
    }

    // Análisis de tiempos
    if (this.metricas.tiempos.length > 0) {
      console.log('\n⏱️  ANÁLISIS DE RENDIMIENTO:');
      
      const tiempos = this.metricas.tiempos.map(t => t.tiempo);
      const tiempoPromedio = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
      const tiempoMin = Math.min(...tiempos);
      const tiempoMax = Math.max(...tiempos);
      const tiempoMediana = this.calcularMediana(tiempos);

      console.log(`📊 Tiempo promedio: ${tiempoPromedio.toFixed(0)}ms`);
      console.log(`📊 Tiempo mediana: ${tiempoMediana}ms`);
      console.log(`📊 Tiempo mín/máx: ${tiempoMin}ms / ${tiempoMax}ms`);

      // Clasificar tiempos
      const excelentes = tiempos.filter(t => t < 2000).length;
      const buenos = tiempos.filter(t => t >= 2000 && t < 5000).length;
      const lentos = tiempos.filter(t => t >= 5000).length;

      console.log(`🟢 Excelentes (<2s): ${excelentes} (${(excelentes/tiempos.length*100).toFixed(1)}%)`);
      console.log(`🟡 Buenos (2-5s): ${buenos} (${(buenos/tiempos.length*100).toFixed(1)}%)`);
      console.log(`🔴 Lentos (>5s): ${lentos} (${(lentos/tiempos.length*100).toFixed(1)}%)`);
    }

    // Análisis de relevancia
    if (this.metricas.relevancia.length > 0) {
      console.log('\n🎯 ANÁLISIS DE RELEVANCIA:');
      
      const relevancia = this.metricas.relevancia.map(r => r.valor);
      const relevanciaPromedio = relevancia.reduce((a, b) => a + b, 0) / relevancia.length;
      const relevanciaMediana = this.calcularMediana(relevancia);

      console.log(`📊 Relevancia promedio: ${relevanciaPromedio.toFixed(3)}`);
      console.log(`📊 Relevancia mediana: ${relevanciaMediana.toFixed(3)}`);

      // Distribución de relevancia
      const muyRelevante = relevancia.filter(r => r > 0.8).length;
      const relevante = relevancia.filter(r => r >= 0.5 && r <= 0.8).length;
      const pocoRelevante = relevancia.filter(r => r >= 0.3 && r < 0.5).length;

      console.log(`🟢 Muy relevante (>0.8): ${muyRelevante} (${(muyRelevante/relevancia.length*100).toFixed(1)}%)`);
      console.log(`🟡 Relevante (0.5-0.8): ${relevante} (${(relevante/relevancia.length*100).toFixed(1)}%)`);
      console.log(`🟠 Poco relevante (0.3-0.5): ${pocoRelevante} (${(pocoRelevante/relevancia.length*100).toFixed(1)}%)`);
    }

    // Análisis de fuentes
    console.log('\n📚 ANÁLISIS DE FUENTES:');
    const totalFuentes = Object.values(this.metricas.fuentes).reduce((a, b) => a + b, 0);
    Object.entries(this.metricas.fuentes).forEach(([prioridad, count]) => {
      if (count > 0) {
        const porcentaje = (count / totalFuentes * 100).toFixed(1);
        console.log(`${prioridad}: ${count} veces (${porcentaje}%)`);
      }
    });

    // Top errores
    if (this.metricas.errores.length > 0) {
      console.log('\n❌ TOP ERRORES:');
      const erroresPorTipo = {};
      this.metricas.errores.forEach(error => {
        erroresPorTipo[error.tipo] = (erroresPorTipo[error.tipo] || 0) + 1;
      });

      Object.entries(erroresPorTipo)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .forEach(([tipo, count]) => {
          console.log(`🔴 ${tipo}: ${count} ocurrencias`);
        });
    }

    console.log('='.repeat(70));
  }

  generarReporteTendencias() {
    console.log('\n' + '='.repeat(70));
    console.log('📈 ANÁLISIS DE TENDENCIAS');
    console.log('='.repeat(70));

    // Consultas por hora
    console.log('\n🕐 DISTRIBUCIÓN POR HORAS:');
    Object.entries(this.metricas.tendencias.consultasPorHora)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .forEach(([hora, count]) => {
        const barra = '█'.repeat(Math.ceil(count / 5));
        console.log(`${hora.padStart(2, '0')}:00 ${barra} ${count}`);
      });

    // Tiempos por endpoint
    console.log('\n🌐 RENDIMIENTO POR ENDPOINT:');
    Object.entries(this.metricas.tendencias.tiemposPorEndpoint)
      .forEach(([endpoint, tiempos]) => {
        const promedio = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
        const mediana = this.calcularMediana(tiempos);
        console.log(`${endpoint}: promedio ${promedio.toFixed(0)}ms, mediana ${mediana}ms (${tiempos.length} mediciones)`);
      });

    console.log('='.repeat(70));
  }

  calcularMediana(array) {
    const sorted = [...array].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 === 0) {
      return (sorted[middle - 1] + sorted[middle]) / 2;
    } else {
      return sorted[middle];
    }
  }

  guardarReporteJSON(nombreArchivo) {
    const reporte = {
      fecha: new Date().toISOString(),
      resumen: {
        totalConsultas: this.metricas.consultas.length,
        totalErrores: this.metricas.errores.length,
        totalTiempos: this.metricas.tiempos.length,
        totalRelevancia: this.metricas.relevancia.length
      },
      estadisticas: this.metricas,
      tendencias: this.metricas.tendencias
    };

    try {
      fs.writeFileSync(nombreArchivo, JSON.stringify(reporte, null, 2));
      console.log(`💾 Reporte detallado guardado en: ${nombreArchivo}`);
    } catch (error) {
      console.error('❌ Error guardando reporte:', error.message);
    }
  }
}

// Procesar argumentos de línea de comandos
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  console.log(`
📈 Analizador de Logs Históricos

Uso:
  node analizar_logs_historicos.js archivo.log       # Analizar un archivo específico
  node analizar_logs_historicos.js --directorio ./logs  # Analizar todos los logs de un directorio
  node analizar_logs_historicos.js --json reporte.json  # Guardar reporte en JSON

Ejemplos:
  node analizar_logs_historicos.js sistema.log
  node analizar_logs_historicos.js --directorio ./logs --json reporte_completo.json
  `);
  process.exit(0);
}

// Inicializar analizador
const analizador = new AnalizadorLogsHistoricos();

// Procesar argumentos
if (args.includes('--directorio')) {
  const indiceDirectorio = args.indexOf('--directorio') + 1;
  const directorio = args[indiceDirectorio] || './logs';
  analizador.analizarDirectorio(directorio);
} else {
  // Analizar archivo individual
  const archivo = args[0];
  analizador.analizarArchivo(archivo);
}

// Guardar reporte JSON si se solicita
if (args.includes('--json')) {
  const indiceJSON = args.indexOf('--json') + 1;
  const nombreJSON = args[indiceJSON] || `reporte_${Date.now()}.json`;
  analizador.guardarReporteJSON(nombreJSON);
} 