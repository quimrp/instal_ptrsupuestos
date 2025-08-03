'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import { PencilIcon } from '@heroicons/react/20/solid'
import { type CaracteristicaPermanente, type CaracteristicaSeleccionable } from '@/services/dataService'
import { dataService } from '@/services/dataService'

type Producto = {
  id: string
  nombre: string
  caracteristicasPermanentes: Record<string, CaracteristicaPermanente>
  caracteristicasSeleccionables: Record<string, CaracteristicaSeleccionable>
  precioBase?: number
  imagen?: string
}

export default function DetalleProductoPage() {
  const [producto, setProducto] = useState<Producto | null>(null)
  const [cargando, setCargando] = useState(true)
  const params = useParams()
  const router = useRouter()

  useEffect(() => {
    cargarProducto()
  }, [params.id])

  const cargarProducto = async () => {
    if (typeof params.id !== 'string') return

    const productoData = await dataService.getProductoCaracteristicas(params.id)
    console.log('📷 Datos del producto cargados:', { 
      id: params.id, 
      imagen: productoData?.imagen ? 'Sí tiene imagen' : 'No tiene imagen',
      imagenLength: productoData?.imagen ? productoData.imagen.length : 0
    })
    
    if (productoData) {
      setProducto({
        id: params.id,
        nombre: productoData.nombre,
        caracteristicasPermanentes: productoData.caracteristicasPermanentes || {},
        caracteristicasSeleccionables: productoData.caracteristicasSeleccionables || {},
        precioBase: productoData.precioBase,
        imagen: productoData.imagen
      })
    } else {
      router.push('/dashboard/productos')
    }
    setCargando(false)
  }

  if (cargando) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="text-center">Cargando producto...</div>
      </div>
    )
  }

  if (!producto) {
    return null
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div className="flex gap-6">
          {/* Imagen del producto */}
          <div className="flex-shrink-0">
            {producto.imagen ? (
              <div>
                {console.log('📷 Renderizando imagen:', producto.imagen.substring(0, 50) + '...')}
                <img 
                  src={producto.imagen} 
                  alt={producto.nombre}
                  className="w-32 h-32 object-cover rounded-lg shadow border"
                  onLoad={() => console.log('✅ Imagen cargada correctamente')}
                  onError={(e) => console.error('❌ Error cargando imagen:', e)}
                />
              </div>
            ) : (
              <div className="w-32 h-32 bg-zinc-100 dark:bg-zinc-700 rounded-lg shadow border flex items-center justify-center text-zinc-400">
                {console.log('📷 No hay imagen para mostrar')}
                <span className="text-sm text-center">Sin<br />imagen</span>
              </div>
            )}
          </div>
          
          {/* Información del producto */}
          <div>
            <h1 className="text-2xl font-bold">{producto.nombre}</h1>
            {producto.precioBase !== undefined && (
              <p className="text-lg text-zinc-600 dark:text-zinc-400 mt-1">
                Precio Base: {producto.precioBase}€
              </p>
            )}
          </div>
        </div>
        
        <Button
          onClick={() => router.push(`/dashboard/productos/${producto.id}/editar`)}
          className="gap-2"
        >
          <PencilIcon className="h-5 w-5" />
          Editar Producto
        </Button>
      </div>

      <div className="bg-white dark:bg-zinc-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Características Permanentes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(producto.caracteristicasPermanentes).map(([nombre, caracteristica]) => (
            <div key={nombre} className="bg-zinc-50 dark:bg-zinc-700/50 p-4 rounded-lg">
              <p className="font-medium">{caracteristica.label}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {caracteristica.tipo === 'select' && (
                  <>Opciones: {caracteristica.opciones?.join(', ')}</>
                )}
                {caracteristica.tipo === 'number' && (
                  <>Rango: {caracteristica.min} - {caracteristica.max}</>
                )}
                {caracteristica.tipo === 'text' && (
                  <>Tipo: Texto</>
                )}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Características Seleccionables</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(producto.caracteristicasSeleccionables).map(([nombre, caracteristica]) => (
            <div key={nombre} className="bg-zinc-50 dark:bg-zinc-700/50 p-4 rounded-lg">
              <p className="font-medium">{caracteristica.label}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {caracteristica.tipo === 'select' && (
                  <>Opciones: {caracteristica.opciones?.join(', ')}</>
                )}
                {caracteristica.tipo === 'number' && (
                  <>Rango: {caracteristica.min} - {caracteristica.max}</>
                )}
                {caracteristica.tipo === 'text' && (
                  <>Tipo: Texto</>
                )}
                {caracteristica.precioBase !== undefined && (
                  <><br />Precio Base: {caracteristica.precioBase}€</>
                )}
                {caracteristica.activadaPorDefecto && (
                  <><br />Activada por defecto</>
                )}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 