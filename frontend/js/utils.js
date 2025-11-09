// 工具函数模块

// 显示通知
function showNotification(message, type = 'info', duration = 3000) {
    // 检查是否已存在通知容器
    let notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.id = 'notification-container';
        notificationContainer.className = 'notification-container';
        document.body.appendChild(notificationContainer);
    }
    
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // 添加关闭按钮
    const closeButton = document.createElement('button');
    closeButton.className = 'notification-close';
    closeButton.textContent = '×';
    closeButton.onclick = () => {
        notification.classList.add('notification-hidden');
        setTimeout(() => {
            notificationContainer.removeChild(notification);
        }, 300);
    };
    
    notification.appendChild(closeButton);
    notificationContainer.appendChild(notification);
    
    // 自动关闭
    setTimeout(() => {
        notification.classList.add('notification-hidden');
        setTimeout(() => {
            if (notificationContainer.contains(notification)) {
                notificationContainer.removeChild(notification);
            }
        }, 300);
    }, duration);
}

// 格式化时间
function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 验证邮箱格式
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// 验证密码强度
function validatePassword(password) {
    const strength = {
        strong: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        medium: /^(?=.*[a-z])(?=.*\d)[A-Za-z\d]{6,}$/,
        weak: /^.{4,}$/
    };
    
    if (strength.strong.test(password)) return 'strong';
    if (strength.medium.test(password)) return 'medium';
    if (strength.weak.test(password)) return 'weak';
    return 'invalid';
}

// 截断文本
function truncateText(text, maxLength = 100, suffix = '...') {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - suffix.length) + suffix;
}

// 复制到剪贴板
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showNotification('复制成功', 'success');
        return true;
    } catch (err) {
        console.error('复制失败:', err);
        showNotification('复制失败，请手动复制', 'error');
        return false;
    }
}

// 生成唯一ID
function generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 深拷贝
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (obj instanceof Object) {
        const clonedObj = {};
        for (let key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
}

// 数组去重
function uniqueArray(arr, key) {
    if (!key) {
        return [...new Set(arr)];
    }
    
    const seen = new Set();
    return arr.filter(item => {
        const k = item[key];
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
}

// 检查是否为移动设备
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// 获取设备类型
function getDeviceType() {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
}

// 滚动到元素
function scrollToElement(element, smooth = true) {
    if (!element) return;
    
    element.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'center'
    });
}

// 检测浏览器
function detectBrowser() {
    const ua = navigator.userAgent;
    let browser = 'Unknown';
    
    if (ua.indexOf('Firefox') !== -1) {
        browser = 'Firefox';
    } else if (ua.indexOf('Chrome') !== -1 && ua.indexOf('Edg') === -1) {
        browser = 'Chrome';
    } else if (ua.indexOf('Safari') !== -1 && ua.indexOf('Chrome') === -1) {
        browser = 'Safari';
    } else if (ua.indexOf('Edg') !== -1) {
        browser = 'Edge';
    } else if (ua.indexOf('MSIE') !== -1 || ua.indexOf('Trident/') !== -1) {
        browser = 'Internet Explorer';
    }
    
    return browser;
}

// 检查浏览器支持
function checkBrowserSupport() {
    const support = {
        localstorage: typeof Storage !== 'undefined',
        fetch: 'fetch' in window,
        websockets: 'WebSocket' in window,
        mediaRecorder: 'MediaRecorder' in window,
        performance: 'performance' in window,
        serviceWorker: 'serviceWorker' in navigator
    };
    
    // 显示不支持的功能警告
    for (let feature in support) {
        if (!support[feature]) {
            console.warn(`${feature} is not supported in this browser`);
        }
    }
    
    return support;
}

// 计算文本阅读时间
function calculateReadingTime(text, wordsPerMinute = 200) {
    const wordCount = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    
    if (minutes < 1) return '不到1分钟';
    if (minutes === 1) return '约1分钟';
    return `约${minutes}分钟`;
}

// 检测暗黑模式
function isDarkMode() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// 设置暗黑模式
function setDarkMode(enable) {
    if (enable) {
        document.documentElement.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'true');
    } else {
        document.documentElement.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'false');
    }
}

// 初始化暗黑模式
function initDarkMode() {
    const savedMode = localStorage.getItem('darkMode');
    
    if (savedMode === 'true') {
        setDarkMode(true);
    } else if (savedMode === 'false') {
        setDarkMode(false);
    } else {
        // 根据系统偏好设置
        setDarkMode(isDarkMode());
    }
    
    // 监听系统偏好变化
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('darkMode')) {
            setDarkMode(e.matches);
        }
    });
}

// 导出文件
function exportFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 0);
}

// 读取文件内容
function readFileContent(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (event) => {
            resolve(event.target.result);
        };
        
        reader.onerror = () => {
            reject(new Error('读取文件失败'));
        };
        
        reader.readAsText(file);
    });
}

