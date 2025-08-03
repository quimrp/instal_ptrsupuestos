'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/catalyst/button';
import { Input } from '@/components/catalyst/input';
import { Textarea } from '@/components/catalyst/textarea';
import { Badge } from '@/components/catalyst/badge';
import { Dialog } from '@/components/catalyst/dialog';
import { 
  DocumentPlusIcon, 
  GlobeAltIcon, 
  LinkIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface FuenteConocimiento {
  id: string;
  tipo: 'web' | 'pdf' | 'documento';
  titulo: string;
  contenido: string;
  fuente: string;
  fechaSubida: string;
  fechaActualizacion: string;
  activo: boolean;
  proveedor?: string;
  prioridad: number;
  categoria?: string;
}

interface Estadisticas {
  totalFuentes: number;
  fuentesActivas: number;
  fuentesWeb: number;
  fuentesPDF: number;
  proveedores: number;
}

export default function ConocimientoIAPage() {
  const [fuentes, setFuentes] = useState<FuenteConocimiento[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [seccionActiva, setSeccionActiva] = useState<'dominios' | 'proveedores' | 'secundarios' | 'archivos' | 'competencia'>('dominios');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] = useState({
    titulo: '',
    contenido: '',
    fuente: '',
    proveedor: ''
  });

  // Estados para Web Scraping
  const [mostrarModalScraping, setMostrarModalScraping] = useState(false);
  const [urlScraping, setUrlScraping] = useState('');
  const [dominioScraping, setDominioScraping] = useState('');
  const [nombreDominioScraping, setNombreDominioScraping] = useState('');
  const [prioridadScraping, setPrioridadScraping] = useState(1);
  const [contenidoExtraido, setContenidoExtraido] = useState<any>(null);
  const [contenidoEditado, setContenidoEditado] = useState('');
  const [tituloEditado, setTituloEditado] = useState('');
  const [loadingScraping, setLoadingScraping] = useState(false);

  // Estados para gestión de dominios
  const [mostrarDominios, setMostrarDominios] = useState(false);
  const [dominiosAutorizados, setDominiosAutorizados] = useState<any[]>([]);

  // Estados para scraping de dominio completo
  const [mostrarScrapingCompleto, setMostrarScrapingCompleto] = useState(false);
  const [dominioCompleto, setDominioCompleto] = useState('');
  const [urlsEncontradas, setUrlsEncontradas] = useState<string[]>([]);
  const [urlsSeleccionadas, setUrlsSeleccionadas] = useState<string[]>([]);
  const [loadingCompleto, setLoadingCompleto] = useState(false);
  const [progresoCompleto, setProgresoCompleto] = useState({ actual: 0, total: 0, url: '' });

  // Estados para subida de PDFs
  const [mostrarModalPDF, setMostrarModalPDF] = useState(false);
  const [archivoPDF, setArchivoPDF] = useState<File | null>(null);
  const [proveedorPDF, setProveedorPDF] = useState('');
  const [categoriaPDF, setCategoriaPDF] = useState('');
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [resultadoPDF, setResultadoPDF] = useState<any>(null);
  
  // Estados para configuración de tarifa
  const [esTarifa, setEsTarifa] = useState(false);
  const [puedeProporcionarPrecios, setPuedeProporcionarPrecios] = useState(false);
  const [porcentajeRecarga, setPorcentajeRecarga] = useState(0);
  const [precioInstalacionPorUnidad, setPrecioInstalacionPorUnidad] = useState(0);

  // Estados para gestión de fuentes
  const [mostrarEditarFuente, setMostrarEditarFuente] = useState(false);
  const [fuenteEditando, setFuenteEditando] = useState<any>(null);
  const [loadingGestion, setLoadingGestion] = useState<string | null>(null);

  useEffect(() => {
    cargarDatos();
    cargarDominiosAutorizados();
  }, []);

  const cargarDatos = async () => {
    try {
      console.log('🔄 Cargando datos de conocimiento IA...');
      
      const resFuentes = await fetch('/api/conocimiento');
      const datosFuentes = await resFuentes.json();
      setFuentes(Array.isArray(datosFuentes) ? datosFuentes : []);

      const resStats = await fetch('/api/conocimiento?accion=estadisticas');
      const datosStats = await resStats.json();
      setEstadisticas(datosStats || null);
      
      console.log('✅ Datos cargados correctamente');
    } catch (error) {
      console.error('❌ Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const agregarFuente = async () => {
    if (!formulario.titulo || !formulario.contenido || !formulario.fuente) {
      alert('Todos los campos son obligatorios');
      return;
    }

    try {
      const response = await fetch('/api/conocimiento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'web',
          ...formulario
        })
      });

      if (response.ok) {
        alert('Fuente agregada correctamente');
        setFormulario({ titulo: '', contenido: '', fuente: '', proveedor: '' });
        setMostrarFormulario(false);
        cargarDatos();
      } else {
        alert('Error al agregar fuente');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al agregar fuente');
    }
  };



  const eliminarFuente = async (id: string, titulo: string = 'esta fuente') => {
    if (!confirm(`¿Estás seguro de eliminar "${titulo}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setLoadingGestion(id);
    try {
      const response = await fetch('/api/conocimiento', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      const data = await response.json();
      
      if (data.success) {
        cargarDatos(); // Recargar fuentes
        console.log(`✅ Fuente eliminada: ${titulo}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error eliminando fuente:', error);
      alert('Error al eliminar la fuente');
    }
    setLoadingGestion(null);
  };

  const cargarDominiosAutorizados = async () => {
    try {
      const response = await fetch('/api/web-scraping');
      const data = await response.json();
      if (data.success) {
        setDominiosAutorizados(data.dominios || []);
      }
    } catch (error) {
      console.error('Error cargando dominios:', error);
    }
  };

  // Funciones de gestión de fuentes
  const toggleActivarFuente = async (id: string, activo: boolean) => {
    setLoadingGestion(id);
    try {
      const response = await fetch('/api/conocimiento', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'toggle',
          id,
          activo: !activo
        })
      });

      const data = await response.json();
      
      if (data.success) {
        cargarDatos(); // Recargar fuentes
        console.log(`✅ Fuente ${!activo ? 'activada' : 'desactivada'}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error toggle fuente:', error);
      alert('Error al cambiar estado de la fuente');
    }
    setLoadingGestion(null);
  };



  const iniciarEditarFuente = (fuente: any) => {
    setFuenteEditando({
      id: fuente.id,
      titulo: fuente.titulo,
      contenido: fuente.contenido,
      fuente: fuente.fuente,
      proveedor: fuente.proveedor || '',
      categoria: fuente.categoria || '',
      prioridad: fuente.prioridad
    });
    setMostrarEditarFuente(true);
  };

  const guardarEdicionFuente = async () => {
    if (!fuenteEditando?.titulo || !fuenteEditando?.contenido) {
      alert('Título y contenido son obligatorios');
      return;
    }

    setLoadingGestion(fuenteEditando.id);
    try {
      const response = await fetch('/api/conocimiento', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'editar',
          id: fuenteEditando.id,
          titulo: fuenteEditando.titulo,
          contenido: fuenteEditando.contenido,
          proveedor: fuenteEditando.proveedor || undefined,
          categoria: fuenteEditando.categoria || undefined,
          prioridad: fuenteEditando.prioridad
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setMostrarEditarFuente(false);
        setFuenteEditando(null);
        cargarDatos(); // Recargar fuentes
        console.log(`✅ Fuente editada: ${fuenteEditando.titulo}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error editando fuente:', error);
      alert('Error al editar la fuente');
    }
    setLoadingGestion(null);
  };

  const cancelarEdicion = () => {
    setMostrarEditarFuente(false);
    setFuenteEditando(null);
  };

  // Funciones para scraping de dominio completo
  const explorarDominioCompleto = async () => {
    if (!dominioCompleto.trim()) {
      alert('Ingresa un dominio válido');
      return;
    }

    setLoadingCompleto(true);
    try {
      const response = await fetch('/api/web-scraping', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dominio: dominioCompleto,
          accion: 'explorar',
          opciones: {
            limitePaginas: 50,
            incluirSitemap: true
          }
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setUrlsEncontradas(data.urlsEncontradas);
        setUrlsSeleccionadas(data.urlsEncontradas); // Seleccionar todas por defecto
        console.log(`✅ Encontradas ${data.totalUrls} URLs en ${dominioCompleto}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error explorando dominio:', error);
      alert('Error al explorar el dominio');
    }
    setLoadingCompleto(false);
  };

  const extraerDominioCompleto = async () => {
    if (urlsSeleccionadas.length === 0) {
      alert('Selecciona al menos una URL para extraer');
      return;
    }

    setLoadingCompleto(true);
    try {
      // Aquí implementaremos la extracción con progreso
      const contenidosExtraidos = [];
      const errores = [];

      for (let i = 0; i < urlsSeleccionadas.length; i++) {
        const url = urlsSeleccionadas[i];
        setProgresoCompleto({ actual: i + 1, total: urlsSeleccionadas.length, url });

        try {
          const response = await fetch('/api/web-scraping', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
          });

          const data = await response.json();
          
          if (data.success && data.contenido && !data.contenido.error) {
            contenidosExtraidos.push(data.contenido);
          } else {
            errores.push({ url, error: data.contenido?.error || 'Error desconocido' });
          }
        } catch (error) {
          errores.push({ url, error: `Error de red: ${error}` });
        }

        // Pausa entre requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Ahora guardar todos los contenidos extraídos
      for (const contenido of contenidosExtraidos) {
        await fetch('/api/conocimiento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tipo: 'web',
            titulo: contenido.titulo,
            contenido: contenido.contenido,
            fuente: contenido.url,
            prioridad: obtenerPrioridadPorSeccion(),
            proveedor: seccionActiva === 'proveedores' ? dominioCompleto : undefined,
            categoria: obtenerDescripcionSeccion()
          })
        });
      }

      alert(`✅ Extracción completada: ${contenidosExtraidos.length} páginas exitosas, ${errores.length} errores`);
      limpiarScrapingCompleto();
      cargarDatos();

    } catch (error) {
      console.error('Error en extracción masiva:', error);
      alert('Error en la extracción masiva');
    }
    setLoadingCompleto(false);
  };

  const limpiarScrapingCompleto = () => {
    setMostrarScrapingCompleto(false);
    setDominioCompleto('');
    setUrlsEncontradas([]);
    setUrlsSeleccionadas([]);
    setProgresoCompleto({ actual: 0, total: 0, url: '' });
  };

  const toggleUrlSeleccionada = (url: string) => {
    setUrlsSeleccionadas(prev => 
      prev.includes(url) 
        ? prev.filter(u => u !== url)
        : [...prev, url]
    );
  };

  const seleccionarTodasUrls = () => {
    setUrlsSeleccionadas(urlsEncontradas);
  };

  const deseleccionarTodasUrls = () => {
    setUrlsSeleccionadas([]);
  };

  // Funciones para subida de PDFs
  const manejarSeleccionPDF = (event: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];
    if (archivo) {
      if (!archivo.name.toLowerCase().endsWith('.pdf')) {
        alert('Solo se permiten archivos PDF');
        return;
      }
      
      if (archivo.size > 50 * 1024 * 1024) { // 50MB
        alert('El archivo es demasiado grande. Máximo 50MB');
        return;
      }
      
      setArchivoPDF(archivo);
      console.log(`📄 Archivo seleccionado: ${archivo.name} (${Math.round(archivo.size / 1024)}KB)`);
    }
  };

  const subirPDF = async () => {
    if (!archivoPDF) {
      alert('Selecciona un archivo PDF');
      return;
    }

    setLoadingPDF(true);
    setResultadoPDF(null);

    try {
      const formData = new FormData();
      formData.append('archivo', archivoPDF);
      formData.append('prioridad', obtenerPrioridadPorSeccion().toString());
      
      if (proveedorPDF.trim()) {
        formData.append('proveedor', proveedorPDF);
      }
      
      if (categoriaPDF.trim()) {
        formData.append('categoria', categoriaPDF);
      }
      
      // Añadir configuración de tarifa si está marcado como tal
      if (esTarifa) {
        formData.append('esTarifa', 'true');
        formData.append('puedeProporcionarPrecios', puedeProporcionarPrecios.toString());
        formData.append('porcentajeRecarga', porcentajeRecarga.toString());
        formData.append('precioInstalacionPorUnidad', precioInstalacionPorUnidad.toString());
      }

      console.log('📤 Subiendo PDF:', archivoPDF.name);

      const response = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResultadoPDF(data.resultado);
        console.log('✅ PDF procesado exitosamente:', data.resultado);
        
        // Recargar datos después de 2 segundos para mostrar el resultado
        setTimeout(() => {
          cargarDatos();
          limpiarModalPDF();
        }, 2000);
      } else {
        alert(`Error: ${data.error}`);
      }

    } catch (error) {
      console.error('❌ Error subiendo PDF:', error);
      alert('Error al subir el PDF');
    }

    setLoadingPDF(false);
  };

  const limpiarModalPDF = () => {
    setMostrarModalPDF(false);
    setArchivoPDF(null);
    setProveedorPDF('');
    setCategoriaPDF('');
    setResultadoPDF(null);
    
    // Limpiar configuración de tarifa
    setEsTarifa(false);
    setPuedeProporcionarPrecios(false);
    setPorcentajeRecarga(0);
    setPrecioInstalacionPorUnidad(0);
    
    // Limpiar el input file
    const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  // Funciones para Web Scraping
  const extraerContenidoURL = async () => {
    if (!urlScraping.trim()) {
      alert('Ingresa una URL válida');
      return;
    }

    setLoadingScraping(true);
    try {
      // Preparar datos - solo enviar los campos que tienen valor
      const datosEnvio: any = {
        url: urlScraping,
        prioridad: prioridadScraping
      };

      if (dominioScraping.trim()) {
        datosEnvio.dominio = dominioScraping;
      }

      if (nombreDominioScraping.trim()) {
        datosEnvio.nombreDominio = nombreDominioScraping;
      }

      console.log('🚀 Enviando datos:', datosEnvio);

      const response = await fetch('/api/web-scraping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosEnvio)
      });

      const data = await response.json();
      console.log('📦 Respuesta del servidor:', data);
      
      if (data.success && data.contenido && !data.contenido.error) {
        console.log('✅ Contenido extraído exitosamente');
        setContenidoExtraido(data.contenido);
        setContenidoEditado(data.contenido.contenido);
        setTituloEditado(data.contenido.titulo);
      } else {
        const errorMsg = data.contenido?.error || data.error || 'Error desconocido';
        console.error('❌ Error en la extracción:', errorMsg);
        alert(`Error: ${errorMsg}`);
      }
    } catch (error) {
      console.error('Error extrayendo contenido:', error);
      alert('Error al extraer contenido de la URL');
    }
    setLoadingScraping(false);
  };

  const aprobarContenidoExtraido = async () => {
    if (!contenidoEditado.trim() || !tituloEditado.trim()) {
      alert('El título y contenido son obligatorios');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/conocimiento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'web',
          titulo: tituloEditado,
          contenido: contenidoEditado,
          fuente: urlScraping,
          prioridad: prioridadScraping
        })
      });

      if (response.ok) {
        alert('Contenido aprobado y agregado correctamente');
        limpiarModalScraping();
        cargarDatos();
      } else {
        alert('Error al guardar el contenido');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar el contenido');
    }
    setLoading(false);
  };

  const limpiarModalScraping = () => {
    setMostrarModalScraping(false);
    setUrlScraping('');
    setDominioScraping('');
    setNombreDominioScraping('');
    setPrioridadScraping(1);
    setContenidoExtraido(null);
    setContenidoEditado('');
    setTituloEditado('');
  };

  // Funciones para filtrar fuentes por sección
  const fuentesPorSeccion = () => {
    // Debug: mostrar distribución de prioridades
    if (fuentes.length > 0) {
      const prioridades = fuentes.reduce((acc: any, f) => {
        acc[f.prioridad] = (acc[f.prioridad] || 0) + 1;
        return acc;
      }, {});
      console.log('📊 Distribución de prioridades:', prioridades);
      console.log('🔍 Fuentes con proveedor:', fuentes.filter(f => f.proveedor).length);
      console.log('📄 Fuentes PDF:', fuentes.filter(f => f.tipo === 'pdf').length);
    }

    switch (seccionActiva) {
      case 'dominios':
        // Prioridad 1: Dominios principales de la empresa
        return fuentes.filter(f => f.prioridad === 1);
      case 'proveedores':
        // Prioridad 3: Webs de proveedores O que tengan proveedor especificado
        return fuentes.filter(f => f.prioridad === 3 || (f.proveedor && f.proveedor.trim() !== ''));
      case 'secundarios':
        // Prioridad 4: Webs secundarias y blogs
        return fuentes.filter(f => f.prioridad === 4);
      case 'archivos':
        // Prioridad 2: PDFs y documentos subidos
        return fuentes.filter(f => f.tipo === 'pdf' || f.prioridad === 2);
      case 'competencia':
        // Prioridad 5: Información de empresas competidoras (solo para conocimiento interno)
        return fuentes.filter(f => f.prioridad === 5);
      default:
        return fuentes;
    }
  };

  const obtenerPrioridadPorSeccion = () => {
    switch (seccionActiva) {
      case 'dominios': return 1;
      case 'proveedores': return 3;
      case 'secundarios': return 4;
      case 'archivos': return 2;
      case 'competencia': return 5;
      default: return 4;
    }
  };

  const obtenerTituloSeccion = () => {
    switch (seccionActiva) {
      case 'dominios': return '🏢 Dominios Principales';
      case 'proveedores': return '🏭 Webs de Proveedores';
      case 'secundarios': return '📰 Webs y Blogs Secundarios';
      case 'archivos': return '📁 PDFs y Catálogos';
      default: return 'Fuentes';
    }
  };

  const obtenerDescripcionSeccion = () => {
    switch (seccionActiva) {
      case 'dominios': return 'Prioridad máxima - Web oficial de la empresa';
      case 'proveedores': return 'Prioridad media - Documentación de proveedores verificados';
      case 'secundarios': return 'Prioridad baja - Blogs y webs de referencia';
      case 'archivos': return 'Documentos técnicos y catálogos para escanear';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold text-gray-900">
            🧠 Gestión de Conocimiento IA
          </h1>
          <p className="text-gray-600 mt-2">
            Administra las fuentes de información autorizadas para la IA
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-gray-500">Cargando datos de conocimiento IA...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          🧠 Gestión de Conocimiento IA
        </h1>
        <p className="text-gray-600 mt-2">
          Administra las fuentes de información autorizadas para la IA
        </p>
      </div>

      {estadisticas && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-900">
              {estadisticas.totalFuentes}
            </div>
            <div className="text-blue-700 text-sm">Total Fuentes</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-900">
              {estadisticas.fuentesActivas}
            </div>
            <div className="text-green-700 text-sm">Fuentes Activas</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-900">
              {estadisticas.fuentesWeb}
            </div>
            <div className="text-purple-700 text-sm">Fuentes Web</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-orange-900">
              {estadisticas.fuentesPDF}
            </div>
            <div className="text-orange-700 text-sm">Documentos PDF</div>
          </div>
        </div>
      )}

      {/* Pestañas de Secciones */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'dominios', label: '🏢 Dominios Principales', badge: fuentes.filter(f => f.prioridad === 1).length },
            { id: 'proveedores', label: '🏭 Proveedores', badge: fuentes.filter(f => f.prioridad === 3 && f.proveedor).length },
            { id: 'secundarios', label: '📰 Secundarios', badge: fuentes.filter(f => f.prioridad === 4).length },
            { id: 'archivos', label: '📁 Archivos', badge: fuentes.filter(f => f.tipo === 'pdf' || f.tipo === 'documento').length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSeccionActiva(tab.id as any)}
              className={`${
                seccionActiva === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
            >
              {tab.label}
              <Badge color={tab.badge > 0 ? 'blue' : 'zinc'} className="text-xs">
                {tab.badge}
              </Badge>
            </button>
          ))}
        </nav>
      </div>

      {/* Información de Sección Activa */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold text-lg">{obtenerTituloSeccion()}</h3>
        <p className="text-gray-600 text-sm mt-1">{obtenerDescripcionSeccion()}</p>
        
        {/* Botones específicos por sección */}
        <div className="flex gap-3 mt-4">
          {seccionActiva === 'dominios' && (
            <>
              <Button color="blue" onClick={() => {
                setPrioridadScraping(1);
                setMostrarModalScraping(true);
              }}>
                <GlobeAltIcon className="w-4 h-4 mr-2" />
                Extraer desde URL
              </Button>
              <Button color="green" onClick={() => setMostrarFormulario(true)}>
                <DocumentPlusIcon className="w-4 h-4 mr-2" />
                Agregar Web Empresa
              </Button>
            </>
          )}
          
          {seccionActiva === 'proveedores' && (
            <>
              <Button color="blue" onClick={() => {
                setPrioridadScraping(3);
                setMostrarModalScraping(true);
              }}>
                <GlobeAltIcon className="w-4 h-4 mr-2" />
                Extraer desde URL
              </Button>
              <Button color="orange" onClick={() => setMostrarFormulario(true)}>
                <DocumentPlusIcon className="w-4 h-4 mr-2" />
                Agregar Web Proveedor
              </Button>
            </>
          )}
          
          {seccionActiva === 'secundarios' && (
            <>
              <Button color="blue" onClick={() => {
                setPrioridadScraping(4);
                setMostrarModalScraping(true);
              }}>
                <GlobeAltIcon className="w-4 h-4 mr-2" />
                Extraer desde URL
              </Button>
              <Button color="purple" onClick={() => setMostrarFormulario(true)}>
                <DocumentPlusIcon className="w-4 h-4 mr-2" />
                Agregar Web/Blog
              </Button>
            </>
          )}
          
          {seccionActiva === 'archivos' && (
            <>
              <Button color="orange" onClick={() => setMostrarModalPDF(true)}>
                <DocumentPlusIcon className="w-4 h-4 mr-2" />
                Subir PDF/Catálogo
              </Button>
              <Button color="blue" onClick={() => setMostrarScrapingCompleto(true)}>
                <GlobeAltIcon className="w-4 h-4 mr-2" />
                Escanear Dominio Completo
              </Button>
            </>
          )}

          {(seccionActiva === 'dominios' || seccionActiva === 'proveedores' || seccionActiva === 'secundarios') && (
            <Button color="purple" onClick={() => setMostrarScrapingCompleto(true)}>
              <GlobeAltIcon className="w-4 h-4 mr-2" />
              Escanear Dominio Completo
            </Button>
          )}
        </div>
      </div>

      {mostrarFormulario && (
        <div className="bg-gray-50 p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Nueva Fuente de Conocimiento</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Título
              </label>
              <Input
                value={formulario.titulo}
                onChange={(e) => setFormulario({...formulario, titulo: e.target.value})}
                placeholder="Título de la fuente"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fuente (URL o nombre)
              </label>
              <Input
                value={formulario.fuente}
                onChange={(e) => setFormulario({...formulario, fuente: e.target.value})}
                placeholder="https://ejemplo.com o nombre del documento"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contenido
              </label>
              <Textarea
                value={formulario.contenido}
                onChange={(e) => setFormulario({...formulario, contenido: e.target.value})}
                placeholder="Contenido de la fuente de conocimiento"
                rows={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Proveedor (opcional)
              </label>
              <Input
                value={formulario.proveedor}
                onChange={(e) => setFormulario({...formulario, proveedor: e.target.value})}
                placeholder="Nombre del proveedor"
              />
            </div>
            <div className="flex gap-3">
              <Button color="green" onClick={agregarFuente}>
                Guardar Fuente
              </Button>
              <Button 
                color="zinc" 
                onClick={() => {
                  setMostrarFormulario(false);
                  setFormulario({ titulo: '', contenido: '', fuente: '', proveedor: '' });
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {fuentesPorSeccion().length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay fuentes en esta sección
          </div>
        ) : (
          fuentesPorSeccion().map((fuente) => (
            <div key={fuente.id} className="bg-white p-6 rounded-lg border shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold">{fuente.titulo}</h4>
                    <Badge color={fuente.activo ? 'green' : 'zinc'}>
                      {fuente.activo ? 'Activa' : 'Inactiva'}
                    </Badge>
                    {fuente.tipo === 'pdf' && (
                      <Badge color="orange">PDF</Badge>
                    )}
                    {fuente.proveedor && (
                      <Badge color="blue">{fuente.proveedor}</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{fuente.fuente}</p>
                  <p className="text-gray-700 text-sm line-clamp-3">{fuente.contenido}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Subido: {new Date(fuente.fechaSubida).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    color={fuente.activo ? 'orange' : 'green'}
                    onClick={() => toggleActivarFuente(fuente.id, fuente.activo)}
                    disabled={loadingGestion === fuente.id}
                  >
                    {loadingGestion === fuente.id ? '...' : (fuente.activo ? 'Desactivar' : 'Activar')}
                  </Button>
                  <Button
                    color="blue"
                    onClick={() => iniciarEditarFuente(fuente)}
                    disabled={loadingGestion === fuente.id}
                  >
                    Editar
                  </Button>
                  <Button
                    color="red"
                    onClick={() => eliminarFuente(fuente.id, fuente.titulo)}
                    disabled={loadingGestion === fuente.id}
                  >
                    {loadingGestion === fuente.id ? '...' : 'Eliminar'}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de Subida de PDF */}
      {mostrarModalPDF && (
        <Dialog open={mostrarModalPDF} onClose={() => setMostrarModalPDF(false)}>
          <div className="p-6 max-w-2xl mx-auto">
            {!resultadoPDF ? (
              // Formulario de subida
              <div>
                <h3 className="text-lg font-semibold mb-4">Subir PDF/Catálogo</h3>
                
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-blue-900 mb-2">¿Qué hace esta función?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Extrae automáticamente todo el texto del PDF</li>
                    <li>• Detecta el título del documento</li>
                    <li>• Limpia y organiza el contenido</li>
                    <li>• Asigna prioridad según la sección actual</li>
                    <li>• Integra directamente al sistema de conocimiento IA</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Seleccionar archivo PDF
                    </label>
                    <input
                      id="pdf-upload"
                      type="file"
                      accept=".pdf"
                      onChange={manejarSeleccionPDF}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {archivoPDF && (
                      <div className="mt-2 p-3 bg-green-50 rounded-lg">
                        <p className="text-sm text-green-800">
                          ✅ Archivo seleccionado: <strong>{archivoPDF.name}</strong>
                        </p>
                        <p className="text-xs text-green-600">
                          Tamaño: {Math.round(archivoPDF.size / 1024)}KB
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Proveedor/Empresa (opcional)
                    </label>
                    <Input
                      value={proveedorPDF}
                      onChange={(e) => setProveedorPDF(e.target.value)}
                      placeholder="Nombre del proveedor o empresa"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoría (opcional)
                    </label>
                    <Input
                      value={categoriaPDF}
                      onChange={(e) => setCategoriaPDF(e.target.value)}
                      placeholder="Tipo de documento: catálogo, manual, etc."
                    />
                  </div>
                  
                  {/* Configuración de Tarifa */}
                  <div className="border-t pt-4">
                    <div className="flex items-center mb-3">
                      <input
                        type="checkbox"
                        id="es-tarifa"
                        checked={esTarifa}
                        onChange={(e) => setEsTarifa(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="es-tarifa" className="ml-2 block text-sm font-medium text-gray-700">
                        📊 Este documento es una tarifa de precios
                      </label>
                    </div>
                    
                    {esTarifa && (
                      <div className="ml-6 space-y-3 p-4 bg-blue-50 rounded-lg">
                        <h4 className="text-sm font-semibold text-blue-900 mb-3">Configuración de Tarifa</h4>
                        
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="puede-dar-precios"
                            checked={puedeProporcionarPrecios}
                            onChange={(e) => setPuedeProporcionarPrecios(e.target.checked)}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                          />
                          <label htmlFor="puede-dar-precios" className="ml-2 block text-sm text-gray-700">
                            ✅ Permitir que la IA proporcione precios de esta tarifa
                          </label>
                        </div>
                        
                        {puedeProporcionarPrecios && (
                          <div className="space-y-3 mt-3 p-3 bg-white rounded border">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                💰 Porcentaje de recarga sobre precio base (%)
                              </label>
                              <Input
                                type="number"
                                min="0"
                                step="0.1"
                                value={porcentajeRecarga}
                                onChange={(e) => setPorcentajeRecarga(Number(e.target.value))}
                                placeholder="Ej: 15.5"
                                className="w-full"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                Se aplicará este porcentaje adicional sobre el precio base de la tarifa
                              </p>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                🔧 Precio de instalación por unidad (€)
                              </label>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={precioInstalacionPorUnidad}
                                onChange={(e) => setPrecioInstalacionPorUnidad(Number(e.target.value))}
                                placeholder="Ej: 25.00"
                                className="w-full"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                Coste adicional de instalación que se sumará por unidad
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      📋 <strong>Prioridad automática:</strong> {obtenerPrioridadPorSeccion()} - {obtenerDescripcionSeccion()}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button 
                    color="green" 
                    onClick={subirPDF}
                    disabled={loadingPDF || !archivoPDF}
                  >
                    {loadingPDF ? 'Procesando...' : '📤 Subir y Procesar PDF'}
                  </Button>
                  <Button
                    color="dark/zinc"
                    onClick={limpiarModalPDF}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              // Resultado del procesamiento
              <div>
                <h3 className="text-lg font-semibold mb-4">PDF Procesado Exitosamente</h3>
                
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-green-900 mb-2">✅ Procesamiento completado</h4>
                  <p className="text-sm text-green-800">
                    El PDF ha sido procesado y agregado al sistema de conocimiento de la IA.
                  </p>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-medium text-gray-900 mb-2">Información del archivo:</h5>
                    <div className="text-sm space-y-1">
                      <p><strong>Título:</strong> {resultadoPDF.titulo}</p>
                      <p><strong>Páginas:</strong> {resultadoPDF.totalPaginas}</p>
                      <p><strong>Tamaño:</strong> {resultadoPDF.tamaño}KB</p>
                      <p><strong>Palabras extraídas:</strong> {resultadoPDF.palabras}</p>
                      {resultadoPDF.autor && <p><strong>Autor:</strong> {resultadoPDF.autor}</p>}
                      <p><strong>Prioridad:</strong> {resultadoPDF.prioridad}</p>
                      <p><strong>Proveedor:</strong> {resultadoPDF.proveedor}</p>
                      <p><strong>Categoría:</strong> {resultadoPDF.categoria}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button color="blue" onClick={limpiarModalPDF}>
                    Subir Otro PDF
                  </Button>
                  <Button color="green" onClick={limpiarModalPDF}>
                    Finalizar
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Dialog>
      )}

      {/* Modal de Scraping de Dominio Completo */}
      {mostrarScrapingCompleto && (
        <Dialog open={mostrarScrapingCompleto} onClose={() => setMostrarScrapingCompleto(false)}>
          <div className="p-6 max-w-4xl mx-auto">
            {urlsEncontradas.length === 0 ? (
              // Paso 1: Explorar dominio
              <div>
                <h3 className="text-lg font-semibold mb-4">Escanear Dominio Completo</h3>
                
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-blue-900 mb-2">¿Qué hace esta función?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Busca el sitemap del dominio automáticamente</li>
                    <li>• Encuentra todas las páginas públicas disponibles</li>
                    <li>• Te permite seleccionar qué páginas extraer</li>
                    <li>• Extrae contenido de múltiples páginas de una vez</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dominio a escanear
                    </label>
                    <Input
                      value={dominioCompleto}
                      onChange={(e) => setDominioCompleto(e.target.value)}
                      placeholder="ejemplo.com (sin https://)"
                    />
                  </div>
                  
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      ⚠️ <strong>Importante:</strong> Este proceso puede tardar varios minutos dependiendo del tamaño del sitio.
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button 
                    color="blue" 
                    onClick={explorarDominioCompleto}
                    disabled={loadingCompleto}
                  >
                    {loadingCompleto ? 'Explorando...' : '🔍 Explorar Dominio'}
                  </Button>
                  <Button
                    color="dark/zinc"
                    onClick={limpiarScrapingCompleto}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              // Paso 2: Seleccionar URLs y extraer
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  URLs Encontradas en {dominioCompleto}
                </h3>
                
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <p className="text-green-800">
                    ✅ Se encontraron <strong>{urlsEncontradas.length} páginas</strong> en el dominio.
                    Selecciona las que quieres extraer:
                  </p>
                </div>

                {loadingCompleto && progresoCompleto.total > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg mb-4">
                    <h4 className="font-medium text-blue-900 mb-2">Extrayendo contenido...</h4>
                    <div className="bg-blue-200 rounded-full h-2 mb-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(progresoCompleto.actual / progresoCompleto.total) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-blue-800">
                      {progresoCompleto.actual}/{progresoCompleto.total} - {progresoCompleto.url}
                    </p>
                  </div>
                )}
                
                <div className="flex gap-3 mb-4">
                  <Button color="green" onClick={seleccionarTodasUrls}>
                    Seleccionar Todas ({urlsEncontradas.length})
                  </Button>
                  <Button color="zinc" onClick={deseleccionarTodasUrls}>
                    Deseleccionar Todas
                  </Button>
                  <div className="text-sm text-gray-600 flex items-center">
                    Seleccionadas: {urlsSeleccionadas.length}/{urlsEncontradas.length}
                  </div>
                </div>
                
                <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4 space-y-2">
                  {urlsEncontradas.map((url, index) => (
                    <div key={index} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        checked={urlsSeleccionadas.includes(url)}
                        onChange={() => toggleUrlSeleccionada(url)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm flex-1 font-mono">{url}</span>
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button 
                    color="green" 
                    onClick={extraerDominioCompleto}
                    disabled={loadingCompleto || urlsSeleccionadas.length === 0}
                  >
                    {loadingCompleto ? 'Extrayendo...' : `🚀 Extraer ${urlsSeleccionadas.length} Páginas`}
                  </Button>
                  <Button 
                    color="zinc"
                    onClick={() => {
                      setUrlsEncontradas([]);
                      setUrlsSeleccionadas([]);
                    }}
                  >
                    ← Volver a Explorar
                  </Button>
                  <Button
                    color="dark/zinc"
                    onClick={limpiarScrapingCompleto}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Dialog>
      )}

      {/* Modal de Edición de Fuente */}
      {mostrarEditarFuente && fuenteEditando && (
        <Dialog open={mostrarEditarFuente} onClose={() => setMostrarEditarFuente(false)}>
          <div className="p-6 max-w-3xl mx-auto">
            <h3 className="text-lg font-semibold mb-4">Editar Fuente de Conocimiento</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título
                </label>
                <Input
                  value={fuenteEditando.titulo}
                  onChange={(e) => setFuenteEditando({...fuenteEditando, titulo: e.target.value})}
                  placeholder="Título del documento"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contenido
                </label>
                <textarea
                  value={fuenteEditando.contenido}
                  onChange={(e) => setFuenteEditando({...fuenteEditando, contenido: e.target.value})}
                  placeholder="Contenido del documento..."
                  rows={10}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proveedor (opcional)
                  </label>
                  <Input
                    value={fuenteEditando.proveedor}
                    onChange={(e) => setFuenteEditando({...fuenteEditando, proveedor: e.target.value})}
                    placeholder="Nombre del proveedor"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoría (opcional)
                  </label>
                  <Input
                    value={fuenteEditando.categoria}
                    onChange={(e) => setFuenteEditando({...fuenteEditando, categoria: e.target.value})}
                    placeholder="Categoría del documento"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prioridad
                </label>
                <select
                  value={fuenteEditando.prioridad}
                  onChange={(e) => setFuenteEditando({...fuenteEditando, prioridad: parseInt(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>1 - Máxima (Dominio principal)</option>
                  <option value={2}>2 - Alta (PDFs y catálogos)</option>
                  <option value={3}>3 - Media (Proveedores)</option>
                  <option value={4}>4 - Baja (Webs secundarias)</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button 
                color="green" 
                onClick={guardarEdicionFuente}
                disabled={loadingGestion === fuenteEditando.id}
              >
                {loadingGestion === fuenteEditando.id ? 'Guardando...' : '✅ Guardar Cambios'}
              </Button>
              <Button
                color="zinc"
                onClick={cancelarEdicion}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Modal de Web Scraping */}
      {mostrarModalScraping && (
        <Dialog open={mostrarModalScraping} onClose={() => setMostrarModalScraping(false)}>
          <div className="p-6">
            {!contenidoExtraido ? (
              // Paso 1: Configuración de extracción
              <div>
                <h3 className="text-lg font-semibold mb-4">Extraer Contenido desde URL</h3>
                
                <div className="bg-blue-50 p-3 rounded-lg mb-4">
                  <p className="text-sm text-blue-800">
                    💡 <strong>Consejo:</strong> Solo necesitas pegar la URL. El dominio y nombre se extraen automáticamente.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL a extraer
                    </label>
                    <Input
                      value={urlScraping}
                      onChange={(e) => setUrlScraping(e.target.value)}
                      placeholder="https://ejemplo.com/pagina"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dominio (opcional)
                    </label>
                    <Input
                      value={dominioScraping}
                      onChange={(e) => setDominioScraping(e.target.value)}
                      placeholder="ejemplo.com (se extrae automáticamente si se deja vacío)"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre del dominio (opcional)
                    </label>
                    <Input
                      value={nombreDominioScraping}
                      onChange={(e) => setNombreDominioScraping(e.target.value)}
                      placeholder="Mi Empresa (se genera automáticamente si se deja vacío)"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prioridad
                    </label>
                    <select 
                      value={prioridadScraping}
                      onChange={(e) => setPrioridadScraping(Number(e.target.value))}
                      className="block w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value={1}>1 - Máxima (Web oficial)</option>
                      <option value={2}>2 - Alta (Documentación propia)</option>
                      <option value={3}>3 - Media (Proveedores)</option>
                      <option value={4}>4 - Baja (Referencias)</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button 
                    color="blue" 
                    onClick={extraerContenidoURL}
                    disabled={loadingScraping}
                  >
                    {loadingScraping ? 'Extrayendo...' : 'Extraer Contenido'}
                  </Button>
                  <Button
                    color="dark/zinc"
                    onClick={() => setMostrarModalScraping(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              // Paso 2: Revisión y edición del contenido
              <div>
                <h3 className="text-lg font-semibold mb-4">Revisar Contenido Extraído</h3>
                
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-blue-900 mb-2">Contenido original extraído:</h4>
                  <p><strong>URL:</strong> {contenidoExtraido.url}</p>
                  <p><strong>Título:</strong> {contenidoExtraido.titulo}</p>
                  <p><strong>Fecha:</strong> {contenidoExtraido.fecha}</p>
                  <p><strong>Descripción:</strong> {contenidoExtraido.descripcion}</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Título (editable)
                    </label>
                    <Input
                      value={tituloEditado}
                      onChange={(e) => setTituloEditado(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contenido (editable)
                    </label>
                    <Textarea
                      value={contenidoEditado}
                      onChange={(e) => setContenidoEditado(e.target.value)}
                      rows={10}
                      placeholder="Revisa y edita el contenido extraído"
                    />
                  </div>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg mt-4">
                  <h4 className="font-medium text-yellow-800 mb-2">Pasos recomendados de revisión:</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Verifica que el contenido sea relevante</li>
                    <li>• Elimina información no importante</li>
                    <li>• Corrige errores de formato</li>
                    <li>• Asegúrate de que el título sea descriptivo</li>
                  </ul>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button 
                    color="green" 
                    onClick={aprobarContenidoExtraido}
                    disabled={loading}
                  >
                    <CheckIcon className="w-4 h-4 mr-2" />
                    {loading ? 'Guardando...' : 'Aprobar y Guardar'}
                  </Button>
                  <Button 
                    color="red"
                    onClick={() => {
                      if (confirm('¿Descartar este contenido extraído?')) {
                        limpiarModalScraping();
                      }
                    }}
                  >
                    <XMarkIcon className="w-4 h-4 mr-2" />
                    Rechazar
                  </Button>
                  <Button
                    color="dark/zinc"
                    onClick={() => setContenidoExtraido(null)}
                  >
                    ← Volver a Configuración
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
} 