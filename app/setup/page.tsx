import { redirect } from 'next/navigation'
import AIConfigPanel from '../components/AIConfigPanel'

export default function SetupPage() {
    if (typeof window !== 'undefined') {
        const config = localStorage.getItem('ai_config')
        if (config) {
            const parsed = JSON.parse(config)
            if (parsed.apiKey && parsed.apiKey !== 'your-qwen-api-key-here') {
                redirect('/')
            }
        }
    }

    return (
        <div className="setup-container" style={{ 
            maxWidth: '800px', 
            margin: '50px auto', 
            padding: '40px',
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.1)'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ 
                    color: '#667eea', 
                    fontSize: '32px', 
                    marginBottom: '15px',
                    fontWeight: 'bold'
                }}>
                    徒步中国 AI 智能助手
                </h1>
                <p style={{ color: '#666', fontSize: '16px' }}>
                    配置大模型以开始使用智能行程规划服务
                </p>
            </div>

            <div style={{ background: '#f9f9f9', padding: '30px', borderRadius: '15px' }}>
                <h2 style={{ 
                    color: '#333', 
                    marginBottom: '20px', 
                    fontSize: '20px',
                    borderBottom: '2px solid #667eea',
                    paddingBottom: '10px'
                }}>
                    ⚙️ AI 模型配置
                </h2>
                <p style={{ color: '#666', marginBottom: '25px', fontSize: '14px' }}>
                    请配置一个大模型 API 以启用智能对话功能。所有配置信息将安全保存在您的浏览器本地。
                </p>
                
                <AIConfigPanel />
            </div>

            <div style={{ 
                marginTop: '30px', 
                padding: '20px', 
                background: '#e8f5e9', 
                borderRadius: '10px',
                textAlign: 'center'
            }}>
                <p style={{ color: '#2e7d32', margin: 0, fontSize: '14px' }}>
                    ✅ 配置完成后即可开始使用 AI行程规划服务
                </p>
            </div>
        </div>
    )
}
