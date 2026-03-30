import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { verifyToken, getTokenFromHeader } from '../../lib/auth'

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const trails = await prisma.trailRecord.findMany({
      where: { userId: payload.userId },
      orderBy: { date: 'desc' },
    })

    return NextResponse.json({ trails })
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

    const { name, location, distance, duration, elevation, difficulty, date, notes, gpxData, photos } = await req.json()
    
    const trail = await prisma.trailRecord.create({
      data: {
        userId: payload.userId,
        name,
        location,
        distance: distance ? parseFloat(distance) : null,
        duration: duration ? parseInt(duration) : null,
        elevation: elevation ? parseInt(elevation) : null,
        difficulty,
        date: new Date(date),
        notes,
        gpxData,
        photos,
      },
    })

    return NextResponse.json({ trail, message: '添加成功' })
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

    await prisma.trailRecord.delete({ where: { id, userId: payload.userId } })
    return NextResponse.json({ message: '删除成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}