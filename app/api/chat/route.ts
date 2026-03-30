import { PROVIDERS, DEFAULT_MODEL, DEFAULT_PROVIDER } from '../../lib/ai-config'

export async function POST(req: Request) {
    const { messages, model, provider, apiKey, customApiUrl } = await req.json()
    
    const providerConfig = PROVIDERS[provider as keyof typeof PROVIDERS] || PROVIDERS[DEFAULT_PROVIDER]
    const effectiveApiKey = apiKey || process.env[providerConfig?.apiKeyEnv] || process.env.OPENAI_API_KEY
    
    let effectiveApiUrl = providerConfig.apiUrl
    if (provider === 'codingplan') {
        effectiveApiUrl = customApiUrl || providerConfig.apiUrl
        if (!effectiveApiUrl.endsWith('/chat/completions') && !effectiveApiUrl.includes('/anthropic')) {
            effectiveApiUrl = effectiveApiUrl.replace(/\/$/, '') + '/chat/completions'
        }
    }
    
    if (!effectiveApiKey) {
        return new Response(
            JSON.stringify({ error: '未配置 API Key，请先在设置中配置 AI 模型' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
    }
    
    try {
        const response = await fetch(effectiveApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${effectiveApiKey}`,
            },
            body: JSON.stringify({
                model: model || providerConfig.defaultModel,
                messages: messages,
                temperature: 0.7,
                max_tokens: 1000,
            }),
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error?.message || `API请求失败: ${response.status}`)
        }

        const data = await response.json()
        
        return new Response(JSON.stringify({
            message: {
                role: 'assistant',
                content: data.choices?.[0]?.message?.content || '没有回复内容',
            },
            model: model || providerConfig.defaultModel,
            provider: provider || DEFAULT_PROVIDER,
        }), {
            headers: {
                'Content-Type': 'application/json',
            },
        })
    } catch (error) {
        console.error('AI API Error:', error)
        return new Response(
            JSON.stringify({ 
                error: error instanceof Error ? error.message : '未知错误',
                suggestion: '请检查 API Key 是否正确，或网络连接是否正常'
            }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
    }
}
