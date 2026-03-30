export const PROVIDERS = {
    openai: {
        id: 'openai',
        name: 'OpenAI',
        apiKeyEnv: 'OPENAI_API_KEY',
        defaultModel: 'gpt-4o-mini',
        apiUrl: 'https://api.openai.com/v1/chat/completions',
    },
    anthropic: {
        id: 'anthropic',
        name: 'Anthropic',
        apiKeyEnv: 'ANTHROPIC_API_KEY',
        defaultModel: 'claude-sonnet-4-20250514',
        apiUrl: 'https://api.anthropic.com/v1/messages',
    },
    gemini: {
        id: 'gemini',
        name: 'Google Gemini',
        apiKeyEnv: 'GEMINI_API_KEY',
        defaultModel: 'gemini-2.0-flash',
        apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    },
    codingplan: {
        id: 'codingplan',
        name: '阿里云 Coding Plan',
        apiKeyEnv: 'CODINGPLAN_API_KEY',
        defaultModel: 'qwen3.5-plus',
        apiUrl: 'https://coding.dashscope.aliyuncs.com/v1',
        anthropicUrl: 'https://coding.dashscope.aliyuncs.com/apps/anthropic',
        supportCustomUrl: true,
    },
} as const

export type ProviderId = keyof typeof PROVIDERS

export interface ModelConfig {
    id: string
    name: string
    provider: ProviderId
    supportsCustomUrl?: boolean
    supportsVision?: boolean
}

export const MODELS: ModelConfig[] = [
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', supportsVision: true },
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', supportsVision: true },
    { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', provider: 'anthropic', supportsVision: true },
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'anthropic', supportsVision: true },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', supportsVision: true },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'gemini', supportsVision: true },
    { id: 'qwen3.5-plus', name: '千问 3.5 Plus', provider: 'codingplan', supportsVision: true },
    { id: 'qwen3-max-2026-01-23', name: '千问 3 Max', provider: 'codingplan' },
    { id: 'qwen3-coder-next', name: '千问 3 Coder Next', provider: 'codingplan' },
    { id: 'qwen3-coder-plus', name: '千问 3 Coder Plus', provider: 'codingplan' },
    { id: 'glm-5', name: '智谱 GLM-5', provider: 'codingplan' },
    { id: 'glm-4.7', name: '智谱 GLM-4.7', provider: 'codingplan' },
    { id: 'kimi-k2.5', name: 'Kimi K2.5', provider: 'codingplan', supportsVision: true },
    { id: 'MiniMax-M2.5', name: 'MiniMax M2.5', provider: 'codingplan' },
]

export interface ProviderConfig {
    provider: ProviderId | string
    name: string
    defaultModel: string
    models: { id: string; name: string; supportsVision?: boolean }[]
    supportCustomUrl?: boolean
}

