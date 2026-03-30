'use client'

import { useState } from 'react'
import './login.css'

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [avatar, setAvatar] = useState('👤')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const avatars = ['👤', '🏃', '⛰️', '🎒', '🧗', '🏕️', '🌲', '🌄', '🗺️', '🔭', '🌟', '💪']

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: isLogin ? 'login' : 'register',
                    email,
                    password,
                    name: isLogin ? undefined : name,
                    avatar: isLogin ? undefined : avatar,
                }),
            })

            const data = await res.json()
            setLoading(false)

            if (!res.ok) {
                setError(data.error || '操作失败')
                return
            }

            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))
            window.location.href = '/system'
        } catch (err) {
            setLoading(false)
            setError('网络错误，请重试: ' + (err instanceof Error ? err.message : String(err)))
            console.error('Login error:', err)
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>🏔️ 徒步中国</h1>
                    <p>{isLogin ? '登录您的账户' : '创建新账户'}</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {!isLogin && (
                        <div className="form-group">
                            <label>选择头像</label>
                            <div className="avatar-select">
                                {avatars.map(a => (
                                    <button
                                        key={a}
                                        type="button"
                                        className={avatar === a ? 'selected' : ''}
                                        onClick={() => setAvatar(a)}
                                    >
                                        {a}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {!isLogin && (
                        <div className="form-group">
                            <label>昵称</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="请输入昵称"
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>邮箱</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="请输入邮箱"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>密码</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="请输入密码"
                            required
                            minLength={6}
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? '处理中...' : (isLogin ? '登录' : '注册')}
                    </button>
                </form>

                <div className="login-footer">
                    <span>
                        {isLogin ? '还没有账户？' : '已有账户？'}
                        <button type="button" onClick={() => { setIsLogin(!isLogin); setError('') }}>
                            {isLogin ? '立即注册' : '立即登录'}
                        </button>
                    </span>
                </div>
            </div>
        </div>
    )
}