// 获取文件扩展名
function getFileExtension(filename) {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
}

// 检查文件类型
function checkFileType(file, allowedTypes) {
    const fileType = getFileExtension(file.name).toLowerCase();
    return allowedTypes.includes(fileType);
}

// 检查文件大小
function checkFileSize(file, maxSizeInMB) {
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    return file.size <= maxSizeInBytes;
}

// 生成文件预览URL
function generateFilePreview(file) {
    return URL.createObjectURL(file);
}

// 释放文件预览URL
function releaseFilePreview(url) {
    URL.revokeObjectURL(url);
}

// 显示加载指示器
function showLoader(element = null, message = '加载中...') {
    // 创建加载器
    const loader = document.createElement('div');
    loader.className = 'loader-container';
    loader.innerHTML = `
        <div class="loader-spinner"></div>
        <div class="loader-text">${message}</div>
    `;
    
    if (element) {
        element.appendChild(loader);
    } else {
        // 如果没有指定元素，创建全屏加载器
        loader.classList.add('loader-fullscreen');
        document.body.appendChild(loader);
    }
    
    return loader;
}

// 隐藏加载指示器
function hideLoader(element = null) {
    if (element) {
        const loader = element.querySelector('.loader-container');
        if (loader) {
            element.removeChild(loader);
        }
    } else {
        // 移除全屏加载器
        const loader = document.querySelector('.loader-container.loader-fullscreen');
        if (loader) {
            document.body.removeChild(loader);
        }
    }
}

// 格式化代码
function formatCode(code, language) {
    // 这里可以集成代码格式化库，如prettier等
    // 简单实现：保持原样
    return code;
}

// 高亮代码
function highlightCode(code, language) {
    // 这里可以集成代码高亮库，如highlight.js等
    // 简单实现：保持原样
    return code;
}

// 获取代码语言
function getCodeLanguage(filename) {
    const extension = getFileExtension(filename).toLowerCase();
    const extensionMap = {
        'js': 'javascript',
        'ts': 'typescript',
        'jsx': 'javascript',
        'tsx': 'typescript',
        'html': 'html',
        'css': 'css',
        'scss': 'scss',
        'json': 'json',
        'py': 'python',
        'java': 'java',
        'cpp': 'cpp',
        'c': 'c',
        'cs': 'csharp',
        'php': 'php',
        'rb': 'ruby',
        'go': 'go',
        'rs': 'rust',
        'swift': 'swift',
        'kt': 'kotlin',
        'sql': 'sql',
        'xml': 'xml',
        'yaml': 'yaml',
        'yml': 'yaml',
        'md': 'markdown'
    };
    
    return extensionMap[extension] || 'plaintext';
}

// 压缩文本
function compressText(text) {
    // 简单压缩：移除多余空白
    return text
        .replace(/\s+/g, ' ')
        .trim();
}

// 解压缩文本
function decompressText(text) {
    // 简单解压缩：这里仅返回原始文本，因为我们的压缩是可逆的
    return text;
}

// 加密文本（简单加密，仅用于非敏感数据）
function simpleEncrypt(text) {
    // 使用简单的字符替换算法
    return text
        .split('')
        .map(char => String.fromCharCode(char.charCodeAt(0) + 1))
        .join('');
}

// 解密文本
function simpleDecrypt(text) {
    return text
        .split('')
        .map(char => String.fromCharCode(char.charCodeAt(0) - 1))
        .join('');
}

// 生成随机颜色
function generateRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// 生成渐变颜色
function generateGradientColors(startColor, endColor, steps) {
    const parseColor = (color) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };
    
    const start = parseColor(startColor);
    const end = parseColor(endColor);
    const colors = [];
    
    for (let i = 0; i <= steps; i++) {
        const ratio = i / steps;
        const r = Math.round(start.r + (end.r - start.r) * ratio);
        const g = Math.round(start.g + (end.g - start.g) * ratio);
        const b = Math.round(start.b + (end.b - start.b) * ratio);
        
        colors.push(`#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`);
    }
    
    return colors;
}

// 导出所有函数
export {
    showNotification,
    formatDateTime,
    formatFileSize,
    validateEmail,
    validatePassword,
    truncateText,
    copyToClipboard,
    generateId,
    debounce,
    throttle,
    deepClone,
    uniqueArray,
    isMobileDevice,
    getDeviceType,
    scrollToElement,
    detectBrowser,
    checkBrowserSupport,
    calculateReadingTime,
    isDarkMode,
    setDarkMode,
    initDarkMode,
    exportFile,
    readFileContent,
    getFileExtension,
    checkFileType,
    checkFileSize,
    generateFilePreview,
    releaseFilePreview,
    showLoader,
    hideLoader,
    formatCode,
    highlightCode,
    getCodeLanguage,
    compressText,
    decompressText,
    simpleEncrypt,
    simpleDecrypt,
    generateRandomColor,
    generateGradientColors
};