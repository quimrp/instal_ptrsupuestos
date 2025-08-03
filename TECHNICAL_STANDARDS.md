# ⚙️ ESTÁNDARES TÉCNICOS DEL PROYECTO

## 🔧 **STACK TECNOLÓGICO**

### **Frontend:**

- **Next.js 15.3.3** (App Router)
- **TypeScript** (estricto)
- **Tailwind CSS**
- **Catalyst UI** (componentes)

### **Backend:**

- **Next.js API Routes**
- **JSON como base de datos** (temporal)
- **NextAuth.js** (autenticación)

### **Estructura de Archivos:**

```
├── src/app/                    # Next.js App Router
│   ├── (admin)/               # Rutas protegidas admin
│   ├── (public)/              # Rutas públicas
│   └── api/                   # API endpoints
├── src/components/
│   ├── catalyst/              # UI components
│   ├── presupuestos/         # Componentes específicos
│   ├── descuentos/           # Sistema de descuentos
│   └── clientes/             # Gestión de clientes
├── src/types/                 # Definiciones TypeScript
├── src/data/                  # Datos JSON
├── src/services/             # Lógica de negocio
└── src/lib/                  # Utilidades
```

---

## 📝 **PATRONES DE CÓDIGO**

### **Componentes React:**

```typescript
// Estructura estándar de componente
interface ComponentProps {
  prop: string;
  optional?: boolean;
}

export default function Component({ prop, optional }: ComponentProps) {
  // Hooks al inicio
  const [state, setState] = useState();

  // Funciones del componente
  const handleAction = () => {
    // lógica
  };

  // Render
  return <div className="tailwind-classes">{/* JSX */}</div>;
}
```

### **API Routes:**

```typescript
// src/app/api/recurso/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // lógica
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Mensaje descriptivo" }, { status: 500 });
  }
}
```

### **Services:**

```typescript
// src/services/nombreService.ts
export class NombreService {
  static async metodo(param: string): Promise<ReturnType> {
    // lógica de negocio
  }
}
```

---

## 🎯 **TIPOS TYPESCRIPT CRÍTICOS**

### **Presupuesto:**

```typescript
// src/types/presupuesto.ts
export interface Presupuesto {
  id: string;
  cliente: Cliente;
  lineas: LineaPresupuesto[];
  descuentos: DescuentoAplicado[];
  total: number;
  fechaCreacion: string;
  fechaCaducidad: string;
  estado: EstadoPresupuesto;
}
```

### **Descuentos:**

```typescript
// src/types/descuentos.ts
export type TipoDescuento =
  | "porcentaje"
  | "fijo"
  | "urgencia_temporal"
  | "pack"
  | "regla_opciones";

export interface DescuentoBase {
  id: string;
  nombre: string;
  tipo: TipoDescuento;
  activo: boolean;
}
```

---

## 🔒 **VALIDACIONES Y SEGURIDAD**

### **Validación de Datos:**

```typescript
// Validar siempre inputs
function validarPresupuesto(data: unknown): Presupuesto {
  if (!data || typeof data !== "object") {
    throw new Error("Datos inválidos");
  }
  // validaciones específicas
  return data as Presupuesto;
}
```

### **Autenticación:**

- Usar NextAuth.js para admin
- Rutas públicas para clientes
- Middleware para protección

---

## 📊 **GESTIÓN DE ESTADO**

### **Estado Local:**

```typescript
// useState para estado simple
const [loading, setLoading] = useState(false);

// useEffect para efectos
useEffect(() => {
  // lógica
}, [dependencies]);
```

### **Datos de Server:**

```typescript
// Fetch pattern estándar
const [data, setData] = useState<Type[]>([]);

useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch("/api/endpoint");
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error:", error);
    }
  };
  fetchData();
}, []);
```

---

## 🎨 **ESTILOS Y UI**

### **Tailwind Classes:**

```typescript
// Clases organizadas
<div className="
  flex items-center justify-between
  p-4 bg-white rounded-lg shadow-md
  hover:shadow-lg transition-shadow
">
```

### **Catalyst Components:**

```typescript
import { Button } from "@/components/catalyst/button";
import { Input } from "@/components/catalyst/input";

// Usar siempre componentes Catalyst existentes
<Button type="submit" color="blue">
  Guardar
</Button>;
```

---

## 🔄 **INTEGRACIÓN CON SISTEMAS EXISTENTES**

### **Descuentos:**

```typescript
// Siempre usar el servicio centralizado
import { DescuentosService } from "@/services/descuentosService";

const calcularDescuentos = async (presupuesto: Presupuesto) => {
  return await DescuentosService.calcularMejorDescuento(presupuesto);
};
```

### **Presupuestos:**

```typescript
// Actualizar presupuesto completo
const actualizarPresupuesto = async (
  id: string,
  cambios: Partial<Presupuesto>
) => {
  // Recalcular descuentos
  // Validar integridad
  // Guardar cambios
};
```

---

## 🚨 **ERRORES COMUNES A EVITAR**

### **❌ NO Hacer:**

```typescript
// No usar any
const data: any = response;

// No mutar estado directamente
state.push(newItem);

// No crear componentes dentro de componentes
function Component() {
  const InnerComponent = () => <div>Bad</div>;
  return <InnerComponent />;
}
```

### **✅ SÍ Hacer:**

```typescript
// Usar tipos específicos
const data: Presupuesto[] = response;

// Inmutabilidad
setState([...state, newItem]);

// Componentes separados
const InnerComponent = () => <div>Good</div>;

function Component() {
  return <InnerComponent />;
}
```

---

## 🧪 **TESTING Y DEBUG**

### **Console Logs:**

```typescript
// Logs informativos
console.log("📊 Descuentos encontrados:", descuentos.length);
console.log("✅ Presupuesto guardado:", presupuesto.id);
console.error("❌ Error:", error.message);
```

### **Validaciones:**

```typescript
// Verificar datos críticos
if (!presupuesto.id) {
  throw new Error("Presupuesto debe tener ID");
}
```

---

## 📋 **CHECKLIST TÉCNICO**

### **✅ Antes de Commit:**

- [ ] TypeScript compila sin errores
- [ ] Imports están correctos
- [ ] Componentes Catalyst usados correctamente
- [ ] Validaciones implementadas
- [ ] Logs descriptivos añadidos
- [ ] Patrones de código seguidos
- [ ] Documentación actualizada

### **✅ Antes de Deploy:**

- [ ] Build exitoso
- [ ] APIs funcionando
- [ ] Rutas accesibles
- [ ] Autenticación operativa
- [ ] Datos de prueba válidos

---

**🔄 ACTUALIZADO:** Mantener este archivo sincronizado con cambios técnicos.
