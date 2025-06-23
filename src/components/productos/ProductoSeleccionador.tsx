'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/catalyst/button'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'
import { Field, Label } from '@/components/catalyst/fieldset'
import { Select } from '@/components/catalyst/select'
import { Input } from '@/components/catalyst/input'
import { dataService } from '@/services/dataService'
import { CaracteristicasSeleccionables } from '@/components/presupuestos/CaracteristicasSeleccionables'
import type { LineaPresupuesto, ProductoCaracteristicas, CaracteristicaValor } from '@/services/dataService'

interface ProductoSeleccionadorProps {
  isOpen: boolean
  onClose: () => void
  onProductoSeleccionado: (linea: LineaPresupuesto) => void
  lineaEditando?: LineaPresupuesto | null
}

export function ProductoSeleccionador({ 
  isOpen, 
  onClose, 
  onProductoSeleccionado,
  lineaEditando 
}: ProductoSeleccionadorProps) {
  const [productos, setProductos] = useState<Array<{id: string, nombre: string}>>([])
  const [productoSeleccionado, setProductoSeleccionado] = useState<string>('')
  const [productoCaracteristicas, setProductoCaracteristicas] = useState<ProductoCaracteristicas | null>(null)
  const [caracteristicasPermanentes, setCaracteristicasPermanentes] = useState<Record<string, CaracteristicaValor>>({})
  const [caracteristicasSeleccionables, setCaracteristicasSeleccionables] = useState<Record<string, CaracteristicaValor>>({})
  const [cantidad, setCantidad] = useState<number>(1)
  const [precio, setPrecio] = useState<number>(0)
  const [referencia, setReferencia] = useState<string>('')
  const [nombrePersonalizado, setNombrePersonalizado] = useState<string>('')
  const [tipoProducto, setTipoProducto] = useState<'existente' | 'personalizado'>('existente')

  // Cargar productos disponibles
  useEffect(() => {
    const productosDisponibles = dataService.getProductosDisponibles()
    setProductos(productosDisponibles)
  }, [])

  // Cargar datos si estamos editando
  useEffect(() => {
    if (lineaEditando && isOpen) {
      setTipoProducto(lineaEditando.tipo)
      setProductoSeleccionado(lineaEditando.producto.id)
      setCaracteristicasPermanentes(lineaEditando.caracteristicasPermanentes)
      setCaracteristicasSeleccionables(lineaEditando.caracteristicasSeleccionables)
      setCantidad(lineaEditando.cantidad)
      setPrecio(lineaEditando.precio)
      setReferencia(lineaEditando.referencia || '')
      if (lineaEditando.tipo === 'personalizado') {
        setNombrePersonalizado(lineaEditando.producto.nombre)
      }
    } else {
      // Resetear cuando no estamos editando
      setTipoProducto('existente')
      setProductoSeleccionado('')
      setCaracteristicasPermanentes({})
      setCaracteristicasSeleccionables({})
      setCantidad(1)
      setPrecio(0)
      setReferencia('')
      setNombrePersonalizado('')
    }
  }, [lineaEditando, isOpen])

  // Cuando se selecciona un producto, cargar sus características
  useEffect(() => {
    if (productoSeleccionado && tipoProducto === 'existente') {
      const caracteristicas = dataService.getProductoCaracteristicas(productoSeleccionado)
      if (caracteristicas) {
        setProductoCaracteristicas(caracteristicas)
        
        // Inicializar características permanentes
        const permanentesIniciales: Record<string, CaracteristicaValor> = {}
        Object.entries(caracteristicas.caracteristicasPermanentes).forEach(([nombre, caracteristica]) => {
          permanentesIniciales[nombre] = { valor: caracteristica.opciones?.[0] || '' }
        })
        setCaracteristicasPermanentes(permanentesIniciales)

        // Inicializar características seleccionables
        const seleccionablesIniciales: Record<string, CaracteristicaValor> = {}
        Object.entries(caracteristicas.caracteristicasSeleccionables).forEach(([nombre, caracteristica]) => {
          seleccionablesIniciales[nombre] = {
            valor: caracteristica.opciones?.[0]?.valor || '',
            precio: caracteristica.opciones?.[0]?.precio || 0,
            activada: caracteristica.activadaPorDefecto
          }
        })
        setCaracteristicasSeleccionables(seleccionablesIniciales)

        // Calcular precio inicial
        calcularPrecio(caracteristicas, permanentesIniciales, seleccionablesIniciales)
      }
    }
  }, [productoSeleccionado, tipoProducto])

  const calcularPrecio = (
    caracteristicas: ProductoCaracteristicas,
    permanentes: Record<string, CaracteristicaValor>,
    seleccionables: Record<string, CaracteristicaValor>
  ) => {
    let precioTotal = caracteristicas.precioBase || 0

    // Sumar precios de características seleccionables activadas
    Object.entries(seleccionables).forEach(([nombre, valor]) => {
      if (valor.activada && valor.precio) {
        precioTotal += valor.precio
      }
    })

    setPrecio(precioTotal)
  }

  const handleCaracteristicaUpdate = (nombre: string, valor: CaracteristicaValor) => {
    const nuevasCaracteristicas = {
      ...caracteristicasSeleccionables,
      [nombre]: valor
    }
    setCaracteristicasSeleccionables(nuevasCaracteristicas)
    if (productoCaracteristicas) {
      calcularPrecio(productoCaracteristicas, caracteristicasPermanentes, nuevasCaracteristicas)
    }
  }

  const handleSubmit = () => {
    const linea: LineaPresupuesto = {
      id: lineaEditando?.id || Date.now().toString(),
      tipo: tipoProducto,
      producto: {
        id: tipoProducto === 'existente' ? productoSeleccionado : 'personalizado',
        nombre: tipoProducto === 'existente' 
          ? productos.find(p => p.id === productoSeleccionado)?.nombre || ''
          : nombrePersonalizado,
        imagen: productoCaracteristicas?.imagen
      },
      referencia,
      caracteristicasPermanentes,
      caracteristicasSeleccionables,
      cantidad,
      precio
    }

    onProductoSeleccionado(linea)
    onClose()
  }

  return (
    <Dialog open={isOpen} onClose={onClose} size="4xl">
      <DialogTitle>{lineaEditando ? 'Editar Producto' : 'Seleccionar Producto'}</DialogTitle>
      <DialogDescription>
        {lineaEditando ? 'Modifica los datos del producto' : 'Selecciona un producto y configura sus características'}
      </DialogDescription>
      
      <DialogBody className="space-y-6">
        <Field>
          <Label>Tipo de Producto</Label>
          <Select
            value={tipoProducto}
            onChange={(e) => setTipoProducto(e.target.value as 'existente' | 'personalizado')}
          >
            <option value="existente">Producto Existente</option>
            <option value="personalizado">Producto Personalizado</option>
          </Select>
        </Field>

        {tipoProducto === 'existente' ? (
          <Field>
            <Label>Producto</Label>
            <Select
              value={productoSeleccionado}
              onChange={(e) => setProductoSeleccionado(e.target.value)}
            >
              <option value="">Selecciona un producto</option>
              {productos.map(producto => (
                <option key={producto.id} value={producto.id}>
                  {producto.nombre}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <Field>
            <Label>Nombre del Producto</Label>
            <Input
              value={nombrePersonalizado}
              onChange={(e) => setNombrePersonalizado(e.target.value)}
              placeholder="Introduce el nombre del producto personalizado"
            />
          </Field>
        )}

        <Field>
          <Label>Referencia (Opcional)</Label>
          <Input
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            placeholder="Referencia del producto"
          />
        </Field>

        {/* Características Permanentes */}
        {productoCaracteristicas && Object.keys(productoCaracteristicas.caracteristicasPermanentes).length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Características</h3>
            {Object.entries(productoCaracteristicas.caracteristicasPermanentes).map(([nombre, caracteristica]) => (
              <Field key={nombre}>
                <Label>{caracteristica.label}</Label>
                {caracteristica.tipo === 'select' && caracteristica.opciones ? (
                  <Select
                    value={caracteristicasPermanentes[nombre]?.valor || ''}
                    onChange={(e) => setCaracteristicasPermanentes(prev => ({
                      ...prev,
                      [nombre]: { valor: e.target.value }
                    }))}
                  >
                    {caracteristica.opciones.map(opcion => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    type={caracteristica.tipo === 'number' ? 'number' : 'text'}
                    value={caracteristicasPermanentes[nombre]?.valor || ''}
                    onChange={(e) => setCaracteristicasPermanentes(prev => ({
                      ...prev,
                      [nombre]: { valor: e.target.value }
                    }))}
                    min={caracteristica.min}
                    max={caracteristica.max}
                  />
                )}
              </Field>
            ))}
          </div>
        )}

        {/* Características Seleccionables */}
        {productoCaracteristicas && Object.keys(productoCaracteristicas.caracteristicasSeleccionables).length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Opciones Adicionales</h3>
            <CaracteristicasSeleccionables
              caracteristicas={productoCaracteristicas.caracteristicasSeleccionables}
              valores={caracteristicasSeleccionables}
              onUpdate={handleCaracteristicaUpdate}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field>
            <Label>Cantidad</Label>
            <Input
              type="number"
              min="1"
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
            />
          </Field>
          
          <Field>
            <Label>Precio Unitario</Label>
            <Input
              type="number"
              step="0.01"
              value={precio}
              onChange={(e) => setPrecio(Number(e.target.value))}
              disabled={tipoProducto === 'existente'}
            />
          </Field>
        </div>
      </DialogBody>

      <DialogActions>
        <Button plain onClick={onClose}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={
            (tipoProducto === 'existente' && !productoSeleccionado) ||
            (tipoProducto === 'personalizado' && !nombrePersonalizado.trim()) ||
            cantidad < 1
          }
        >
          {lineaEditando ? 'Actualizar' : 'Añadir'}
        </Button>
      </DialogActions>
    </Dialog>
  )
} 