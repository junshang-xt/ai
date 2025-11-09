// API接口模块

import { showNotification, saveData, loadData } from './utils.js';
import { getStorageManager } from './storage.js';

// API客户端基类
class APIClient {
    constructor(baseUrl, apiKey) {
        this.baseUrl = baseUrl;
        this.apiKey = apiKey;
        this.timeout = 30000; // 30秒超时
    }
    
    // 设置API密钥
    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }
    
    // 设置超时时间
    setTimeout(timeout) {
        this.timeout = timeout;
    }
    
    // 构建请求头
    getHeaders(customHeaders = {}) {
        return {
            'Content-Type': 'application/json',
            ...customHeaders
        };
    }
    
    // 处理响应
    async handleResponse(response) {
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || errorData.message || `请求失败: ${response.status}`);
        }
        
        // 检查响应类型
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        }
        
        return await response.text();
    }
    
    // 基础请求方法
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                headers: this.getHeaders(options.headers)
            });
            
            clearTimeout(timeoutId);
            return await this.handleResponse(response);
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('请求超时，请检查网络连接');
            }
            
            throw error;
        }
    }
    
    // GET请求
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        
        return await this.request(url, {
            method: 'GET'
        });
    }
    
    // POST请求
    async post(endpoint, data = {}) {
        return await this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    
    // PUT请求
    async put(endpoint, data = {}) {
        return await this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    
    // DELETE请求
    async delete(endpoint) {
        return await this.request(endpoint, {
            method: 'DELETE'
        });
    }
}

// GPT模型API客户端
class GPTAPIClient extends APIClient {
    constructor(apiKey, baseUrl = 'https://api.openai.com/v1') {
        super(baseUrl, apiKey);
    }
    
    getHeaders(customHeaders = {}) {
        return {
            ...super.getHeaders(customHeaders),
            'Authorization': `Bearer ${this.apiKey}`
        };
    }
    
    // 发送聊天请求
    async chat(messages, model = 'gpt-3.5-turbo', stream = false, options = {}) {
        const data = {
            model,
            messages,
            stream,
            ...options
        };
        
        try {
            if (stream) {
                return await this.streamChat(data);
            } else {
                const response = await this.post('/chat/completions', data);
                return response.choices?.[0]?.message?.content || '';
            }
        } catch (error) {
            console.error('GPT API错误:', error);
            showNotification(`GPT请求失败: ${error.message}`, 'error');
            throw error;
        }
    }
    
    // 流式聊天请求
    async streamChat(data) {
        return new Promise((resolve, reject) => {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);
            
            fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(data),
                signal: controller.signal
            }).then(response => {
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    response.json().then(errorData => {
                        reject(new Error(errorData.error?.message || `请求失败: ${response.status}`));
                    }).catch(() => {
                        reject(new Error(`请求失败: ${response.status}`));
                    });
                    return;
                }
                
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let fullResponse = '';
                
                const processChunk = ({ done, value }) => {
                    if (done) {
                        resolve(fullResponse);
                        return;
                    }
                    
                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n').filter(line => line.trim());
                    
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6);
                            if (data === '[DONE]') {
                                resolve(fullResponse);
                                return;
                            }
                            
                            try {
                                const parsed = JSON.parse(data);
                                const content = parsed.choices?.[0]?.delta?.content;
                                if (content) {
                                    fullResponse += content;
                                    // 触发进度回调
                                    if (data.onProgress) {
                                        data.onProgress(fullResponse);
                                    }
                                }
                            } catch (e) {
                                console.error('解析流数据失败:', e);
                            }
                        }
                    }
                    
                    reader.read().then(processChunk).catch(reject);
                };
                
                reader.read().then(processChunk).catch(reject);
            }).catch(error => {
                clearTimeout(timeoutId);
                if (error.name === 'AbortError') {
                    reject(new Error('请求超时，请检查网络连接'));
                } else {
                    reject(error);
                }
            });
        });
    }
    
    // 生成图像
    async generateImage(prompt, model = 'dall-e-3', options = {}) {
        const data = {
            model,
            prompt,
            n: options.n || 1,
            size: options.size || '1024x1024',
            ...options
        };
        
        try {
            const response = await this.post('/images/generations', data);
            return response.data.map(item => item.url);
        } catch (error) {
            console.error('DALL-E API错误:', error);
            showNotification(`图像生成失败: ${error.message}`, 'error');
            throw error;
        }
    }
}

