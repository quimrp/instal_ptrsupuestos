#!/usr/bin/env node

/**
 * 📊 Analizador Completo de Consultas de IA
 * 
 * Analiza las consultas guardadas automáticamente por el sistema
 * 
 * Uso:
 * node crear_analizador_consultas.js
 * node crear_analizador_consultas.js --estadisticas
 * node crear_analizador_consultas.js --exportar
 * node crear_analizador_consultas.js --tiempo-real
 */

const fs = require('fs');
const path = require('path');

class AnalizadorConsultas {
  constructor() {
    this.consultasFile = path.join(__dirname, 'src/data/consultas-ia.json');
    this.erroresFile = path.join(__dirname, 'src/data/errores-ia.json');
  }

  // 📊 Análisis completo
  async analizarCompleto() {
    try {
      console.log('📊 Iniciando análisis completo de consultas de IA...\n');

      const consultas = await this.cargarConsultas();
      const errores = await this.cargarErrores();

      if (consultas.length === 0) {
        console.log('⚠️  No hay consultas guardadas aún. El sistema comenzará a guardarlas automáticamente.');
        console.log('💡 Haz algunas consultas a la IA para ver datos aquí.\n');
        this.mostrarEjemplosUso();
        return;
      }

      console.log(`📈 RESUMEN GENERAL`);
      console.log(`${'='.repeat(50)}`);
      console.log(`Total consultas: ${consultas.length}`);
      console.log(`Errores registrados: ${errores.length}`);
      console.log(`Última consulta: ${new Date(consultas[consultas.length - 1]?.timestamp).toLocaleString('es-ES')}`);
      console.log(`Primera consulta: ${new Date(consultas[0]?.timestamp).toLocaleString('es-ES')}\n`);

      // Análisis de rendimiento
      this.analizarRendimiento(consultas);

      // Análisis de contenido
      this.analizarContenido(consultas);

      // Análisis de fuentes
      this.analizarFuentes(consultas);

      // Análisis de errores
      if (errores.length > 0) {
        this.analizarErrores(errores);
      }

      // Tendencias temporales
      this.analizarTendencias(consultas);

    } catch (error) {
      console.error('❌ Error en análisis:', error.message);
    }
  }

  // ⚡ Análisis de rendimiento
  analizarRendimiento(consultas) {
    console.log(`⚡ ANÁLISIS DE RENDIMIENTO`);
    console.log(`${'='.repeat(50)}`);

    const tiempos = consultas.map(c => c.tiempoRespuesta).filter(t => t);
    if (tiempos.length === 0) {
      console.log('No hay datos de tiempo de respuesta disponibles\n');
      return;
    }

    const promedio = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
    const maximo = Math.max(...tiempos);
    const minimo = Math.min(...tiempos);

    console.log(`Tiempo promedio: ${Math.round(promedio)}ms`);
    console.log(`Tiempo máximo: ${maximo}ms`);
    console.log(`Tiempo mínimo: ${minimo}ms`);

    // Distribución por rangos
    const rangos = {
      'Excelente (<2s)': tiempos.filter(t => t < 2000).length,
      'Bueno (2-5s)': tiempos.filter(t => t >= 2000 && t < 5000).length,
      'Lento (5-10s)': tiempos.filter(t => t >= 5000 && t < 10000).length,
      'Muy lento (>10s)': tiempos.filter(t => t >= 10000).length
    };

    console.log('\n📊 Distribución de tiempos:');
    Object.entries(rangos).forEach(([rango, cantidad]) => {
      const porcentaje = ((cantidad / tiempos.length) * 100).toFixed(1);
      console.log(`  ${rango}: ${cantidad} (${porcentaje}%)`);
    });
    console.log();
  }

