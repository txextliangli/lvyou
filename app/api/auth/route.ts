import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../lib/db'
import { hashPassword, comparePassword, generateToken } from '../../lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, email, password, name, avatar } = body

    if (action === 'register') {
      if (!email || !password || !name) {
        return NextResponse.json({ error: '请填写完整信息' }, { status: 400 })
      }

      const existingUser = await prisma.user.findUnique({ where: { email } })
      if (existingUser) {
        return NextResponse.json({ error: '该邮箱已被注册' }, { status: 400 })
      }

      const hashedPassword = await hashPassword(password)
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          avatar: avatar || '👤',
        },
      })

      const token = generateToken(user)
      const { password: _, ...userWithoutPassword } = user

      return NextResponse.json({ 
        user: userWithoutPassword, 
        token,
        message: '注册成功' 
      })
    }

    if (action === 'login') {
      if (!email || !password) {
        return NextResponse.json({ error: '请填写邮箱和密码' }, { status: 400 })
      }

      const user = await prisma.user.findUnique({ where: { email } })
      if (!user) {
        return NextResponse.json({ error: '用户不存在' }, { status: 401 })
      }

      const isValid = await comparePassword(password, user.password)
      if (!isValid) {
        return NextResponse.json({ error: '密码错误' }, { status: 401 })
      }

      const token = generateToken(user)
      const { password: _, ...userWithoutPassword } = user

      return NextResponse.json({ 
        user: userWithoutPassword, 
        token,
        message: '登录成功' 
      })
    }

    return NextResponse.json({ error: '无效的操作' }, { status: 400 })
  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}