export const MODEL_CONFIGS: Record<string, ProviderConfig> = {
    openai: {
        provider: 'openai',
        name: 'OpenAI',
        defaultModel: 'gpt-4o-mini',
        models: [
            { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
            { id: 'gpt-4o', name: 'GPT-4o' },
        ],
    },
    anthropic: {
        provider: 'anthropic',
        name: 'Anthropic',
        defaultModel: 'claude-sonnet-4-20250514',
        models: [
            { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4' },
            { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
        ],
    },
    gemini: {
        provider: 'gemini',
        name: 'Google Gemini',
        defaultModel: 'gemini-2.0-flash',
        models: [
            { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
            { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
        ],
    },
    codingplan: {
        provider: 'codingplan',
        name: '阿里云 Coding Plan',
        defaultModel: 'qwen3.5-plus',
        supportCustomUrl: true,
        models: [
            { id: 'qwen3.5-plus', name: '千问 3.5 Plus', supportsVision: true },
            { id: 'qwen3-max-2026-01-23', name: '千问 3 Max' },
            { id: 'qwen3-coder-next', name: '千问 3 Coder Next' },
            { id: 'qwen3-coder-plus', name: '千问 3 Coder Plus' },
            { id: 'glm-5', name: '智谱 GLM-5' },
            { id: 'glm-4.7', name: '智谱 GLM-4.7' },
            { id: 'kimi-k2.5', name: 'Kimi K2.5', supportsVision: true },
            { id: 'MiniMax-M2.5', name: 'MiniMax M2.5' },
        ],
    },
}

export const MODEL_LIST = Object.values(MODEL_CONFIGS).flatMap(c => c.models)

export const DEFAULT_PROVIDER: ProviderId = 'openai'
export const DEFAULT_MODEL = 'gpt-4o-mini'

export const DEFAULT_CONFIG = {
    provider: 'openai',
    model: 'gpt-4o-mini',
    apiKey: '',
    customApiUrl: '',
}

export function loadConfig() {
    if (typeof window === 'undefined') return DEFAULT_CONFIG
    const saved = localStorage.getItem('ai-config')
    if (saved) {
        try {
            return { ...DEFAULT_CONFIG, ...JSON.parse(saved) }
        } catch {
            return DEFAULT_CONFIG
        }
    }
    return DEFAULT_CONFIG
}

export function saveConfig(config: typeof DEFAULT_CONFIG) {
    if (typeof window === 'undefined') return
    localStorage.setItem('ai-config', JSON.stringify(config))
}

export function getProviderConfig(providerId: ProviderId | string) {
    return MODEL_CONFIGS[providerId] || MODEL_CONFIGS.openai
}

export function getApiUrl(providerId: ProviderId | string): string {
    const config = PROVIDERS[providerId as ProviderId]
    return config?.apiUrl || 'https://api.openai.com/v1/chat/completions'
}

export function getModelConfig(modelId: string): ModelConfig | undefined {
    return MODELS.find(m => m.id === modelId)
}

export const AGENTS = {
    planner: {
        id: 'planner',
        name: '路线规划师',
        description: '规划最佳 hiking 路线',
        systemPrompt: '你是一位专业的徒步路线规划师，熟悉全球热门徒步路线，能够根据用户的需求（难度、距离、海拔、风景偏好）推荐最佳路线。',
    },
    service: {
        id: 'service',
        name: '客服助手',
        description: '解答常见问题',
        systemPrompt: '你是一位热心的徒步客服助手，帮助用户解答关于平台使用、预订、装备等方面的问题。',
    },
    gear: {
        id: 'gear',
        name: '装备顾问',
        description: '推荐装备清单',
        systemPrompt: '你是一位资深的户外装备专家，熟悉各类徒步装备的性能和适用场景，能够为用户推荐合适的装备清单。',
    },
    safety: {
        id: 'safety',
        name: '安全专家',
        description: '提供安全建议',
        systemPrompt: '你是一位专业的户外安全专家，了解各种徒步风险和应对措施，能够提供专业的安全建议。',
    },
}

export const QUICK_ACTIONS = [
    { id: 'hot-routes', label: '热门路线', prompt: '推荐几条热门徒步路线' },
    { id: 'weather', label: '天气查询', prompt: '查询目的地天气情况' },
    { id: 'gear-list', label: '装备清单', prompt: '推荐一套基础徒步装备清单' },
    { id: 'safety', label: '安全须知', prompt: '徒步安全注意事项有哪些？' },
]

export const TOOLS = {
    route: {
        id: 'route',
        label: '路线规划',
        icon: '🗺️',
        prompts: ['如何规划长途徒步路线？', '高海拔徒步路线选择建议'],
    },
    tent: {
        id: 'tent',
        label: '帐篷搭建',
        icon: '⛺',
        prompts: ['帐篷搭建技巧', '露营选址注意事项'],
    },
    climbing: {
        id: 'climbing',
        label: '攀登技巧',
        icon: '🧗',
        prompts: ['基础攀登技巧', '如何克服恐高'],
    },
    clothing: {
        id: 'clothing',
        label: '服装搭配',
        icon: '👕',
        prompts: ['分层穿衣法则', '恶劣天气服装选择'],
    },
    safety: {
        id: 'safety',
        label: '安全急救',
        icon: '🩹',
        prompts: ['户外急救知识', '迷路时的应对措施'],
    },
    activity: {
        id: 'activity',
        label: '活动组织',
        icon: '👥',
        prompts: ['如何组织徒步团体', '徒步活动策划要点'],
    },
}