  // 📝 Análisis de contenido
  analizarContenido(consultas) {
    console.log(`📝 ANÁLISIS DE CONTENIDO`);
    console.log(`${'='.repeat(50)}`);

    const consultasConPrecio = consultas.filter(c => c.precioEstructurado);
    const consultasConInfo = consultas.filter(c => c.informacionEncontrada);

    console.log(`Consultas con precio encontrado: ${consultasConPrecio.length}/${consultas.length} (${((consultasConPrecio.length/consultas.length)*100).toFixed(1)}%)`);
    console.log(`Consultas con información: ${consultasConInfo.length}/${consultas.length} (${((consultasConInfo.length/consultas.length)*100).toFixed(1)}%)`);

    // Palabras más consultadas
    const palabras = {};
    consultas.forEach(c => {
      const palabrasConsulta = c.consulta.toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(p => p.length > 3); // Solo palabras de más de 3 caracteres

      palabrasConsulta.forEach(palabra => {
        palabras[palabra] = (palabras[palabra] || 0) + 1;
      });
    });

    const palabrasPopulares = Object.entries(palabras)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    console.log('\n🔍 Palabras más consultadas:');
    palabrasPopulares.forEach(([palabra, veces], index) => {
      console.log(`  ${index + 1}. "${palabra}" (${veces} veces)`);
    });

    // Tipos de consulta
    const tiposConsulta = {
      'Precios': consultas.filter(c => /precio|cuesta|coste/.test(c.consulta.toLowerCase())).length,
      'Mosquiteras': consultas.filter(c => /mosquitera/.test(c.consulta.toLowerCase())).length,
      'Medidas': consultas.filter(c => /\d+\s*x\s*\d+/.test(c.consulta)).length,
      'Colores': consultas.filter(c => /verde|blanco|madera|color/.test(c.consulta.toLowerCase())).length
    };

    console.log('\n📂 Tipos de consulta:');
    Object.entries(tiposConsulta).forEach(([tipo, cantidad]) => {
      const porcentaje = ((cantidad / consultas.length) * 100).toFixed(1);
      console.log(`  ${tipo}: ${cantidad} (${porcentaje}%)`);
    });
    console.log();
  }

  // 📚 Análisis de fuentes
  analizarFuentes(consultas) {
    console.log(`📚 ANÁLISIS DE FUENTES`);
    console.log(`${'='.repeat(50)}`);

    const fuentesConteo = {};
    consultas.forEach(c => {
      c.fuentesUsadas.forEach(fuente => {
        fuentesConteo[fuente] = (fuentesConteo[fuente] || 0) + 1;
      });
    });

    const fuentesPopulares = Object.entries(fuentesConteo)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    console.log('📊 Fuentes más utilizadas:');
    fuentesPopulares.forEach(([fuente, veces], index) => {
      console.log(`  ${index + 1}. ${fuente} (${veces} veces)`);
    });

    // Efectividad por fuente
    console.log('\n✅ Efectividad de fuentes (consultas con respuesta útil):');
    fuentesPopulares.slice(0, 5).forEach(([fuente, veces]) => {
      const consultasConEstaFuente = consultas.filter(c => 
        c.fuentesUsadas.includes(fuente) && c.informacionEncontrada
      );
      const efectividad = ((consultasConEstaFuente.length / veces) * 100).toFixed(1);
      console.log(`  ${fuente}: ${efectividad}%`);
    });
    console.log();
  }

  // 🚨 Análisis de errores
  analizarErrores(errores) {
    console.log(`🚨 ANÁLISIS DE ERRORES`);
    console.log(`${'='.repeat(50)}`);

    const erroresPorTipo = {};
    errores.forEach(e => {
      erroresPorTipo[e.tipoError] = (erroresPorTipo[e.tipoError] || 0) + 1;
    });

    console.log('📊 Errores más frecuentes:');
    Object.entries(erroresPorTipo)
      .sort(([,a], [,b]) => b - a)
      .forEach(([tipo, cantidad], index) => {
        console.log(`  ${index + 1}. ${tipo}: ${cantidad} veces`);
      });

    console.log('\n🕒 Errores recientes:');
    errores.slice(-5).forEach(e => {
      console.log(`  ${new Date(e.timestamp).toLocaleString('es-ES')}: ${e.mensaje}`);
    });
    console.log();
  }

  // 📈 Análisis de tendencias
  analizarTendencias(consultas) {
    console.log(`📈 ANÁLISIS DE TENDENCIAS`);
    console.log(`${'='.repeat(50)}`);

    // Consultas por día
    const consultasPorDia = {};
    consultas.forEach(c => {
      const fecha = new Date(c.timestamp).toISOString().split('T')[0];
      consultasPorDia[fecha] = (consultasPorDia[fecha] || 0) + 1;
    });

    console.log('📅 Actividad por día (últimos 7 días):');
    const diasRecientes = Object.entries(consultasPorDia)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7);

