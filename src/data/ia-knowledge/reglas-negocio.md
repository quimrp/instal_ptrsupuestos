# REGLAS DE NEGOCIO - SISTEMA DE PRESUPUESTOS

## 🏷️ ESTADOS DE PRESUPUESTOS

### Estados Activos (Flujo completo)

- BORRADOR: Recién creado, sin enviar
- ENVIADO: Enviado al cliente, pendiente respuesta
- EN_NEGOCIACION: Cliente interesado, ajustando detalles
- REVISION: Cliente pidió modificaciones

**Comportamiento**: Reciben TODAS las funcionalidades

### Estados Reactivables (Solo ofertas especiales)

- CADUCADO: Ofertas de reactivación hasta 30 días

**Comportamiento**: Solo ofertas de reactivación con descuentos escalonados

### Estados Finalizados (Exclusión total)

- APROBADO, CONTRATADO, FINALIZADO, FACTURADO, CANCELADO, RECHAZADO

**Comportamiento**: El sistema los IGNORA COMPLETAMENTE

## 💰 SISTEMA DE DESCUENTOS

### Regla Universal

Solo se aplica el descuento de MAYOR PROVECHO para el cliente.
El backend calcula todos y aplica el de mayor beneficio económico.

### Tipos de Descuentos

1. **Urgencia Temporal**: 5 días antes (10%), 2 días antes (15%)
2. **Porcentaje**: % fijo sobre total
3. **Fijo**: Cantidad fija en euros
4. **Pack**: Descuentos personalizados por combinaciones
5. **Reglas de Opciones**: Basado en opciones con operadores AND/OR

## 🎯 VALORACIÓN DE INTERÉS DEL CLIENTE

### Niveles de Interés

- MUY ALTO (90-100): Comunicación diaria, ofertas premium
- ALTO (70-89): Cada 2-3 días, ofertas estándar + incentivos
- MEDIO (50-69): Semanal, ofertas estándar
- BAJO (30-49): Quincenal, solo ofertas atractivas
- SIN INTERÉS (0-29): Mensual, solo ofertas excepcionales

## 📱 COMUNICACIÓN HÍBRIDA

### WhatsApp Business API

- Respeta limitaciones de 24h
- Solo plantillas aprobadas
- Activación de ventana con contenido de valor

### CRM Interno

- Tickets y seguimiento
- Sin restricciones
- Historial completo

## 🤖 AUTOMATIZACIÓN

### Procesamiento Diario

1. Filtrar solo presupuestos activos
2. Verificar estado antes de cualquier acción
3. Los finalizados ni siquiera se consultan
4. Aplicar valoración de interés para personalizar

### Ofertas de Reactivación

- Solo para CADUCADOS hasta 30 días
- Descuentos escalonados según tiempo
- Máximo 1 mensaje cada 7 días
