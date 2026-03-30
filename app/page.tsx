'use client'

import { useState, useEffect } from 'react'

export default function HomePage() {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const features = [
        { icon: '🗺️', title: '智能路线规划', desc: '根据您的体能和时间，推荐最佳徒步路线' },
        { icon: '🎒', title: '装备智能推荐', desc: '专业装备建议，让您的行程更加轻松' },
        { icon: '⚠️', title: '安全实时指导', desc: '风险预警与应急预案，保障您的安全' },
        { icon: '📍', title: '位置智能服务', desc: '基于定位的周边推荐与天气查询' },
    ]

    const stats = [
        { num: '1000+', label: '精选路线' },
        { num: '50+', label: '城市覆盖' },
        { num: '10万+', label: '用户信赖' },
    ]

    return (
        <div className="home-container">
            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                
                .home-container {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    overflow-x: hidden;
                }
                
                /* 装饰背景 */
                .bg-decoration {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    pointer-events: none;
                    overflow: hidden;
                }
                
                .bg-circle {
                    position: absolute;
                    border-radius: 50%;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.1));
                    filter: blur(60px);
                }
                
                .bg-circle-1 { width: 600px; height: 600px; top: -200px; right: -100px; }
                .bg-circle-2 { width: 400px; height: 400px; bottom: -100px; left: -100px; }
                .bg-circle-3 { width: 300px; height: 300px; top: 50%; left: 50%; transform: translate(-50%, -50%); }
                
                /* 导航栏 */
                .navbar {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    padding: 20px 40px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 100;
                    background: rgba(0, 0, 0, 0.1);
                    backdrop-filter: blur(10px);
                }
                
                .nav-logo {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    color: white;
                    font-size: 20px;
                    font-weight: 600;
                }
                
                .nav-logo span { font-size: 28px; }
                
                .nav-btn {
                    display: inline-block;
                    padding: 10px 24px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 24px;
                    color: white;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.3s;
                    text-decoration: none;
                }
                
                .nav-btn:hover {
                    background: rgba(255, 255, 255, 0.2);
                    transform: translateY(-2px);
                    color: white;
                }
                
                /* Hero区域 */
                .hero {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    padding: 120px 20px 80px;
                    text-align: center;
                    position: relative;
                    z-index: 1;
                }
                
                .hero-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 16px;
                    background: rgba(102, 126, 234, 0.2);
                    border: 1px solid rgba(102, 126, 234, 0.3);
                    border-radius: 24px;
                    color: #a8b4ff;
                    font-size: 13px;
                    margin-bottom: 24px;
                    opacity: 0;
                    transform: translateY(20px);
                    animation: fadeInUp 0.6s ease forwards;
                }
                
                .hero-title {
                    font-size: clamp(32px, 6vw, 56px);
                    font-weight: 700;
                    color: white;
                    margin-bottom: 16px;
                    line-height: 1.2;
                    opacity: 0;
                    transform: translateY(20px);
                    animation: fadeInUp 0.6s ease 0.1s forwards;
                }
                
                .hero-title .highlight {
                    background: linear-gradient(135deg, #667eea, #a8b4ff);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                
                .hero-subtitle {
                    font-size: clamp(16px, 2vw, 20px);
                    color: rgba(255, 255, 255, 0.7);
                    max-width: 600px;
                    margin-bottom: 40px;
                    line-height: 1.6;
                    opacity: 0;
                    transform: translateY(20px);
                    animation: fadeInUp 0.6s ease 0.2s forwards;
                }
                
                .hero-actions {
                    display: flex;
                    gap: 16px;
                    flex-wrap: wrap;
                    justify-content: center;
                    opacity: 0;
                    transform: translateY(20px);
                    animation: fadeInUp 0.6s ease 0.3s forwards;
                }
                
                .btn-primary {
                    display: inline-block;
                    padding: 16px 40px;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    box-shadow: 0 8px 30px rgba(102, 126, 234, 0.4);
                    text-decoration: none;
                }
                
                .btn-primary:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 12px 40px rgba(102, 126, 234, 0.5);
                    color: white;
                }
                
                .btn-secondary {
                    display: inline-block;
                    padding: 16px 40px;
                    background: transparent;
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    border-radius: 12px;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                    text-decoration: none;
                }
                
                .btn-secondary:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 255, 255, 0.5);
                    color: white;
                }
                
                /* 统计数据 */
                .stats-row {
                    display: flex;
                    justify-content: center;
                    gap: 60px;
                    margin-top: 60px;
                    opacity: 0;
                    animation: fadeInUp 0.6s ease 0.4s forwards;
                }
                
                .stat-item {
                    text-align: center;
                }
                
                .stat-num {
                    font-size: 28px;
                    font-weight: 700;
                    color: white;
                }
                
                .stat-label {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.5);
                    margin-top: 4px;
                }
                
                /* 功能区域 */
                .features-section {
                    padding: 80px 20px;
                    position: relative;
                    z-index: 1;
                }
                
                .section-header {
                    text-align: center;
                    margin-bottom: 50px;
                }
                
                .section-title {
                    font-size: clamp(24px, 4vw, 36px);
                    font-weight: 600;
                    color: white;
                    margin-bottom: 12px;
                }
                
                .section-desc {
                    font-size: 16px;
                    color: rgba(255, 255, 255, 0.6);
                }
                
                .features-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
                    gap: 24px;
                    max-width: 1100px;
                    margin: 0 auto;
                }
                
                .feature-card {
                    display: block;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 32px 24px;
                    transition: all 0.3s;
                    cursor: pointer;
                    text-decoration: none;
                    color: inherit;
                }
                
                .feature-card:hover {
                    background: rgba(255, 255, 255, 0.08);
                    border-color: rgba(102, 126, 234, 0.5);
                    transform: translateY(-5px);
                }
                
                .feature-icon {
                    width: 56px;
                    height: 56px;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.2));
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 28px;
                    margin-bottom: 20px;
                }
                
                .feature-title {
                    font-size: 18px;
                    font-weight: 600;
                    color: white;
                    margin-bottom: 10px;
                }
                
                .feature-desc {
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.5);
                    line-height: 1.6;
                }
                
                /* Footer */
                .footer {
                    text-align: center;
                    padding: 40px 20px;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    color: rgba(255, 255, 255, 0.4);
                    font-size: 13px;
                    position: relative;
                    z-index: 1;
                }
                
                /* 动画 */
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                /* 响应式 */
                @media (max-width: 768px) {
                    .navbar {
                        padding: 16px 20px;
                    }
                    
                    .nav-logo { font-size: 18px; }
                    .nav-logo span { font-size: 24px; }
                    .nav-btn { padding: 8px 16px; font-size: 13px; }
                    
                    .hero {
                        padding: 100px 20px 60px;
                    }
                    
                    .hero-actions {
                        flex-direction: column;
                        width: 100%;
                        max-width: 300px;
                    }
                    
                    .btn-primary, .btn-secondary {
                        width: 100%;
                        padding: 14px 24px;
                    }
                    
                    .stats-row {
                        gap: 30px;
                    }
                    
                    .stat-num { font-size: 22px; }
                    
                    .features-section {
                        padding: 60px 20px;
                    }
                    
                    .features-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .feature-card {
                        padding: 24px 20px;
                    }
                }
            `}</style>

            {/* 装饰背景 */}
            <div className="bg-decoration">
                <div className="bg-circle bg-circle-1"></div>
                <div className="bg-circle bg-circle-2"></div>
                <div className="bg-circle bg-circle-3"></div>
            </div>

            {/* 导航栏 */}
            <nav className="navbar">
                <div className="nav-logo">
                    <span>🏔️</span>
                    徒步中国
                </div>
                <a href="/login" className="nav-btn">
                    登录 / 注册
                </a>
            </nav>

            {/* Hero区域 */}
            <section className="hero">
                <div className="hero-badge">
                    ✨ AI 智能驱动
                </div>
                <h1 className="hero-title">
                    开启您的<span className="highlight">智能徒步</span>之旅
                </h1>
                <p className="hero-subtitle">
                    专业AI助手为您规划路线、推荐装备、保障安全，让每一次户外探索都精彩难忘
                </p>
                <div className="hero-actions">
                    <a href="/login" className="btn-primary">
                        立即开始
                    </a>
                    <button className="btn-secondary" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                        了解更多
                    </button>
                </div>
                <div className="stats-row">
                    {stats.map((s, i) => (
                        <div key={i} className="stat-item">
                            <div className="stat-num">{s.num}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 功能区域 */}
            <section className="features-section" id="features">
                <div className="section-header">
                    <h2 className="section-title">核心功能</h2>
                    <p className="section-desc">为户外爱好者打造的智能助手</p>
                </div>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <a key={i} href="/login" className="feature-card">
                            <div className="feature-icon">{f.icon}</div>
                            <h3 className="feature-title">{f.title}</h3>
                            <p className="feature-desc">{f.desc}</p>
                        </a>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                © 2024 徒步中国 · AI智能助手 · 让户外更精彩
            </footer>
        </div>
    )
}