// 模型管理模块

// 模型配置
const MODEL_CONFIGS = {
    // 对话模型配置
    'gpt': {
        name: 'GPT',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        requiresKey: true,
        supportedFeatures: ['chat', 'text-generation', 'code-generation'],
        streaming: true,
        defaultParams: {
            model: 'gpt-3.5-turbo',
            temperature: 0.7,
            max_tokens: 1000
        }
    },
    'wenxin': {
        name: '文心一言',
        provider: '百度',
        endpoint: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions_pro',
        requiresKey: true,
        supportedFeatures: ['chat', 'text-generation', 'knowledge-base'],
        streaming: true,
        defaultParams: {
            model: 'ERNIE-Bot',
            temperature: 0.7,
            max_output_tokens: 1000
        }
    },
    'tongyi': {
        name: '通义千问',
        provider: '阿里云',
        endpoint: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
        requiresKey: true,
        supportedFeatures: ['chat', 'text-generation', 'code-generation'],
        streaming: true,
        defaultParams: {
            model: 'qwen-turbo',
            temperature: 0.7,
            max_tokens: 1000
        }
    },
    'penAI': {
        name: 'penAI',
        provider: 'penAI',
        endpoint: 'https://api.penai.com/v1/chat/completions',
        requiresKey: true,
        supportedFeatures: ['chat', 'text-generation', 'creative-writing'],
        streaming: true,
        defaultParams: {
            model: 'penai-pro',
            temperature: 0.8,
            max_tokens: 1500
        }
    },
    'DALL-ES': {
        name: 'DALL-ES',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1/images/generations',
        requiresKey: true,
        supportedFeatures: ['image-generation'],
        streaming: false,
        defaultParams: {
            model: 'dall-e-3',
            size: '1024x1024',
            n: 1
        }
    },
    'unoAI': {
        name: 'unoAI',
        provider: 'unoAI',
        endpoint: 'https://api.unoai.com/v1/chat/completions',
        requiresKey: true,
        supportedFeatures: ['chat', 'text-generation', 'translation'],
        streaming: true,
        defaultParams: {
            model: 'uno-4b',
            temperature: 0.7,
            max_tokens: 1000
        }
    },
    
    // 图像模型配置
    'dall-e': {
        name: 'DALL-E',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1/images/generations',
        requiresKey: true,
        supportedFeatures: ['image-generation'],
        streaming: false,
        defaultParams: {
            model: 'dall-e-3',
            size: '1024x1024',
            n: 1
        }
    },
    'midjourney': {
        name: 'Midjourney',
        provider: 'Midjourney',
        endpoint: 'https://api.midjourney.com/v1/generate',
        requiresKey: true,
        supportedFeatures: ['image-generation'],
        streaming: false,
        defaultParams: {
            style: 'vivid',
            quality: 'standard',
            aspect_ratio: '1:1'
        }
    },
    'stable-diffusion': {
        name: 'Stable Diffusion',
        provider: 'Stability AI',
        endpoint: 'https://api.stability.ai/v1/generation/stable-diffusion-v1-6/text-to-image',
        requiresKey: true,
        supportedFeatures: ['image-generation'],
        streaming: false,
        defaultParams: {
            width: 512,
            height: 512,
            steps: 30,
            cfg_scale: 7
        }
    }
};

// 模型管理器类
class ModelManager {
    constructor() {
        this.currentChatModel = this.loadDefaultChatModel();
        this.currentImageModel = this.loadDefaultImageModel();
        this.apiKeys = this.loadApiKeys();
        this.initModelListeners();
    }
    
    // 加载默认聊天模型
    loadDefaultChatModel() {
        const savedModel = localStorage.getItem('defaultChatModel');
        return savedModel && MODEL_CONFIGS[savedModel] ? savedModel : 'gpt';
    }
    
    // 加载默认图像模型
    loadDefaultImageModel() {
        const savedModel = localStorage.getItem('defaultImageModel');
        return savedModel && MODEL_CONFIGS[savedModel] ? savedModel : 'dall-e';
    }
    
    // 加载API密钥
    loadApiKeys() {
        const savedKeys = localStorage.getItem('apiKeys');
        return savedKeys ? JSON.parse(savedKeys) : {};
    }
    
    // 保存API密钥
    saveApiKey(model, key) {
        this.apiKeys[model] = key;
        localStorage.setItem('apiKeys', JSON.stringify(this.apiKeys));
        showNotification(`已保存${this.getModelName(model)}的API密钥`);
    }
    
    // 获取API密钥
    getApiKey(model) {
        return this.apiKeys[model] || this.apiKeys[this.getProvider(model)] || '';
    }
    
