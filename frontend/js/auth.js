// 用户认证模块

// 用户数据存储（实际应用中应该使用后端数据库）
class UserManager {
    constructor() {
        this.users = this.loadUsers();
    }
    
    // 从本地存储加载用户数据
    loadUsers() {
        const users = localStorage.getItem('users');
        if (users) {
            return JSON.parse(users);
        }
        // 返回默认测试用户
        return {
            'admin': {
                username: 'admin',
                password: 'admin123', // 实际应用中应该存储哈希密码
                email: 'admin@example.com',
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            'test': {
                username: 'test',
                password: 'test123',
                email: 'test@example.com',
                role: 'user',
                createdAt: new Date().toISOString()
            }
        };
    }
    
    // 保存用户数据到本地存储
    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    }
    
    // 验证用户登录
    authenticate(username, password) {
        const user = this.users[username];
        if (user && user.password === password) {
            // 深拷贝用户对象，不返回密码
            const { password: _, ...userInfo } = user;
            return userInfo;
        }
        return null;
    }
    
    // 注册新用户
    register(username, password, email) {
        if (this.users[username]) {
            return { success: false, message: '用户名已存在' };
        }
        
        const newUser = {
            username,
            password, // 实际应用中应该哈希密码
            email,
            role: 'user',
            createdAt: new Date().toISOString()
        };
        
        this.users[username] = newUser;
        this.saveUsers();
        
        return { success: true, message: '注册成功' };
    }
    
    // 更新用户信息
    updateUser(username, updates) {
        if (!this.users[username]) {
            return { success: false, message: '用户不存在' };
        }
        
        // 不允许直接更新密码，需要通过专门的方法
        if (updates.password) {
            delete updates.password;
        }
        
        this.users[username] = {
            ...this.users[username],
            ...updates
        };
        
        this.saveUsers();
        return { success: true, message: '更新成功' };
    }
    
    // 修改密码
    changePassword(username, oldPassword, newPassword) {
        const user = this.users[username];
        if (!user) {
            return { success: false, message: '用户不存在' };
        }
        
        if (user.password !== oldPassword) {
            return { success: false, message: '原密码错误' };
        }
        
        user.password = newPassword;
        this.saveUsers();
        return { success: true, message: '密码修改成功' };
    }
    
    // 获取用户信息
    getUserInfo(username) {
        const user = this.users[username];
        if (user) {
            const { password: _, ...userInfo } = user;
            return userInfo;
        }
        return null;
    }
    
    // 删除用户
    deleteUser(username) {
        if (!this.users[username]) {
            return { success: false, message: '用户不存在' };
        }
        
        delete this.users[username];
        this.saveUsers();
        return { success: true, message: '用户删除成功' };
    }
}

// 会话管理器
class SessionManager {
    constructor() {
        this.userManager = new UserManager();
        this.currentUser = null;
        this.sessionTimeout = null;
        this.sessionDuration = 30 * 60 * 1000; // 30分钟会话超时
    }
    
    // 启动用户会话
    startSession(userInfo) {
        this.currentUser = userInfo;
        
        // 保存到本地存储
        localStorage.setItem('currentUser', JSON.stringify(userInfo));
        
        // 设置会话超时
        this.resetSessionTimeout();
        
        // 更新UI
        this.updateUserInterface();
        
        return userInfo;
    }
    
    // 结束用户会话
    endSession() {
        this.currentUser = null;
        
        // 清除本地存储
        localStorage.removeItem('currentUser');
        
        // 清除会话超时
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
        
        // 更新UI
        this.updateUserInterface();
    }
    
    // 重置会话超时
    resetSessionTimeout() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
        
