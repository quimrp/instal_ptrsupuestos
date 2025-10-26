import { type ProductoCaracteristicas } from '@/services/dataService'

export const productosCaracteristicas: Record<string, ProductoCaracteristicas> = {
  "ventana": {
    "nombre": "Ventana",
    "descripcion": "Ventana de aluminio de alta calidad con diferentes opciones de apertura y cristales",
    "precioBase": 300,
    "caracteristicasPermanentes": {
      "marca": {
        "label": "Marca",
        "tipo": "select",
        "descripcionTecnica": "Fabricante del perfil de aluminio que determina calidad, garantías y certificaciones técnicas",
        "beneficioRacional": "Garantía de 10 años y certificación CE que asegura durabilidad y cumplimiento normativo",
        "beneficioEmocional": "Tranquilidad de elegir una marca reconocida que protege tu inversión familiar",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["clima_frio", "zona_ruidosa", "ahorro_energia"]
      },
      "serie": {
        "label": "Serie",
        "tipo": "select",
        "descripcionTecnica": "Línea de producto que define el grosor del perfil y prestaciones térmicas y acústicas",
        "beneficioRacional": "Serie 80 ofrece 40% más aislamiento que Serie 60, reduciendo costes energéticos",
        "beneficioEmocional": "Mayor confort y ahorro a largo plazo para tu familia",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "media",
        "situacionesRecomendadas": ["clima_frio", "ahorro_energia"],
        "opciones": ["Serie 60", "Serie 70", "Serie 80"]
      },
      "ancho": {
        "label": "Ancho (mm)",
        "tipo": "number",
        "min": 500,
        "max": 3000,
        "descripcionTecnica": "Medida horizontal del hueco de ventana, determinante para estabilidad estructural",
        "beneficioRacional": "Medidas precisas garantizan ajuste perfecto y evitan filtraciones de aire",
        "beneficioEmocional": "Instalación perfecta sin problemas futuros",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      },
      "alto": {
        "label": "Alto (mm)",
        "tipo": "number",
        "min": 500,
        "max": 2500,
        "descripcionTecnica": "Medida vertical del hueco de ventana, crítica para resistencia al viento",
        "beneficioRacional": "Altura optimizada mejora entrada de luz natural y ventilación",
        "beneficioEmocional": "Espacios más luminosos y ventilados para mayor bienestar",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      }
    },
    "caracteristicasSeleccionables": {
      "persiana": {
        "label": "Persiana",
        "tipo": "select",
        "descripcionTecnica": "Sistema de lamas para control de luz y privacidad con diferentes materiales y automatización",
        "beneficioRacional": "Reduce hasta 80% el calor en verano y proporciona privacidad total",
        "beneficioEmocional": "Control total de tu intimidad y comodidad en cada momento",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["zona_ruidosa", "privacidad", "control_solar"],
        "opciones": [
          { 
            "valor": "Sin persiana", 
            "precio": 0,
            "descripcionTecnica": "Ventana sin sistema de oscurecimiento adicional",
            "beneficioRacional": "Opción económica básica que reduce el coste inicial",
            "beneficioEmocional": "Solución sencilla para presupuestos ajustados"
          },
          { 
            "valor": "Persiana PVC", 
            "precio": 150,
            "descripcionTecnica": "Lamas de PVC extruido con resistencia UV y antiestática",
            "beneficioRacional": "Durabilidad de 15 años sin mantenimiento y fácil limpieza",
            "beneficioEmocional": "Tranquilidad de una solución duradera y práctica"
          },
          { 
            "valor": "Persiana Aluminio", 
            "precio": 250,
            "descripcionTecnica": "Lamas de aluminio lacado con aislamiento térmico mejorado",
            "beneficioRacional": "Mayor resistencia y mejor aislamiento que PVC, vida útil 20+ años",
            "beneficioEmocional": "Inversión inteligente en calidad superior y diseño elegante"
          },
          { 
            "valor": "Persiana Motorizada", 
            "precio": 450,
            "descripcionTecnica": "Sistema automatizado con motor tubular y control remoto/domótica",
            "beneficioRacional": "Comodidad total y programación horaria para máximo ahorro energético",
            "beneficioEmocional": "El lujo de controlar tu hogar con un toque, vida más cómoda"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      },
      "apertura": {
        "label": "Tipo de apertura",
        "tipo": "select",
        "descripcionTecnica": "Mecanismo de funcionamiento que determina ventilación, limpieza y espacio ocupado",
        "beneficioRacional": "Oscilobatiente ofrece ventilación segura y limpieza desde interior",
        "beneficioEmocional": "Funcionalidad perfecta para cada situación de uso diario",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "media",
        "situacionesRecomendadas": ["pisos_altos", "fachadas_transitadas", "facilidad_limpieza"],
        "opciones": [
          { 
            "valor": "Abatible", 
            "precio": 0,
            "descripcionTecnica": "Apertura hacia interior sobre eje vertical con bisagras laterales",
            "beneficioRacional": "Sistema básico económico con apertura total para ventilación máxima",
            "beneficioEmocional": "Solución clásica y fiable para ventilación completa"
          },
          { 
            "valor": "Oscilobatiente", 
            "precio": 120,
            "descripcionTecnica": "Doble apertura: abatible completa y oscilante superior para micro-ventilación",
            "beneficioRacional": "Ventilación controlada sin corrientes, limpieza segura desde interior",
            "beneficioEmocional": "Máxima comodidad y seguridad, ideal para familias con niños"
          },
          { 
            "valor": "Corredera", 
            "precio": 80,
            "descripcionTecnica": "Deslizamiento horizontal sobre carriles, sin ocupar espacio interior",
            "beneficioRacional": "Ahorra espacio interior y permite ventilación en cualquier posición",
            "beneficioEmocional": "Aprovecha al máximo tu espacio sin obstáculos"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      },
      "cristal": {
        "label": "Tipo de cristal",
        "tipo": "select",
        "descripcionTecnica": "Configuración de vidrio que determina aislamiento térmico, acústico y seguridad",
        "beneficioRacional": "Triple vidrio reduce hasta 70% las pérdidas térmicas y 60% el ruido exterior",
        "beneficioEmocional": "Hogar silencioso y confortable que protege tu descanso y bienestar",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["ahorro_energia", "zona_ruidosa", "clima_frio"],
        "opciones": [
          { 
            "valor": "Simple 4mm", 
            "precio": 0,
            "descripcionTecnica": "Vidrio monolítico básico de 4mm sin tratamientos especiales",
            "beneficioRacional": "Opción económica básica adecuada para zonas templadas protegidas",
            "beneficioEmocional": "Solución práctica y económica para presupuestos ajustados"
          },
          { 
            "valor": "Doble 4/16/4", 
            "precio": 85,
            "descripcionTecnica": "Doble acristalamiento con cámara de aire desecada de 16mm",
            "beneficioRacional": "Mejora aislamiento térmico 50% y reduce condensaciones",
            "beneficioEmocional": "Mayor confort térmico y ahorro en calefacción desde el primer día"
          },
          { 
            "valor": "Doble bajo emisivo", 
            "precio": 120,
            "descripcionTecnica": "Doble vidrio con capa metalizada invisible de baja emisividad térmica",
            "beneficioRacional": "Aislamiento térmico superior 65% y control solar mejorado",
            "beneficioEmocional": "Tecnología avanzada para máximo confort en cualquier estación"
          },
          { 
            "valor": "Triple", 
            "precio": 180,
            "descripcionTecnica": "Triple acristalamiento con dos cámaras de gas argón y capas bajo emisivas",
            "beneficioRacional": "Máxima eficiencia energética A+++, ahorro hasta 300€/año en calefacción",
            "beneficioEmocional": "La inversión más inteligente para un hogar perfectamente aislado y sostenible"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      }
    }
  },
  "puerta": {
    "nombre": "Puerta",
    "descripcion": "Puerta de entrada con múltiples opciones de material y sistemas de seguridad",
    "precioBase": 450,
    "caracteristicasPermanentes": {
      "material": {
        "label": "Material",
        "tipo": "select",
        "descripcionTecnica": "Material del marco y hoja que determina resistencia, aislamiento y durabilidad",
        "beneficioRacional": "Aluminio ofrece 25 años de vida útil sin mantenimiento vs 10 años de madera",
        "beneficioEmocional": "Tranquilidad de una puerta que protege tu hogar durante décadas",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["zona_costera", "clima_humedo", "bajo_mantenimiento"],
        "opciones": ["Madera maciza", "MDF lacado", "Aluminio", "PVC"]
      },
      "ancho": {
        "label": "Ancho (mm)",
        "tipo": "number",
        "min": 700,
        "max": 1200,
        "descripcionTecnica": "Medida de paso útil que debe cumplir normativas de accesibilidad",
        "beneficioRacional": "Ancho mínimo 800mm cumple CTE para accesibilidad universal",
        "beneficioEmocional": "Entrada cómoda y accesible para toda la familia",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      },
      "alto": {
        "label": "Alto (mm)",
        "tipo": "number",
        "min": 2000,
        "max": 2500,
        "descripcionTecnica": "Altura de paso que debe considerar solado y dintel estructural",
        "beneficioRacional": "Altura 2100mm proporciona paso cómodo y acabado estético",
        "beneficioEmocional": "Entrada proporcionada y elegante que da buena primera impresión",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      }
    },
    "caracteristicasSeleccionables": {
      "seguridad": {
        "label": "Nivel de seguridad",
        "tipo": "select",
        "descripcionTecnica": "Sistema de cerraduras y refuerzos según normativa UNE-EN 1627 de resistencia",
        "beneficioRacional": "Grado 3 resiste 5 minutos a intento de intrusión con herramientas",
        "beneficioEmocional": "Descanso tranquilo sabiendo que tu familia está completamente protegida",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["zona_urbana", "planta_baja", "vivienda_aislada"],
        "opciones": [
          { 
            "valor": "Básico", 
            "precio": 0,
            "descripcionTecnica": "Cerradura estándar con cilindro básico y punto de cierre",
            "beneficioRacional": "Seguridad mínima adecuada para zonas residenciales tranquilas",
            "beneficioEmocional": "Protección básica para presupuestos ajustados"
          },
          { 
            "valor": "Mejorado", 
            "precio": 180,
            "descripcionTecnica": "Cerradura multipunto con 3 anclajes y cilindro antibumping",
            "beneficioRacional": "Seguridad mejorada con protección contra técnicas de apertura comunes",
            "beneficioEmocional": "Mayor tranquilidad con seguridad avanzada"
          },
          { 
            "valor": "Alta seguridad", 
            "precio": 420,
            "descripcionTecnica": "Sistema grado 3 con cerradura europea multipunto y refuerzos metálicos",
            "beneficioRacional": "Máxima protección certificada, reduce riesgo de intrusión 95%",
            "beneficioEmocional": "Seguridad total para proteger lo que más quieres"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      },
      "aislamiento": {
        "label": "Aislamiento acústico",
        "tipo": "select",
        "descripcionTecnica": "Capacidad de reducción del ruido exterior medida en decibelios (dB)",
        "beneficioRacional": "Aislamiento 40dB reduce ruido tráfico de 70dB a susurro de 30dB",
        "beneficioEmocional": "Hogar silencioso donde puedes relajarte y descansar plenamente",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "media",
        "situacionesRecomendadas": ["zona_ruidosa", "calle_transitada", "cerca_aeropuerto"],
        "opciones": [
          { 
            "valor": "Estándar (30dB)", 
            "precio": 0,
            "descripcionTecnica": "Aislamiento básico con junta perimetral estándar",
            "beneficioRacional": "Reducción moderada de ruido adecuada para zonas tranquilas",
            "beneficioEmocional": "Protección básica contra ruidos exteriores"
          },
          { 
            "valor": "Mejorado (35dB)", 
            "precio": 120,
            "descripcionTecnica": "Juntas acústicas mejoradas y vidrio laminado acústico",
            "beneficioRacional": "Reducción significativa de ruido urbano y tráfico",
            "beneficioEmocional": "Ambiente más silencioso para mejor calidad de vida"
          },
          { 
            "valor": "Alto (40dB)", 
            "precio": 280,
            "descripcionTecnica": "Sistema acústico completo con doble junta y cámara de aire",
            "beneficioRacional": "Aislamiento profesional para zonas muy ruidosas",
            "beneficioEmocional": "Silencio total para tu descanso y concentración"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      }
    }
  },
  "toldo": {
    "nombre": "Toldo",
    "descripcion": "Toldo retráctil para terrazas y balcones con opciones de motorización",
    "precioBase": 200,
    "caracteristicasPermanentes": {
      "modelo": {
        "label": "Modelo",
        "tipo": "select",
        "opciones": ["Extensible", "Cofre", "Semicofre", "Punto recto"]
      },
      "ancho": {
        "label": "Ancho (mm)",
        "tipo": "number",
        "min": 2000,
        "max": 6000
      },
      "salida": {
        "label": "Salida (mm)",
        "tipo": "number",
        "min": 1500,
        "max": 4000
      }
    },
    "caracteristicasSeleccionables": {
      "motor": {
        "label": "Motorización",
        "tipo": "select",
        "opciones": [
          { "valor": "Manual", "precio": 0 },
          { "valor": "Motor con mando", "precio": 320 },
          { "valor": "Motor inteligente", "precio": 580 }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": false
      },
      "sensor": {
        "label": "Sensores",
        "tipo": "select",
        "opciones": [
          { "valor": "Sin sensores", "precio": 0 },
          { "valor": "Sensor viento", "precio": 120 },
          { "valor": "Sensor viento + sol", "precio": 220 }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": false
      }
    }
  },
  "mampara": {
    "nombre": "Mampara",
    "descripcion": "Mampara de baño con cristal templado y perfiles de alta calidad",
    "precioBase": 180,
    "caracteristicasPermanentes": {
      "tipo": {
        "label": "Tipo de mampara",
        "tipo": "select",
        "descripcionTecnica": "Configuración de apertura que determina funcionalidad y espacio ocupado",
        "beneficioRacional": "Corredera ahorra 60% espacio vs abatible en baños pequeños",
        "beneficioEmocional": "Aprovecha al máximo tu baño sin renunciar a funcionalidad",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["baño_pequeño", "plato_ducha", "accesibilidad"],
        "opciones": ["Fija", "Abatible", "Corredera", "Plegable"]
      },
      "ancho": {
        "label": "Ancho (mm)",
        "tipo": "number",
        "min": 600,
        "max": 1800,
        "descripcionTecnica": "Medida que debe adaptarse al plato de ducha existente",
        "beneficioRacional": "Medida exacta evita filtraciones y garantiza estanqueidad perfecta",
        "beneficioEmocional": "Ajuste perfecto sin obras adicionales ni complicaciones",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      },
      "alto": {
        "label": "Alto (mm)",
        "tipo": "number",
        "min": 1850,
        "max": 2200,
        "descripcionTecnica": "Altura que debe considerar falso techo y acabados cerámicos",
        "beneficioRacional": "Altura 1900mm estándar se adapta a la mayoría de baños",
        "beneficioEmocional": "Instalación sin problemas en tu baño actual",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": false,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": false,
        "prioridadIA": "baja"
      }
    },
    "caracteristicasSeleccionables": {
      "cristal": {
        "label": "Tipo de cristal",
        "tipo": "select",
        "descripcionTecnica": "Vidrio templado con diferentes tratamientos para limpieza y privacidad",
        "beneficioRacional": "Tratamiento antical reduce limpieza 80% y mantiene transparencia",
        "beneficioEmocional": "Mampara siempre limpia y brillante con mínimo esfuerzo",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["agua_dura", "uso_frecuente", "bajo_mantenimiento"],
        "opciones": [
          { 
            "valor": "Transparente", 
            "precio": 0,
            "descripcionTecnica": "Cristal templado transparente 6mm según norma UNE-EN 12150",
            "beneficioRacional": "Resistencia 5 veces superior al vidrio común, seguridad máxima",
            "beneficioEmocional": "Sensación de amplitud y luminosidad en tu baño"
          },
          { 
            "valor": "Mate", 
            "precio": 45,
            "descripcionTecnica": "Cristal templado con grabado ácido para privacidad parcial",
            "beneficioRacional": "Privacidad manteniendo entrada de luz natural",
            "beneficioEmocional": "Intimidad perfecta sin sacrificar luminosidad"
          },
          { 
            "valor": "Antical", 
            "precio": 85,
            "descripcionTecnica": "Cristal con nanotratamiento hidrofóbico y oleofóbico",
            "beneficioRacional": "Reduce adherencia de cal y jabón, limpieza 3 veces más fácil",
            "beneficioEmocional": "Libertad de disfrutar la ducha sin preocuparte por la limpieza"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      },
      "perfil": {
        "label": "Material del perfil",
        "tipo": "select",
        "descripcionTecnica": "Material del marco que determina resistencia a corrosión y durabilidad",
        "beneficioRacional": "Aluminio no se corroe y mantiene acabado original 20+ años",
        "beneficioEmocional": "Inversión duradera que se mantiene como nueva durante décadas",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": false
        },
        "usarEnSugerencias": true,
        "prioridadIA": "media",
        "situacionesRecomendadas": ["zona_costera", "alta_humedad", "ducha_diaria"],
        "opciones": [
          { 
            "valor": "Aluminio blanco", 
            "precio": 0,
            "descripcionTecnica": "Perfil de aluminio extruido con acabado blanco electrostático",
            "beneficioRacional": "Resistente a corrosión y humedad, sin mantenimiento",
            "beneficioEmocional": "Limpieza y elegancia clásica que nunca pasa de moda"
          },
          { 
            "valor": "Aluminio plata", 
            "precio": 25,
            "descripcionTecnica": "Perfil de aluminio con acabado plata anodizado mate",
            "beneficioRacional": "Mayor resistencia a arañazos y manchas que el blanco",
            "beneficioEmocional": "Diseño moderno y sofisticado para baños contemporáneos"
          },
          { 
            "valor": "Cromado", 
            "precio": 65,
            "descripcionTecnica": "Perfil con recubrimiento cromado triple capa resistente al óxido",
            "beneficioRacional": "Acabado premium con máxima resistencia y fácil limpieza",
            "beneficioEmocional": "Lujo y elegancia que convierte tu baño en un spa"
          }
        ],
        "incluyePrecio": true,
        "precioBase": 0,
        "activadaPorDefecto": true
      }
    }
  },
  "pack_energetico": {
    "nombre": "Pack Energético",
    "descripcion": "Pack de eficiencia energética que mejora automáticamente perfil y vidrio de todas las ventanas",
    "precioBase": 200,
    "categoria": "pack",
    "caracteristicasPermanentes": {
      "tipo_pack": {
        "label": "Tipo de Pack",
        "tipo": "select",
        "descripcionTecnica": "Nivel de mejoras energéticas que determina el grado de ahorro y confort térmico",
        "beneficioRacional": "Pack Premium puede generar hasta 500€/año de ahorro en calefacción",
        "beneficioEmocional": "Hogar más confortable y sostenible que cuida del medio ambiente",
        "mostrarEnPresupuesto": {
          "descripcionTecnica": true,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "alta",
        "situacionesRecomendadas": ["clima_frio", "ahorro_energia", "sostenibilidad"],
        "opciones": ["Eficiencia Básica", "Eficiencia Premium", "Eficiencia Máxima"]
      }
    },
    "caracteristicasSeleccionables": {
      "aplicar_a_todas": {
        "label": "Aplicar a todas las ventanas",
        "tipo": "boolean",
        "descripcionTecnica": "Activación del pack para todas las ventanas del presupuesto automáticamente",
        "beneficioRacional": "Aplicación uniforme garantiza máximo rendimiento energético conjunto",
        "beneficioEmocional": "Tranquilidad de saber que toda tu casa está optimizada energéticamente",
        "valor_defecto": true,
        "incluyePrecio": false,
        "activadaPorDefecto": true,
        "mostrarEnPresupuesto": {
          "descripcionTecnica": false,
          "beneficioRacional": true,
          "beneficioEmocional": true
        },
        "usarEnSugerencias": true,
        "prioridadIA": "media",
        "situacionesRecomendadas": ["casa_completa", "reforma_integral", "nueva_construccion"]
      }
    },
    // NUEVA FUNCIONALIDAD: Modificaciones automáticas de características
    "modificacionesAutomaticas": [
      {
        "targetId": "TODOS", // Aplica a todos los productos del presupuesto
        "caracteristica": "perfil",
        "valorNuevo": "76mm_super_junta",
        "valorAnterior": "70mm_estandar", // Valor original para revertir
        "descripcionCambio": "Upgrade automático a perfilería de 76mm con súper junta para máximo aislamiento",
        "beneficioRacional": "Mejora el aislamiento térmico en un 35% adicional",
        "beneficioEmocional": "Tecnología superior que hace tu hogar más eficiente"
      },
      {
        "targetId": "TODOS",
        "caracteristica": "tipo_vidrio", 
        "valorNuevo": "triple_cámara",
        "valorAnterior": "doble_estandar", // Valor original para revertir
        "descripcionCambio": "Upgrade automático a triple acristalamiento con cámaras de gas argón",
        "beneficioRacional": "Reduce pérdidas térmicas hasta un 70% vs vidrio estándar",
        "beneficioEmocional": "El máximo confort térmico y silencio para tu familia"
      }
    ]
  }
}

export default productosCaracteristicas 