    // 初始化模型切换监听器
    initModelListeners() {
        // 聊天模型切换
        document.querySelectorAll('input[name="chat-model"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.setCurrentChatModel(e.target.value);
            });
        });
        
        // 图像模型切换
        document.querySelectorAll('input[name="image-model"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.setCurrentImageModel(e.target.value);
            });
        });
        
        // API密钥保存
        document.getElementById('save-api-key').addEventListener('click', () => {
            const apiKey = document.getElementById('api-key').value.trim();
            if (apiKey) {
                const currentModel = this.getCurrentChatModel();
                this.saveApiKey(currentModel, apiKey);
                document.getElementById('api-key').value = '';
            }
        });
    }
    
    // 设置当前聊天模型
    setCurrentChatModel(modelId) {
        if (MODEL_CONFIGS[modelId]) {
            this.currentChatModel = modelId;
            localStorage.setItem('defaultChatModel', modelId);
            document.getElementById('current-model').textContent = `当前模型: ${this.getModelName(modelId)}`;
            this.updateModelSettingsVisibility();
        }
    }
    
    // 获取当前聊天模型
    getCurrentChatModel() {
        return this.currentChatModel;
    }
    
    // 设置当前图像模型
    setCurrentImageModel(modelId) {
        if (MODEL_CONFIGS[modelId]) {
            this.currentImageModel = modelId;
            localStorage.setItem('defaultImageModel', modelId);
        }
    }
    
    // 获取当前图像模型
    getCurrentImageModel() {
        return this.currentImageModel;
    }
    
    // 获取模型配置
    getModelConfig(modelId) {
        return MODEL_CONFIGS[modelId] || null;
    }
    
    // 获取模型名称
    getModelName(modelId) {
        return MODEL_CONFIGS[modelId]?.name || modelId;
    }
    
    // 获取模型提供商
    getProvider(modelId) {
        return MODEL_CONFIGS[modelId]?.provider || '';
    }
    
    // 获取API端点
    getEndpoint(modelId) {
        return MODEL_CONFIGS[modelId]?.endpoint || '';
    }
    
    // 检查模型是否支持流式响应
    supportsStreaming(modelId) {
        return MODEL_CONFIGS[modelId]?.streaming || false;
    }
    
    // 检查模型是否需要API密钥
    requiresApiKey(modelId) {
        return MODEL_CONFIGS[modelId]?.requiresKey || false;
    }
    
    // 检查模型是否支持特定功能
    supportsFeature(modelId, feature) {
        return MODEL_CONFIGS[modelId]?.supportedFeatures.includes(feature) || false;
    }
    
    // 获取默认参数
    getDefaultParams(modelId) {
        return { ...MODEL_CONFIGS[modelId]?.defaultParams } || {};
    }
    
    // 更新模型设置可见性
    updateModelSettingsVisibility() {
        const currentModel = this.getCurrentChatModel();
        const streamCheckbox = document.getElementById('stream-response');
        
        // 根据模型是否支持流式响应更新复选框状态
        streamCheckbox.disabled = !this.supportsStreaming(currentModel);
        if (!this.supportsStreaming(currentModel)) {
            streamCheckbox.checked = false;
        }
    }
    
    // 创建请求配置
    createRequestConfig(modelId, prompt, options = {}) {
        const config = this.getDefaultParams(modelId);
        const apiKey = this.getApiKey(modelId);
        
        // 合并用户选项
        Object.assign(config, options);
        
        // 根据模型类型设置请求体
        let requestBody = {};
        
        if (this.supportsFeature(modelId, 'chat')) {
            // 聊天模型
            requestBody = {
                model: config.model,
                messages: [
                    { role: 'system', content: 'You are a helpful assistant.' },
                    { role: 'user', content: prompt }
                ],
                temperature: config.temperature || 0.7,
                max_tokens: config.max_tokens || 1000,
                stream: options.stream !== undefined ? options.stream : this.supportsStreaming(modelId)
            };
        } else if (this.supportsFeature(modelId, 'image-generation')) {
            // 图像生成模型
            requestBody = {
                model: config.model || modelId,
                prompt: prompt,
                size: config.size || '1024x1024',
                n: config.n || 1
            };
        }
        
        // 创建完整请求配置
        return {
            url: this.getEndpoint(modelId),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(this.requiresApiKey(modelId) && apiKey ? {
                    'Authorization': `Bearer ${apiKey}`
                } : {})
            },
            body: JSON.stringify(requestBody)
        };
    }
    
    // 处理API响应
    async processResponse(response, modelId) {
        // 根据是否流式响应处理不同
        if (this.supportsStreaming(modelId) && response.headers.get('content-type')?.includes('text/event-stream')) {
            return this.processStreamResponse(response);
        } else {
            const data = await response.json();
            return this.extractResponseContent(data, modelId);
        }
    }
    
    // 处理流式响应
    async processStreamResponse(response) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = '';
        
        return new Promise((resolve) => {
            function read() {
                reader.read().then(({ done, value }) => {
                    if (done) {
                        resolve(fullResponse);
                        return;
                    }
                    
                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n');
                    
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.substring(6);
                            if (data === '[DONE]') {
                                resolve(fullResponse);
                                return;
                            }
                            
                            try {
                                const parsed = JSON.parse(data);
                                const content = parsed.choices[0]?.delta?.content;
                                if (content) {
                                    fullResponse += content;
                                }
                            } catch (e) {
                                console.error('Error parsing stream chunk:', e);
                            }
                        }
                    }
                    
                    read();
                });
            }
            
            read();
        });
    }
    
    // 提取响应内容
    extractResponseContent(data, modelId) {
        if (this.supportsFeature(modelId, 'chat')) {
            // 聊天模型响应
            return data.choices?.[0]?.message?.content || '';
        } else if (this.supportsFeature(modelId, 'image-generation')) {
            // 图像模型响应
            return data.data?.[0]?.url || '';
        } else {
            // 其他模型响应
            return data.text || data.result || JSON.stringify(data);
        }
    }
    
    // 测试模型连接
    async testModelConnection(modelId) {
        try {
            const config = this.createRequestConfig(modelId, '你好，请确认连接正常');
            const response = await fetch(config.url, {
                method: config.method,
                headers: config.headers,
                body: config.body
            });
            
            if (response.ok) {
                return { success: true, message: '连接成功' };
            } else {
                return { success: false, message: `连接失败: ${response.statusText}` };
            }
        } catch (error) {
            return { success: false, message: `连接错误: ${error.message}` };
        }
    }
    
    // 获取可用模型列表
    getAvailableModels(feature = null) {
        if (feature) {
            return Object.keys(MODEL_CONFIGS).filter(modelId => 
                MODEL_CONFIGS[modelId].supportedFeatures.includes(feature)
            );
        }
        return Object.keys(MODEL_CONFIGS);
    }
    
    // 导出模型配置
    exportModelConfig() {
        return {
            defaultChatModel: this.currentChatModel,
            defaultImageModel: this.currentImageModel,
            apiKeys: this.apiKeys
        };
    }
    
    // 导入模型配置
    importModelConfig(config) {
        if (config.defaultChatModel && MODEL_CONFIGS[config.defaultChatModel]) {
            this.setCurrentChatModel(config.defaultChatModel);
        }
        if (config.defaultImageModel && MODEL_CONFIGS[config.defaultImageModel]) {
            this.setCurrentImageModel(config.defaultImageModel);
        }
        if (config.apiKeys) {
            this.apiKeys = { ...this.apiKeys, ...config.apiKeys };
            localStorage.setItem('apiKeys', JSON.stringify(this.apiKeys));
        }
    }
}