// 文心一言API客户端
class WenxinAPIClient extends APIClient {
    constructor(apiKey, secretKey, baseUrl = 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop') {
        super(baseUrl);
        this.apiKey = apiKey;
        this.secretKey = secretKey;
        this.accessToken = null;
        this.tokenExpiresAt = 0;
    }
    
    // 获取访问令牌
    async getAccessToken() {
        const now = Date.now();
        
        // 如果令牌有效，直接返回
        if (this.accessToken && now < this.tokenExpiresAt) {
            return this.accessToken;
        }
        
        try {
            const response = await fetch(`https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${this.apiKey}&client_secret=${this.secretKey}`);
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error_description || '获取访问令牌失败');
            }
            
            this.accessToken = data.access_token;
            this.tokenExpiresAt = now + (data.expires_in - 300) * 1000; // 提前5分钟过期
            return this.accessToken;
        } catch (error) {
            console.error('获取文心一言访问令牌失败:', error);
            showNotification(`获取文心一言访问令牌失败: ${error.message}`, 'error');
            throw error;
        }
    }
    
    // 发送聊天请求
    async chat(messages, model = 'ernie-bot-turbo', stream = false, options = {}) {
        const accessToken = await this.getAccessToken();
        const url = `${this.baseUrl}/chat/completions_pro?access_token=${accessToken}`;
        
        const data = {
            model,
            messages,
            stream,
            ...options
        };
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(data)
            });
            
            const result = await this.handleResponse(response);
            return result.result || '';
        } catch (error) {
            console.error('文心一言API错误:', error);
            showNotification(`文心一言请求失败: ${error.message}`, 'error');
            throw error;
        }
    }
}

// 通义千问API客户端
class TongyiAPIClient extends APIClient {
    constructor(apiKey, baseUrl = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation') {
        super(baseUrl, apiKey);
    }
    
    getHeaders(customHeaders = {}) {
        return {
            ...super.getHeaders(customHeaders),
            'Authorization': `Bearer ${this.apiKey}`
        };
    }
    
    // 发送聊天请求
    async chat(messages, model = 'qwen-turbo', stream = false, options = {}) {
        const data = {
            model,
            input: {
                messages
            },
            parameters: {
                incremental_output: stream,
                ...options
            }
        };
        
        try {
            const response = await this.post('', data);
            return response.output?.text || '';
        } catch (error) {
            console.error('通义千问API错误:', error);
            showNotification(`通义千问请求失败: ${error.message}`, 'error');
            throw error;
        }
    }
}

// 本地模型客户端（用于演示和开发）
class LocalModelClient {
    constructor() {
        this.delay = 50; // 模拟延迟
    }
    
    // 模拟聊天响应
    async chat(messages, model = 'local-gpt', stream = false, options = {}) {
        const lastMessage = messages[messages.length - 1].content;
        
        let responseText = this.generateMockResponse(lastMessage, model);
        
        if (stream && options.onProgress) {
            return await this.mockStreamResponse(responseText, options.onProgress);
        }
        
        await this.sleep(this.delay * responseText.length / 10);
        return responseText;
    }
    
    // 模拟图像生成
    async generateImage(prompt, model = 'local-dall-e', options = {}) {
        await this.sleep(2000); // 模拟生成时间
        
        // 返回示例图像URL
        return [
            `https://source.unsplash.com/random/600x600?${encodeURIComponent(prompt)}`
        ];
    }
    
    // 模拟音频生成
    async generateAudio(text, model = 'local-tts', options = {}) {
        await this.sleep(1500); // 模拟生成时间
        
        // 返回示例音频URL
        return 'https://example.com/mock-audio.mp3';
    }
    
    // 模拟文档解析
    async analyzeDocument(content, model = 'local-doc', options = {}) {
        await this.sleep(1000); // 模拟解析时间
        
        return {
            summary: `这是一份${content.length}字符的文档摘要。文档主要讨论了${this.getDocumentType(content)}相关内容。`,
            keywords: ['示例', '关键词1', '关键词2', '摘要'],
            structure: [{ title: '主要内容', level: 1 }]
        };
    }
    
    // 模拟代码生成
    async generateCode(prompt, model = 'local-code', options = {}) {
        await this.sleep(1200); // 模拟生成时间
        
        return this.generateMockCode(prompt);
    }
    
