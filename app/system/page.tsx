'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { MODEL_CONFIGS, PROVIDERS, loadConfig, saveConfig } from '../lib/ai-config'
import { TrailRoute } from '../lib/trail-data'
import './page.css'

// 动态导入地图组件（禁用SSR）
const TrailMap = dynamic(() => import('../components/TrailMap'), { 
    ssr: false,
    loading: () => <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#f8f9fa' }}>加载地图中...</div>
})

interface Message {
    role: 'user' | 'assistant'
    content: string
}

interface UserData {
    id: string
    name: string
    email: string
    avatar: string
    level: string
    bio?: string
    phone?: string
    _count?: {
        conversations: number
        equipments: number
        trails: number
        challenges: number
    }
}

const AGENTS = {
    planner: {
        name: '徒步行程规划师',
        icon: '🏔️',
        systemPrompt: '你是一位专业的徒步行程规划师，擅长根据用户需求定制个性化的徒步路线。你需要结合户外徒步专业知识、地形地貌、天气条件、用户体能水平等因素，为用户提供科学合理的行程规划建议。'
    },
    service: {
        name: '24小时智能客服',
        icon: '💬',
        systemPrompt: '你是一位24小时在线的智能客服，擅长解答客户关于订单、服务、活动等方面的咨询。你需要提供快速、准确、友好的服务响应。'
    },
    gear: {
        name: '装备推荐顾问',
        icon: '🎒',
        systemPrompt: '你是一位专业的装备推荐顾问，熟悉各类户外装备的性能、品牌和使用场景。你需要根据用户的徒步计划、场地条件和预算，推荐最适合的装备组合。'
    },
    safety: {
        name: '徒步安全专家',
        icon: '⚠️',
        systemPrompt: '你是一位徒步安全专家，具备丰富的户外安全知识和应急处理经验。你需要为用户解答安全风险问题，提供专业的安全建议和应急预案。'
    }
}

const QUICK_ACTIONS = {
    '热门路线': '请推荐3-5天的热门徒步路线，适合新手',
    '天气查询': '查询最近一周的天气情况，显示温度和降雨概率',
    '装备清单': '给我一份徒步必备装备清单，包括基础装备和安全设备',
    '安全须知': '徒步过程中需要注意哪些安全事项？'
}

