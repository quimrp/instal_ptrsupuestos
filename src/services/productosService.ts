import fs from 'fs/promises';
import path from 'path';
import { 
  Producto, 
  TipoAcabado, 
  PrecioProducto, 
  ConfiguracionTarifa, 
  ParsedCatalogData,
  ConsultaPrecio,
  ResultadoPrecio
} from '@/types/productos';

export class ProductosService {
  private static productosFile = path.join(process.cwd(), 'src/data/productos-catalogo.json');
  private static preciosFile = path.join(process.cwd(), 'src/data/precios-catalogo.json');
  private static acabadosFile = path.join(process.cwd(), 'src/data/acabados-catalogo.json');
  private static configuracionesFile = path.join(process.cwd(), 'src/data/configuraciones-tarifa.json');

  static async guardarDatosCatalogo(datos: ParsedCatalogData, proveedor: string): Promise<void> {
    try {
      console.log(`💾 Guardando catálogo estructurado de ${proveedor}...`);
      
      await this.asegurarDirectorio();

      // Cargar datos existentes
      const productosExistentes = await this.cargarProductos();
      const preciosExistentes = await this.cargarPrecios();
      const acabadosExistentes = await this.cargarAcabados();
      const configuracionesExistentes = await this.cargarConfiguraciones();

      // Filtrar productos del mismo proveedor
      const productosOtrosProveedores = productosExistentes.filter(p => 
        !datos.productos.some(np => np.id === p.id)
      );
      
      const preciosOtrosProveedores = preciosExistentes.filter(p => 
        !datos.precios.some(np => np.id === p.id)
      );
      
      const acabadosOtrosProveedores = acabadosExistentes.filter(a => 
        !datos.acabados.some(na => na.id === a.id)
      );

      // Combinar datos
      const productosFinales = [...productosOtrosProveedores, ...datos.productos];
      const preciosFinales = [...preciosOtrosProveedores, ...datos.precios];
      const acabadosFinales = [...acabadosOtrosProveedores, ...datos.acabados];
      
      // Manejar configuración de tarifa
      let configuracionesFinales = configuracionesExistentes;
      if (datos.configuracion) {
        // Filtrar configuraciones del mismo proveedor y agregar la nueva
        configuracionesFinales = [
          ...configuracionesExistentes.filter(c => c.proveedor !== proveedor),
          datos.configuracion
        ];
        console.log(`💰 Configuración de tarifa guardada para ${proveedor}:`, {
          porcentajeRecarga: datos.configuracion.porcentajeRecarga,
          precioInstalacionPorUnidad: datos.configuracion.precioInstalacionPorUnidad
        });
      }

      // Guardar todos los datos
      await Promise.all([
        this.guardarProductos(productosFinales),
        this.guardarPrecios(preciosFinales),
        this.guardarAcabados(acabadosFinales),
        this.guardarConfiguraciones(configuracionesFinales)
      ]);

      console.log(`✅ Catálogo estructurado guardado: ${datos.productos.length} productos, ${datos.precios.length} precios`);
    } catch (error) {
      console.error('❌ Error guardando catálogo:', error);
      throw error;
    }
  }