    // 生成模拟响应
    generateMockResponse(prompt, model) {
        const responses = {
            'local-gpt': [
                '这是一个基于本地模型的响应。',
                '我理解您的问题，让我为您提供一些见解。',
                '根据您的输入，我可以提供以下建议：',
                '这个问题很有意思，让我仔细分析一下。',
                '感谢您的提问，我很乐意帮助您解决这个问题。'
            ],
            'local-ernie': [
                '我是本地文心一言模型，很高兴为您服务。',
                '根据您的需求，我可以提供以下信息。',
                '这个问题我可以回答，让我为您详细说明。'
            ],
            'local-qwen': [
                '我是本地通义千问模型，我将为您解答。',
                '针对您的问题，以下是我的思考。',
                '感谢您的咨询，我来为您分析这个问题。'
            ]
        };
        
        const modelResponses = responses[model] || responses['local-gpt'];
        const baseResponse = modelResponses[Math.floor(Math.random() * modelResponses.length)];
        
        // 根据输入添加一些相关内容
        if (prompt.includes('你好') || prompt.includes('hello')) {
            return baseResponse + ' 您好！有什么我可以帮助您的吗？';
        } else if (prompt.includes('代码') || prompt.includes('code')) {
            return baseResponse + ' 关于代码相关问题，我可以帮您生成、解释或调试代码。';
        } else if (prompt.includes('图像') || prompt.includes('图片') || prompt.includes('image')) {
            return baseResponse + ' 我可以帮您生成各种类型的图像，只需提供详细描述。';
        }
        
        return baseResponse + ' 这是一个示例响应，在实际使用中会根据您的API配置生成更准确的内容。';
    }
    
    // 生成模拟代码
    generateMockCode(prompt) {
        if (prompt.includes('JavaScript') || prompt.includes('js')) {
            return `// 模拟JavaScript代码生成\nfunction helloWorld() {\n  console.log("Hello, World!");\n}\n\n// 示例函数\nfunction processData(data) {\n  return data.map(item => item * 2).filter(item => item > 10);\n}\n\n// 异步函数示例\nasync function fetchData(url) {\n  try {\n    const response = await fetch(url);\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error("获取数据失败:", error);\n    throw error;\n  }\n}`;
        } else if (prompt.includes('Python') || prompt.includes('py')) {
            return `# 模拟Python代码生成\ndef hello_world():\n    print("Hello, World!")\n\n# 示例函数\ndef process_data(data):\n    return [x * 2 for x in data if x * 2 > 10]\n\n# 异步函数示例\nasync def fetch_data(url):\n    import aiohttp\n    async with aiohttp.ClientSession() as session:\n        async with session.get(url) as response:\n            return await response.json()`;
        } else if (prompt.includes('HTML') || prompt.includes('CSS')) {
            return `<!-- 模拟HTML/CSS代码生成 -->\n<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    .container {\n      max-width: 800px;\n      margin: 0 auto;\n      padding: 20px;\n    }\n    .title {\n      color: #333;\n      text-align: center;\n    }\n  </style>\n</head>\n<body>\n  <div class="container">\n    <h1 class="title">示例页面</h1>\n    <p>这是一个示例HTML页面。</p>\n  </div>\n</body>\n</html>`;
        }
        
        return `// 默认代码响应\n// 根据您的需求，这里应该是相应的代码生成结果\n// 请提供更具体的需求以获得更准确的代码`;
    }
    
    // 获取文档类型
    getDocumentType(content) {
        if (content.includes('销售') || content.includes('营销') || content.includes('产品')) {
            return '商业';
        } else if (content.includes('技术') || content.includes('开发') || content.includes('代码')) {
            return '技术';
        } else if (content.includes('报告') || content.includes('分析') || content.includes('数据')) {
            return '分析';
        }
        return '通用';
    }
    
    // 模拟流式响应
    async mockStreamResponse(text, onProgress) {
        return new Promise((resolve) => {
            let currentIndex = 0;
            let fullResponse = '';
            
            const interval = setInterval(() => {
                if (currentIndex < text.length) {
                    // 每次添加1-3个字符
                    const chunkSize = Math.min(Math.floor(Math.random() * 3) + 1, text.length - currentIndex);
                    const chunk = text.substring(currentIndex, currentIndex + chunkSize);
                    fullResponse += chunk;
                    currentIndex += chunkSize;
                    
                    if (onProgress) {
                        onProgress(fullResponse);
                    }
                } else {
                    clearInterval(interval);
                    resolve(fullResponse);
                }
            }, 50);
        });
    }
    
