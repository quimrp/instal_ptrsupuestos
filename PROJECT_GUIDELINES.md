# 📋 DIRECTRICES DEL PROYECTO - PRESUPUESTOS NEXT

## 🎯 **REGLAS FUNDAMENTALES**

### **🚨 ANTES DE TOCAR CUALQUIER ARCHIVO:**

1. **SIEMPRE** revisar estas directrices
2. **NUNCA** romper la arquitectura existente
3. **MANTENER** la consistencia de tipos TypeScript
4. **RESPETAR** las convenciones de nomenclatura
5. **INTEGRAR** con los sistemas existentes
6. **VERIFICAR** estados de presupuestos antes de cualquier acción automática

---

## 🏗️ **ARQUITECTURA DEL PROYECTO**

### **Estructura de Carpetas:**

```
src/
├── app/              # Next.js App Router
│   ├── (admin)/      # Rutas protegidas admin
│   │   ├── ai-test/  # 🎯 Dashboard IA - Chat interactivo
│   │   ├── conocimiento-ia/  # 📚 Gestión de fuentes IA
│   │   ├── ia-reglas/  # ⚙️ Reglas IA - Configuración comportamiento
│   │   ├── presupuestos/     # Gestión de presupuestos
│   │   ├── clientes/         # Gestión de clientes
│   │   └── descuentos/       # Sistema de descuentos
│   ├── (public)/     # Rutas públicas
│   └── api/          # API endpoints
│       ├── conocimiento/     # API gestión conocimiento IA
│       ├── ai-test/          # API chat IA
│       └── ia-reglas/        # API gestión reglas IA
├── components/       # Componentes reutilizables
│   ├── catalyst/     # UI components
│   ├── presupuestos/ # Componentes específicos
│   ├── descuentos/   # Sistema de descuentos
│   └── comunicacion/ # Sistema híbrido WhatsApp + CRM
├── types/            # Tipos TypeScript
├── data/             # Datos JSON y helpers
│   └── ia-knowledge/ # 📚 Fuentes autorizadas IA
│       ├── fuentes-autorizadas.md    # Configuración fuentes
│       ├── reglas-negocio.md         # Reglas de negocio
│       ├── productos-servicios.md    # Catálogo productos
│       ├── procesos-internos.md      # Procesos empresa
│       └── fuentes-datos.json        # Base datos conocimiento
├── services/         # Lógica de negocio
│   ├── descuentosService.ts
│   ├── accionesService.ts
│   ├── comunicacionService.ts
│   └── conocimientoService.ts        # 🧠 Servicio IA
└── lib/              # Utilidades
```

### **Convenciones de Nombres:**

- **Componentes**: PascalCase (`PresupuestoForm.tsx`)
- **Archivos**: camelCase (`descuentosService.ts`)
- **Tipos**: PascalCase (`TipoDescuento`)
- **Variables**: camelCase (`mensajeIncentivo`)

### **🤖 Estructura del Sistema de IA:**

```
src/
├── app/(admin)/
│   ├── ai-test/page.tsx              # 🎯 Dashboard IA (Chat)
│   ├── conocimiento-ia/page.tsx      # 📚 Gestión Fuentes
│   ├── ia-reglas/page.tsx            # ⚙️ Gestión Reglas IA
│   └── api/
│       ├── conocimiento/route.ts     # API gestión conocimiento
│       ├── ai-test/route.ts          # API chat IA
│       └── ia-reglas/route.ts        # API gestión reglas IA
├── data/
│   ├── ia-knowledge/                # 📚 Base conocimiento
│   │   ├── fuentes-autorizadas.md   # Config fuentes
│   │   └── reglas-negocio.md        # Reglas sistema
│   └── ia-reglas.json               # ⚙️ Configuración reglas IA
│   ├── productos-servicios.md      # Catálogo oficial
│   ├── procesos-internos.md        # Flujos trabajo
│   └── fuentes-datos.json          # DB conocimiento
└── services/
    └── conocimientoService.ts       # 🧠 Lógica IA
```

### **📍 URLs del Sistema de IA:**

- **Dashboard IA**: `/ai-test` - Chat interactivo con IA entrenada
- **Gestión Conocimiento**: `/conocimiento-ia` - Subir y gestionar fuentes
- **Reglas IA**: `/ia-reglas` - Configuración comportamiento y restricciones IA
- **API Chat**: `/api/ai-test` - Endpoint chat con IA
- **API Reglas**: `/api/ia-reglas` - CRUD reglas de comportamiento
- **API Conocimiento**: `/api/conocimiento` - CRUD fuentes autorizadas

---

