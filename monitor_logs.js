#!/usr/bin/env node

/**
 * 📊 Monitor de Logs del Sistema de Consultas Web
 * 
 * Uso:
 * node monitor_logs.js
 * node monitor_logs.js --errores-solo
 * node monitor_logs.js --precios-solo
 * node monitor_logs.js --resumen
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class LogMonitor {
  constructor() {
    this.stats = {
      consultas: 0,
      errores: 0,
      tiempos: [],
      relevancia: [],
      fuentes: { P1: 0, P2: 0, P3: 0, P4: 0 },
      ultimoResumen: Date.now()
    };

    this.filtros = {
      busqueda: /🔍 Búsqueda IA: "(.+)"/,
      consultaPrecio: /🔍 Consultando precio: {(.+)}/,
      relevancia: /Relevancia calculada: ([\d.]+)/,
      tiempoAPI: /POST \/api\/[\w-]+ \d+ in (\d+)ms/,
      error: /❌ (.+)/,
      resultados: /🎯 Resultados relevantes \(>0\.3\): (\d+)/,
      finales: /✅ Resultados finales enviados a IA: (\d+)/,
      prioridad: /\(P(\d+), R([\d.]+)\)/
    };
  }

  iniciar(opciones = {}) {
    console.log('🚀 Iniciando monitor de logs...\n');
    
    const npm = spawn('npm', ['run', 'dev'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true
    });

    npm.stdout.on('data', (data) => {
      const lineas = data.toString().split('\n');
      lineas.forEach(linea => this.procesarLinea(linea, opciones));
    });

    npm.stderr.on('data', (data) => {
      const lineas = data.toString().split('\n');
      lineas.forEach(linea => this.procesarLinea(linea, opciones));
    });

    // Resumen cada 30 segundos
    if (!opciones.sinResumen) {
      setInterval(() => this.mostrarResumen(), 30000);
    }

    process.on('SIGINT', () => {
      this.mostrarResumenFinal();
      process.exit(0);
    });
  }

  procesarLinea(linea, opciones) {
    if (!linea.trim()) return;

    // Filtro por tipo de logs
    if (opciones.erroresSolo && !linea.includes('❌')) return;
    if (opciones.preciosSolo && !linea.includes('🔍 Consultando precio')) return;

    // Análisis de patrones
    this.analizarBusqueda(linea);
    this.analizarConsultaPrecio(linea);
    this.analizarRelevancia(linea);
    this.analizarTiempos(linea);
    this.analizarErrores(linea);
    this.analizarResultados(linea);
    this.analizarPrioridades(linea);

    // Mostrar línea con color
    this.mostrarLineaFormateada(linea, opciones);
  }

  analizarBusqueda(linea) {
    const match = linea.match(this.filtros.busqueda);
    if (match) {
      this.stats.consultas++;
      console.log(`\n📈 Consulta #${this.stats.consultas}: "${match[1]}"`);
    }
  }

  analizarConsultaPrecio(linea) {
    const match = linea.match(this.filtros.consultaPrecio);
    if (match) {
      try {
        const params = match[1];
        console.log(`🎯 Parámetros: ${params.substring(0, 100)}...`);
      } catch (e) {
        // Ignorar errores de parsing
      }
    }
  }

  analizarRelevancia(linea) {
    const match = linea.match(this.filtros.relevancia);
    if (match) {
      const relevancia = parseFloat(match[1]);
      this.stats.relevancia.push(relevancia);
    }
  }

  analizarTiempos(linea) {
    const match = linea.match(this.filtros.tiempoAPI);
    if (match) {
      const tiempo = parseInt(match[1]);
      this.stats.tiempos.push(tiempo);
      
      // Colorear según tiempo
      let color = '';
      if (tiempo < 2000) color = '\x1b[32m'; // Verde
      else if (tiempo < 5000) color = '\x1b[33m'; // Amarillo
      else color = '\x1b[31m'; // Rojo
      
      console.log(`${color}⏱️  Tiempo de respuesta: ${tiempo}ms\x1b[0m`);
    }
  }

  analizarErrores(linea) {
    const match = linea.match(this.filtros.error);
    if (match) {
      this.stats.errores++;
      console.log(`\x1b[31m❌ Error #${this.stats.errores}: ${match[1]}\x1b[0m`);
    }
  }

  analizarResultados(linea) {
    const relevantes = linea.match(this.filtros.resultados);
    const finales = linea.match(this.filtros.finales);
    
    if (relevantes && finales) {
      const ratioEficiencia = (parseInt(finales[1]) / parseInt(relevantes[1]) * 100).toFixed(1);
      console.log(`📊 Eficiencia: ${finales[1]}/${relevantes[1]} (${ratioEficiencia}%)`);
    }
  }

  analizarPrioridades(linea) {
    const matches = linea.matchAll(this.filtros.prioridad);
    for (const match of matches) {
      const prioridad = `P${match[1]}`;
      this.stats.fuentes[prioridad]++;
    }
  }

  mostrarLineaFormateada(linea, opciones) {
    if (opciones.resumen) return; // No mostrar líneas individuales en modo resumen

    // Aplicar colores a emojis clave
    let lineaFormateada = linea
      .replace(/🔍/g, '\x1b[36m🔍\x1b[0m')
      .replace(/💰/g, '\x1b[33m💰\x1b[0m')
      .replace(/🎯/g, '\x1b[32m🎯\x1b[0m')
      .replace(/✅/g, '\x1b[32m✅\x1b[0m')
      .replace(/❌/g, '\x1b[31m❌\x1b[0m')
      .replace(/⚠️/g, '\x1b[33m⚠️\x1b[0m');

    console.log(lineaFormateada);
  }

  mostrarResumen() {
    const ahora = Date.now();
    const tiempoTranscurrido = (ahora - this.stats.ultimoResumen) / 1000;
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMEN DE ACTIVIDAD (últimos 30s)');
    console.log('='.repeat(60));
    
    console.log(`🔍 Consultas: ${this.stats.consultas}`);
    console.log(`❌ Errores: ${this.stats.errores}`);
    
    if (this.stats.tiempos.length > 0) {
      const tiempoPromedio = this.stats.tiempos.reduce((a, b) => a + b, 0) / this.stats.tiempos.length;
      console.log(`⏱️  Tiempo promedio: ${tiempoPromedio.toFixed(0)}ms`);
    }
    
    if (this.stats.relevancia.length > 0) {
      const relevanciaPromedio = this.stats.relevancia.reduce((a, b) => a + b, 0) / this.stats.relevancia.length;
      console.log(`🎯 Relevancia promedio: ${relevanciaPromedio.toFixed(2)}`);
    }
    
    console.log('\n📚 Fuentes utilizadas:');
    Object.entries(this.stats.fuentes).forEach(([prioridad, count]) => {
      if (count > 0) {
        console.log(`  ${prioridad}: ${count} veces`);
      }
    });
    
    console.log('='.repeat(60) + '\n');
    
    this.stats.ultimoResumen = ahora;
  }

  mostrarResumenFinal() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMEN FINAL DE SESIÓN');
    console.log('='.repeat(60));
    
    console.log(`🔍 Total consultas: ${this.stats.consultas}`);
    console.log(`❌ Total errores: ${this.stats.errores}`);
    
    if (this.stats.consultas > 0) {
      const tasaError = (this.stats.errores / this.stats.consultas * 100).toFixed(1);
      console.log(`📈 Tasa de error: ${tasaError}%`);
    }
    
    if (this.stats.tiempos.length > 0) {
      const tiempoPromedio = this.stats.tiempos.reduce((a, b) => a + b, 0) / this.stats.tiempos.length;
      const tiempoMin = Math.min(...this.stats.tiempos);
      const tiempoMax = Math.max(...this.stats.tiempos);
      
      console.log(`⏱️  Tiempo promedio: ${tiempoPromedio.toFixed(0)}ms`);
      console.log(`⏱️  Tiempo mín/máx: ${tiempoMin}ms / ${tiempoMax}ms`);
    }
    
    // Guardar reporte
    this.guardarReporte();
    
    console.log('='.repeat(60));
  }

  guardarReporte() {
    const reporte = {
      fecha: new Date().toISOString(),
      stats: this.stats,
      duracion: Date.now() - this.stats.ultimoResumen
    };

    const nombreArchivo = `reporte_logs_${new Date().toISOString().split('T')[0]}.json`;
    
    try {
      fs.writeFileSync(nombreArchivo, JSON.stringify(reporte, null, 2));
      console.log(`💾 Reporte guardado en: ${nombreArchivo}`);
    } catch (error) {
      console.error('❌ Error guardando reporte:', error.message);
    }
  }
}

// Procesar argumentos de línea de comandos
const args = process.argv.slice(2);
const opciones = {
  erroresSolo: args.includes('--errores-solo'),
  preciosSolo: args.includes('--precios-solo'),
  resumen: args.includes('--resumen'),
  sinResumen: args.includes('--sin-resumen')
};

// Mostrar ayuda
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
📊 Monitor de Logs del Sistema de Consultas Web

Uso:
  node monitor_logs.js                    # Monitor completo
  node monitor_logs.js --errores-solo     # Solo errores
  node monitor_logs.js --precios-solo     # Solo consultas de precios
  node monitor_logs.js --resumen          # Solo resúmenes, sin líneas individuales
  node monitor_logs.js --sin-resumen      # Sin resúmenes automáticos

Controles:
  Ctrl+C                                  # Detener y mostrar resumen final
  `);
  process.exit(0);
}

// Iniciar monitor
const monitor = new LogMonitor();
monitor.iniciar(opciones); 