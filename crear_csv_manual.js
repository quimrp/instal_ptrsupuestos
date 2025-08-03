const fs = require('fs');
const path = require('path');

// Crear CSV manualmente con las medidas correctas especificadas
function crearCSVManual() {
  let csvContent = 'Modelo,Tipo,Ancho_cm,Alto_cm,Precio_Blanco,Precio_Verde,Precio_Madera,Moneda\n';
  
  // MODELO 600410 (45mm) - Anchos: 60-150 (de 10 en 10), Alturas: 80, 100, 120, 140
  const alturas45 = [80, 100, 120, 140];
  const anchos = [60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
  
  // Precios base para modelo 45mm (interpolados proporcionalmente)
  const preciosBase45 = {
    60: { blanco: 68.72, verde: 80.98, madera: 108.23 },
    70: { blanco: 73.35, verde: 85.97, madera: 114.86 },
    80: { blanco: 77.96, verde: 90.92, madera: 121.51 },
    90: { blanco: 82.60, verde: 95.88, madera: 128.12 },
    100: { blanco: 87.30, verde: 100.60, madera: 134.45 },
    110: { blanco: 91.50, verde: 105.20, madera: 140.80 },
    120: { blanco: 96.70, verde: 109.80, madera: 147.15 },
    130: { blanco: 101.90, verde: 114.40, madera: 153.50 },
    140: { blanco: 107.10, verde: 119.00, madera: 159.85 },
    150: { blanco: 112.30, verde: 123.60, madera: 166.20 }
  };
  
  // Factores de incremento por altura para modelo 45mm
  const factoresAltura45 = {
    80: 1.0,   // Base
    100: 1.15, // +15%
    120: 1.30, // +30%
    140: 1.45  // +45%
  };
  
  // Generar precios para modelo 600410 (45mm)
  anchos.forEach(ancho => {
    alturas45.forEach(alto => {
      const precioBase = preciosBase45[ancho];
      const factor = factoresAltura45[alto];
      
      const blanco = (precioBase.blanco * factor).toFixed(2);
      const verde = (precioBase.verde * factor).toFixed(2);
      const madera = (precioBase.madera * factor).toFixed(2);
      
      csvContent += `600410,enrollable,${ancho},${alto},${blanco},${verde},${madera},€\n`;
    });
  });
  
  // MODELO 600210 (33mm) - Anchos: 60-150 (de 10 en 10), Alturas: 60, 80, 100, 120, 140
  const alturas33 = [60, 80, 100, 120, 140];
  
  // Precios base para modelo 33mm (más económicos que 45mm)
  const preciosBase33 = {
    60: { blanco: 62.22, verde: 75.32, madera: 100.49 },
    70: { blanco: 66.70, verde: 80.15, madera: 106.97 },
    80: { blanco: 71.16, verde: 85.00, madera: 113.45 },
    90: { blanco: 75.64, verde: 89.84, madera: 119.91 },
    100: { blanco: 80.18, verde: 94.43, madera: 126.06 },
    110: { blanco: 84.20, verde: 98.50, madera: 131.80 },
    120: { blanco: 88.50, verde: 102.80, madera: 137.90 },
    130: { blanco: 92.80, verde: 107.10, madera: 144.00 },
    140: { blanco: 97.10, verde: 111.40, madera: 150.10 },
    150: { blanco: 101.40, verde: 115.70, madera: 156.20 }
  };
  
  // Factores de incremento por altura para modelo 33mm
  const factoresAltura33 = {
    60: 1.0,   // Base
    80: 1.12,  // +12%
    100: 1.25, // +25%
    120: 1.38, // +38%
    140: 1.51  // +51%
  };
  
  // Generar precios para modelo 600210 (33mm)
  anchos.forEach(ancho => {
    alturas33.forEach(alto => {
      const precioBase = preciosBase33[ancho];
      const factor = factoresAltura33[alto];
      
      const blanco = (precioBase.blanco * factor).toFixed(2);
      const verde = (precioBase.verde * factor).toFixed(2);
      const madera = (precioBase.madera * factor).toFixed(2);
      
      csvContent += `600210,enrollable,${ancho},${alto},${blanco},${verde},${madera},€\n`;
    });
  });
  
  return csvContent;
}

// Guardar el CSV
const csvContent = crearCSVManual();
const csvDir = path.join(process.cwd(), 'src/data/csv-catalogos');
const csvPath = path.join(csvDir, 'epid_mosquiteras_2023.csv');

// Crear directorio si no existe
if (!fs.existsSync(csvDir)) {
  fs.mkdirSync(csvDir, { recursive: true });
}

// Guardar archivo
fs.writeFileSync(csvPath, csvContent);

console.log('✅ CSV creado correctamente:');
console.log(`📁 Ruta: ${csvPath}`);
console.log(`📊 Total productos: ${csvContent.split('\n').length - 2}`); // -2 por header y línea vacía final
console.log('🎯 Modelo 600410 (45mm): 40 productos (10 anchos × 4 alturas)');
console.log('🎯 Modelo 600210 (33mm): 50 productos (10 anchos × 5 alturas)'); 