        this.sessionTimeout = setTimeout(() => {
            this.handleSessionTimeout();
        }, this.sessionDuration);
    }
    
    // 处理会话超时
    handleSessionTimeout() {
        showNotification('会话已超时，请重新登录');
        this.endSession();
        
        // 打开登录模态框
        setTimeout(() => {
            document.getElementById('login-modal').style.display = 'block';
        }, 1000);
    }
    
    // 更新用户界面
    updateUserInterface() {
        const userNameElement = document.getElementById('user-name');
        const loginBtnElement = document.getElementById('login-btn');
        
        if (this.currentUser) {
            userNameElement.textContent = this.currentUser.username;
            loginBtnElement.textContent = '退出';
            loginBtnElement.onclick = () => this.logout();
        } else {
            userNameElement.textContent = '游客';
            loginBtnElement.textContent = '登录';
            loginBtnElement.onclick = () => {
                document.getElementById('login-modal').style.display = 'block';
            };
        }
    }
    
    // 用户登录
    login(username, password) {
        const userInfo = this.userManager.authenticate(username, password);
        if (userInfo) {
            return this.startSession(userInfo);
        }
        return null;
    }
    
    // 用户登出
    logout() {
        this.endSession();
        showNotification('已成功退出登录');
    }
    
    // 获取当前用户
    getCurrentUser() {
        return this.currentUser;
    }
    
    // 检查用户是否已登录
    isLoggedIn() {
        return this.currentUser !== null;
    }
    
    // 检查用户权限
    hasPermission(requiredRole) {
        if (!this.currentUser) {
            return false;
        }
        
        // 角色权限层次：admin > user > guest
        const roleHierarchy = {
            'admin': 3,
            'user': 2,
            'guest': 1
        };
        
        const userRoleLevel = roleHierarchy[this.currentUser.role] || 1;
        const requiredRoleLevel = roleHierarchy[requiredRole] || 1;
        
        return userRoleLevel >= requiredRoleLevel;
    }
    
    // 恢复会话
    restoreSession() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                const userInfo = JSON.parse(savedUser);
                // 验证用户是否仍然存在
                const validUser = this.userManager.getUserInfo(userInfo.username);
                if (validUser) {
                    return this.startSession(userInfo);
                }
            } catch (e) {
                console.error('会话恢复失败:', e);
            }
        }
        return null;
    }
}

// 全局会话管理器实例
let sessionManager = null;

// 初始化认证系统
export function initAuth() {
    if (!sessionManager) {
        sessionManager = new SessionManager();
        // 尝试恢复会话
        sessionManager.restoreSession();
        
        // 添加用户活动监听器以重置会话超时
        document.addEventListener('mousemove', resetSessionTimeout);
        document.addEventListener('keypress', resetSessionTimeout);
        document.addEventListener('scroll', resetSessionTimeout);
    }
    return sessionManager;
}

// 重置会话超时
function resetSessionTimeout() {
    if (sessionManager) {
        sessionManager.resetSessionTimeout();
    }
}

// 获取会话管理器实例
export function getSessionManager() {
    if (!sessionManager) {
        return initAuth();
    }
    return sessionManager;
}

// 用户登录函数
export function login(username, password) {
    const manager = getSessionManager();
    const user = manager.login(username, password);
    
    if (user) {
        return { success: true, user };
    } else {
        return { success: false, message: '用户名或密码错误' };
    }
}

// 用户登出函数
export function logout() {
    const manager = getSessionManager();
    manager.logout();
}

// 用户注册函数
export function register(username, password, email) {
    const manager = getSessionManager();
    const result = manager.userManager.register(username, password, email);
    
    if (result.success) {
        // 自动登录新用户
        manager.login(username, password);
    }
    
    return result;
}

// 检查登录状态
export function isLoggedIn() {
    const manager = getSessionManager();
    return manager.isLoggedIn();
}

// 获取当前用户信息
export function getCurrentUser() {
    const manager = getSessionManager();
    return manager.getCurrentUser();
}

// 检查权限
export function checkPermission(requiredRole) {
    const manager = getSessionManager();
    return manager.hasPermission(requiredRole);
}

// 修改密码
export function changePassword(oldPassword, newPassword) {
    const manager = getSessionManager();
    const currentUser = manager.getCurrentUser();
    
    if (!currentUser) {
        return { success: false, message: '请先登录' };
    }
    
    return manager.userManager.changePassword(
        currentUser.username,
        oldPassword,
        newPassword
    );
}

// 更新用户信息
export function updateUserProfile(updates) {
    const manager = getSessionManager();
    const currentUser = manager.getCurrentUser();
    
    if (!currentUser) {
        return { success: false, message: '请先登录' };
    }
    
    const result = manager.userManager.updateUser(currentUser.username, updates);
    
    // 如果更新成功，更新当前会话中的用户信息
    if (result.success) {
        const updatedUser = manager.userManager.getUserInfo(currentUser.username);
        manager.startSession(updatedUser);
    }
    
    return result;
}

// 获取用户生成记录
export function getUserGenerationRecords(type = null) {
    const manager = getSessionManager();
    const currentUser = manager.getCurrentUser();
    
    if (!currentUser) {
        return [];
    }
    
    const recordsKey = `generationRecords_${currentUser.username}`;
    const allRecords = JSON.parse(localStorage.getItem(recordsKey) || '[]');
    
    if (type) {
        return allRecords.filter(record => record.type === type);
    }
    
    return allRecords;
}

// 清除用户数据
export function clearUserData() {
    const manager = getSessionManager();
    const currentUser = manager.getCurrentUser();
    
    if (!currentUser) {
        return;
    }
    
    // 清除用户的聊天历史
    localStorage.removeItem(`chatHistory_${currentUser.username}`);
    
    // 清除用户的生成记录
    localStorage.removeItem(`generationRecords_${currentUser.username}`);
    
    showNotification('用户数据已清除');
}