## 🏷️ **SISTEMA DE ESTADOS - REGLA CRÍTICA**

### **📊 Estados de Presupuestos y Comportamiento del Sistema:**

#### **🟢 ESTADOS ACTIVOS (Flujo completo):**

```javascript
const ESTADOS_ACTIVOS = [
  "BORRADOR", // Recién creado, sin enviar
  "ENVIADO", // Enviado al cliente, pendiente respuesta
  "EN_NEGOCIACION", // Cliente interesado, ajustando detalles
  "REVISION", // Cliente pidió modificaciones
];
```

**Comportamiento**: Reciben TODAS las funcionalidades (ofertas, IA, descuentos, mensajes)

#### **🟡 ESTADOS REACTIVABLES (Solo ofertas especiales):**

```javascript
const ESTADOS_REACTIVABLES = [
  "CADUCADO", // Ofertas de reactivación hasta 30 días
];
```

**Comportamiento**: Solo ofertas de reactivación con descuentos escalonados (5%, 10%, 15%)

#### **🔴 ESTADOS FINALIZADOS (Exclusión total):**

```javascript
const ESTADOS_TOTALMENTE_EXCLUIDOS = [
  "APROBADO", // Cliente aceptó y confirmó
  "CONTRATADO", // Firmado y en proceso
  "FINALIZADO", // Trabajo completado
  "FACTURADO", // Cobrado completamente
  "CANCELADO", // Cancelado por cualquier motivo
  "RECHAZADO", // Cliente declinó
];
```

**Comportamiento**: El sistema los IGNORA COMPLETAMENTE. Sin mensajes, sin ofertas, sin procesamiento.

### **🛡️ Verificación Obligatoria:**

```javascript
// ANTES de cualquier acción automática
function esPresupuestoActivo(presupuesto) {
  return !ESTADOS_TOTALMENTE_EXCLUIDOS.includes(presupuesto.estado);
}
```

---

## 💰 **SISTEMA DE DESCUENTOS - REGLAS CRÍTICAS**

### **🔥 REGLA UNIVERSAL:**

> **Solo se aplica el descuento de MAYOR PROVECHO para el cliente**
>
> - No importa el tipo (urgencia, porcentaje, fijo, pack, reglas)
> - El backend calcula y compara todos
> - Aplica automáticamente el de mayor beneficio económico

### **Tipos de Descuentos:**

1. **Urgencia Temporal**: Basado en fecha/hora exacta de caducidad
   - 5 días antes (120h exactas) = 10% descuento
   - 2 días antes (48h exactas) = 15% descuento
2. **Porcentaje**: % fijo sobre total
3. **Fijo**: Cantidad fija en euros
4. **Pack**: Descuentos personalizados por combinaciones
5. **Reglas de Opciones**: Basado en opciones seleccionadas con operadores AND/OR

### **Sistema de Ofertas Inteligente:**

- **Máximo 3 ofertas** mostradas simultáneamente
- **Transparencia total**: Cliente ve todas las opciones disponibles
- **Mensajes dinámicos**: Incentivos personalizados según estado
- **Integración bidireccional**: Opciones ↔ Ofertas
- **Evaluación en tiempo real**: Según opciones activadas/desactivadas

### **Reglas de Opciones (AND/OR):**

```javascript
// Ejemplo: Ventana Cocina AND Ventana Baño → 10% descuento
// Ejemplo: Ventana Cocina OR Ventana Baño → 5% descuento
const reglaEjemplo = {
  grupos: [
    {
      condiciones: [
        { opcionId: "ventana_cocina", requerida: true },
        { opcionId: "ventana_bano", requerida: true },
      ],
      operador: "AND",
    },
  ],
  descuento: { tipo: "porcentaje", valor: 10 },
};
```

---

## 🤖 **SISTEMA DE IA INTEGRADA**

### **🚨 REGLA CRÍTICA: CONOCIMIENTO CONTROLADO**

La IA ÚNICAMENTE puede usar información de fuentes autorizadas configuradas en `/conocimiento-ia`. No usa conocimiento genérico de internet.

### **📚 Sistema de Gestión de Conocimiento con Prioridades:**

#### **🔴 PRIORIDAD 1 - MÁXIMA: Tu Web Oficial**

- Contenido de tu web oficial (todas las páginas)
- Blog/artículos propios
- Políticas y condiciones oficiales
- **Peso**: Siempre prevalece sobre otras fuentes

#### **🟠 PRIORIDAD 2 - ALTA: Documentación Propia**

- Documentación técnica interna
- Procedimientos propios
- Especificaciones de servicios
- **Peso**: Prevalece sobre proveedores

