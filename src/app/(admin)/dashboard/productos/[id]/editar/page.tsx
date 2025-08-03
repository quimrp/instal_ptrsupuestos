'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/catalyst/button'
import { Input } from '@/components/catalyst/input'
import { Fieldset, Legend, Field, Label } from '@/components/catalyst/fieldset'
import { type CaracteristicaPermanente, type CaracteristicaSeleccionable } from '@/services/dataService'
import { dataService } from '@/services/dataService'
import { CaracteristicasForm } from '@/components/productos/CaracteristicasForm'

type Producto = {
  id: string
  nombre: string
  descripcion?: string
  caracteristicasPermanentes: Record<string, CaracteristicaPermanente>
  caracteristicasSeleccionables: Record<string, CaracteristicaSeleccionable>
  precioBase?: number
  imagen?: string
}

export default function EditarProductoPage() {
  const [producto, setProducto] = useState<Producto | null>(null)
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [caracteristicasPermanentes, setCaracteristicasPermanentes] = useState<Record<string, CaracteristicaPermanente>>({})
  const [caracteristicasSeleccionables, setCaracteristicasSeleccionables] = useState<Record<string, CaracteristicaSeleccionable>>({})
  const [precioBase, setPrecioBase] = useState<number | undefined>(undefined)
  const [imagen, setImagen] = useState<File | null>(null)
  const [imagenActual, setImagenActual] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)
  const router = useRouter()
  const params = useParams()

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        const productoData = await dataService.getProductoCaracteristicas(params.id as string)
        if (productoData) {
          setProducto({
            id: params.id as string,
            nombre: productoData.nombre,
            descripcion: productoData.descripcion,
            caracteristicasPermanentes: productoData.caracteristicasPermanentes || {},
            caracteristicasSeleccionables: productoData.caracteristicasSeleccionables || {},
            precioBase: productoData.precioBase,
            imagen: productoData.imagen
          })
          setNombre(productoData.nombre)
          setDescripcion(productoData.descripcion || '')
          setCaracteristicasPermanentes(productoData.caracteristicasPermanentes || {})
          setCaracteristicasSeleccionables(productoData.caracteristicasSeleccionables || {})
          setPrecioBase(productoData.precioBase)
          setImagenActual(productoData.imagen || null)
          console.log('📷 Imagen cargada del producto:', productoData.imagen ? 'Sí tiene imagen' : 'No tiene imagen')
        }
      } catch (error) {
        console.error('Error al cargar producto:', error)
        setError('Error al cargar el producto')
      } finally {
        setCargando(false)
      }
    }

    if (params.id) {
      cargarProducto()
    }
  }, [params.id])

  const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    console.log('📷 Cambio de imagen:', file ? `Archivo seleccionado: ${file.name} (${file.size} bytes)` : 'Sin archivo')
    setImagen(file)
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        console.log('📷 Preview generado para:', file.name)
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }

  const eliminarImagen = () => {
    setImagen(null)
    setPreview(null)
    setImagenActual(null)
  }

  const handleGuardar = async () => {
    try {
      setError(null)

      if (!nombre.trim()) {
        setError('El nombre del producto es obligatorio')
        return
      }

      console.log('🔧 Iniciando guardado de producto...')
      console.log('📷 Estado de imagen:', { imagen: !!imagen, imagenActual: !!imagenActual })

      // Convertir imagen a base64 si hay una nueva
      let imagenBase64 = imagenActual
      if (imagen) {
        console.log('📷 Convirtiendo nueva imagen a base64...')
        const reader = new FileReader()
        imagenBase64 = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            console.log('✅ Imagen convertida a base64:', reader.result?.toString().substring(0, 50) + '...')
            resolve(reader.result as string)
          }
          reader.readAsDataURL(imagen)
        })
      } else if (imagenActual === null) {
        // Si se eliminó la imagen
        console.log('🗑️ Eliminando imagen actual')
        imagenBase64 = undefined
      }

      const datosActualizacion = {
        nombre: nombre.trim(),
        descripcion,
        caracteristicasPermanentes,
        caracteristicasSeleccionables,
        precioBase,
        imagen: imagenBase64
      }

      console.log('💾 Enviando datos al servidor:', { 
        ...datosActualizacion, 
        imagen: imagenBase64 ? `[Base64 string: ${imagenBase64.substring(0, 50)}...]` : imagenBase64 
      })

      const resultado = await dataService.actualizarProducto(params.id as string, datosActualizacion)

      console.log('✅ Producto actualizado:', resultado)
      router.push(`/dashboard/productos/${params.id}`)
    } catch (error) {
      console.error('❌ Error al guardar producto:', error)
      setError(error instanceof Error ? error.message : 'Error al guardar producto')
    }
  }

  const handleCaracteristicasChange = (
    nuevasCaracteristicasPermanentes: Record<string, CaracteristicaPermanente>,
    nuevasCaracteristicasSeleccionables: Record<string, CaracteristicaSeleccionable>,
    nuevoPrecioBase?: number
  ) => {
    setCaracteristicasPermanentes(nuevasCaracteristicasPermanentes)
    setCaracteristicasSeleccionables(nuevasCaracteristicasSeleccionables)
    setPrecioBase(nuevoPrecioBase)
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
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Editar Producto</h1>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 space-y-6">
        <Fieldset>
          <Legend>Información del Producto</Legend>
          
          <Field className="space-y-2">
            <Label>
              Nombre del Producto
            </Label>
            <Input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Ventana, Puerta, Mampara..."
            />
          </Field>

          <Field className="space-y-2">
            <Label>Descripción del Producto</Label>
            <Input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Producto de madera, vidrio, etc."
            />
          </Field>

          <Field className="space-y-2">
            <Label>Imagen del Producto</Label>
            <div className="space-y-4">
              {/* Mostrar imagen actual o preview */}
              {(preview || imagenActual) && (
                <div className="relative inline-block">
                  <img 
                    src={preview || imagenActual || ''} 
                    alt="Imagen del producto" 
                    className="max-h-40 rounded shadow border"
                  />
                  <Button
                    type="button"
                    onClick={eliminarImagen}
                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                  >
                    ×
                  </Button>
                </div>
              )}
              
              {/* Placeholder si no hay imagen */}
              {!preview && !imagenActual && (
                <div className="max-h-40 w-32 bg-zinc-100 dark:bg-zinc-700 rounded shadow border flex items-center justify-center text-zinc-400">
                  <span className="text-sm">Sin imagen</span>
                </div>
              )}
              
              {/* Input para seleccionar imagen */}
              <Input
                type="file"
                accept="image/*"
                onChange={handleImagenChange}
              />
              
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {imagenActual ? 'Selecciona una nueva imagen para reemplazar la actual' : 'Selecciona una imagen para el producto'}
              </p>
            </div>
          </Field>
        </Fieldset>

        <Fieldset>
          <Legend>Características</Legend>
          <CaracteristicasForm
            caracteristicasPermanentes={caracteristicasPermanentes}
            caracteristicasSeleccionables={caracteristicasSeleccionables}
            precioBase={precioBase}
            onChange={handleCaracteristicasChange}
          />
        </Fieldset>

        <div className="flex justify-end gap-3">
          <Button
            onClick={() => router.push(`/dashboard/productos/${producto.id}`)}
            outline
          >
            Cancelar
          </Button>
          <Button onClick={handleGuardar}>
            Guardar Cambios
          </Button>
        </div>
      </div>
    </div>
  )
} 