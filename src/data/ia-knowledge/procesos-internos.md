# PROCESOS INTERNOS - FLUJO DE TRABAJO

## 📋 PROCESO DE PRESUPUESTACIÓN

### 1. Captación de Lead

- Cliente solicita información vía web/teléfono
- Se crea presupuesto en estado BORRADOR
- Se asigna valoración inicial de interés

### 2. Visita Técnica

- Mediciones precisas en domicilio
- Evaluación de necesidades específicas
- Toma de fotos y notas técnicas
- Actualización de presupuesto con datos reales

### 3. Creación de Presupuesto

- Selección de productos según necesidades
- Configuración de opciones personalizables
- Cálculo automático de descuentos aplicables
- Estado cambia a ENVIADO

### 4. Seguimiento Cliente

- Comunicación según valoración de interés
- Ofertas automáticas según reglas configuradas
- Sistema híbrido WhatsApp + CRM interno
- Máximo 3 ofertas simultáneas

### 5. Negociación

- Estado EN_NEGOCIACION
- Modificaciones en tiempo real
- Recálculo automático de precios
- Chat integrado para consultas

### 6. Cierre

- Estado APROBADO al aceptar cliente
- Generación automática de contrato
- Calendario de trabajo
- Pago inicial

## 🔄 GESTIÓN DE ESTADOS

### Transiciones Automáticas

- BORRADOR → ENVIADO (al enviar por primera vez)
- ENVIADO → CADUCADO (tras 30 días sin respuesta)
- CADUCADO → ENVIADO (si cliente reactiva)
- EN_NEGOCIACION → APROBADO (al aceptar cliente)

### Transiciones Manuales

- Cualquier estado → CANCELADO (decisión admin)
- APROBADO → CONTRATADO (firma contrato)
- CONTRATADO → FINALIZADO (trabajo completado)
- FINALIZADO → FACTURADO (pago completado)

## 🤖 AUTOMATIZACIÓN INTELIGENTE

### Sistema de Mensajes IA

- Evaluación diaria de presupuestos activos
- Mensajes personalizados según perfil cliente
- Respeto absoluto a limitaciones WhatsApp
- Exclusión total de estados finalizados

### Ofertas Dinámicas

- Descuentos por urgencia temporal automáticos
- Ofertas de reactivación para caducados
- Sugerencias de mejora según opciones
- Máximo beneficio para el cliente siempre

### Gestión de Prioridades

- Clientes VIP reciben atención preferente
- Presupuestos urgentes se marcan automáticamente
- Sistema de tickets para seguimiento
- Dashboard de acciones pendientes

## 📊 MÉTRICAS Y REPORTING

### KPIs Principales

- Tasa de conversión ENVIADO → APROBADO
- Tiempo promedio de respuesta cliente
- Efectividad de ofertas de reactivación
- Satisfacción del cliente post-venta

### Reporting Automático

- Resumen diario de actividad
- Presupuestos próximos a caducar
- Clientes sin actividad reciente
- Análisis de rentabilidad por producto

## 🔒 CONTROL DE CALIDAD

### Verificaciones Automáticas

- Estado del presupuesto antes de cualquier acción
- Validación de descuentos aplicados
- Coherencia de datos entre sistemas
- Logs completos de todas las operaciones

### Auditoría

- Historial completo de cambios
- Quién, cuándo y qué se modificó
- Backup automático de datos críticos
- Restauración punto en tiempo específico