#### **🟡 PRIORIDAD 3 - MEDIA: Proveedores Verificados**

- Información de fabricantes autorizados
- Manuales técnicos de proveedores
- Catálogos oficiales de productos
- **Peso**: Se usa cuando no hay conflicto con prioridades superiores

#### **🔵 PRIORIDAD 4 - BAJA: Documentación Adicional**

- Información complementaria
- Fuentes de referencia
- **Peso**: Solo se usa si no hay otras fuentes disponibles

### **⚖️ Sistema de Resolución de Conflictos:**

```javascript
// Lógica de prioridades en caso de información conflictiva
function resolverConflicto(informacionConflictiva) {
  // 1. Ordenar por prioridad (1 = máxima, 4 = mínima)
  const fuentesOrdenadas = informacionConflictiva.sort(
    (a, b) => a.prioridad - b.prioridad
  );

  // 2. Usar SIEMPRE la fuente de mayor prioridad
  const fuentePrincipal = fuentesOrdenadas[0];

  // 3. Mencionar si hay información conflictiva de menor prioridad
  if (fuentesOrdenadas.length > 1) {
    return {
      informacionPrincipal: fuentePrincipal,
      advertencia:
        "Nota: Existe información diferente en fuentes de menor prioridad",
      fuentesAlternativas: fuentesOrdenadas.slice(1),
    };
  }

  return { informacionPrincipal: fuentePrincipal };
}
```

### **🧠 Capacidades de la IA:**

1. **Chat Inteligente** (`/ai-test`): Consultas interactivas con información verificada
2. **Citación Obligatoria**: Siempre especifica la fuente consultada
3. **Detección de Conflictos**: Alerta cuando hay información contradictoria
4. **Gestión de Fuentes** (`/conocimiento-ia`): Control total del conocimiento

### **🧠 Sección Inteligencia Artificial (Menú Jerárquico):**

La sección de **Inteligencia Artificial** en el sidebar incluye:

#### **📚 Conocimiento IA** (`/conocimiento-ia`)

- Gestión de fuentes de datos autorizadas
- Extracción web automática con revisión manual
- Upload y procesamiento de PDFs
- Organización por secciones y prioridades
- Gestión CRUD de fuentes (activar/desactivar/eliminar/editar)

#### **🎯 Dashboard IA** (`/ai-test`)

- Chat interactivo con IA entrenada
- **Aplicación automática de reglas configuradas**
- Solo usa fuentes autorizadas configuradas
- Muestra estadísticas de conocimiento
- Cita fuentes específicas en cada respuesta
- Alerta si no hay información autorizada

#### **⚙️ Reglas IA** (`/ia-reglas`) - **NUEVO**

- **Configuración del comportamiento de la IA**
- Reglas categorizadas por tipo y prioridad
- Sistema de reglas predefinidas
- Gestión CRUD: crear, editar, activar/desactivar, eliminar
- **Categorías**: Identidad 🏢, Comportamiento 🤖, Restricciones 🚫, Contacto 📞, Productos 🏗️, General ⚙️
- **Prioridades**: Alta (roja), Media (amarilla), Baja (verde)

### **📋 Gestión de Conocimiento:**

#### **💡 Conocimiento IA** (`/conocimiento-ia`)

**Sistema Organizado por Secciones:**

**🏢 Dominios Principales (Prioridad 1):**

- Web oficial de la empresa
- Páginas corporativas principales
- Información institucional
- **Extracción automática**: Web scraping con revisión manual

**🏭 Webs de Proveedores (Prioridad 3):**

- Documentación técnica de proveedores autorizados
- Catálogos oficiales verificados
- Especificaciones de productos
- **Cita obligatoria**: "Según [Proveedor]"

**📰 Webs y Blogs Secundarios (Prioridad 4):**

- Información complementaria del sector
- Artículos de referencia
- Blogs especializados
- **Uso condicionado**: Solo si no hay conflicto con prioridades superiores

**📁 PDFs y Catálogos (Prioridad 2):**

- Documentos técnicos internos
- Catálogos de productos
- Manuales de procedimientos
- **Escaneado automático**: OCR con revisión post-procesamiento

### **🔄 Flujo de Configuración del Conocimiento:**

#### **Método 1: Extracción Automática (RECOMENDADO)**

1. **Seleccionar sección** según tipo de contenido
2. **Clic "Extraer desde URL"**
3. **Configurar extracción**:
   - URL de la página
   - Dominio autorizado
   - Prioridad automática según sección
4. **Extraer contenido** con web scraping
5. **REVISAR Y EDITAR** contenido extraído:
   - Eliminar contenido irrelevante
   - Verificar información correcta
   - Editar para mejorar claridad
