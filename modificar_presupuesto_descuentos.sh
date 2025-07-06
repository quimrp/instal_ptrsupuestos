#!/bin/bash

# Script para integrar descuentos en PresupuestoForm.tsx

echo "Iniciando integración de descuentos en PresupuestoForm.tsx..."

# 1. Agregar estado para descuentos después de la línea 89
sed -i.tmp '89a\
  const [descuentosAplicados, setDescuentosAplicados] = useState<DescuentoAplicadoFormulario[]>([])' src/components/presupuestos/PresupuestoForm.tsx

# 2. Agregar funciones para manejar descuentos después de la línea 92
sed -i.tmp '92a\
\
  // Funciones para manejar descuentos\
  const handleDescuentoAplicado = (descuento: DescuentoAplicadoFormulario) => {\
    setDescuentosAplicados(prev => [...prev, descuento])\
  }\
\
  const handleDescuentoRemovido = (descuentoId: string) => {\
    setDescuentosAplicados(prev => prev.filter(d => d.id !== descuentoId))\
  }' src/components/presupuestos/PresupuestoForm.tsx

echo "Modificaciones completadas. Verificando archivo..."
echo "Líneas agregadas alrededor de la línea 89:"
sed -n '87,97p' src/components/presupuestos/PresupuestoForm.tsx 