// 全局模型管理器实例
let modelManager = null;

// 初始化模型管理器
export function initModelManager() {
    if (!modelManager) {
        modelManager = new ModelManager();
    }
    return modelManager;
}

// 获取模型管理器实例
export function getModelManager() {
    if (!modelManager) {
        return initModelManager();
    }
    return modelManager;
}

// 提供简化的API调用函数
export async function callModelAPI(modelId, prompt, options = {}) {
    const manager = getModelManager();
    
    // 检查模型是否存在
    if (!manager.getModelConfig(modelId)) {
        throw new Error(`Model ${modelId} not found`);
    }
    
    // 检查API密钥（如果需要）
    if (manager.requiresApiKey(modelId) && !manager.getApiKey(modelId)) {
        throw new Error(`${manager.getModelName(modelId)} 需要API密钥`);
    }
    
    try {
        // 创建请求配置
        const requestConfig = manager.createRequestConfig(modelId, prompt, options);
        
        // 发送请求
        const response = await fetch(requestConfig.url, {
            method: requestConfig.method,
            headers: requestConfig.headers,
            body: requestConfig.body
        });
        
        if (!response.ok) {
            throw new Error(`API错误: ${response.status} ${response.statusText}`);
        }
        
        // 处理响应
        return await manager.processResponse(response, modelId);
    } catch (error) {
        console.error('模型API调用错误:', error);
        throw error;
    }
}

// 简化的聊天模型调用
export async function chatWithModel(prompt, options = {}) {
    const manager = getModelManager();
    const modelId = options.modelId || manager.getCurrentChatModel();
    
    // 确保使用的是支持聊天的模型
    if (!manager.supportsFeature(modelId, 'chat')) {
        throw new Error(`模型 ${modelId} 不支持聊天功能`);
    }
    
    return callModelAPI(modelId, prompt, options);
}

// 简化的图像生成调用
export async function generateImage(prompt, options = {}) {
    const manager = getModelManager();
    const modelId = options.modelId || manager.getCurrentImageModel();
    
    // 确保使用的是支持图像生成的模型
    if (!manager.supportsFeature(modelId, 'image-generation')) {
        throw new Error(`模型 ${modelId} 不支持图像生成功能`);
    }
    
    // 添加图像特定参数
    const imageOptions = {
        ...options,
        size: options.size || '1024x1024',
        n: options.n || 1
    };
    
    return callModelAPI(modelId, prompt, imageOptions);
}