6. **Aprobar y guardar** tras revisión

#### **Método 2: Subida Manual**

1. **Seleccionar sección** apropiada
2. **Copiar contenido** de fuente original
3. **Pegar y configurar** título y metadatos
4. **Asignar categoría** específica
5. **Guardar** con prioridad automática

#### **Gestión Post-Configuración:**

- **Activar/desactivar** fuentes específicas
- **Editar contenido** de fuentes existentes
- **Monitorear conflictos** entre prioridades
- **Estadísticas de uso** por sección

### **📱 Comunicación y Respuestas:**

#### **Formato de Respuesta Obligatorio:**

```
[Respuesta basada únicamente en fuentes autorizadas]

**Fuentes consultadas:**
• Según [Nombre Fuente]: [Información específica]
• Según [Proveedor X]: [Información técnica]

*Esta información proviene exclusivamente de nuestras fuentes autorizadas.*
```

#### **Restricciones de Comunicación:**

- **WhatsApp**: Respeta ventanas 24h + plantillas aprobadas
- **Email**: Sin restricciones, mensajes completos
- **Push/Web**: Notificaciones inmediatas
- **Control total**: Solo información verificada y autorizada

### **🛡️ Validaciones y Seguridad:**

#### **Verificaciones Automáticas:**

```javascript
// Antes de cada respuesta de IA
async function validarRespuestaIA(pregunta, respuesta) {
  // 1. Verificar que solo se usaron fuentes autorizadas
  const fuentesUsadas = extraerFuentesDeLaRespuesta(respuesta);
  const fuentesValidas = await validarFuentesAutorizadas(fuentesUsadas);

  // 2. Verificar que se citaron las fuentes
  const tieneCitas = verificarCitasEnRespuesta(respuesta);

  // 3. Verificar prioridades respetadas
  const prioridadesCorrectas = verificarOrdenPrioridades(fuentesUsadas);

  return {
    esValida: fuentesValidas && tieneCitas && prioridadesCorrectas,
    errores: obtenerErroresValidacion(),
  };
}
```

#### **Estados del Sistema:**

- ✅ **Con Conocimiento**: Fuentes configuradas, IA operativa
- ⚠️ **Sin Fuentes**: No hay fuentes, IA informa que necesita configuración
- ❌ **Error**: Problemas técnicos, IA no responde hasta solución

---

## 🕐 **SISTEMA DE VERIFICACIÓN AUTOMÁTICA**

### **📅 Procesamiento Diario:**

```javascript
// Cron job diario - VERIFICACIÓN OBLIGATORIA
async function procesarMensajesDiarios() {
  // 1. FILTRAR solo presupuestos activos
  const presupuestosActivos = await getPresupuestosActivos();

  // 2. VERIFICAR estado de cada uno ANTES de enviar
  for (const presupuesto of presupuestosActivos) {
    const estado = await verificarEstadoPresupuesto(presupuesto.id);
    if (estado.puedeRecibirMensajes) {
      await procesarOfertas(presupuesto);
    }
  }

  // 3. Los FINALIZADOS ni siquiera se consultan
}
```

### **🛡️ Capas de Protección:**

1. **Filtrado en origen**: Solo consultar estados activos
2. **Validación en middleware**: Doble verificación
3. **Logs de seguridad**: Registrar intentos bloqueados

### **⚡ Ofertas de Reactivación:**

- Solo para CADUCADOS hasta 30 días
- Descuentos escalonados según tiempo caducado
- Máximo 1 mensaje cada 7 días
- Auto-limpieza cuando se reactiva

---

## 🎨 **DIRECTRICES DE UX/UI**

### **Principios de Diseño:**

- **Simplicidad**: Máximo 3 opciones por pantalla
- **Claridad**: Mensajes específicos y directos
- **Transparencia**: No ocultar información al cliente
- **Progresión**: Guiar paso a paso sin manipular
- **Respeto**: No molestar a presupuestos finalizados

### **Experiencia del Cliente:**

#### **🟢 Sección: "Oferta Activa"**

- Solo UNA oferta visible (la de mayor beneficio)
- Precio original tachado + precio con descuento
- Countdown en tiempo real si aplica

#### **💡 Sección: "Mejora tu Descuento"**

- Mensaje dinámico de incentivo
- Máximo 2 opciones de mejora
- Botones de acción claros

### **Componentes Catalyst:**

- Usar componentes de `/components/catalyst/`
- Mantener consistencia visual
- Aplicar estilos Tailwind

---

## 📊 **GESTIÓN DE DATOS**

