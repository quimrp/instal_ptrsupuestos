
# 📤 WEBHOOK N8N - DATOS DE OFERTAS AL CLIENTE

## Configuración del Webhook

**URL del Webhook:** Se configura en `.env.local`
```bash
N8N_WEBHOOK_URL_OFERTAS_CLIENTE=https://tu-n8n.com/webhook/ofertas-cliente
```

## Datos que se envían (Payload JSON)

Cuando el **administrador aprueba** una oferta, se envía este payload a N8n:

```json
{
  "tipo": "oferta_aprobada_cliente",
  
  "presupuesto": {
    "id": "presup-12345",
    "clienteNombre": "María García Rodríguez",
    "clienteEmail": "maria.garcia@example.com",
    "total": 1150.00,
    "totalConDescuento": 977.50
  },
  
  "descuento": {
    "nombre": "Descuento Urgencia Crítica",
    "tipo": "porcentaje",
    "valor": 15,
    "descuentoCalculado": 172.50
  },
  
  "enlaces": {
    "aceptar": "http://localhost:3000/api/ofertas/respuesta?token=cliente-xyz&accion=aceptar",
    "rechazar": "http://localhost:3000/api/ofertas/respuesta?token=cliente-xyz&accion=rechazar",
    "noInteresa": "http://localhost:3000/api/ofertas/respuesta?token=cliente-xyz&accion=no_interesa"
  },
  
  "fechaAprobacion": "2025-10-24T19:30:00.000Z"
}
```

## Descripción de cada campo

### `tipo`
- Siempre: `"oferta_aprobada_cliente"`
- Indica que es una oferta aprobada por el admin para enviar al cliente

### `presupuesto`
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | string | ID único del presupuesto |
| `clienteNombre` | string | Nombre completo del cliente |
| `clienteEmail` | string | Email del cliente (AQUÍ ENVÍA EL EMAIL) |
| `total` | number | Total del presupuesto SIN descuento |
| `totalConDescuento` | number | Total CON descuento aplicado |

### `descuento`
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `nombre` | string | Nombre del descuento aplicado |
| `tipo` | string | `"porcentaje"` o `"fijo"` |
| `valor` | number | Valor del descuento (15 = 15% o 100 = 100€) |
| `descuentoCalculado` | number | Cantidad ahorrada en euros |

### `enlaces`
**Botones interactivos para el cliente:**

| Enlace | Descripción |
|--------|-------------|
| `aceptar` | El cliente acepta la oferta → Se aplica automáticamente |
| `rechazar` | El cliente rechaza la oferta → Se marca como rechazado |
| `noInteresa` | El cliente no está interesado → Se detienen las comunicaciones |

### `fechaAprobacion`
- Fecha ISO cuando el admin aprobó la oferta
- Útil para tracking y logs

---

## Flujo en N8n

```
1. N8n recibe el webhook
   ↓
2. N8n extrae los datos del payload
   ↓
3. N8n crea un email personalizado con:
   - Nombre del cliente
   - Total original y con descuento
   - Botones HTML con los enlaces
   ↓
4. N8n envía el email a clienteEmail
   ↓
5. Cliente hace clic en un botón
   ↓
6. El botón llama a /api/ofertas/respuesta
   ↓
7. La app actualiza el presupuesto automáticamente
```

---

## Ejemplo de Email que N8n debe crear

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Oferta Especial para ti</title>
</head>
<body>
  <h1>🎁 ¡Hola María García Rodríguez!</h1>
  
  <p>Tenemos una <strong>oferta especial</strong> para tu presupuesto:</p>
  
  <div style="background: #f0f9ff; padding: 20px; border-radius: 8px;">
    <p>✨ <strong>Descuento Urgencia Crítica</strong></p>
    <p>💰 Descuento: <strong>15%</strong></p>
    <p>💸 Ahorras: <strong>172.50 €</strong></p>
    <hr>
    <p style="text-decoration: line-through;">Total: 1,150.00 €</p>
    <p style="font-size: 24px; color: green;"><strong>Total con descuento: 977.50 €</strong></p>
  </div>
  
  <p>¿Quieres activar esta oferta?</p>
  
  <div style="text-align: center; margin: 30px 0;">
    <a href="{{enlaces.aceptar}}" style="background: green; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 10px;">
      ✅ Sí, activar oferta
    </a>
    
    <a href="{{enlaces.rechazar}}" style="background: orange; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 10px;">
      ❌ No, gracias
    </a>
    
    <a href="{{enlaces.noInteresa}}" style="background: red; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 10px;">
      🚫 No me interesa
    </a>
  </div>
</body>
</html>
```

---

## Configuración en N8n

### 1. Crear Webhook Node
- **Webhook URL:** `/webhook/ofertas-cliente`
- **Method:** POST
- **Response Mode:** Immediately

### 2. Extraer Datos (Set Node)
```javascript
{
  "clienteEmail": "{{$json.presupuesto.clienteEmail}}",
  "clienteNombre": "{{$json.presupuesto.clienteNombre}}",
  "totalOriginal": "{{$json.presupuesto.total}}",
  "totalConDescuento": "{{$json.presupuesto.totalConDescuento}}",
  "descuentoNombre": "{{$json.descuento.nombre}}",
  "descuentoValor": "{{$json.descuento.valor}}",
  "ahorro": "{{$json.descuento.descuentoCalculado}}",
  "enlaceAceptar": "{{$json.enlaces.aceptar}}",
  "enlaceRechazar": "{{$json.enlaces.rechazar}}",
  "enlaceNoInteresa": "{{$json.enlaces.noInteresa}}"
}
```

### 3. Send Email Node
- **To:** `{{$json.clienteEmail}}`
- **Subject:** `🎁 Oferta Especial - {{$json.descuentoNombre}}`
- **HTML:** Usar el template de arriba

---

## Testing

Para probar el webhook desde la app:
```bash
curl http://localhost:3000/api/test-aprobacion-email
```

Esto generará un email al admin, y cuando apruebes, se enviará el payload a N8n.

