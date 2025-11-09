// 系统配置文件

const CONFIG = {
    // 应用信息
    app: {
        name: '万能AI部署系统',
        version: '1.0.0',
        description: '支持多模型的AI集成平台',
        defaultLanguage: 'zh-CN'
    },
    
    // API配置
    api: {
        // OpenAI API配置
        openai: {
            baseUrl: 'https://api.openai.com/v1',
            defaultModel: 'gpt-3.5-turbo',
            defaultImageModel: 'dall-e-2',
            timeout: 30000
        },
        
        // 文心一言API配置
        wenxin: {
            baseUrl: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop',
            tokenUrl: 'https://aip.baidubce.com/oauth/2.0/token',
            defaultModel: 'ernie-bot-turbo',
            timeout: 30000
        },
        
        // 通义千问API配置
        tongyi: {
            baseUrl: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
            defaultModel: 'qwen-turbo',
            timeout: 30000
        }
    },
    
    // 模型配置
    models: {
        // 默认文本模型
        defaultTextModel: 'local-gpt',
        
        // 默认图像模型
        defaultImageModel: 'local-dall-e',
        
        // 可用的文本模型列表
        textModels: [
            { id: 'local-gpt', name: '本地模拟模型', requiresApiKey: false },
            { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', requiresApiKey: true, service: 'gpt' },
            { id: 'gpt-4', name: 'GPT-4', requiresApiKey: true, service: 'gpt' },
            { id: 'ernie-bot-turbo', name: '文心一言', requiresApiKey: true, service: 'wenxin' },
            { id: 'qwen-turbo', name: '通义千问', requiresApiKey: true, service: 'tongyi' }
        ],
        
        // 可用的图像模型列表
        imageModels: [
            { id: 'local-dall-e', name: '本地模拟图像', requiresApiKey: false },
            { id: 'dall-e-2', name: 'DALL-E 2', requiresApiKey: true, service: 'gpt' },
            { id: 'dall-e-3', name: 'DALL-E 3', requiresApiKey: true, service: 'gpt' }
        ],
        
        // 默认参数
        defaultParams: {
            temperature: 0.7,
            max_tokens: 2000,
            top_p: 1.0,
            frequency_penalty: 0,
            presence_penalty: 0
        }
    },
    
    // 功能模块配置
    modules: {
        chat: {
            enabled: true,
            maxHistoryLength: 100,
            autoSave: true,
            streamResponse: true
        },
        
        image: {
            enabled: true,
            defaultSize: '1024x1024',
            maxWidth: 1024,
            maxHeight: 1024,
            defaultCount: 1,
            maxCount: 4
        },
        
        music: {
            enabled: true,
            defaultDuration: 30, // 秒
            maxDuration: 120,
            availableStyles: [
                { id: 'classical', name: '古典' },
                { id: 'pop', name: '流行' },
                { id: 'rock', name: '摇滚' },
                { id: 'electronic', name: '电子' },
                { id: 'ambient', name: '环境' },
                { id: 'jazz', name: '爵士' },
                { id: 'country', name: '乡村' }
            ]
        },
        
        document: {
            enabled: true,
            maxFileSize: 20, // MB
            supportedFormats: ['txt', 'pdf', 'doc', 'docx', 'md'],
            maxProcessingTime: 60000, // 毫秒
            autoSave: true
        },
        
        code: {
            enabled: true,
            supportedLanguages: [
                { id: 'javascript', name: 'JavaScript', extension: 'js' },
                { id: 'typescript', name: 'TypeScript', extension: 'ts' },
                { id: 'python', name: 'Python', extension: 'py' },
                { id: 'java', name: 'Java', extension: 'java' },
                { id: 'cpp', name: 'C++', extension: 'cpp' },
                { id: 'c', name: 'C', extension: 'c' },
                { id: 'csharp', name: 'C#', extension: 'cs' },
                { id: 'php', name: 'PHP', extension: 'php' },
                { id: 'ruby', name: 'Ruby', extension: 'rb' },
                { id: 'go', name: 'Go', extension: 'go' },
                { id: 'rust', name: 'Rust', extension: 'rs' },
                { id: 'html', name: 'HTML', extension: 'html' },
                { id: 'css', name: 'CSS', extension: 'css' },
                { id: 'sql', name: 'SQL', extension: 'sql' },
                { id: 'json', name: 'JSON', extension: 'json' },
                { id: 'yaml', name: 'YAML', extension: 'yaml' },
                { id: 'markdown', name: 'Markdown', extension: 'md' }
            ],
            autoSave: true
        }
    },
    
    // 用户系统配置
    user: {
        enabled: true,
        autoLogin: true,
        sessionTimeout: 2592000000, // 30天（毫秒）
        passwordMinLength: 6,
        passwordStrength: 'medium' // 'weak', 'medium', 'strong'
    },
    
    // 存储配置
    storage: {
        maxSize: 50, // MB
        autoCleanupThreshold: 80, // 当达到80%时自动清理
        maxHistoryDays: 30, // 保留30天的历史记录
        enableCompression: false // 是否启用数据压缩
    },
    
    // UI配置
    ui: {
        theme: 'light', // 'light', 'dark', 'system'
        fontSize: 'medium', // 'small', 'medium', 'large'
        sidebarCollapsed: false,
        notificationsEnabled: true,
        animationsEnabled: true,
        responsiveBreakpoints: {
            mobile: 768,
            tablet: 1024
        },
        // 颜色配置（可通过CSS变量覆盖）
        colors: {
            primary: '#4F46E5',
            secondary: '#10B981',
            accent: '#F59E0B',
            error: '#EF4444',
            success: '#10B981',
            warning: '#F59E0B',
            info: '#3B82F6'
        }
    },
    
    // 安全配置
    security: {
        apiKeyEncryption: true,
        localDataEncryption: false,
        rateLimit: {
            enabled: false,
            maxRequests: 60,
            timeWindow: 60000 // 1分钟内
        }
    },
    
    // 调试配置
    debug: {
        enabled: false,
        logLevel: 'info', // 'error', 'warn', 'info', 'debug'
        logToConsole: true,
        logToStorage: false
    },
    
    // 性能配置
    performance: {
        lazyLoad: true,
        resourceCaching: true,
        preloadCriticalAssets: true,
        debounceDelay: 300,
        throttleDelay: 100
    },
    
    // 国际化配置
    i18n: {
        enabled: false,
        defaultLocale: 'zh-CN',
        availableLocales: ['zh-CN', 'en-US']
    },
    
    // 扩展配置（预留接口）
    extensions: {
        enabled: true,
        paths: [],
        defaultExtensions: []
    }
};

// 导出配置对象
export default CONFIG;

// 获取配置的快捷函数
export function getConfig(keys = null) {
    if (!keys) {
        return CONFIG;
    }
    
    // 支持点号分隔的路径，如 'api.openai.baseUrl'
    const keysArray = keys.split('.');
    let value = CONFIG;
    
    for (const key of keysArray) {
        if (value && typeof value === 'object' && key in value) {
            value = value[key];
        } else {
            return undefined;
        }
    }
    
    return value;
}

// 设置配置的快捷函数
export function setConfig(keys, value) {
    if (!keys) {
        return false;
    }
    
    const keysArray = keys.split('.');
    let obj = CONFIG;
    
    // 遍历到倒数第二个键
    for (let i = 0; i < keysArray.length - 1; i++) {
        const key = keysArray[i];
        if (!obj[key] || typeof obj[key] !== 'object') {
            obj[key] = {};
        }
        obj = obj[key];
    }
    
    // 设置最后一个键的值
    obj[keysArray[keysArray.length - 1]] = value;
    return true;
}

// 保存配置到本地存储
export function saveConfig() {
    try {
        localStorage.setItem('systemConfig', JSON.stringify(CONFIG));
        return true;
    } catch (error) {
        console.error('保存配置失败:', error);
        return false;
    }
}

// 从本地存储加载配置
export function loadConfig() {
    try {
        const savedConfig = localStorage.getItem('systemConfig');
        if (savedConfig) {
            const parsedConfig = JSON.parse(savedConfig);
            // 合并保存的配置到默认配置
            Object.assign(CONFIG, parsedConfig);
        }
        return true;
    } catch (error) {
        console.error('加载配置失败:', error);
        return false;
    }
}

// 重置配置为默认值
export function resetConfig() {
    // 这里可以重新初始化CONFIG对象
    // 为了简单起见，我们直接清除本地存储的配置
    localStorage.removeItem('systemConfig');
    // 然后重新加载默认配置
    Object.assign(CONFIG, defaultConfig);
    return true;
}

// 默认配置的备份（用于重置）
const defaultConfig = JSON.parse(JSON.stringify(CONFIG));