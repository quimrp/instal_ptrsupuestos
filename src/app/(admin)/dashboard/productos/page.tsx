'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/catalyst/button'
import { Heading } from '@/components/catalyst/heading'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
import { Badge } from '@/components/catalyst/badge'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'
import { dataService } from '@/services/dataService'
import type { ProductoCaracteristicas } from '@/services/dataService'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/16/solid'

interface ProductoConId extends ProductoCaracteristicas {
  id: string
}

export default function ProductosPage() {
  const [productos, setProductos] = useState<ProductoConId[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [productoAEliminar, setProductoAEliminar] = useState<ProductoConId | null>(null)
  const [eliminando, setEliminando] = useState(false)

  const cargarProductos = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Obtener la lista de productos disponibles
      const productosDisponibles = dataService.getProductosDisponibles()
      
      // Cargar las características de cada producto
      const productosCompletos: ProductoConId[] = []
      for (const producto of productosDisponibles) {
        const caracteristicas = dataService.getProductoCaracteristicas(producto.id)
        if (caracteristicas) {
          productosCompletos.push({
            id: producto.id,
            ...caracteristicas
          })
        }
      }
      
      setProductos(productosCompletos)
    } catch (err) {
      console.error('Error al cargar productos:', err)
      setError('Error al cargar los productos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarProductos()
  }, [])

  const handleEliminarProducto = async () => {
    if (!productoAEliminar) return

    try {
      setEliminando(true)
      await dataService.eliminarProducto(productoAEliminar.id)
      await cargarProductos() // Recargar la lista
      setProductoAEliminar(null)
    } catch (err) {
      console.error('Error al eliminar producto:', err)
      setError('Error al eliminar el producto')
    } finally {
      setEliminando(false)
    }
  }

  const contarCaracteristicas = (producto: ProductoConId) => {
    const permanentes = Object.keys(producto.caracteristicasPermanentes || {}).length
    const seleccionables = Object.keys(producto.caracteristicasSeleccionables || {}).length
    return permanentes + seleccionables
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando productos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Heading>Gestión de Productos</Heading>
        <Link href="/dashboard/productos/nuevo">
          <Button>
            <PlusIcon className="w-4 h-4 mr-2" />
            Nuevo Producto
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="bg-white shadow-sm ring-1 ring-gray-950/5 rounded-xl">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Producto</TableHeader>
              <TableHeader>Precio Base</TableHeader>
              <TableHeader>Características</TableHeader>
              <TableHeader>Imagen</TableHeader>
              <TableHeader>Acciones</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {productos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  No hay productos registrados
                </TableCell>
              </TableRow>
            ) : (
              productos.map((producto) => (
                <TableRow key={producto.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">
                        {producto.nombre}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {producto.id}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {producto.precioBase ? `€${producto.precioBase.toFixed(2)}` : 'No definido'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <Badge color="blue">
                        {contarCaracteristicas(producto)} características
                      </Badge>
                      {Object.keys(producto.caracteristicasSeleccionables || {}).length > 0 && (
                        <Badge color="green">
                          {Object.keys(producto.caracteristicasSeleccionables).length} opcionales
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {producto.imagen ? (
                      <div className="flex items-center">
                        <img 
                          src={producto.imagen} 
                          alt={producto.nombre}
                          className="w-8 h-8 rounded object-cover"
                        />
                        <span className="ml-2 text-sm text-gray-500">Sí</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Link href={`/dashboard/productos/${producto.id}/editar`}>
                        <Button color="zinc">
                          <PencilIcon className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button 
                        color="red"
                        onClick={() => setProductoAEliminar(producto)}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialog de confirmación para eliminar */}
      <Dialog 
        open={!!productoAEliminar} 
        onClose={() => setProductoAEliminar(null)}
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogDescription>
          ¿Estás seguro de que quieres eliminar el producto &quot;{productoAEliminar?.nombre}&quot;? 
          Esta acción no se puede deshacer.
        </DialogDescription>
        <DialogBody>
          <p className="text-sm text-gray-600">
            Al eliminar este producto, ya no estará disponible para nuevos presupuestos, 
            aunque seguirá apareciendo en presupuestos existentes.
          </p>
        </DialogBody>
        <DialogActions>
          <Button 
            plain 
            onClick={() => setProductoAEliminar(null)}
            disabled={eliminando}
          >
            Cancelar
          </Button>
          <Button 
            color="red" 
            onClick={handleEliminarProducto}
            disabled={eliminando}
          >
            {eliminando ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
} 