  static async consultarPrecio(consulta: ConsultaPrecio): Promise<any> {
    try {
      console.log('🔍 Consultando precio:', consulta);

      const [productos, precios] = await Promise.all([
        this.cargarProductos(),
        this.cargarPrecios()
      ]);

      // Buscar productos que coincidan con la consulta
      const productosCoincidentes = productos.filter(producto => {
        const modeloConsulta = consulta.modelo || '';
        // Para búsquedas genéricas como "mosquitera", buscar en nombre y tipo
        const coincideNombre = producto.nombre?.toLowerCase().includes(modeloConsulta.toLowerCase()) ||
                              modeloConsulta.toLowerCase().includes(producto.modelo?.toLowerCase() || '') ||
                              (modeloConsulta === 'mosquitera' && producto.tipo === 'enrollable');
        
        const coincideTipo = !consulta.tipo || producto.tipo === consulta.tipo;
        
        return coincideNombre && coincideTipo;
      });

      if (productosCoincidentes.length === 0) {
        return {
          encontrado: false,
          mensaje: `No se encontró el producto "${consulta.modelo}"`,
          precio: 0
        };
      }

      // 🎯 DETECTAR MÚLTIPLES OPCIONES
      if (productosCoincidentes.length > 1) {
        // Si tenemos medidas específicas, verificar qué modelos las tienen
        if (consulta.ancho_cm && consulta.alto_cm) {
          const modelosConMedidas: Array<{modelo: string, nombre: string, caracteristicas?: any}> = [];
          
          for (const producto of productosCoincidentes) {
            const preciosProducto = precios.filter(precio => 
              precio.producto_modelo === producto.modelo &&
              precio.ancho_cm === consulta.ancho_cm && 
              precio.alto_cm === consulta.alto_cm
            );
            
            if (preciosProducto.length > 0) {
              modelosConMedidas.push({
                modelo: producto.modelo,
                nombre: producto.nombre,
                caracteristicas: producto.caracteristicas
              });
            }
          }
          
          // Si varios modelos tienen las medidas, mostrar opciones
          if (modelosConMedidas.length > 1) {
            return {
              encontrado: false,
              mensaje: `Se encontraron ${modelosConMedidas.length} opciones para "${consulta.modelo}" en ${consulta.ancho_cm}x${consulta.alto_cm}cm. Especifica cuál prefieres:`,
              opciones: modelosConMedidas,
              precio: 0
            };
          }
          
          // Si solo un modelo tiene las medidas, continuar con ese
          if (modelosConMedidas.length === 1) {
            productosCoincidentes.length = 0;
            productosCoincidentes.push(productos.find(p => p.modelo === modelosConMedidas[0].modelo)!);
          }
          
          // Si ningún modelo tiene las medidas, devolver error
          if (modelosConMedidas.length === 0) {
            return {
              encontrado: false,
              mensaje: `No se encontraron productos para "${consulta.modelo}" en las medidas ${consulta.ancho_cm}x${consulta.alto_cm}cm. Las medidas disponibles varían según el modelo.`,
              opciones: productosCoincidentes.map(p => ({
                modelo: p.modelo,
                nombre: p.nombre,
                caracteristicas: p.caracteristicas
              })),
              precio: 0
            };
          }
        } else {
          // Sin medidas específicas, mostrar todas las opciones disponibles
          const opcionesDisponibles = productosCoincidentes.map(p => ({
            modelo: p.modelo,
            nombre: p.nombre,
            caracteristicas: p.caracteristicas
          }));
          
          return {
            encontrado: false,
            mensaje: `Se encontraron ${productosCoincidentes.length} opciones de mosquiteras enrollables. Especifica cuál prefieres y las medidas que necesitas:`,
            opciones: opcionesDisponibles,
            precio: 0
          };
        }
      }

      // Buscar precios coincidentes CON LÓGICA DE RANGO INTELIGENTE
      const resultados: Array<{precio: PrecioProducto, producto: Producto, relevancia: number, esExacta: boolean, diferenciaMedida: number}> = [];

      for (const producto of productosCoincidentes) {
        const preciosProducto = precios.filter(precio => 
          precio.producto_modelo === producto.modelo
        );

        // Verificar acabado
        const preciosConAcabado = preciosProducto.filter(precio => 
          !consulta.acabado || precio.tipo_acabado?.toLowerCase().includes(consulta.acabado?.toLowerCase() || '')
        );

        if (preciosConAcabado.length === 0) continue;

        // 🎯 LÓGICA DE RANGO INTELIGENTE
        // 1. Primero buscar medida exacta
        const medidaExacta = preciosConAcabado.find(precio => 
          precio.ancho_cm === consulta.ancho_cm && precio.alto_cm === consulta.alto_cm
        );

        if (medidaExacta) {
          resultados.push({ 
            precio: medidaExacta, 
            producto, 
            relevancia: 1.0,
            esExacta: true,
            diferenciaMedida: 0
          });
        } else if (consulta.ancho_cm && consulta.alto_cm) {
          // 2. Si no hay exacta, buscar la medida superior más próxima
          // donde AMBAS dimensiones sean >= a las solicitadas
          const medidasSuperiores = preciosConAcabado.filter(precio => 
            precio.ancho_cm >= consulta.ancho_cm && precio.alto_cm >= consulta.alto_cm
          );

          if (medidasSuperiores.length > 0) {
            // Encontrar la medida superior más próxima (menor diferencia)
            let mejorOpcion = medidasSuperiores[0];
            let menorDiferencia = (mejorOpcion.ancho_cm - consulta.ancho_cm) + (mejorOpcion.alto_cm - consulta.alto_cm);

            for (const medida of medidasSuperiores) {
              const diferencia = (medida.ancho_cm - consulta.ancho_cm) + (medida.alto_cm - consulta.alto_cm);
              if (diferencia < menorDiferencia) {
                mejorOpcion = medida;
                menorDiferencia = diferencia;
              }
            }

            resultados.push({ 
              precio: mejorOpcion, 
              producto, 
              relevancia: 0.9,
              esExacta: false,
              diferenciaMedida: menorDiferencia
            });
          }
        }
      }

      if (resultados.length === 0) {
        // Verificar si está fuera del rango disponible
        const todasLasMedidas = precios.filter(precio => 
          productosCoincidentes.some(p => p.modelo === precio.producto_modelo)
        );
        
        if (todasLasMedidas.length > 0 && consulta.ancho_cm && consulta.alto_cm) {
          const anchoMin = Math.min(...todasLasMedidas.map(p => p.ancho_cm));
          const anchoMax = Math.max(...todasLasMedidas.map(p => p.ancho_cm));
          const altoMin = Math.min(...todasLasMedidas.map(p => p.alto_cm));
          const altoMax = Math.max(...todasLasMedidas.map(p => p.alto_cm));
          
          const fueraDeRango = consulta.ancho_cm < anchoMin || consulta.ancho_cm > anchoMax || 
                              consulta.alto_cm < altoMin || consulta.alto_cm > altoMax;
          
          if (fueraDeRango) {
            return {
              encontrado: false,
              mensaje: `La medida ${consulta.ancho_cm}x${consulta.alto_cm}cm está fuera del rango disponible. Rango válido: ancho ${anchoMin}-${anchoMax}cm, alto ${altoMin}-${altoMax}cm`,
              precio: 0
            };
          }
        }
        
        return {
          encontrado: false,
          mensaje: `No se encontraron precios para "${consulta.modelo}" con las especificaciones: ${consulta.ancho_cm}x${consulta.alto_cm}${consulta.acabado ? `, acabado: ${consulta.acabado}` : ''}`,
          precio: 0
        };
      }

      // Tomar el mejor resultado (exacto primero, luego menor diferencia)
      resultados.sort((a, b) => {
        if (a.esExacta && !b.esExacta) return -1;
        if (!a.esExacta && b.esExacta) return 1;
        return a.diferenciaMedida - b.diferenciaMedida;
      });
      
      const mejorResultado = resultados[0];

      // Calcular precio final
      let precioFinal = typeof mejorResultado.precio.precio_base === 'number' 
        ? mejorResultado.precio.precio_base 
        : parseFloat(String(mejorResultado.precio.precio_base).replace('€', ''));
      
      if (consulta.incluirInstalacion) {
        // Agregar precio de instalación si está configurado
        const configuraciones = await this.cargarConfiguraciones();
        const config = configuraciones.find(c => c.activa);
        if (config && config.precioInstalacionPorUnidad) {
          precioFinal += config.precioInstalacionPorUnidad;
        }
      }

      const precioBase = typeof mejorResultado.precio.precio_base === 'number' 
        ? mejorResultado.precio.precio_base 
        : parseFloat(String(mejorResultado.precio.precio_base).replace('€', ''));

      return {
        encontrado: true,
        coincidenciaExacta: mejorResultado.esExacta,
        producto: mejorResultado.producto,
        precio: {
          base: precioBase,
          recargo: 0,
          instalacion: consulta.incluirInstalacion ? (precioFinal - precioBase) : 0,
          total: precioFinal,
          moneda: 'EUR'
        },
        medidas: {
          solicitadas: { ancho: consulta.ancho_cm, alto: consulta.alto_cm },
          disponibles: { ancho: mejorResultado.precio.ancho_cm, alto: mejorResultado.precio.alto_cm }
        }
      };

    } catch (error) {
      console.error('❌ Error consultando precio:', error);
      return {
        encontrado: false,
        mensaje: `Error interno: ${error instanceof Error ? error.message : String(error)}`,
        precio: 0
      };
    }
  }

