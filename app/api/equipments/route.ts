import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { verifyToken, getTokenFromHeader } from '../../lib/auth'

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const equipments = await prisma.userEquipment.findMany({
      where: { userId: payload.userId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ equipments })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const { name, category, brand, price, purchaseDate, status, notes } = await req.json()
    
    const equipment = await prisma.userEquipment.create({
      data: {
        userId: payload.userId,
        name,
        category,
        brand,
        price: price ? parseFloat(price) : null,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        status,
        notes,
      },
    })

    return NextResponse.json({ equipment, message: '添加成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const { id, ...data } = await req.json()
    
    const equipment = await prisma.userEquipment.update({
      where: { id, userId: payload.userId },
      data: {
        ...data,
        price: data.price ? parseFloat(data.price) : null,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
      },
    })

    return NextResponse.json({ equipment, message: '更新成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    
    if (!id) return NextResponse.json({ error: '缺少 ID' }, { status: 400 })

    await prisma.userEquipment.delete({ where: { id, userId: payload.userId } })
    return NextResponse.json({ message: '删除成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}