### **Archivos de Datos:**

- `presupuestos.json`: Datos principales con estados
- `descuentos.json`: Reglas de descuentos y ofertas
- `productos.json`: Catálogo de productos
- `ia-knowledge/`: Documentación para IA

### **Tipos TypeScript Críticos:**

```typescript
type EstadoPresupuesto =
  | "BORRADOR"
  | "ENVIADO"
  | "EN_NEGOCIACION"
  | "REVISION"
  | "CADUCADO"
  | "APROBADO"
  | "CONTRATADO"
  | "FINALIZADO"
  | "FACTURADO"
  | "CANCELADO"
  | "RECHAZADO";

type TipoDescuento =
  | "porcentaje"
  | "fijo"
  | "urgencia_temporal"
  | "pack"
  | "regla_opciones";

type OperadorLogico = "AND" | "OR";
```

### **APIs Críticas:**

- `/api/presupuestos`: Gestión con verificación de estados
- `/api/descuentos`: Evaluación de reglas
- `/api/comunicacion`: Sistema híbrido
- `/api/ai-test`: Chat IA con fuentes autorizadas y reglas configuradas
- `/api/ia-reglas`: CRUD de reglas de comportamiento de la IA
- `/api/conocimiento`: Gestión de fuentes y prioridades IA

---

## 🔗 **SISTEMA DE ETIQUETAS Y ACCIONES**

### **Etiquetas Predefinidas:**

```
🆕 Nuevo Lead, 🔥 Interés Alto, 💰 Sensible al Precio,
⏰ Urgente, 🤔 Indeciso, 📞 Requiere Llamada,
💬 Consulta Técnica, 🎯 Cliente Potencial,
⭐ VIP, 🔄 Recurrente, 📧 Email Pendiente, ❌ Perdido
```

### **Sistema de Acciones:**

- **Manuales**: Añadidas por admin
- **Automáticas**: Basadas en eventos del cliente
- **IA Proactiva**: Sugerencias automáticas
- **Tracking completo**: Historial de todas las acciones

### **Comunicación Híbrida:**

- **WhatsApp Business API**: Con limitaciones 24h
- **CRM interno**: Tickets y seguimiento
- **Email automático**: Sin restricciones
- **Notificaciones push**: Tiempo real

---

## 🎯 **SISTEMA DE VALORACIÓN DE INTERÉS DEL CLIENTE**

### **📊 Niveles de Interés (Puntuación Manual por Admin):**

#### **🔥 INTERÉS MUY ALTO (90-100 puntos)**

- Cliente muy motivado, decisión próxima
- Comunicación diaria permitida
- Ofertas premium y personalizadas
- Prioridad máxima en seguimiento

#### **🟠 INTERÉS ALTO (70-89 puntos)**

- Cliente interesado, evaluando opciones
- Comunicación cada 2-3 días
- Ofertas estándar + incentivos especiales
- Seguimiento proactivo

#### **🟡 INTERÉS MEDIO (50-69 puntos)**

- Cliente comparando, no urgente
- Comunicación semanal
- Ofertas estándar
- Seguimiento normal

#### **🔵 INTERÉS BAJO (30-49 puntos)**

- Cliente explorando, sin prisa
- Comunicación quincenal
- Solo ofertas muy atractivas
- Seguimiento mínimo

#### **⚫ SIN INTERÉS (0-29 puntos)**

- Cliente poco motivado
- Comunicación mensual máximo
- Solo ofertas excepcionales
- Seguimiento esporádico

### **🎯 Factores de Valoración Específicos:**

#### **💰 Sensibilidad al Precio:**

```
- MUY SENSIBLE (0-10 pts): "Solo compra por precio bajo"
- SENSIBLE (20-30 pts): "Considera precio importante"
- EQUILIBRADO (40-60 pts): "Valora precio/calidad"
- CALIDAD PREMIUM (70-80 pts): "Prioriza calidad sobre precio"
- PRECIO NO IMPORTA (90-100 pts): "Budget alto, quiere lo mejor"
```

#### **🔧 Interés en el Producto:**

```
- EXPLORANDO (0-20 pts): "Solo mirando opciones"
- INFORMÁNDOSE (30-50 pts): "Recopilando información"
- COMPARANDO (60-70 pts): "Evaluando proveedores"
- DECIDIDO (80-90 pts): "Quiere nuestro producto"
- CONVENCIDO (95-100 pts): "Nuestro producto es perfecto"
```

#### **⏰ Urgencia de Compra:**

