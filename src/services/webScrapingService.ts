import axios from 'axios';
import * as cheerio from 'cheerio';

interface ContenidoExtraido {
  titulo: string;
  contenido: string;
  url: string;
  fechaExtraccion: string;
  metadatos: {
    descripcion?: string;
    palabrasClave?: string;
    autor?: string;
  };
  error?: string;
}

interface DominioAutorizado {
  dominio: string;
  nombre: string;
  prioridad: number; // 1 = web oficial, 2 = docs propios, etc.
}

export class WebScrapingService {
  
  // Dominios autorizados para scraping (configurables)
  private static dominiosAutorizados: DominioAutorizado[] = [
    // Dominios por defecto para testing y sitios comunes
    { dominio: 'github.com', nombre: 'GitHub', prioridad: 4 },
    { dominio: 'docs.github.com', nombre: 'GitHub Docs', prioridad: 3 },
    { dominio: 'stackoverflow.com', nombre: 'Stack Overflow', prioridad: 4 },
    { dominio: 'developer.mozilla.org', nombre: 'MDN Web Docs', prioridad: 3 },
    { dominio: 'nextjs.org', nombre: 'Next.js Docs', prioridad: 3 },
    { dominio: 'react.dev', nombre: 'React Docs', prioridad: 3 },
    { dominio: 'tailwindcss.com', nombre: 'Tailwind CSS', prioridad: 3 },
    { dominio: 'openai.com', nombre: 'OpenAI', prioridad: 3 },
    { dominio: 'anthropic.com', nombre: 'Anthropic', prioridad: 3 },
    // Agregar aquí los dominios de tu empresa cuando los tengas
    // { dominio: 'tuempresa.com', nombre: 'Web Oficial', prioridad: 1 },
  ];

  // Configurar dominios autorizados (reemplaza toda la lista)
  static configurarDominiosAutorizados(dominios: DominioAutorizado[]): void {
    this.dominiosAutorizados = dominios;
  }

  // Agregar un dominio autorizado a la lista existente
  static agregarDominioAutorizado(dominio: DominioAutorizado): void {
    // Verificar si el dominio ya existe
    const existe = this.dominiosAutorizados.some(d => 
      d.dominio.toLowerCase() === dominio.dominio.toLowerCase()
    );
    
    if (!existe) {
      this.dominiosAutorizados.push(dominio);
      console.log(`✅ Dominio autorizado agregado: ${dominio.dominio}`);
    } else {
      console.log(`ℹ️ Dominio ya autorizado: ${dominio.dominio}`);
    }
  }

  // Obtener lista de dominios autorizados
  static obtenerDominiosAutorizados(): DominioAutorizado[] {
    return [...this.dominiosAutorizados];
  }

