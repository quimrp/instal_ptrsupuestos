#!/usr/bin/env node

/**
 * Script para probar el sistema de IA con consultas de ejemplo
 * Muestra: consulta, respuesta, fuentes consultadas, puntuación de relevancia, fuente usada y tokens
 */

const consultasPrueba = [
  {
    categoria: "Precios con medidas específicas",
    consultas: [
      "precio mosquitera verde 100 x 120",
      "cuánto cuesta mosquitera blanca 80 x 100",
      "precio mosquitera enrollable 90 x 110 verde",
      "mosquitera 120 x 140 cuánto vale",
    ]
  },
  {
    categoria: "Consultas de productos sin medidas",
    consultas: [
      "qué tipos de mosquiteras tenéis",
      "diferencias entre mosquitera enrollable y practicable",
      "colores disponibles en mosquiteras",
      "garantía de las mosquiteras EPID",
    ]
  },
  {
    categoria: "Consultas con medidas fuera de rango",
    consultas: [
      "precio mosquitera 200 x 300", // Muy grande
      "mosquitera 30 x 40 precio", // Muy pequeña
      "cuánto cuesta mosquitera 105 x 1200", // Error común (1200 en vez de 120)
    ]
  },
  {
    categoria: "Consultas técnicas",
    consultas: [
      "instalación de mosquiteras enrollables",
      "mantenimiento mosquiteras EPID",
      "materiales mosquiteras calidad",
      "mosquitera para ventana oscilobatiente",
    ]
  },
  {
    categoria: "Consultas de múltiples opciones",
    consultas: [
      "mosquitera enrollable 100 x 120", // Debería mostrar 45mm y 33mm
      "precio mosquitera enrollable blanca", // Sin medidas, múltiples opciones
    ]
  }
];

async function ejecutarConsulta(mensaje) {
  const url = 'http://localhost:3000/api/ai-test';
  
  try {
    console.log(`\n🔍 CONSULTANDO: "${mensaje}"`);
    console.log('='.repeat(50));
    
    const inicio = Date.now();
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: mensaje })
    });
    
    const tiempoTotal = Date.now() - inicio;
    
    if (!response.ok) {
      console.error(`❌ Error HTTP: ${response.status}`);
      const error = await response.text();
      console.error(error);
      return;
    }
    
    const resultado = await response.json();
    
    console.log(`📊 TIEMPO DE RESPUESTA: ${tiempoTotal}ms`);
    console.log(`✅ ÉXITO: ${resultado.success}`);
    
    if (resultado.success) {
      console.log(`\n📝 RESPUESTA DE LA IA:`);
      console.log(resultado.response);
      
      console.log(`\n🎯 TOKENS USADOS:`);
      if (resultado.usage) {
        console.log(`  • Prompt tokens: ${resultado.usage.prompt_tokens}`);
        console.log(`  • Completion tokens: ${resultado.usage.completion_tokens}`);
        console.log(`  • Total tokens: ${resultado.usage.total_tokens}`);
        if (resultado.usage.prompt_tokens_details?.cached_tokens) {
          console.log(`  • Cached tokens: ${resultado.usage.prompt_tokens_details.cached_tokens}`);
        }
      } else {
        console.log('  No hay datos de tokens disponibles');
      }
      
      console.log(`\n📚 FUENTES CONSULTADAS:`);
      if (resultado.fuentesUsadas && resultado.fuentesUsadas.length > 0) {
        resultado.fuentesUsadas.forEach((fuente, index) => {
          console.log(`  ${index + 1}. ${fuente}`);
        });
      } else {
        console.log('  No se consultaron fuentes específicas');
      }
      
      console.log(`\n🔍 INFORMACIÓN ENCONTRADA: ${resultado.informacionEncontrada ? '✅ Sí' : '❌ No'}`);
      console.log(`💰 PRECIO ESTRUCTURADO: ${resultado.precioEstructurado ? '✅ Sí' : '❌ No'}`);
      
      if (resultado.tiempoRespuesta) {
        console.log(`⚡ TIEMPO PROCESAMIENTO IA: ${resultado.tiempoRespuesta}ms`);
      }
      
    } else {
      console.error(`❌ ERROR: ${resultado.error}`);
      if (resultado.details) {
        console.error(`📄 DETALLES: ${resultado.details}`);
      }
    }
    
  } catch (error) {
    console.error(`❌ ERROR DE CONEXIÓN:`, error.message);
  }
}

async function probarTodasLasConsultas() {
  console.log('🚀 INICIANDO PRUEBAS DEL SISTEMA DE IA');
  console.log('🎯 Datos mostrados: consulta, respuesta, fuentes consultadas, relevancia, tokens usados');
  console.log('='.repeat(80));
  
  for (const grupo of consultasPrueba) {
    console.log(`\n\n📁 CATEGORÍA: ${grupo.categoria.toUpperCase()}`);
    console.log('─'.repeat(60));
    
    for (const consulta of grupo.consultas) {
      await ejecutarConsulta(consulta);
      
      // Pausa entre consultas para no saturar
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log('\n\n🎉 TODAS LAS PRUEBAS COMPLETADAS');
  console.log('📊 Para ver el análisis histórico, ejecuta: node crear_analizador_consultas.js');
}

async function probarConsultaUnica() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('❌ Por favor proporciona una consulta de prueba');
    console.log('Ejemplo: node crear_consultas_prueba.js "precio mosquitera verde 100 x 120"');
    return;
  }
  
  const consulta = args.join(' ');
  await ejecutarConsulta(consulta);
}

// Verificar si se proporciona una consulta específica o ejecutar todas
if (process.argv.length > 2) {
  probarConsultaUnica();
} else {
  probarTodasLasConsultas();
} 