```
- SIN PRISA (0-20 pts): "Algún día, sin fechas"
- PLANIFICANDO (30-50 pts): "En 6-12 meses"
- EVALUANDO (60-70 pts): "En 2-6 meses"
- PRÓXIMO (80-90 pts): "En las próximas semanas"
- URGENTE (95-100 pts): "Necesita comprar YA"
```

#### **🤝 Relación con Nosotros:**

```
- DESCONFIADO (0-20 pts): "Dudas sobre la empresa"
- NEUTRO (30-50 pts): "Sin opinión formada"
- POSITIVO (60-70 pts): "Buena impresión inicial"
- CONFIADO (80-90 pts): "Confía en nosotros"
- FIDELIZADO (95-100 pts): "Quiere trabajar con nosotros"
```

#### **🏆 Competencia:**

```
- MUCHAS OPCIONES (0-20 pts): "Evaluando 5+ proveedores"
- VARIAS OPCIONES (30-50 pts): "Comparando 3-4 proveedores"
- POCAS OPCIONES (60-70 pts): "Entre 2-3 opciones"
- FINALISTA (80-90 pts): "Somos su opción favorita"
- EXCLUSIVO (95-100 pts): "Solo nos considera a nosotros"
```

### **🤖 Integración con Sistema de IA:**

#### **Personalización de Comunicaciones:**

```javascript
function calcularEstrategiaComunicacion(cliente) {
  const puntuacionTotal = cliente.valoracionInteres.puntuacionTotal;
  const factores = cliente.valoracionInteres.factores;

  if (puntuacionTotal >= 90) {
    return {
      frecuencia: "diaria",
      tono: "urgente y premium",
      ofertas: "personalizadas máximo nivel",
      canal: ["whatsapp", "llamada", "email"],
      prioridad: "maxima",
    };
  } else if (puntuacionTotal >= 70) {
    return {
      frecuencia: "2-3 días",
      tono: "proactivo y profesional",
      ofertas: "estándar + incentivos",
      canal: ["whatsapp", "email"],
      prioridad: "alta",
    };
  }
  // ... más niveles
}
```

#### **Mensajes Adaptativos según Perfil:**

```javascript
// Ejemplo: Cliente sensible al precio + interés alto
if (factores.sensibilidadPrecio <= 30 && puntuacionTotal >= 70) {
  mensaje =
    "¡Oferta especial! Hemos conseguido un descuento exclusivo que se adapta a tu presupuesto...";
}

// Ejemplo: Cliente premium + urgente
if (factores.sensibilidadPrecio >= 80 && factores.urgencia >= 80) {
  mensaje =
    "Tenemos disponibilidad inmediata para nuestro producto premium. ¿Podemos programar instalación?";
}
```

### **📊 Implementación en Tipos TypeScript:**

```typescript
type FactorInteres = {
  sensibilidadPrecio: number; // 0-100
  interesProducto: number; // 0-100
  urgenciaCompra: number; // 0-100
  relacionNosotros: number; // 0-100
  competencia: number; // 0-100
};

type ValoracionInteres = {
  puntuacionTotal: number; // Promedio de factores
  factores: FactorInteres;
  notas: string; // Observaciones del admin
  fechaActualizacion: Date;
  actualizadoPor: string; // ID del admin
};

type EstadoCliente = EstadoPresupuesto & {
  valoracionInteres?: ValoracionInteres;
  historialValoraciones: ValoracionInteres[];
};
```

### **🎛️ Panel de Valoración (Admin):**

```
┌─ VALORACIÓN DE INTERÉS - Juan López ──────────┐
│                                               │
│ 💰 SENSIBILIDAD AL PRECIO                     │
│ ○ Muy Sensible (0-10)  ○ Sensible (20-30)    │
│ ○ Equilibrado (40-60)  ● Premium (70-80)     │
│ ○ Precio no importa (90-100)                 │
│                                               │
│ 🔧 INTERÉS EN PRODUCTO                        │
│ ○ Explorando  ○ Informándose  ● Comparando   │
│ ○ Decidido    ○ Convencido                   │
│                                               │
│ ⏰ URGENCIA DE COMPRA                         │
│ ○ Sin prisa   ○ Planificando  ○ Evaluando    │
│ ● Próximo     ○ Urgente                      │
│                                               │
│ 🤝 RELACIÓN CON NOSOTROS                      │
│ ○ Desconfiado ○ Neutro    ○ Positivo         │
│ ● Confiado    ○ Fidelizado                   │
│                                               │
│ 🏆 COMPETENCIA                                │
│ ○ Muchas opciones  ● Varias opciones         │
│ ○ Pocas opciones   ○ Finalista  ○ Exclusivo  │
│                                               │
│ 📝 NOTAS ADICIONALES                          │
│ [Cliente interesado en calidad premium,      │
│  tiene presupuesto, quiere instalar en 2-3   │
│  meses, está comparando con 2 competidores]   │
│                                               │
│ 🎯 PUNTUACIÓN TOTAL: 78/100 (INTERÉS ALTO)   │
│                                               │
│ [Guardar Valoración] [Ver Historial]         │
└───────────────────────────────────────────────┘
```

