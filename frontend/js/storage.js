// 存储管理模块

// 存储管理器类
class StorageManager {
    constructor() {
        this.maxStorageSize = 50 * 1024 * 1024; // 50MB 最大存储限制
        this.initStorageListeners();
    }
    
    // 初始化存储监听器
    initStorageListeners() {
        // 监听存储事件，处理多标签页同步
        window.addEventListener('storage', this.handleStorageChange.bind(this));
    }
    
    // 处理存储变化
    handleStorageChange(event) {
        // 可以在这里添加特定的处理逻辑，比如刷新UI等
        console.log('存储变化:', event.key, event.newValue);
        
        // 例如，如果用户信息改变，可以更新当前页面的用户状态
        if (event.key === 'currentUser') {
            if (event.newValue) {
                const user = JSON.parse(event.newValue);
                // 更新用户界面
                this.updateUserInterface(user);
            } else {
                // 用户登出，重置界面
                this.updateUserInterface(null);
            }
        }
    }
    
    // 更新用户界面
    updateUserInterface(user) {
        const userNameElement = document.getElementById('user-name');
        if (userNameElement) {
            userNameElement.textContent = user ? user.username : '游客';
        }
    }
    
    // 保存数据
    save(key, data) {
        try {
            const jsonData = JSON.stringify(data);
            localStorage.setItem(key, jsonData);
            
            // 检查存储大小
            this.checkStorageSize();
            
            return true;
        } catch (error) {
            console.error('保存数据失败:', error);
            // 可能是存储空间不足
            this.handleStorageQuotaExceeded();
            return false;
        }
    }
    
    // 加载数据
    load(key, defaultValue = null) {
        try {
            const jsonData = localStorage.getItem(key);
            if (jsonData === null) {
                return defaultValue;
            }
            return JSON.parse(jsonData);
        } catch (error) {
            console.error('加载数据失败:', error);
            return defaultValue;
        }
    }
    
