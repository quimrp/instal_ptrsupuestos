# 📊 Guía para Analizar Logs de Consultas Web

## **1. Tipos de Logs del Sistema**

### **🔍 Logs de Búsqueda IA**

```
🔍 Búsqueda IA: "precio mosquitera verde 100 x 120"
📊 Total fuentes: 45, Activas: 42
📋 Fuentes activas por prioridad: {1: 5, 2: 8, 3: 15, 4: 14}
```

**Qué analizar:**

- **Query del usuario**: La consulta exacta realizada
- **Fuentes totales vs activas**: Disponibilidad del sistema
- **Distribución por prioridades**: Balance de fuentes de información

### **💰 Logs de Detección de Precios**

```
💰 Consulta precios detectada: "precio mosquitera verde 100 X ..." vs "Página principal > Ventanas de..."
    - Relevancia calculada: 1.00 (base: 1.00, extra: 1.15)
    - Coincidencias: [precio, mosquitera, verde, 100, 100, 📏 MEDIDAS_CON_TABLAS, 💰 CONSULTA_PRECIOS, 📐 MEDIDAS_ESPECÍFICAS]
    - Es catálogo: false, Tiene tablas: true, Tiene precios: true
```

**Métricas importantes:**

- **Relevancia**: 0.0-1.0 (>0.3 se considera relevante)
- **Coincidencias**: Palabras clave que coinciden
- **Tipos de contenido**: catálogo, tablas, precios

### **🎯 Logs de Resultados Finales**

```
🎯 Resultados relevantes (>0.3): 53
✅ Resultados finales enviados a IA: 4
  1. Instal Tancaments (https://test.instaltancaments.com/) (P1, R1.00)
  2. CATÁLOGO (Catálogo Mosquiteras EPID 2023_230118_170158.pdf) (P2, R1.00, epid)
```

**Análisis:**

- **Filtrado**: De 53 relevantes a 4 finales (eficiencia)
- **Prioridades**: P1=Máxima, P2=Alta, P3=Media, P4=Baja
- **Proveedores**: Identificación de fuentes específicas

### **📱 Logs de API Calls**

```
POST /api/ai-test 200 in 4126ms
GET /api/conocimiento 200 in 5903ms
```

## **2. Indicadores de Rendimiento**

### **⚡ Tiempos de Respuesta**

- **< 2000ms**: Excelente
- **2000-5000ms**: Bueno
- **> 5000ms**: Requiere optimización

### **🎯 Ratio de Relevancia**

- **>0.8**: Muy relevante
- **0.5-0.8**: Moderadamente relevante
- **0.3-0.5**: Poco relevante
- **<0.3**: Irrelevante (filtrado)

### **📊 Efectividad del Sistema**

```
🎯 Resultados relevantes (>0.3): 53
✅ Resultados finales enviados a IA: 4
```

**Ratio de filtrado**: 4/53 = 7.5% (solo lo más relevante)

## **3. Señales de Problemas**

### **❌ Errores Comunes**

```
❌ Error consultando precio: TypeError: Cannot read properties of undefined
```

### **⚠️ Señales de Alerta**

- Muchos resultados con baja relevancia (<0.5)
- Tiempos de respuesta >10s
- Errores de parsing en PDFs
- Ausencia de fuentes P1 y P2

### **🚨 Problemas Críticos**

- `precioEstructurado: false` cuando debería encontrar precio
- CSV vacío o no accesible
- Conflicto entre precio estructurado vs PDF

## **4. Cómo Interpretar una Consulta Completa**

### **Ejemplo: "precio mosquitera verde 100 x 120"**

**1. Detección de Parámetros:**

```
🔍 Consultando precio: {
  modelo: 'mosquitera',
  ancho_cm: 100,
  alto_cm: 120,
  acabado: 'ESTANDAR',
  tipo: 'enrollable'
}
```

**2. Búsqueda en Fuentes:**

- 53 fuentes encontraron coincidencias
- Relevancia media: 0.85
- Tipos: catálogos (P2), webs oficiales (P1), proveedores (P3)

**3. Resultado Final:**

```
✅ Resultados finales enviados a IA: 4
```

- Priorización por relevancia y autoridad
- Balance entre fuentes oficiales y catálogos

## **5. Comandos para Monitoreo**

### **Ver logs en tiempo real:**

```bash
npm run dev | grep -E "🔍|💰|🎯|✅|❌"
```

### **Filtrar solo errores:**

```bash
npm run dev | grep "❌"
```

### **Analizar tiempos de respuesta:**

```bash
npm run dev | grep -E "POST.*ms|GET.*ms"
```

### **Monitorear consultas de precios:**

```bash
npm run dev | grep "🔍 Consultando precio"
```

## **6. Optimizaciones Basadas en Logs**

### **Si ves muchos logs como estos:**

```
🎯 Resultados relevantes (>0.3): 2
✅ Resultados finales enviados a IA: 2
```

**Problema**: Pocas fuentes relevantes
**Solución**: Agregar más contenido o mejorar indexación

### **Si ves:**

```
POST /api/ai-test 200 in 15000ms
```

**Problema**: Respuesta lenta
**Solución**: Optimizar consultas o caché

### **Si ves:**

```
precioEstructurado: false
```

**Problema**: No encuentra precios en CSV/JSON
**Solución**: Verificar datos estructurados

## **7. Dashboard de Métricas**

Para crear un dashboard automático:

```javascript
// Extractor de métricas de logs
const extraerMetricas = (logs) => ({
  tiempoPromedio: calcularTiempoPromedio(logs),
  relevanciaMedia: calcularRelevanciaMedia(logs),
  fuentesUsadas: contarFuentesPorPrioridad(logs),
  errores: contarErrores(logs),
  consultas: contarConsultas(logs),
});
```