export default function SystemPage() {
    const router = useRouter()
    const [config, setConfig] = useState({ provider: 'codingplan', model: 'qwen3.5-plus', apiKey: '', customApiUrl: '' })
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [saved, setSaved] = useState(false)
    const [currentAgent, setCurrentAgent] = useState('planner')
    const [conversationHistory, setConversationHistory] = useState<{ role: string; content: string }[]>([])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [location, setLocation] = useState<{ lat: number; lon: number; province: string; city: string; district: string } | null>(null)
    const [locationLoading, setLocationLoading] = useState(false)
    const [currentTime, setCurrentTime] = useState('')
    const [isMobile, setIsMobile] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [settingsTab, setSettingsTab] = useState('profile')
    const [user, setUser] = useState<UserData | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [equipments, setEquipments] = useState<any[]>([])
    const [trails, setTrails] = useState<any[]>([])
    const [challenges, setChallenges] = useState<any[]>([])
    const [bodyMetric, setBodyMetric] = useState<any>(null)
    const [viewMode, setViewMode] = useState<'chat' | 'map'>('chat')
    const [selectedTrail, setSelectedTrail] = useState<TrailRoute | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setMounted(true)
        const storedToken = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')
        
        if (!storedToken || !storedUser) {
            router.push('/login')
            return
        }
        
        setToken(storedToken)
        try {
            setUser(JSON.parse(storedUser))
        } catch {
            router.push('/login')
            return
        }
        
        const stored = loadConfig()
        setConfig(stored)
        setConversationHistory([{ role: 'system', content: AGENTS.planner.systemPrompt }])
        
        // 恢复或获取位置
        const storedLocation = localStorage.getItem('user-location')
        if (storedLocation) {
            try {
                const loc = JSON.parse(storedLocation)
                setLocation(loc)
            } catch {}
        }
        // 自动获取新位置
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords
                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&language=zh&accept-language=zh`)
                        const data = await response.json()
                        const addr = data.address || {}
                        const province = addr.province || addr.state || addr.region || ''
                        const city = addr.city || addr.prefecture || addr.municipality || ''
                        const district = addr.district || addr.county || addr.town || addr.village || ''
                        const newLoc = { lat: latitude, lon: longitude, province, city, district }
                        setLocation(newLoc)
                        localStorage.setItem('user-location', JSON.stringify(newLoc))
                    } catch {
                        setLocation({ lat: latitude, lon: longitude, province: '', city: '', district: '' })
                    }
                },
                () => {},
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }
            )
        }
        
        const checkMobile = () => setIsMobile(window.innerWidth < 768)
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [router])

    // 更新时间
    useEffect(() => {
        const updateTime = () => {
            const now = new Date()
            const hours = String(now.getHours()).padStart(2, '0')
            const minutes = String(now.getMinutes()).padStart(2, '0')
            setCurrentTime(`${hours}:${minutes}`)
        }
        updateTime()
        const timer = setInterval(updateTime, 1000)
        return () => clearInterval(timer)
    }, [])

    const fetchUser = async () => {
        if (!token) return
        try {
            const res = await fetch('/api/user', { headers: { authorization: `Bearer ${token}` } })
            if (res.ok) {
                const data = await res.json()
                setUser(data.user)
                localStorage.setItem('user', JSON.stringify(data.user))
            }
        } catch {}
    }

    const fetchUserData = async () => {
        if (!token) return
        try {
            const [eqRes, trRes, chRes, mtRes] = await Promise.all([
                fetch('/api/equipments', { headers: { authorization: `Bearer ${token}` } }),
                fetch('/api/trails', { headers: { authorization: `Bearer ${token}` } }),
                fetch('/api/challenges', { headers: { authorization: `Bearer ${token}` } }),
                fetch('/api/metrics', { headers: { authorization: `Bearer ${token}` } }),
            ])
            if (eqRes.ok) setEquipments((await eqRes.json()).equipments || [])
            if (trRes.ok) setTrails((await trRes.json()).trails || [])
            if (chRes.ok) setChallenges((await chRes.json()).challenges || [])
            if (mtRes.ok) setBodyMetric((await mtRes.json()).metric)
        } catch {}
    }

    useEffect(() => {
        if (showSettings) fetchUserData()
    }, [showSettings])

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
    }

    const updateProfile = async (updates: Partial<UserData>) => {
        if (!token) return
        try {
            const res = await fetch('/api/user', {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    authorization: `Bearer ${token}` 
                },
                body: JSON.stringify(updates)
            })
            if (res.ok) {
                const data = await res.json()
                setUser(data.user)
                localStorage.setItem('user', JSON.stringify(data.user))
            }
        } catch {}
    }

    const getLocation = async () => {
        if (!navigator.geolocation) {
            return
        }
        
        setLocationLoading(true)
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&language=zh&accept-language=zh`)
                    const data = await response.json()
                    const addr = data.address || {}
                    const province = addr.province || addr.state || addr.region || ''
                    const city = addr.city || addr.prefecture || addr.municipality || ''
                    const district = addr.district || addr.county || addr.town || addr.village || ''
                    setLocation({ lat: latitude, lon: longitude, province, city, district })
                    localStorage.setItem('user-location', JSON.stringify({ lat: latitude, lon: longitude, province, city, district }))
                } catch {
                    setLocation({ lat: latitude, lon: longitude, province: '', city: '', district: '' })
                }
                setLocationLoading(false)
            },
            () => {
                setLocationLoading(false)
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        )
    }

    const locationText = location ? [location.province, location.city, location.district].filter(Boolean).join(' · ') || '定位中...' : '点击定位'

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const switchAgent = (agentId: string) => {
        setCurrentAgent(agentId)
        const agent = AGENTS[agentId as keyof typeof AGENTS]
        setConversationHistory([{ role: 'system', content: agent.systemPrompt }])
        setMessages([{ role: 'assistant', content: `已切换到 ${agent.name}。\n\n${agent.systemPrompt}\n\n请问有什么可以帮您的？` }])
        setSidebarOpen(false)
    }

    const handleQuickAction = (action: string, content: string) => {
        // 热门路线切换到地图视图
        if (action === '热门路线') {
            setViewMode('map')
            setSidebarOpen(false)
            return
        }
        
        if (!config.apiKey) {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ 请先配置 AI 模型！\n\n点击右上角「设置」按钮，配置您的 API Key 后即可开始使用。' }])
            return
        }
        let prompt = content
        if (location) {
            const locText = [location.province, location.city, location.district].filter(Boolean).join('')
            if (locText) {
                if (action === '天气查询') prompt = `查询${locText}最近一周的天气情况，显示温度和降雨概率`
            }
        }
        setInput(prompt)
        setViewMode('chat')
    }

    const handleToolClick = (tool: string) => {
        if (!config.apiKey) {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ 请先配置 AI 模型！\n\n点击右上角「设置」按钮，配置您的 API Key 后即可开始使用。' }])
            return
        }
        const locText = location ? [location.province, location.city, location.district].filter(Boolean).join('') : ''
        const locationContext = locText ? `在${locText}及其周边` : ''
        const prompts: Record<string, string> = {
            '路线': `${locationContext}帮我搜索热门徒步路线，推荐3-5天的行程`,
            '帐篷': `${locationContext}推荐一款适合徒步的帐篷，需要轻便防水`,
            '攀登': '攀登时需要哪些基本装备？',
            '服装': '春秋季徒步适合穿什么服装？',
            '安全': `${locationContext}徒步安全注意事项有哪些？当地有什么特殊风险需要提醒？`,
            '活动': `${locationContext}最近有什么户外徒步活动？`
        }
        setInput(prompts[tool] || '')
    }

    const handleSend = async () => {
        if (!input.trim() || isTyping) return
        
        if (!config.apiKey) {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ 请先配置 AI 模型！\n\n点击右上角「设置」按钮，配置您的 API Key 后即可开始使用。' }])
            return
        }
        
        let userMessage = input.trim()
        
        if (location) {
            const locText = [location.province, location.city, location.district].filter(Boolean).join('')
            if (locText) {
                const locationContext = `\n[用户当前位置：${locText}，经纬度：${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}]\n`
                userMessage = locationContext + userMessage
            }
        }
        
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: input.trim() }])
        setIsTyping(true)
        
        const newHistory = [...conversationHistory, { role: 'user', content: userMessage }]
        setConversationHistory(newHistory)
        
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    messages: newHistory.map(m => ({ role: m.role, content: m.content })), 
                    provider: config.provider, 
                    model: config.model, 
                    apiKey: config.apiKey,
                    customApiUrl: config.customApiUrl 
                })
            })
            const data = await response.json()
            setIsTyping(false)
            
            if (data.message?.content) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.message.content }])
                setConversationHistory(prev => [...prev, { role: 'assistant', content: data.message.content }])
            } else if (data.error) {
                setMessages(prev => [...prev, { role: 'assistant', content: '❌ ' + data.error }])
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，未能获取回复。' }])
            }
        } catch (error) {
            setIsTyping(false)
            setMessages(prev => [...prev, { role: 'assistant', content: '请求失败: ' + error }])
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newProvider = e.target.value
        const providerConfig = MODEL_CONFIGS[newProvider]
        if (providerConfig) {
            const newConfig = { ...config, provider: newProvider, model: providerConfig.models[0]?.id || '', customApiUrl: '' }
            setConfig(newConfig)
            saveConfig(newConfig)
            setSaved(true)
            setTimeout(() => setSaved(false), 2000)
        }
    }

    const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newConfig = { ...config, model: e.target.value }
        setConfig(newConfig)
        saveConfig(newConfig)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const handleSaveApiKey = () => {
        saveConfig(config)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const handleReset = () => {
        const defaultConfig = { provider: 'codingplan', model: 'qwen3.5-plus', apiKey: '', customApiUrl: '' }
        setConfig(defaultConfig)
        saveConfig(defaultConfig)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const providerConfig = MODEL_CONFIGS[config.provider]

    return (
        <div className="app-container">
            <header className="header">
                <div className="header-left">
                    <button className="menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
                    <h1 className="logo">🏔️ 徒步中国</h1>
                </div>
                <div className="header-right">
                    <div className="time-display">{currentTime}</div>
                    <button 
                        className={`location-btn ${location ? 'active' : ''}`}
                        onClick={getLocation}
                        disabled={locationLoading}
                        title="点击重新获取位置"
                    >
                        {locationLoading ? '⏳' : '📍'} {locationText}
                    </button>
                    <div className="agent-badge">
                        <span>🤖</span>
                        <span className="agent-name">{AGENTS[currentAgent as keyof typeof AGENTS]?.name}</span>
                    </div>
                </div>
            </header>

            <div className="main-container">
                {/* Mobile Sidebar Overlay */}
                {mounted && sidebarOpen && isMobile && (
                    <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
                )}

                {/* Sidebar */}
                <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                    <div className="user-info" onClick={() => { setShowSettings(true); setSidebarOpen(false); }}>
                        <div className="user-avatar">{user?.avatar || '👤'}</div>
                        <div className="user-details">
                            <div className="user-name">{user?.name || '用户'}</div>
                            <div className="user-level">{user?.level || '注册会员'}</div>
                        </div>
                        <button className="settings-btn">⚙️</button>
                    </div>
                    
                    <div className="user-stats">
                        <div className="stat-item"><span className="stat-num">{user?._count?.conversations || 0}</span><span className="stat-label">对话</span></div>
                        <div className="stat-item"><span className="stat-num">{user?._count?.trails || 0}</span><span className="stat-label">轨迹</span></div>
                        <div className="stat-item"><span className="stat-num">{user?._count?.challenges || 0}</span><span className="stat-label">挑战</span></div>
                    </div>

                    <div className="section">
                        <div className="section-title">智能助手</div>
                        {Object.entries(AGENTS).map(([id, agent]) => (
                            <div
                                key={id}
                                onClick={() => switchAgent(id)}
                                className={`agent-item ${currentAgent === id ? 'active' : ''}`}
                            >
                                <span className="agent-icon">{agent.icon}</span>
                                <div className="agent-desc">
                                    <div className="agent-item-name">{agent.name}</div>
                                    <div className="agent-item-sub">
                                        {id === 'planner' && '路线设计·行程安排'}
                                        {id === 'service' && '即时问答·服务支持'}
                                        {id === 'gear' && '装备匹配·品牌推荐'}
                                        {id === 'safety' && '风险预警·应急处理'}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="section">
                        <div className="section-title">快捷功能</div>
                        <div className="quick-grid">
                            {Object.entries(QUICK_ACTIONS).map(([label, prompt]) => (
                                <div
                                    key={label}
                                    onClick={() => handleQuickAction(label, prompt)}
                                    className="quick-item"
                                >
                                    <div className="quick-icon">
                                        {label === '热门路线' && '🔥'}
                                        {label === '天气查询' && '🌤️'}
                                        {label === '装备清单' && '🎒'}
                                        {label === '安全须知' && '⚠️'}
                                    </div>
                                    <div className="quick-label">{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="section">
                        <div className="section-title">常用工具</div>
                        <div className="tools-grid">
                            {['路线', '帐篷', '攀登', '服装', '安全', '活动'].map(tool => (
                                <button
                                    key={tool}
                                    onClick={() => handleToolClick(tool)}
                                    className="tool-btn"
                                >
                                    {tool}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Chat Area / Map Area */}
                <main className="chat-area">
                    {viewMode === 'map' ? (
                        <div className="map-view">
                            <div className="map-header">
                                <div className="map-header-left">
                                    <span className="map-title-icon">🗺️</span>
                                    <div className="map-title">热门徒步路线</div>
                                </div>
                                <button className="back-to-chat-btn" onClick={() => setViewMode('chat')}>
                                    ← 返回对话
                                </button>
                            </div>
                            <div className="map-content">
                                <TrailMap onSelectRoute={setSelectedTrail} />
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="chat-header">
                                <div className="chat-header-left">
                                    <span className="chat-agent-icon">{AGENTS[currentAgent as keyof typeof AGENTS]?.icon}</span>
                                    <div className="chat-agent-name">{AGENTS[currentAgent as keyof typeof AGENTS]?.name}</div>
                                </div>
                                <div className="chat-header-right">
                                    <span className={`status-dot ${config.apiKey ? 'configured' : ''}`} title={config.apiKey ? '已配置 API' : '未配置 API'}></span>
                                </div>
                            </div>

                            <div className="messages-container">
                                {messages.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">{AGENTS[currentAgent as keyof typeof AGENTS]?.icon}</div>
                                        <div className="empty-title">我是{AGENTS[currentAgent as keyof typeof AGENTS]?.name}</div>
                                        <div className="empty-desc">
                                            {currentAgent === 'planner' && '我可以帮您规划徒步路线、推荐装备、解答安全风险问题'}
                                            {currentAgent === 'service' && '我可以帮您解答订单、服务、活动等方面的问题'}
                                            {currentAgent === 'gear' && '我可以根据您的需求推荐合适的户外装备'}
                                            {currentAgent === 'safety' && '我可以帮您识别风险、提供安全建议和应急预案'}
                                        </div>
                                    </div>
                                ) : (
                                    messages.map((msg, i) => (
                                        <div key={i} className={`message-row ${msg.role === 'user' ? 'user' : 'assistant'}`}>
                                            <div className={`message-bubble ${msg.role === 'user' ? 'user' : 'assistant'}`}>
                                                <div className="message-avatar">
                                                    {msg.role === 'user' ? '👤' : AGENTS[currentAgent as keyof typeof AGENTS]?.icon}
                                                </div>
                                                <div className="message-content">
                                                    <p>{msg.content}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                {isTyping && (
                                    <div className="typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="input-container">
                                <div className="input-row">
                                    <textarea
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="输入您的问题... (按 Enter 发送)"
                                        className="input-field"
                                        rows={1}
                                    />
                                    <button onClick={handleSend} className="send-btn">➤</button>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>

            {/* Unified Settings Modal */}
            {showSettings && (
                <div className="modal-overlay" onClick={() => setShowSettings(false)}>
                    <div className="settings-modal" onClick={e => e.stopPropagation()}>
                        <div className="settings-header">
                            <h2>⚙️ 设置中心</h2>
                            <button className="modal-close" onClick={() => setShowSettings(false)}>×</button>
                        </div>

                        <div className="settings-tabs">
                            <button className={settingsTab === 'profile' ? 'active' : ''} onClick={() => setSettingsTab('profile')}>👤 个人资料</button>
                            <button className={settingsTab === 'api' ? 'active' : ''} onClick={() => setSettingsTab('api')}>🤖 AI配置</button>
                            <button className={settingsTab === 'equipments' ? 'active' : ''} onClick={() => setSettingsTab('equipments')}>🎒 我的装备</button>
                            <button className={settingsTab === 'trails' ? 'active' : ''} onClick={() => setSettingsTab('trails')}>🗺️ 爬山轨迹</button>
                            <button className={settingsTab === 'challenges' ? 'active' : ''} onClick={() => setSettingsTab('challenges')}>⛰️ 挑战记录</button>
                            <button className={settingsTab === 'body' ? 'active' : ''} onClick={() => setSettingsTab('body')}>💪 身体数据</button>
                        </div>

                        <div className="settings-content">
                            {/* Profile Tab */}
                            {settingsTab === 'profile' && (
                                <div className="settings-section">
                                    <div className="form-group">
                                        <label>选择头像</label>
                                        <div className="avatar-grid">
                                            {['👤', '🏃', '⛰️', '🎒', '🧗', '🏕️', '🌲', '🌄', '🗺️', '🔭', '🌟', '💪'].map(avatar => (
                                                <button
                                                    key={avatar}
                                                    className={`avatar-option ${user?.avatar === avatar ? 'selected' : ''}`}
                                                    onClick={() => updateProfile({ avatar })}
                                                >
                                                    {avatar}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>昵称</label>
                                        <input type="text" value={user?.name || ''} onChange={e => setUser(u => u ? { ...u, name: e.target.value } : null)} onBlur={() => updateProfile({ name: user?.name })} placeholder="请输入昵称" />
                                    </div>
                                    <div className="form-group">
                                        <label>会员等级</label>
                                        <select value={user?.level || '注册会员'} onChange={e => updateProfile({ level: e.target.value })}>
                                            <option value="注册会员">注册会员</option>
                                            <option value="青铜会员">青铜会员</option>
                                            <option value="白银会员">白银会员</option>
                                            <option value="黄金会员">黄金会员</option>
                                            <option value="铂金会员">铂金会员</option>
                                            <option value="钻石会员">钻石会员</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>个人简介</label>
                                        <textarea value={user?.bio || ''} onChange={e => setUser(u => u ? { ...u, bio: e.target.value } : null)} onBlur={() => updateProfile({ bio: user?.bio })} placeholder="介绍一下自己..." rows={3} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #dadce0' }} />
                                    </div>
                                    <div className="modal-actions">
                                        <button className="btn-secondary" onClick={handleLogout} style={{ color: '#c5221f' }}>退出登录</button>
                                    </div>
                                </div>
                            )}

                            {/* API Config Tab */}
                            {settingsTab === 'api' && (
                                <div className="settings-section">
                                    <div className="form-group">
                                        <label>模型提供商</label>
                                        <select value={config.provider} onChange={handleProviderChange}>
                                            {Object.entries(MODEL_CONFIGS).map(([key, p]) => (
                                                <option key={key} value={key}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>模型名称</label>
                                        <select value={config.model} onChange={handleModelChange}>
                                            {providerConfig?.models.map((m) => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>API Key</label>
                                        <input type="password" value={config.apiKey} onChange={e => setConfig({ ...config, apiKey: e.target.value })} placeholder={'请输入 ' + providerConfig?.name + ' 的 API Key'} />
                                    </div>
                                    {config.provider === 'codingplan' && (
                                        <div className="form-group">
                                            <label>自定义 API 地址</label>
                                            <input type="text" value={config.customApiUrl} onChange={e => setConfig({ ...config, customApiUrl: e.target.value })} placeholder="输入自定义 API 地址" />
                                        </div>
                                    )}
                                    <div className="api-info">
                                        <div><strong>API 地址:</strong> {config.provider === 'codingplan' && config.customApiUrl ? config.customApiUrl : PROVIDERS[config.provider as keyof typeof PROVIDERS]?.apiUrl}</div>
                                        <div><strong>环境变量:</strong> {PROVIDERS[config.provider as keyof typeof PROVIDERS]?.apiKeyEnv}</div>
                                    </div>
                                    <div className="modal-actions">
                                        <button className="btn-primary" onClick={handleSaveApiKey}>{saved ? '✓ 已保存' : '保存配置'}</button>
                                        <button className="btn-secondary" onClick={handleReset}>恢复默认</button>
                                    </div>
                                </div>
                            )}

                            {/* Equipments Tab */}
                            {settingsTab === 'equipments' && (
                                <div className="settings-section">
                                    <div className="section-header">
                                        <span>我的装备 ({equipments.length})</span>
                                        <button className="add-btn" onClick={() => {/* TODO: add equipment */}}>+ 添加</button>
                                    </div>
                                    <div className="data-list">
                                        {equipments.length === 0 ? (
                                            <div className="empty-data">暂无装备记录，点击添加</div>
                                        ) : (
                                            equipments.map(e => (
                                                <div key={e.id} className="data-item">
                                                    <div className="data-title">{e.name}</div>
                                                    <div className="data-meta">{e.category} · {e.brand || '未知品牌'}</div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Trails Tab */}
                            {settingsTab === 'trails' && (
                                <div className="settings-section">
                                    <div className="section-header">
                                        <span>爬山轨迹 ({trails.length})</span>
                                        <button className="add-btn" onClick={() => {/* TODO: add trail */}}>+ 添加</button>
                                    </div>
                                    <div className="data-list">
                                        {trails.length === 0 ? (
                                            <div className="empty-data">暂无轨迹记录</div>
                                        ) : (
                                            trails.map(t => (
                                                <div key={t.id} className="data-item">
                                                    <div className="data-title">{t.name}</div>
                                                    <div className="data-meta">{t.location} · {t.distance}km</div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Challenges Tab */}
                            {settingsTab === 'challenges' && (
                                <div className="settings-section">
                                    <div className="section-header">
                                        <span>挑战记录 ({challenges.length})</span>
                                        <button className="add-btn" onClick={() => {/* TODO: add challenge */}}>+ 添加</button>
                                    </div>
                                    <div className="data-list">
                                        {challenges.length === 0 ? (
                                            <div className="empty-data">暂无挑战记录</div>
                                        ) : (
                                            challenges.map(c => (
                                                <div key={c.id} className="data-item">
                                                    <div className="data-title">🏔️ {c.mountainName}</div>
                                                    <div className="data-meta">{c.status} · {c.altitude}m</div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Body Metrics Tab */}
                            {settingsTab === 'body' && (
                                <div className="settings-section">
                                    <div className="section-header">
                                        <span>身体数据</span>
                                        <button className="add-btn" onClick={() => {/* TODO: update body metric */}}>更新</button>
                                    </div>
                                    <div className="metrics-grid">
                                        <div className="metric-card"><div className="metric-value">{bodyMetric?.height || '-'}</div><div className="metric-label">身高(cm)</div></div>
                                        <div className="metric-card"><div className="metric-value">{bodyMetric?.weight || '-'}</div><div className="metric-label">体重(kg)</div></div>
                                        <div className="metric-card"><div className="metric-value">{bodyMetric?.age || '-'}</div><div className="metric-label">年龄</div></div>
                                        <div className="metric-card"><div className="metric-value">{bodyMetric?.fitnessLevel || '-'}</div><div className="metric-label">体能等级</div></div>
                                    </div>
                                    <div className="form-group" style={{ marginTop: '16px' }}>
                                        <label>户外经验</label>
                                        <div className="experience-badge">{bodyMetric?.experience || '未设置'}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
