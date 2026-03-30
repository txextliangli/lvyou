import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { verifyToken, getTokenFromHeader } from '../../lib/auth'

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const metric = await prisma.bodyMetric.findFirst({
      where: { userId: payload.userId },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json({ metric })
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

    const { height, weight, age, fitnessLevel, experience, healthNotes } = await req.json()
    
    const metric = await prisma.bodyMetric.create({
      data: {
        userId: payload.userId,
        height: height ? parseFloat(height) : null,
        weight: weight ? parseFloat(weight) : null,
        age: age ? parseInt(age) : null,
        fitnessLevel,
        experience,
        healthNotes,
      },
    })

    return NextResponse.json({ metric, message: '保存成功' })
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
    
    const metric = await prisma.bodyMetric.update({
      where: { id, userId: payload.userId },
      data: {
        ...data,
        height: data.height ? parseFloat(data.height) : null,
        weight: data.weight ? parseFloat(data.weight) : null,
        age: data.age ? parseInt(data.age) : null,
      },
    })

    return NextResponse.json({ metric, message: '更新成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}