### **🔄 Impacto en Sistema Automático:**

#### **Frecuencia de Mensajes IA:**

- **Interés Muy Alto**: Mensajes diarios permitidos
- **Interés Alto**: Cada 2-3 días
- **Interés Medio**: Semanal
- **Interés Bajo**: Quincenal
- **Sin Interés**: Mensual máximo

#### **Tipo de Ofertas:**

- **Premium (90-100)**: Ofertas exclusivas personalizadas
- **Alto (70-89)**: Ofertas estándar + incentivos especiales
- **Medio (50-69)**: Ofertas estándar
- **Bajo (30-49)**: Solo ofertas muy atractivas
- **Mínimo (0-29)**: Solo ofertas excepcionales

#### **Canales de Comunicación:**

```javascript
const canalesPorInteres = {
  muyAlto: ["whatsapp", "llamada", "email", "push"],
  alto: ["whatsapp", "email", "push"],
  medio: ["email", "push"],
  bajo: ["email"],
  minimo: ["email_mensual"],
};
```

### **📈 Evolución de la Valoración:**

#### **Triggers de Actualización:**

- Admin actualiza manualmente tras conversación
- Sistema sugiere revisión tras 30 días sin contacto
- Cambios automáticos por comportamiento (ej: cliente acepta presupuesto = +20 puntos)
- Historial completo de cambios con fechas y motivos

### **🎯 Integración con Estados de Presupuesto:**

#### **Estados Activos + Valoración:**

```javascript
function procesarMensajePersonalizado(presupuesto) {
  // 1. Verificar estado activo (regla existente)
  if (!esPresupuestoActivo(presupuesto)) return false;

  // 2. Aplicar valoración de interés
  const estrategia = calcularEstrategiaComunicacion(presupuesto.cliente);

  // 3. Personalizar mensaje según perfil
  const mensaje = generarMensajePersonalizado(presupuesto, estrategia);

  // 4. Respetar frecuencia según interés
  if (puedeEnviarSegunFrecuencia(presupuesto.cliente, estrategia.frecuencia)) {
    await enviarMensaje(mensaje, estrategia.canal);
  }
}
```

---

## 🛠️ **DESARROLLO Y MANTENIMIENTO**

### **Commits:**

- Usar prefijos: `feat:`, `fix:`, `refactor:`, `ai:`, `rules:`
- Mensajes descriptivos en español
- Commits atómicos

### **Testing Crítico:**

- Verificar filtrado de estados finalizados
- Probar reglas de descuentos AND/OR
- Validar sistema de verificación diaria
- Testear integración IA + WhatsApp

### **Errores Críticos a Evitar:**

#### **🚫 Sistema General:**

- **NUNCA** procesar presupuestos APROBADOS/CANCELADOS
- **NUNCA** enviar mensajes a estados finalizados
- **NUNCA** romper la regla universal de descuentos
- **NUNCA** mostrar más de 3 ofertas simultáneas
- **NUNCA** violar las limitaciones de WhatsApp 24h

#### **🚫 Sistema de IA:**

- **NUNCA** permitir que la IA use conocimiento no autorizado
- **NUNCA** omitir la citación de fuentes en respuestas de IA
- **NUNCA** ignorar las prioridades configuradas entre fuentes
- **NUNCA** permitir respuestas de IA sin validar fuentes
- **NUNCA** agregar fuentes sin asignar prioridad correcta
- **NUNCA** activar fuentes de proveedores con prioridad máxima

---

## 📋 **CHECKLIST ANTES DE CUALQUIER CAMBIO**

### **✅ Verificación Estados:**

- [ ] ¿Respeta la exclusión de estados finalizados?
- [ ] ¿Verifica estado antes de cualquier acción automática?
- [ ] ¿Maneja correctamente los CADUCADOS?
- [ ] ¿Actualiza estados automáticamente cuando corresponde?

### **✅ Verificación Sistema de Ofertas:**

- [ ] ¿Respeta máximo 3 ofertas mostradas?
- [ ] ¿Aplica la regla universal de mayor beneficio?
- [ ] ¿Evalúa reglas AND/OR correctamente?
- [ ] ¿Genera mensajes dinámicos apropiados?