    // 删除数据
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('删除数据失败:', error);
            return false;
        }
    }
    
    // 检查键是否存在
    exists(key) {
        return localStorage.getItem(key) !== null;
    }
    
    // 清除所有数据（谨慎使用）
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('清除数据失败:', error);
            return false;
        }
    }
    
    // 获取存储大小
    getStorageSize() {
        let totalSize = 0;
        
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                totalSize += localStorage[key].length + key.length;
            }
        }
        
        return totalSize;
    }
    
    // 格式化存储大小
    formatStorageSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // 检查存储大小限制
    checkStorageSize() {
        const currentSize = this.getStorageSize();
        const usagePercentage = (currentSize / this.maxStorageSize) * 100;
        
        // 当存储使用超过80%时显示警告
        if (usagePercentage > 80) {
            showNotification(`存储空间使用已达到${usagePercentage.toFixed(1)}%，建议清理不必要的数据`);
        }
        
        return {
            current: currentSize,
            max: this.maxStorageSize,
            percentage: usagePercentage
        };
    }
    
    // 处理存储配额超出
    handleStorageQuotaExceeded() {
        showNotification('存储空间不足，请清理部分数据');
        // 可以在这里添加自动清理策略
        this.cleanupOldData();
    }
    
    // 清理旧数据
    cleanupOldData() {
        // 获取所有聊天历史键
        const chatHistoryKeys = Object.keys(localStorage).filter(key => 
            key.startsWith('chatHistory_')
        );
        
        // 对每个聊天历史进行清理
        chatHistoryKeys.forEach(key => {
            const history = this.load(key, []);
            // 只保留最新的50条消息
            if (history.length > 50) {
                const trimmedHistory = history.slice(-50);
                this.save(key, trimmedHistory);
            }
        });
        
        // 获取所有生成记录键
        const recordKeys = Object.keys(localStorage).filter(key => 
            key.startsWith('generationRecords_')
        );
        
        // 对每个生成记录进行清理
        recordKeys.forEach(key => {
            const records = this.load(key, []);
            // 只保留最新的30条记录
            if (records.length > 30) {
                const trimmedRecords = records.slice(-30);
                this.save(key, trimmedRecords);
            }
        });
    }
    
    // 导出数据
    exportData() {
        const data = {};
        
        // 导出用户数据（不包括密码等敏感信息）
        const users = this.load('users', {});
        const sanitizedUsers = {};
        for (let username in users) {
            const { password, ...userInfo } = users[username];
            sanitizedUsers[username] = userInfo;
        }
        data.users = sanitizedUsers;
        
        // 导出当前用户数据
        const currentUser = this.load('currentUser', null);
        if (currentUser) {
            // 导出聊天历史
            data.chatHistory = this.load(`chatHistory_${currentUser.username}`, []);
            
            // 导出生成记录
            data.generationRecords = this.load(`generationRecords_${currentUser.username}`, []);
        }
        
        // 导出设置
        data.settings = this.load('settings', {});
        
        return data;
    }
    
    // 导入数据
    importData(jsonData) {
        try {
            const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
            
            // 导入用户数据
            if (data.users) {
                this.save('users', data.users);
            }
            
            // 导入设置
            if (data.settings) {
                this.save('settings', data.settings);
            }
            
            // 导入当前用户相关数据
            const currentUser = this.load('currentUser', null);
            if (currentUser && data.chatHistory) {
                this.save(`chatHistory_${currentUser.username}`, data.chatHistory);
            }
            if (currentUser && data.generationRecords) {
                this.save(`generationRecords_${currentUser.username}`, data.generationRecords);
            }
            
            return { success: true, message: '数据导入成功' };
        } catch (error) {
            console.error('导入数据失败:', error);
            return { success: false, message: '数据格式错误，导入失败' };
        }
    }
    
    // 创建数据备份
    createBackup() {
        const data = this.exportData();
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `ai-system-backup-${timestamp}.json`;
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // 创建下载链接
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        showNotification('数据备份已下载');
    }
    
    // 恢复数据备份
    restoreBackup(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (event) => {
                try {
                    const result = this.importData(event.target.result);
                    if (result.success) {
                        showNotification('数据备份恢复成功');
                        resolve(result);
                    } else {
                        reject(new Error(result.message));
                    }
                } catch (error) {
                    reject(new Error('恢复备份失败'));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('读取文件失败'));
            };
            
            reader.readAsText(file);
        });
    }
    
    // 获取存储统计信息
    getStorageStats() {
        const stats = {
            totalSize: this.getStorageSize(),
            formattedSize: this.formatStorageSize(this.getStorageSize()),
            maxSize: this.maxStorageSize,
            formattedMaxSize: this.formatStorageSize(this.maxStorageSize),
            usagePercentage: (this.getStorageSize() / this.maxStorageSize) * 100,
            itemCount: localStorage.length,
            categories: {
                users: 0,
                chatHistory: 0,
                generationRecords: 0,
                settings: 0,
                other: 0
            }
        };
        
        // 统计各类数据
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                const size = localStorage[key].length + key.length;
                
                if (key === 'users') {
                    stats.categories.users += size;
                } else if (key.startsWith('chatHistory_')) {
                    stats.categories.chatHistory += size;
                } else if (key.startsWith('generationRecords_')) {
                    stats.categories.generationRecords += size;
                } else if (key === 'settings' || key === 'defaultChatModel' || key === 'defaultImageModel' || key === 'apiKeys') {
                    stats.categories.settings += size;
                } else {
                    stats.categories.other += size;
                }
            }
        }
        
        // 格式化分类大小
        for (let category in stats.categories) {
            stats.categories[category] = {
                size: stats.categories[category],
                formattedSize: this.formatStorageSize(stats.categories[category]),
                percentage: (stats.categories[category] / stats.totalSize) * 100
            };
        }
        
        return stats;
    }
    
    // 清除特定用户的数据
    clearUserData(username) {
        // 清除聊天历史
        this.remove(`chatHistory_${username}`);
        
        // 清除生成记录
        this.remove(`generationRecords_${username}`);
        
        return { success: true, message: `${username} 的数据已清除` };
    }
    
    // 获取聊天历史
    getChatHistory(username) {
        return this.load(`chatHistory_${username}`, []);
    }
    
    // 保存聊天历史
    saveChatHistory(username, history) {
        return this.save(`chatHistory_${username}`, history);
    }
    
    // 添加聊天消息
    addChatMessage(username, message) {
        const history = this.getChatHistory(username);
        history.push(message);
        
        // 限制历史记录大小
        if (history.length > 100) {
            history.splice(0, history.length - 100);
        }
        
        return this.saveChatHistory(username, history);
    }
    
    // 获取生成记录
    getGenerationRecords(username, type = null) {
        const allRecords = this.load(`generationRecords_${username}`, []);
        
        if (type) {
            return allRecords.filter(record => record.type === type);
        }
        
        return allRecords;
    }
    
    // 保存生成记录
    addGenerationRecord(username, record) {
        const records = this.getGenerationRecords(username);
        records.push({
            ...record,
            timestamp: new Date().toISOString()
        });
        
        // 限制记录数量
        if (records.length > 50) {
            records.splice(0, records.length - 50);
        }
        
        return this.save(`generationRecords_${username}`, records);
    }
    
    // 保存设置
    saveSettings(settings) {
        return this.save('settings', settings);
    }
    
    // 获取设置
    getSettings() {
        return this.load('settings', {
            theme: 'light',
            fontSize: 'medium',
            notifications: true,
            autoSave: true,
            streamResponse: true,
            saveHistory: true
        });
    }
    
    // 更新设置
    updateSettings(updates) {
        const currentSettings = this.getSettings();
        const newSettings = { ...currentSettings, ...updates };
        return this.saveSettings(newSettings);
    }
}

// 全局存储管理器实例
let storageManager = null;

// 初始化存储管理器
export function initStorage() {
    if (!storageManager) {
        storageManager = new StorageManager();
    }
    return storageManager;
}

// 获取存储管理器实例
export function getStorageManager() {
    if (!storageManager) {
        return initStorage();
    }
    return storageManager;
}

// 导出简化的API函数

// 保存数据
export function saveData(key, data) {
    const manager = getStorageManager();
    return manager.save(key, data);
}

// 加载数据
export function loadData(key, defaultValue = null) {
    const manager = getStorageManager();
    return manager.load(key, defaultValue);
}

// 删除数据
export function removeData(key) {
    const manager = getStorageManager();
    return manager.remove(key);
}

// 导出所有数据
export function exportAllData() {
    const manager = getStorageManager();
    return manager.exportData();
}

// 导入数据
export function importAllData(data) {
    const manager = getStorageManager();
    return manager.importData(data);
}

// 创建备份
export function createDataBackup() {
    const manager = getStorageManager();
    manager.createBackup();
}

// 恢复备份
export function restoreDataBackup(file) {
    const manager = getStorageManager();
    return manager.restoreBackup(file);
}

// 获取存储统计
export function getStorageStatistics() {
    const manager = getStorageManager();
    return manager.getStorageStats();
}

// 清理存储空间
export function cleanupStorage() {
    const manager = getStorageManager();
    manager.cleanupOldData();
    showNotification('存储空间清理完成');
}