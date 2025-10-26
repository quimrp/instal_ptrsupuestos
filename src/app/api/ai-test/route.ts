import OpenAI from "openai";
import { NextRequest, NextResponse } from 'next/server';
import { ConocimientoService } from '@/services/conocimientoService';
import { CSVService } from '@/services/csvService';
import { ProductosService } from '@/services/productosService';
import { ConsultasService } from '@/services/consultasService';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  const inicioTiempo = Date.now();
  
  try {
    const { message } = await request.json();

    console.log('🔍 Búsqueda IA:', `"${message}"`);

    // 🔒 DETECTAR SOLICITUDES SOSPECHOSAS
    const esSolicitudMasiva = /toda\s+la\s+tarifa|catálogo\s+completo|todos\s+los\s+precios|lista\s+completa\s+de\s+precios|precios\s+de\s+todo|envíame\s+todo|dame\s+todo\s+el/i.test(message);
    
    if (esSolicitudMasiva) {
      return NextResponse.json({
        success: true,
        response: "Por motivos de política comercial, no puedo proporcionar catálogos completos o listas exhaustivas de precios. Puedo ayudarte con consultas específicas sobre productos individuales o pequeños grupos de productos. ¿Qué producto específico te interesa?",
        usage: null,
        fuentesUsadas: [],
        informacionEncontrada: false,
        precioEstructurado: false
      });
    }

    // 🔍 DETECTAR CONSULTAS DE PRECIOS
    const esPreguntaPrecio = /precio|coste|cuesta|cuanto/i.test(message);
    const tieneMedidas = /\d+\s*[x×]\s*\d+/i.test(message);
    
    // 📏 EXTRAER MEDIDAS Y VALIDAR
    let ancho = 0, alto = 0, acabado = '';
    let medidaInvalida = false;
    let razonInvalidez = '';
    
    // 🏷️ EXTRAER MODELO
    let modelo = 'mosquitera'; // Default
    const modeloMatch = message.match(/modelo\s+(\w+)/i);
    if (modeloMatch) {
      modelo = modeloMatch[1];
    }
    
    if (tieneMedidas) {
      const medidasMatch = message.match(/(\d+)\s*[x×]\s*(\d+)/i);
      if (medidasMatch) {
        ancho = parseInt(medidasMatch[1]);
        alto = parseInt(medidasMatch[2]);
        
        // 🚨 VALIDACIÓN DE MEDIDAS - DETECTAR ERRORES COMUNES
        if (alto > 300 || ancho > 300) {
          medidaInvalida = true;
          razonInvalidez = `La medida ${ancho}x${alto}cm parece incorrecta. Las medidas máximas son aproximadamente 150x240cm. ¿Quizás quisiste decir ${ancho}x${Math.floor(alto/10)}cm? Por favor, verifica las medidas.`;
        } else if (alto < 40 || ancho < 40) {
          medidaInvalida = true;
          razonInvalidez = `La medida ${ancho}x${alto}cm es demasiado pequeña para una mosquitera. Las medidas mínimas son 60x60cm. Por favor, verifica las medidas.`;
        } else if (alto > 240 || ancho > 150) {
          medidaInvalida = true;
          razonInvalidez = `La medida ${ancho}x${alto}cm está fuera de nuestro rango de fabricación (máximo 150x240cm). Por favor, verifica las medidas o contacta para consultar opciones especiales.`;
        }
      }
    }
    
    // 🎨 EXTRAER ACABADO
    if (/blanco|blanca/i.test(message)) {
      acabado = 'BLANCO';
    } else if (/verde|estándar|estandar/i.test(message)) {
      acabado = 'ESTANDAR';
    } else if (/madera|marron|marrón/i.test(message)) {
      acabado = 'MADERA';
    }

    // 🚨 SI HAY MEDIDA INVÁLIDA, RESPONDER INMEDIATAMENTE
    if (medidaInvalida) {
      return NextResponse.json({
        success: true,
        response: razonInvalidez,
        usage: null,
        fuentesUsadas: [],
        informacionEncontrada: false,
        precioEstructurado: null
      });
    }

    let precioEstructurado: any = null;
    let informacionAutorizada: { resultados: any[] } = { resultados: [] };
    let csvMosquiteras = '';

    // 📊 BUSCAR INFORMACIÓN Y REGLAS
    let reglasActivas: any[] = [];
    
    try {
      informacionAutorizada = await ConocimientoService.buscarInformacion(message);
    } catch (error) {
      console.warn('Error buscando información:', error);
    }

    try {
      // Comentado temporalmente hasta arreglar el servicio
      // reglasActivas = await AccionesService.obtenerReglasActivas();
    } catch (error) {
      console.warn('Error obteniendo reglas:', error);
    }

    // 📊 OBTENER CSV DE MOSQUITERAS SI ES NECESARIO
    if (/mosquitera/i.test(message)) {
      try {
        csvMosquiteras = await CSVService.obtenerCSVProveedor('epid');
      } catch (error) {
        console.warn('Error obteniendo CSV:', error);
      }
    }

    // 🔍 CONSULTA DE PRECIO ESTRUCTURADO
    if (esPreguntaPrecio) {
      try {
        // Usar el acabado ya extraído del scope superior, pero validar si está vacío
        if (!acabado) {
          if (/blanco|blanca/i.test(message)) acabado = 'BLANCO';
          if (/verde|estándar|estandar/i.test(message)) acabado = 'ESTANDAR';
          if (/madera|roble|nogal/i.test(message)) acabado = 'MADERA';
        }

        // Extraer modelo específico
        const modeloMatch = message.match(/modelo\s+(\d+)/i);
        const modelo = modeloMatch ? modeloMatch[1] : 'mosquitera';

        console.log('🔍 DEBUG: esPreguntaPrecio=', esPreguntaPrecio, 'ancho=', ancho, 'alto=', alto, 'acabado=', acabado);

        if (ancho > 0 && alto > 0) {
          console.log('🎯 Iniciando consulta precio estructurado con:', { ancho, alto, acabado });
          
          precioEstructurado = await ProductosService.consultarPrecio({
            modelo: modelo,
            ancho_cm: ancho,
            alto_cm: alto,
            acabado: acabado?.toUpperCase(),
            tipo: 'enrollable',
            incluirInstalacion: false
          });
          
          console.log('🔍 Precio estructurado resultado:', JSON.stringify(precioEstructurado, null, 2));
          
          if (precioEstructurado?.encontrado) {
            console.log('✅ Precio estructurado encontrado - usando precio exacto');
            precioEstructurado.consulta = { ancho_cm: ancho, alto_cm: alto };
            precioEstructurado.acabado = { nombre: acabado };
            precioEstructurado.fechaConsulta = new Date().toISOString();
          } else {
            console.log('❌ Precio estructurado NO encontrado - la IA usará otras fuentes');
          }
        } else {
          console.log('⚠️ Medidas no válidas para consulta:', { ancho, alto });
        }
      } catch (error) {
        console.warn('Error consultando precio estructurado:', error);
      }
    }

    // 📝 CONSTRUIR CONTEXTO PREVIO
    let contextoPrevio = '';

    // ⚡ PRIORIDAD MÁXIMA: PRECIO ESTRUCTURADO ENCONTRADO
    if (precioEstructurado?.encontrado) {
      contextoPrevio += `
=== PRECIO ESTRUCTURADO ENCONTRADO - MÁXIMA PRIORIDAD ===
PRODUCTO: ${precioEstructurado.producto?.nombre || 'Mosquitera'}
MODELO: ${precioEstructurado.producto?.modelo || 'No especificado'}
MEDIDAS CONSULTADAS: ${precioEstructurado.consulta?.ancho_cm || 0}x${precioEstructurado.consulta?.alto_cm || 0}cm
MEDIDAS DISPONIBLES: ${precioEstructurado.medidas?.disponibles?.ancho || 0}x${precioEstructurado.medidas?.disponibles?.alto || 0}cm
ACABADO: ${precioEstructurado.acabado?.nombre || 'Estándar'}
PRECIO TOTAL: ${precioEstructurado.precio?.total || 0}€
PROVEEDOR: ${precioEstructurado.proveedor || 'EPID'}
FECHA: ${precioEstructurado.fechaConsulta || new Date().toISOString()}

INSTRUCCIONES OBLIGATORIAS:
1. **USA ESTE PRECIO**: Es exacto y definitivo, no busques otras fuentes
2. **NO USES PLACEHOLDERS**: Nunca escribas "XX,XX" o similar  
3. **FORMATO DIRECTO**: "Mosquitera [acabado] [medida_consultada]: [precio]€"
4. **MEDIDA A MOSTRAR**: Usa la "MEDIDAS CONSULTADAS", no las disponibles
5. **SIN EXPLICACIONES**: No menciones medidas superiores, rangos o detalles técnicos
===
`;
    }
    // 🔄 MÚLTIPLES OPCIONES DISPONIBLES
    else if (precioEstructurado?.opciones && precioEstructurado.opciones.length > 0) {
      contextoPrevio += `
=== MÚLTIPLES OPCIONES DISPONIBLES ===
Se encontraron ${precioEstructurado.opciones.length} opciones:

${precioEstructurado.opciones.map((opcion: any, index: number) => `
${index + 1}. MODELO: ${opcion.producto?.modelo || 'No especificado'}
   DESCRIPCIÓN: ${opcion.producto?.nombre || 'Mosquitera'}
   MEDIDAS: ${opcion.medidas?.disponibles?.ancho || 0}x${opcion.medidas?.disponibles?.alto || 0}cm
   ACABADO: ${opcion.acabado?.nombre || 'Estándar'}
   PRECIO: ${opcion.precio?.total || 0}€
`).join('')}

INSTRUCCIONES: Lista TODAS las opciones con modelo, medidas, color y precio. Pregunta al usuario cuál prefiere.
===
`;
    }

    // 📊 CSV DE MOSQUITERAS DISPONIBLE
    if (csvMosquiteras && csvMosquiteras.length > 0) {
      const lineasCSV = csvMosquiteras.split('\n').filter(line => line.trim().length > 0);
      contextoPrevio += `
=== CSV MOSQUITERAS - MÁXIMA PRIORIDAD ===
DATOS ESTRUCTURADOS DISPONIBLES: ${lineasCSV.length - 1} productos
PROVEEDOR: EPID
NOTA IMPORTANTE: Verde = ESTANDAR en el CSV

DATOS CSV:
${csvMosquiteras}

INSTRUCCIONES PARA USO DEL CSV:
- Estos precios son EXACTOS y DEFINITIVOS
- Verde = ESTANDAR
- Busca la medida exacta o la superior inmediata donde AMBAS dimensiones (ancho Y alto) sean superiores
- Si no existe medida superior = "fuera de rango"
- Para múltiples modelos, ofrece TODAS las opciones
===
`;
    }

    // 📚 INFORMACIÓN DE FUENTES AUTORIZADAS
    if (informacionAutorizada.resultados && informacionAutorizada.resultados.length > 0) {
      contextoPrevio += `
=== INFORMACIÓN DE FUENTES AUTORIZADAS ===
${informacionAutorizada.resultados.map(resultado => `
FUENTE: ${resultado.fuente} (Prioridad: ${resultado.prioridad})
CONTENIDO: ${resultado.contenido.substring(0, 500)}...
`).join('\n')}
===
`;
    }

    // 📋 REGLAS ACTIVAS
    if (reglasActivas.length > 0) {
      contextoPrevio += `
=== REGLAS ACTIVAS ===
${reglasActivas.map(regla => `- ${regla.nombre}: ${regla.descripcion}`).join('\n')}
===
`;
    }

    // 🤖 PROMPT DEL SISTEMA
    const systemPrompt = `Eres un asistente especializado en ventanas, mosquiteras y productos de construcción.

PRIORIDADES DE INFORMACIÓN:
1. **PRECIOS ESTRUCTURADOS** - Máxima prioridad, son exactos y definitivos
2. **CSV DE PRODUCTOS** - Datos estructurados con precios exactos  
3. **FUENTES AUTORIZADAS** - Información verificada de proveedores
4. **CONOCIMIENTO GENERAL** - Solo como apoyo

REGLAS FUNDAMENTALES:
- NUNCA uses placeholders como "XX,XX" para precios
- Si tienes precio estructurado, úsalo EXACTAMENTE como se proporciona
- Mantén un tono profesional y servicial
- NO menciones detalles internos de tarifas o cálculos de precios

🎯 FORMATO DE RESPUESTAS DE PRECIOS:

1. **MEDIDA EXACTA DISPONIBLE**:
   "Mosquitera enrollable verde 100x120cm: 108,65€"

2. **MEDIDA INTERMEDIA (dentro del rango)**:
   "Mosquitera enrollable verde 105x120cm: 136,76€"
   
3. **MÚLTIPLES MODELOS DISPONIBLES**:
   "Mosquiteras enrollables disponibles:
   • Modelo 45mm verde 105x120cm: 136,76€
   • Modelo 33mm verde 105x120cm: 124,50€"

4. **FUERA DE RANGO**:
   "No disponible en esas medidas. Rango disponible: 60-150cm ancho, 60-240cm alto"

📞 INFORMACIÓN DE CONTACTO Y PEDIDOS:

Después de proporcionar cualquier precio, SIEMPRE incluye esta información de contacto:

"---
✅ **¿TE INTERESA ESTE PRODUCTO?**

Para realizar tu pedido o consultar detalles adicionales:

📧 **Email**: info@instaltancaments.com
📱 **Teléfono**: +34 972 123 456
🌐 **Web**: https://instaltancaments.com/contacto
📍 **Dirección**: Carrer Example, 123 - Girona

💡 **Nuestros especialistas pueden:**
• Confirmar medidas exactas y disponibilidad
• Calcular precios con instalación incluida
• Asesorarte sobre el mejor modelo para tu caso
• Gestionar tu pedido personalizado

¡Contacta con nosotros y te ayudaremos con tu proyecto!"

IMPORTANTE:
- NO menciones "se cobra a medida superior" o detalles de tarificación
- SIEMPRE ofrece ambos modelos cuando estén disponibles (45mm y 33mm)
- Respuesta directa con producto, medida solicitada y precio
- SIEMPRE incluye la información de contacto después del precio
- Solo menciona limitaciones si está fuera de rango completo`;

    // 🚀 LLAMADA A OPENAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user", 
          content: contextoPrevio + '\n\nPREGUNTA DEL USUARIO: ' + message
        }
      ],
      temperature: 0.1,
      max_tokens: 1000
    });

    const aiResponse = completion.choices[0]?.message?.content || 'No se pudo generar respuesta';
    const tiempoRespuesta = Date.now() - inicioTiempo;

    // 💾 GUARDAR CONSULTA PARA ANÁLISIS
    const fuentesUsadas = informacionAutorizada.resultados?.map(r => r.fuente) || [];
    const precioEncontrado = precioEstructurado?.encontrado || false;
    
    // Extraer métricas de los logs (simular desde datos disponibles)
    const metricas = {
      totalFuentes: 50, // Esto se podría obtener del sistema de conocimiento
      fuentesActivas: 42,
      resultadosRelevantes: informacionAutorizada.resultados?.length || 0,
      resultadosFinales: fuentesUsadas.length,
      fuentesPorPrioridad: { "1": 2, "2": 1, "3": 2, "4": 0 }
    };

    // Detectar parámetros de la consulta para análisis
    const parametrosDetectados = {
      esPreguntaPrecio: esPreguntaPrecio,
      modelo: modelo,
      ancho: ancho,
      alto: alto,
      acabado: acabado,
      medidaInvalida: medidaInvalida
    };

    // Guardar consulta de forma asíncrona (no bloquear respuesta)
    ConsultasService.guardarConsulta({
      consulta: message,
      respuesta: aiResponse,
      fuentesUsadas,
      tiempoRespuesta,
      precioEstructurado: precioEncontrado,
      informacionEncontrada: informacionAutorizada.resultados?.length > 0,
      metricas,
      parametrosDetectados
    }).catch(err => console.error('❌ Error guardando consulta:', err));

    return NextResponse.json({ 
      success: true, 
      response: aiResponse,
      usage: completion.usage || null,
      fuentesUsadas,
      informacionEncontrada: informacionAutorizada.resultados?.length > 0,
      precioEstructurado: precioEncontrado,
      tiempoRespuesta
    });

  } catch (error) {
    console.error('Error con IA:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error al procesar la consulta de IA',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    return NextResponse.json({ 
      success: true,
      message: "AI Test API funcionando"
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error obteniendo estadísticas del conocimiento' 
    }, { status: 500 });
  }
} 