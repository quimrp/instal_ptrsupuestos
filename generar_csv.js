const fs = require('fs');

// Leer datos estructurados
const productos = JSON.parse(fs.readFileSync('src/data/productos-catalogo.json', 'utf8'));
const precios = JSON.parse(fs.readFileSync('src/data/precios-catalogo.json', 'utf8'));

console.log('📊 Generando CSV desde datos estructurados...');
console.log(`📦 Productos: ${productos.length}`);
console.log(`💰 Precios: ${precios.length}`);

// Headers del CSV
const headers = ['Modelo', 'Tipo', 'Ancho_cm', 'Alto_cm', 'Precio_Blanco', 'Precio_Verde', 'Precio_Madera', 'Moneda'];
console.log(headers.join(','));

// Agrupar precios por producto y medidas
const preciosPorProducto = new Map();

precios.forEach(precio => {
  const clave = `${precio.ancho_cm}x${precio.alto_cm}`;
  
  if (!preciosPorProducto.has(precio.producto_modelo)) {
    preciosPorProducto.set(precio.producto_modelo, new Map());
  }
  
  const mapaProducto = preciosPorProducto.get(precio.producto_modelo);
  if (!mapaProducto.has(clave)) {
    mapaProducto.set(clave, []);
  }
  
  mapaProducto.get(clave).push(precio);
});

// Generar filas del CSV
for (const producto of productos) {
  const preciosProducto = preciosPorProducto.get(producto.modelo) || new Map();
  
  for (const [medidas, listPrecios] of preciosProducto) {
    const [ancho, alto] = medidas.split('x').map(Number);
    
    // Organizar precios por acabado
    const preciosPorAcabado = {};
    
    listPrecios.forEach(precio => {
      const acabado = precio.tipo_acabado?.toUpperCase() || 'ESTANDAR';
      const precioNum = typeof precio.precio_base === 'number' 
        ? precio.precio_base 
        : parseFloat(String(precio.precio_base).replace('€', ''));
      preciosPorAcabado[acabado] = precioNum;
    });
    
    // Crear fila CSV
    const fila = [
      producto.modelo,
      producto.tipo,
      ancho.toString(),
      alto.toString(),
      (preciosPorAcabado['BLANCO'] || '').toString(),
      (preciosPorAcabado['ESTANDAR'] || preciosPorAcabado['VERDE'] || '').toString(),
      (preciosPorAcabado['MADERA'] || '').toString(),
      '€'
    ];
    
    console.log(fila.join(','));
  }
} 