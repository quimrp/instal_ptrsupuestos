# 🧠 MEMORIA DEL PROYECTO - CONTEXTO ACTUAL

## 📊 **ESTADO ACTUAL DEL PROYECTO**

### **🚨 PROBLEMAS CONOCIDOS:**

1. **Error Crítico**: `DescuentosPresupuestoForm` no existe pero se importa en `PresupuestoForm.tsx:29`
2. **Puerto Ocupado**: Error EADDRINUSE en puerto 3000
3. **Build Errors**: Archivos manifest faltantes

### **✅ SISTEMAS IMPLEMENTADOS:**

1. **Gestión de Etiquetas y Acciones**: Componente `GestionEtiquetasAcciones.tsx` funcional
2. **12 Tipos de Etiquetas**: Desde 🆕 Nuevo Lead hasta ❌ Perdido
3. **6 Tipos de Acciones**: Email, WhatsApp, Descuentos, etc.
4. **API de Acciones**: Endpoints funcionando correctamente
5. **Sistema de Sidebar**: Navegación completa implementada

---

## 🎯 **VISIÓN DEL SISTEMA DE OFERTAS**

### **Diseño Final Acordado:**

- **Ofertas Activas**: Mostrar descuentos que se están aplicando ahora
- **Mensaje de Incentivo**: UNA sugerencia para la próxima mejor oferta
- **Máximo 3 ofertas**: Para evitar saturar al cliente
- **Transparencia total**: Cliente ve todas sus opciones
- **Sin manipulación**: No ocultar información progresivamente

### **Ejemplo de UX Final:**

```
🟢 OFERTA ACTIVA
"Ventana Cocina: 5% descuento aplicado"

💡 MEJORA TU DESCUENTO
"Añade Ventana Baño y tendrás un 10% de descuento total"
[Activar Ventana Baño]
```

---

## 🔧 **ARQUITECTURA DE MENSAJES DINÁMICOS**

### **Componentes del Sistema:**

1. **Evaluador de Estado**: Analiza opciones actuales del cliente
2. **Motor de Reglas**: Evalúa qué ofertas son posibles
3. **Generador de Mensajes**: Crea texto personalizado
4. **Priorizador**: Selecciona la mejor oferta a mostrar

### **Lógica de Priorización:**

1. Menor esfuerzo requerido (menos cambios)
2. Mayor beneficio económico
3. Lógica comercial (qué conviene vender)

---

## 📋 **REGLAS DE NEGOCIO ESTABLECIDAS**

### **🔥 REGLA UNIVERSAL DE DESCUENTOS:**

> Solo se aplica el descuento de MAYOR PROVECHO para el cliente
>
> - Backend calcula todos los descuentos aplicables
> - Convierte todo a valor monetario
> - Aplica automáticamente el de mayor beneficio
> - No importa el tipo de descuento

### **Sistema de Urgencia Temporal:**

- **5 días antes**: 10% descuento (120 horas exactas)
- **2 días antes**: 15% descuento (48 horas exactas)
- **Cálculo exacto**: Diferencia en horas hasta caducidad
- **Un solo descuento**: El de mayor porcentaje

### **Comunicación Híbrida:**

- **WhatsApp**: Notificaciones automáticas (24h límite)
- **CRM Interno**: Tickets y comentarios registrados
- **Gestión centralizada**: Desde panel de administración

---

## 🎨 **DECISIONES DE UX TOMADAS**

### **Principios Establecidos:**

1. **Simplicidad**: Máximo 3 opciones por pantalla
2. **Honestidad**: No manipulación progresiva de información
3. **Claridad**: Mensajes específicos y directos
4. **Transparencia**: Mostrar todas las opciones desde el inicio

### **Rechazo a Manipulación:**

- ❌ NO mostrar ofertas progresivamente
- ❌ NO ocultar información para generar urgencia
- ❌ NO hacer que el cliente sienta engaño
- ✅ SÍ mostrar el panorama completo desde el inicio

---

## 📁 **ARCHIVOS CLAVE IDENTIFICADOS**

### **Frontend Principal:**

- `src/components/presupuestos/PresupuestoForm.tsx` (TIENE ERROR)
- `src/components/presupuestos/PresupuestoClienteView.tsx`
- `src/components/presupuestos/CaracteristicasSeleccionables.tsx`

### **Sistema de Descuentos:**

- `src/services/descuentosService.ts` (EXISTE)
- `src/types/descuentos.ts` (EXPANDIR)
- `src/data/descuentos.json` (DATOS)

### **APIs:**

- `src/app/api/presupuestos/route.ts`
- `src/app/api/descuentos/route.ts`

---

## 🔄 **PRÓXIMOS PASOS PLANIFICADOS**

### **1. Resolver Errores Críticos:**

- Crear `DescuentosPresupuestoForm` faltante
- Solucionar puerto ocupado
- Verificar build del proyecto

### **2. Implementar Sistema de Ofertas:**

- Expandir tipos en `descuentos.ts`
- Crear funciones de evaluación de reglas
- Implementar generador de mensajes dinámicos
- Integrar con componentes de presupuesto

### **3. Sistema de Reglas AND/OR:**

- Definir estructura de reglas
- Crear interfaz de configuración
- Implementar evaluador de condiciones
- Testing completo

---

## 💭 **CONVERSACIONES IMPORTANTES**

### **Evolución del Concepto:**

1. **Inicio**: Sistema separado de tipos y reglas de descuento
2. **Desarrollo**: Sistema unificado de ofertas
3. **Refinamiento**: Máximo 3 ofertas + mensaje de incentivo
4. **Final**: Transparencia total con UX simplificada

### **Decisiones Clave Tomadas:**

- Priorizar honestidad comercial sobre manipulación
- Limitar a 3 ofertas máximo para claridad
- Integración bidireccional Opciones ↔ Ofertas
- Mensajes dinámicos personalizados según estado

---

## 🎯 **OBJETIVOS INMEDIATOS**

### **Técnicos:**

1. Resolver error `DescuentosPresupuestoForm`
2. Implementar generador de mensajes
3. Crear sistema de evaluación de reglas
4. Testing de integración

### **Funcionales:**

1. UX transparente y clara
2. Sistema de ofertas dinámico
3. Reglas AND/OR operativas
4. Dashboard de gestión completo

---

**📅 ÚLTIMA ACTUALIZACIÓN**: Conversación actual - Sistema de directrices establecido
**🔄 ESTADO**: Definición completa, pendiente implementación técnica
