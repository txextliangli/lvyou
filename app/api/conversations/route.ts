import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { verifyToken, getTokenFromHeader } from '../../lib/auth'

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization'))
    if (!token) return NextResponse.json({ error: '未授权' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload) return NextResponse.json({ error: 'Token 无效' }, { status: 401 })

    const conversations = await prisma.conversation.findMany({
      where: { userId: payload.userId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json({ conversations })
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

    const { agent, messages } = await req.json()
    
    const conversation = await prisma.conversation.create({
      data: {
        userId: payload.userId,
        agent: agent || 'planner',
        messages: {
          create: messages?.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })) || [],
        },
      },
      include: { messages: true },
    })

    return NextResponse.json({ conversation })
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

    const { conversationId, messages } = await req.json()
    
    await prisma.message.deleteMany({ where: { conversationId } })
    
    const conversation = await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        messages: {
          create: messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        },
      },
      include: { messages: true },
    })

    return NextResponse.json({ conversation })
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

    await prisma.conversation.delete({ where: { id, userId: payload.userId } })
    return NextResponse.json({ message: '删除成功' })
  } catch (error) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}