### **✅ Verificación IA:**

- [ ] ¿Usa solo documentación autorizada?
- [ ] ¿Respeta prioridades de fuentes?
- [ ] ¿Cita fuentes correctamente?
- [ ] ¿Funciona dentro de limitaciones WhatsApp?

### **✅ Verificación General:**

- [ ] ¿Mantiene tipos TypeScript correctos?
- [ ] ¿Sigue convenciones de nomenclatura?
- [ ] ¿Integra con sistemas existentes?
- [ ] ¿Mantiene logs de actividad?

---

## 🎯 **OBJETIVOS DEL PROYECTO**

### **Funcionalidad Principal:**

Sistema inteligente de presupuestos con:

- Descuentos automáticos basados en reglas
- IA proactiva con conocimiento curado
- Comunicación híbrida WhatsApp + CRM
- Gestión automática de estados y verificaciones
- Ofertas de reactivación para caducados

### **KPIs del Sistema:**

- **Conversión**: % de presupuestos ENVIADOS → APROBADOS
- **Reactivación**: % de CADUCADOS que se reactivan
- **Eficiencia IA**: % de consultas resueltas automáticamente
- **Cumplimiento**: 0% mensajes a estados finalizados

---

## 🚨 **ERRORES TÉCNICOS CONOCIDOS**

### **Error Crítico Actual:**

- `DescuentosPresupuestoForm` faltante en línea 29 de `PresupuestoForm.tsx`
- Puerto 3000 ocupado (EADDRINUSE)
- Build manifests faltantes

### **Soluciones Pendientes:**

1. Crear `DescuentosPresupuestoForm.tsx` o remover import
2. Liberar puerto 3000 o usar alternativo
3. Regenerar build manifests con `rm -rf .next && npm run build`

---

## 📞 **COMUNICACIÓN**

- **Idioma**: Español en toda la documentación
- **Estilo**: Profesional pero cercano
- **Emojis**: Usar para claridad visual
- **Explicaciones**: Completas pero concisas
- **Transparencia**: Siempre citar fuentes en IA

---

## 🤖 **CHECKLIST ESPECÍFICO DEL SISTEMA DE IA**

### **✅ Antes de Agregar Fuentes de Conocimiento:**

- [ ] ¿Es una fuente oficial autorizada?
- [ ] ¿Se ha asignado la prioridad correcta (1-4)?
- [ ] ¿Se ha categorizado apropiadamente?
- [ ] ¿El contenido está completo y actualizado?
- [ ] ¿Se ha verificado que no contradice fuentes de mayor prioridad?

### **✅ Antes de Activar una Fuente:**

- [ ] ¿El contenido es verificado y confiable?
- [ ] ¿La prioridad es apropiada para el tipo de fuente?
- [ ] ¿No genera conflictos con información existente?
- [ ] ¿Está correctamente categorizada?

### **✅ Verificación de Respuestas de IA:**

- [ ] ¿La IA citó las fuentes específicas consultadas?
- [ ] ¿Solo usó información de fuentes autorizadas activas?
- [ ] ¿Respetó las prioridades configuradas?
- [ ] ¿Informó si no tenía información autorizada?
- [ ] ¿El formato de respuesta incluye sección de fuentes?

### **🚫 Errores Críticos del Sistema de IA:**

- **NUNCA** permitir que la IA use conocimiento no autorizado
- **NUNCA** omitir la citación de fuentes en respuestas de IA
- **NUNCA** ignorar las prioridades configuradas entre fuentes
- **NUNCA** permitir respuestas de IA sin validar fuentes
- **NUNCA** agregar fuentes sin asignar prioridad correcta
- **NUNCA** activar fuentes de proveedores con prioridad máxima

### **📊 Monitoreo del Sistema de IA:**

- [ ] Verificar estadísticas de uso del conocimiento
- [ ] Revisar fuentes inactivas o desactualizadas
- [ ] Monitorear conflictos entre fuentes de diferentes prioridades
- [ ] Validar que las respuestas mantienen calidad y precisión
- [ ] Comprobar que se respetan las restricciones de conocimiento

**🔄 ACTUALIZADO:** Diciembre 2024 - Sistema inteligente completo con IA entrenada con fuentes autorizadas, sistema de prioridades, verificaciones automáticas y gestión de estados.

**⚠️ IMPORTANTE:** Este archivo es la BIBLIA del proyecto. SIEMPRE consultarlo antes de realizar cambios.

**🤖 NUEVO:** Sistema de IA con conocimiento controlado y prioridades implementado - Ver secciones específicas de IA para configuración y uso.