  static async obtenerProductos(proveedor?: string): Promise<Producto[]> {
    const productos = await this.cargarProductos();
    return productos;
  }

  static async obtenerAcabados(proveedor?: string): Promise<TipoAcabado[]> {
    const acabados = await this.cargarAcabados();
    return acabados;
  }

  static async obtenerConfiguraciones(): Promise<ConfiguracionTarifa[]> {
    return await this.cargarConfiguraciones();
  }

  // Métodos privados
  private static async cargarProductos(): Promise<Producto[]> {
    try {
      const data = await fs.readFile(this.productosFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.log('📁 Archivo de productos no encontrado, creando array vacío');
      return [];
    }
  }

  private static async cargarPrecios(): Promise<PrecioProducto[]> {
    try {
      const data = await fs.readFile(this.preciosFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.log('📁 Archivo de precios no encontrado, creando array vacío');
      return [];
    }
  }

  private static async cargarAcabados(): Promise<TipoAcabado[]> {
    try {
      const data = await fs.readFile(this.acabadosFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.log('📁 Archivo de acabados no encontrado, creando array vacío');
      return [];
    }
  }

  private static async cargarConfiguraciones(): Promise<ConfiguracionTarifa[]> {
    try {
      const data = await fs.readFile(this.configuracionesFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.log('📁 Archivo de configuraciones no encontrado, creando array vacío');
      return [];
    }
  }

  private static async guardarProductos(productos: Producto[]): Promise<void> {
    await fs.writeFile(this.productosFile, JSON.stringify(productos, null, 2), 'utf-8');
  }

  private static async guardarPrecios(precios: PrecioProducto[]): Promise<void> {
    await fs.writeFile(this.preciosFile, JSON.stringify(precios, null, 2), 'utf-8');
  }

  private static async guardarAcabados(acabados: TipoAcabado[]): Promise<void> {
    await fs.writeFile(this.acabadosFile, JSON.stringify(acabados, null, 2), 'utf-8');
  }

  private static async guardarConfiguraciones(configuraciones: ConfiguracionTarifa[]): Promise<void> {
    await fs.writeFile(this.configuracionesFile, JSON.stringify(configuraciones, null, 2), 'utf-8');
  }

  private static async asegurarDirectorio(): Promise<void> {
    const dataDir = path.dirname(this.productosFile);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
  }
}