    diasRecientes.forEach(([fecha, cantidad]) => {
      const fechaLocal = new Date(fecha).toLocaleDateString('es-ES');
      const barra = '█'.repeat(Math.ceil(cantidad / 2));
      console.log(`  ${fechaLocal}: ${cantidad} consultas ${barra}`);
    });

    // Horarios más activos
    const consultasPorHora = {};
    consultas.forEach(c => {
      const hora = new Date(c.timestamp).getHours();
      consultasPorHora[hora] = (consultasPorHora[hora] || 0) + 1;
    });

    const horasActivas = Object.entries(consultasPorHora)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    console.log('\n🕐 Horarios más activos:');
    horasActivas.forEach(([hora, cantidad]) => {
      console.log(`  ${hora}:00 - ${(parseInt(hora) + 1)}:00: ${cantidad} consultas`);
    });
    console.log();
  }

  // 📁 Cargar datos
  async cargarConsultas() {
    try {
      const data = fs.readFileSync(this.consultasFile, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async cargarErrores() {
    try {
      const data = fs.readFileSync(this.erroresFile, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  // 💾 Exportar datos
  async exportarCSV() {
    const consultas = await this.cargarConsultas();
    
    const headers = [
      'Timestamp', 'Consulta', 'Respuesta', 'PrecioEncontrado', 
      'TiempoRespuesta', 'FuentesUsadas', 'InformacionEncontrada'
    ].join(',');

    const filas = consultas.map(c => [
      c.timestamp,
      `"${c.consulta.replace(/"/g, '""')}"`,
      `"${c.respuesta.substring(0, 100).replace(/"/g, '""')}..."`,
      c.precioEstructurado,
      c.tiempoRespuesta,
      `"${c.fuentesUsadas.join('; ')}"`,
      c.informacionEncontrada
    ].join(','));

    const csv = [headers, ...filas].join('\n');
    const archivo = `consultas-ia-${new Date().toISOString().split('T')[0]}.csv`;
    
    fs.writeFileSync(archivo, csv);
    console.log(`✅ Datos exportados a: ${archivo}`);
  }

  // 📚 Mostrar ejemplos de uso
  mostrarEjemplosUso() {
    console.log(`📚 EJEMPLOS DE ANÁLISIS DISPONIBLES:`);
    console.log(`${'='.repeat(50)}`);
    console.log(`# Ver estadísticas en tiempo real:`);
    console.log(`curl http://localhost:3000/api/consultas-ia?accion=estadisticas | jq`);
    console.log();
    console.log(`# Buscar consultas con precios:`);
    console.log(`curl "http://localhost:3000/api/consultas-ia?accion=buscar&conPrecio=true" | jq`);
    console.log();
    console.log(`# Exportar todas las consultas:`);
    console.log(`curl "http://localhost:3000/api/consultas-ia?accion=exportar-csv" > consultas.csv`);
    console.log();
    console.log(`# Ver errores:`);
    console.log(`curl "http://localhost:3000/api/consultas-ia?accion=errores" | jq`);
    console.log();
    console.log(`💡 Haz algunas consultas de prueba:`);
    console.log(`curl -X POST http://localhost:3000/api/ai-test -H "Content-Type: application/json" -d '{"message": "precio mosquitera verde 100x120"}'`);
  }
}

// 🚀 EJECUTAR ANÁLISIS
async function main() {
  const args = process.argv.slice(2);
  const analizador = new AnalizadorConsultas();

  if (args.includes('--estadisticas')) {
    console.log('📊 Obteniendo estadísticas desde API...\n');
    console.log('curl http://localhost:3000/api/consultas-ia?accion=estadisticas');
  } else if (args.includes('--exportar')) {
    await analizador.exportarCSV();
  } else if (args.includes('--tiempo-real')) {
    console.log('🔄 Modo tiempo real - Presiona Ctrl+C para salir\n');
    setInterval(async () => {
      console.clear();
      await analizador.analizarCompleto();
    }, 5000);
  } else {
    await analizador.analizarCompleto();
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = AnalizadorConsultas; 