  // Verificar si una URL es de un dominio autorizado
  static verificarDominioAutorizado(url: string): { autorizado: boolean; dominio?: DominioAutorizado } {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      
      console.log(`🔍 Verificando dominio: ${hostname}`);
      console.log(`📋 Dominios autorizados:`, this.dominiosAutorizados.map(d => d.dominio));
      
      const dominio = this.dominiosAutorizados.find(d => 
        hostname === d.dominio.toLowerCase() || 
        hostname.endsWith('.' + d.dominio.toLowerCase())
      );
      
      const resultado = {
        autorizado: !!dominio,
        dominio
      };
      
      console.log(`✅ Resultado verificación:`, resultado);
      return resultado;
    } catch (error) {
      console.error('❌ Error verificando dominio:', error);
      return { autorizado: false };
    }
  }

  // Extraer contenido de una URL
  static async extraerContenido(url: string): Promise<ContenidoExtraido> {
    try {
      // 1. Verificar que el dominio esté autorizado
      const verificacion = this.verificarDominioAutorizado(url);
      if (!verificacion.autorizado) {
        return {
          titulo: '',
          contenido: '',
          url,
          fechaExtraccion: new Date().toISOString(),
          metadatos: {},
          error: 'Dominio no autorizado. Solo se pueden extraer contenidos de dominios verificados.'
        };
      }

      // 2. Realizar la petición HTTP
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      // 3. Parsear el HTML
      const $ = cheerio.load(response.data);

      // 4. Extraer información relevante
      const resultado: ContenidoExtraido = {
        titulo: this.extraerTitulo($),
        contenido: this.extraerContenidoPrincipal($),
        url,
        fechaExtraccion: new Date().toISOString(),
        metadatos: {
          descripcion: this.extraerDescripcion($),
          palabrasClave: this.extraerPalabrasClave($),
          autor: this.extraerAutor($)
        }
      };

      return resultado;

    } catch (error) {
      console.error('Error al extraer contenido:', error);
      return {
        titulo: '',
        contenido: '',
        url,
        fechaExtraccion: new Date().toISOString(),
        metadatos: {},
        error: `Error al extraer contenido: ${error instanceof Error ? error.message : 'Error desconocido'}`
      };
    }
  }

  // Extraer título de la página
  private static extraerTitulo($: cheerio.CheerioAPI): string {
    // Prioridad: h1 > title > og:title
    let titulo = $('h1').first().text().trim();
    
    if (!titulo) {
      titulo = $('title').text().trim();
    }
    
    if (!titulo) {
      titulo = $('meta[property="og:title"]').attr('content') || '';
    }
    
    return titulo;
  }

  // Extraer contenido principal limpio
  private static extraerContenidoPrincipal($: cheerio.CheerioAPI): string {
    // Remover elementos no deseados
    $('script, style, nav, header, footer, aside, .menu, .navigation, .sidebar').remove();
    
    // Intentar encontrar el contenido principal
    let contenido = '';
    
    // Prioridad: main > article > .content > body
    const selectores = [
      'main',
      'article', 
      '.content',
      '.post-content',
      '.entry-content',
      '#content',
      '.main-content',
      'body'
    ];
    
    for (const selector of selectores) {
      const elemento = $(selector);
      if (elemento.length > 0) {
        contenido = elemento.text().trim();
        if (contenido.length > 100) { // Solo usar si tiene contenido sustancial
          break;
        }
      }
    }
    
    // Limpiar espacios en blanco excesivos
    contenido = contenido.replace(/\s+/g, ' ').trim();
    
    return contenido;
  }

  // Extraer descripción meta
  private static extraerDescripcion($: cheerio.CheerioAPI): string {
    return $('meta[name="description"]').attr('content') || 
           $('meta[property="og:description"]').attr('content') || '';
  }

  // Extraer palabras clave
  private static extraerPalabrasClave($: cheerio.CheerioAPI): string {
    return $('meta[name="keywords"]').attr('content') || '';
  }

  // Extraer autor
  private static extraerAutor($: cheerio.CheerioAPI): string {
    return $('meta[name="author"]').attr('content') || 
           $('.author').first().text().trim() || '';
  }

  // Extraer múltiples URLs de un mismo dominio
  static async extraerMultiplesURLs(urls: string[]): Promise<ContenidoExtraido[]> {
    const resultados: ContenidoExtraido[] = [];
    
    for (const url of urls) {
      try {
        const contenido = await this.extraerContenido(url);
        resultados.push(contenido);
        
        // Pausa entre peticiones para no sobrecargar el servidor
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error extrayendo ${url}:`, error);
        resultados.push({
          titulo: '',
          contenido: '',
          url,
          fechaExtraccion: new Date().toISOString(),
          metadatos: {},
          error: `Error al procesar URL: ${error instanceof Error ? error.message : 'Error desconocido'}`
        });
      }
    }
    
    return resultados;
  }

  // Detectar y extraer URLs del sitemap
  static async extraerDesideSitemap(sitemapUrl: string): Promise<string[]> {
    try {
      const response = await axios.get(sitemapUrl);
      const $ = cheerio.load(response.data, { xmlMode: true });
      
      const urls: string[] = [];
      $('url loc').each((_, element) => {
        const url = $(element).text().trim();
        if (url) {
          urls.push(url);
        }
      });
      
      return urls;
    } catch (error) {
      console.error('Error al extraer sitemap:', error);
      return [];
    }
  }

  // Scrapear dominio completo
  static async scrapearDominioCompleto(dominio: string, opciones: {
    incluirSitemap?: boolean;
    limitePaginas?: number;
    filtrarPorRuta?: string[];
    excluirRutas?: string[];
  } = {}): Promise<{
    urlsEncontradas: string[];
    errores: Array<{ url: string; error: string }>;
  }> {
    const { 
      incluirSitemap = true, 
      limitePaginas = 50,
      filtrarPorRuta = [],
      excluirRutas = ['/admin', '/api', '/login', '/auth', '/wp-admin']
    } = opciones;

    let urlsEncontradas: string[] = [];
    const errores: Array<{ url: string; error: string }> = [];

    try {
      console.log(`🚀 Iniciando scraping completo de: ${dominio}`);

      // 1. Intentar extraer desde sitemap
      if (incluirSitemap) {
        const sitemapUrls = [
          `https://${dominio}/sitemap.xml`,
          `https://${dominio}/sitemap_index.xml`,
          `https://www.${dominio}/sitemap.xml`,
          `https://${dominio}/robots.txt`
        ];

        for (const sitemapUrl of sitemapUrls) {
          try {
            console.log(`🔍 Probando sitemap: ${sitemapUrl}`);
            
            if (sitemapUrl.endsWith('robots.txt')) {
              // Extraer sitemap desde robots.txt
              const response = await axios.get(sitemapUrl, { timeout: 5000 });
              const lines = response.data.split('\n');
              for (const line of lines) {
                if (line.toLowerCase().includes('sitemap:')) {
                  const sitemapFromRobots = line.split('sitemap:')[1]?.trim();
                  if (sitemapFromRobots) {
                    const sitemapUrls = await this.extraerDesideSitemap(sitemapFromRobots);
                    urlsEncontradas.push(...sitemapUrls);
                  }
                }
              }
            } else {
              const sitemapUrls = await this.extraerDesideSitemap(sitemapUrl);
              if (sitemapUrls.length > 0) {
                urlsEncontradas.push(...sitemapUrls);
                console.log(`✅ Encontradas ${sitemapUrls.length} URLs en sitemap`);
                break;
              }
            }
          } catch (error) {
            console.log(`❌ No accessible: ${sitemapUrl}`);
          }
        }
      }

      // 2. Si no hay sitemap, crawl básico desde página principal
      if (urlsEncontradas.length === 0) {
        console.log(`📄 Sin sitemap, crawling página principal...`);
        try {
          const paginaPrincipal = `https://${dominio}`;
          const response = await axios.get(paginaPrincipal, { 
            timeout: 10000,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          });
          const $ = cheerio.load(response.data);
          
          // Extraer enlaces internos
          $('a[href]').each((_, elem) => {
            const href = $(elem).attr('href');
            if (href) {
              let url = '';
              if (href.startsWith('/')) {
                url = `https://${dominio}${href}`;
              } else if (href.startsWith('http') && href.includes(dominio)) {
                url = href;
              }
              
              if (url && !urlsEncontradas.includes(url)) {
                urlsEncontradas.push(url);
              }
            }
          });
          
          console.log(`📄 Encontrados ${urlsEncontradas.length} enlaces en página principal`);
        } catch (error) {
          errores.push({ 
            url: `https://${dominio}`, 
            error: `Error crawling página principal: ${error}` 
          });
        }
      }

      // 3. Filtrar URLs
      const urlsOriginales = urlsEncontradas.length;
      urlsEncontradas = urlsEncontradas.filter(url => {
        try {
          const urlObj = new URL(url);
          
          // Excluir rutas no deseadas
          for (const excluir of excluirRutas) {
            if (urlObj.pathname.includes(excluir)) return false;
          }
          
          // Excluir archivos no HTML
          if (urlObj.pathname.match(/\.(pdf|jpg|jpeg|png|gif|zip|doc|docx)$/i)) {
            return false;
          }
          
          // Si hay filtros específicos, solo incluir esas rutas
          if (filtrarPorRuta.length > 0) {
            return filtrarPorRuta.some(filtro => urlObj.pathname.includes(filtro));
          }
          
          return true;
        } catch (error) {
          return false;
        }
      });

      // 4. Remover duplicados y limitar
      urlsEncontradas = [...new Set(urlsEncontradas)].slice(0, limitePaginas);

      console.log(`📊 URLs después de filtros: ${urlsEncontradas.length}/${urlsOriginales}`);

      return {
        urlsEncontradas,
        errores
      };

    } catch (error) {
      console.error('❌ Error en scraping de dominio:', error);
      errores.push({ 
        url: dominio, 
        error: `Error general: ${error}` 
      });
      
      return {
        urlsEncontradas: [],
        errores
      };
    }
  }

  // Extraer contenido de múltiples URLs con progreso
  static async extraerContenidoMasivo(
    urls: string[], 
    onProgress?: (completadas: number, total: number, url: string) => void
  ): Promise<{
    contenidosExtraidos: ContenidoExtraido[];
    errores: Array<{ url: string; error: string }>;
  }> {
    const contenidosExtraidos: ContenidoExtraido[] = [];
    const errores: Array<{ url: string; error: string }> = [];

    console.log(`🔄 Iniciando extracción masiva de ${urls.length} URLs`);

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      
      try {
        if (onProgress) {
          onProgress(i, urls.length, url);
        }
        
        console.log(`📄 [${i + 1}/${urls.length}] Extrayendo: ${url}`);
        const contenido = await this.extraerContenido(url);
        
        if (contenido.error) {
          errores.push({ url, error: contenido.error });
        } else if (contenido.contenido.trim().length > 100) { // Solo guardar si tiene contenido sustancial
          contenidosExtraidos.push(contenido);
        }
        
        // Pausa para no sobrecargar el servidor
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        errores.push({ url, error: `Error de extracción: ${error}` });
      }
    }

    console.log(`✅ Extracción completada: ${contenidosExtraidos.length} exitosas, ${errores.length} errores`);

    return {
      contenidosExtraidos,
      errores
    };
  }
} 