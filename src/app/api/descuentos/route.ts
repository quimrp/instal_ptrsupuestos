import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'
import type { Descuento } from '@/types/descuentos'

const descuentosPath = path.join(process.cwd(), 'src/data/descuentos.json')

function leerDescuentos(): Descuento[] {
  try {
    const data = readFileSync(descuentosPath, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    console.error('Error leyendo descuentos:', error)
    return []
  }
}

function escribirDescuentos(descuentos: Descuento[]): void {
  try {
    writeFileSync(descuentosPath, JSON.stringify(descuentos, null, 2), 'utf8')
    console.log('✅ Descuentos guardados correctamente')
  } catch (error) {
    console.error('❌ Error escribiendo descuentos:', error)
    throw error
  }
}

function generarId(): string {
  return 'desc' + Date.now().toString()
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const presupuestoId = searchParams.get('presupuestoId')
    const estado = searchParams.get('estado')
    
    const descuentos = leerDescuentos()
    
    let descuentosFiltrados = descuentos
    
    if (presupuestoId) {
      descuentosFiltrados = descuentos.filter(d => 
        d.presupuestoId === presupuestoId || !d.presupuestoId
      )
    }
    
    if (estado) {
      descuentosFiltrados = descuentosFiltrados.filter(d => d.estado === estado)
    }
    
    console.log(`📊 Descuentos encontrados: ${descuentosFiltrados.length}`)
    
    return NextResponse.json(descuentosFiltrados)
  } catch (error) {
    console.error('Error obteniendo descuentos:', error)
    return NextResponse.json({ error: 'Error obteniendo descuentos' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar campos requeridos
    const { nombre, descripcion, tipo, valor, fechaInicio, fechaFin, condicion, estado, creadoPor } = body
    
    if (!nombre || !descripcion || !tipo || valor === undefined || !fechaInicio || !fechaFin || !condicion || !estado) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }
    
    // Crear nuevo descuento
    const nuevoDescuento: Descuento = {
      id: generarId(),
      nombre,
      descripcion,
      tipo,
      valor: Number(valor),
      fechaInicio,
      fechaFin,
      condicion,
      estado,
      presupuestoId: body.presupuestoId || null,
      packId: body.packId || null,
      creadoPor: creadoPor || 'admin',
      aplicadoEn: null
    }
    
    // Leer descuentos existentes
    const descuentos = leerDescuentos()
    
    // Agregar el nuevo
    descuentos.push(nuevoDescuento)
    
    // Guardar
    escribirDescuentos(descuentos)
    
    console.log('✅ Nuevo descuento creado:', nuevoDescuento.nombre)
    
    return NextResponse.json(nuevoDescuento, { status: 201 })
  } catch (error) {
    console.error('❌ Error creando descuento:', error)
    return NextResponse.json({ error: 'Error creando descuento' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, ...datosActualizados } = await request.json()
    
    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    }
    
    const descuentos = leerDescuentos()
    const indice = descuentos.findIndex(d => d.id === id)
    
    if (indice === -1) {
      return NextResponse.json({ error: 'Descuento no encontrado' }, { status: 404 })
    }
    
    // Actualizar el descuento
    descuentos[indice] = {
      ...descuentos[indice],
      ...datosActualizados,
      id // Mantener el ID original
    }
    
    escribirDescuentos(descuentos)
    
    console.log(`✅ Descuento actualizado: ${descuentos[indice].nombre}`)
    return NextResponse.json({ 
      success: true, 
      descuento: descuentos[indice],
      message: 'Descuento actualizado correctamente' 
    })
    
  } catch (error) {
    console.error('❌ Error actualizando descuento:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    }
    
    const descuentos = leerDescuentos()
    const indice = descuentos.findIndex(d => d.id === id)
    
    if (indice === -1) {
      return NextResponse.json({ error: 'Descuento no encontrado' }, { status: 404 })
    }
    
    // Verificar si el descuento ya fue aplicado
    if (descuentos[indice].aplicadoEn) {
      return NextResponse.json({ 
        error: 'No se puede eliminar un descuento que ya ha sido aplicado' 
      }, { status: 400 })
    }
    
    const descuentoEliminado = descuentos[indice]
    descuentos.splice(indice, 1)
    
    escribirDescuentos(descuentos)
    
    console.log(`🗑️ Descuento eliminado: ${descuentoEliminado.nombre}`)
    return NextResponse.json({ 
      success: true, 
      message: 'Descuento eliminado correctamente' 
    })
    
  } catch (error) {
    console.error('❌ Error eliminando descuento:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { status: 500 }
    )
  }
}
