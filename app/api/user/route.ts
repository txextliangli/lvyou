import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { verifyToken, getTokenFromHeader } from '../../lib/auth'

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token 无效' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        level: true,
        bio: true,
        phone: true,
        createdAt: true,
        _count: {
          select: {
            conversations: true,
            equipments: true,
            trails: true,
            challenges: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: '用户不存在' }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token 无效' }, { status: 401 })
    }

    const body = await req.json()
    const { name, avatar, level, bio, phone } = body

    const user = await prisma.user.update({
      where: { id: payload.userId },
      data: {
        ...(name && { name }),
        ...(avatar && { avatar }),
        ...(level && { level }),
        ...(bio !== undefined && { bio }),
        ...(phone !== undefined && { phone }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        level: true,
        bio: true,
        phone: true,
      },
    })

    return NextResponse.json({ user, message: '更新成功' })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}