    // 休眠函数
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// API管理器
class APIManager {
    constructor() {
        this.clients = {};
        this.defaultClient = null;
        this.storageManager = getStorageManager();
        this.loadAPIKeys();
    }
    
    // 加载API密钥
    loadAPIKeys() {
        this.apiKeys = this.storageManager.load('apiKeys', {});
    }
    
    // 保存API密钥
    saveAPIKeys() {
        this.storageManager.save('apiKeys', this.apiKeys);
    }
    
    // 设置API密钥
    setAPIKey(service, key, secret = null) {
        this.apiKeys[service] = { key, secret };
        this.saveAPIKeys();
        
        // 如果已经初始化了客户端，更新其密钥
        if (this.clients[service]) {
            if (service === 'wenxin' && secret) {
                this.clients[service] = new WenxinAPIClient(key, secret);
            } else {
                this.clients[service].setApiKey(key);
            }
        }
        
        showNotification(`已更新${this.getServiceName(service)}的API密钥`, 'success');
    }
    
    // 获取API客户端
    getClient(service) {
        if (!this.clients[service]) {
            this.initClient(service);
        }
        return this.clients[service];
    }
    
    // 初始化客户端
    initClient(service) {
        const apiKeyInfo = this.apiKeys[service];
        
        switch (service) {
            case 'gpt':
                this.clients[service] = new GPTAPIClient(apiKeyInfo?.key || '');
                break;
            case 'wenxin':
                this.clients[service] = new WenxinAPIClient(apiKeyInfo?.key || '', apiKeyInfo?.secret || '');
                break;
            case 'tongyi':
                this.clients[service] = new TongyiAPIClient(apiKeyInfo?.key || '');
                break;
            default:
                // 对于未配置的服务，使用本地模拟客户端
                this.clients[service] = new LocalModelClient();
        }
    }
    
    // 获取服务名称
    getServiceName(service) {
        const names = {
            'gpt': 'GPT',
            'wenxin': '文心一言',
            'tongyi': '通义千问',
            'local': '本地模型'
        };
        return names[service] || service;
    }
    
    // 检查API密钥是否已配置
    hasAPIKey(service) {
        return !!this.apiKeys[service]?.key;
    }
    
    // 获取已配置的服务列表
    getConfiguredServices() {
        return Object.keys(this.apiKeys).filter(service => this.hasAPIKey(service));
    }
    
    // 清除API密钥
    clearAPIKey(service) {
        delete this.apiKeys[service];
        this.saveAPIKeys();
        
        // 重置客户端
        delete this.clients[service];
        
        showNotification(`已清除${this.getServiceName(service)}的API密钥`, 'info');
    }
    
    // 测试API连接
    async testConnection(service) {
        try {
            const client = this.getClient(service);
            
            // 根据不同服务进行测试
            if (service === 'gpt') {
                await client.chat([{ role: 'user', content: '你好' }], 'gpt-3.5-turbo', false);
            } else if (service === 'wenxin') {
                await client.chat([{ role: 'user', content: '你好' }], 'ernie-bot-turbo', false);
            } else if (service === 'tongyi') {
                await client.chat([{ role: 'user', content: '你好' }], 'qwen-turbo', false);
            } else {
                // 本地模型直接返回成功
                return { success: true, message: '本地模型测试成功' };
            }
            
            return { success: true, message: `${this.getServiceName(service)}连接测试成功` };
        } catch (error) {
            console.error(`${service}连接测试失败:`, error);
            return { success: false, message: error.message };
        }
    }
}

// 全局API管理器实例
let apiManager = null;

// 初始化API管理器
export function initAPI() {
    if (!apiManager) {
        apiManager = new APIManager();
    }
    return apiManager;
}

// 获取API管理器实例
export function getAPIManager() {
    if (!apiManager) {
        return initAPI();
    }
    return apiManager;
}

// 导出简化的API函数

// 设置API密钥
export function setAPIKey(service, key, secret = null) {
    const manager = getAPIManager();
    return manager.setAPIKey(service, key, secret);
}

// 获取API客户端
export function getClient(service) {
    const manager = getAPIManager();
    return manager.getClient(service);
}

// 测试API连接
export async function testAPIConnection(service) {
    const manager = getAPIManager();
    return await manager.testConnection(service);
}

// 获取配置的API密钥
export function getAPIKeys() {
    const manager = getAPIManager();
    return manager.apiKeys;
}

// 清除API密钥
export function clearAPIKey(service) {
    const manager = getAPIManager();
    return manager.clearAPIKey(service);
}