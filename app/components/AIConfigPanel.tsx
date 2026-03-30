'use client'

import { useState, useEffect, ChangeEvent } from 'react'
import { MODEL_CONFIGS, loadConfig, saveConfig } from '../lib/ai-config'

export default function AIConfigPanel() {
    const [config, setConfig] = useState({
        provider: 'openai',
        model: 'gpt-4o-mini',
        apiKey: '',
        customApiUrl: '',
    })
    const [isExpanded, setIsExpanded] = useState(false)

    useEffect(() => {
        const stored = loadConfig()
        setConfig(stored)
    }, [])

    const handleProviderChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const newProvider = e.target.value
        const providerConfig = MODEL_CONFIGS[newProvider]
        const newModel = providerConfig?.models[0]?.id || ''
        const newConfig = { ...config, provider: newProvider, model: newModel }
        setConfig(newConfig)
        saveConfig(newConfig)
    }

    const handleModelChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const newConfig = { ...config, model: e.target.value }
        setConfig(newConfig)
        saveConfig(newConfig)
    }

    const handleApiKeyChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newConfig = { ...config, apiKey: e.target.value }
        setConfig(newConfig)
        saveConfig(newConfig)
    }

    const handleCustomUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newConfig = { ...config, customApiUrl: e.target.value }
        setConfig(newConfig)
        saveConfig(newConfig)
    }

    const providerConfig = MODEL_CONFIGS[config.provider]

    return (
        <div className="ai-config-panel">
            <div 
                className="ai-config-toggle"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <span>⚙️ AI模型配置</span>
                <span>{isExpanded ? '▲' : '▼'}</span>
            </div>
            
            {isExpanded && (
                <div className="ai-config-content">
                    <div className="config-item">
                        <label>模型提供商:</label>
                        <select 
                            value={config.provider} 
                            onChange={handleProviderChange}
                            className="config-select"
                        >
                            {Object.entries(MODEL_CONFIGS).map(([key, provider]) => (
                                <option key={key} value={key}>
                                    {provider.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="config-item">
                        <label>模型名称:</label>
                        <select 
                            value={config.model} 
                            onChange={handleModelChange}
                            className="config-select"
                        >
                            {providerConfig.models.map((model) => (
                                <option key={model.id} value={model.id}>
                                    {model.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="config-item">
                        <label>API Key:</label>
                        <input
                            type="password"
                            value={config.apiKey}
                            onChange={handleApiKeyChange}
                            placeholder={`请输入 ${providerConfig.name} 的 API Key`}
                            className="config-input"
                        />
                        <span className="help-text">
                            Key保存在浏览器本地，仅用于调用模型API
                        </span>
                    </div>
                    
                    {providerConfig.supportCustomUrl && (
                        <div className="config-item">
                            <label>自定义API地址:</label>
                            <input
                                type="text"
                                value={config.customApiUrl}
                                onChange={handleCustomUrlChange}
                                placeholder="https://api.example.com/v1/chat/completions"
                                className="config-input"
                            />
                            <span className="help-text">
                                仅对 CodingPlan 等支持自定义URL的提供商生效
                            </span>
                        </div>
                    )}
                    
                    <div className="quick-actions">
                        <button 
                            className="action-btn"
                            onClick={() => {
                                const defaultConfig = {
                                    provider: 'openai',
                                    model: 'gpt-4o-mini',
                                    apiKey: '',
                                    customApiUrl: '',
                                }
                                setConfig(defaultConfig)
                                saveConfig(defaultConfig)
                            }}
                        >
                            恢复默认
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
