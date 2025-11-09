// 主应用脚本

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 初始化应用
    initApp();
});

// 初始化应用
function initApp() {
    // 初始化模块切换
    initModuleSwitching();
    
    // 初始化登录功能
    initLogin();
    
    // 初始化聊天功能
    initChat();
    
    // 初始化图像生成功能
    initImageGeneration();
    
    // 初始化音乐生成功能
    initMusicGeneration();
    
    // 初始化文档解析功能
    initDocumentAnalysis();
    
    // 初始化代码生成功能
    initCodeGeneration();
    
    // 初始化拖放上传
    initDragAndDrop();
    
    // 恢复用户会话
    restoreUserSession();
    
    // 模拟连接状态
    simulateConnectionStatus();
}

// 初始化模块切换
function initModuleSwitching() {
    const navItems = document.querySelectorAll('.nav-item');
    const modules = document.querySelectorAll('.module');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 更新导航激活状态
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // 隐藏所有模块
            modules.forEach(module => module.classList.remove('active'));
            
            // 显示对应模块
            const targetId = this.getAttribute('href').substring(1);
            const targetModule = document.getElementById(targetId);
            if (targetModule) {
                targetModule.classList.add('active');
            }
        });
    });
}

// 初始化登录功能
function initLogin() {
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeBtn = document.querySelector('.close-btn');
    const submitLogin = document.getElementById('submit-login');
    
    // 打开登录模态框
    loginBtn.addEventListener('click', function() {
        loginModal.style.display = 'block';
    });
    
    // 关闭登录模态框
    closeBtn.addEventListener('click', function() {
        loginModal.style.display = 'none';
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });
    
    // 提交登录
    submitLogin.addEventListener('click', function() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (username && password) {
            // 模拟登录成功
            loginUser(username);
            loginModal.style.display = 'none';
            
            // 清空表单
            document.getElementById('username').value = '';
            document.getElementById('password').value = '';
        }
    });
}

// 用户登录
function loginUser(username) {
    // 保存用户信息到本地存储
    localStorage.setItem('currentUser', username);
    
    // 更新UI
    document.getElementById('user-name').textContent = username;
    document.getElementById('login-btn').textContent = '退出';
    
    // 切换登录按钮行为为退出
    document.getElementById('login-btn').onclick = function() {
        logoutUser();
    };
    
    // 显示欢迎消息
    showNotification(`欢迎回来，${username}！`);
}

// 用户登出
function logoutUser() {
    // 清除本地存储
    localStorage.removeItem('currentUser');
    
    // 更新UI
    document.getElementById('user-name').textContent = '游客';
    document.getElementById('login-btn').textContent = '登录';
    
    // 恢复登录按钮行为
    document.getElementById('login-btn').onclick = function() {
        document.getElementById('login-modal').style.display = 'block';
    };
    
    // 显示登出消息
    showNotification('已成功退出登录');
}

// 恢复用户会话
function restoreUserSession() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        loginUser(savedUser);
    }
}

// 初始化聊天功能
function initChat() {
    const sendButton = document.getElementById('send-message');
    const chatInput = document.getElementById('chat-input');
    const chatHistory = document.getElementById('chat-history');
    
    // 发送消息
    sendButton.addEventListener('click', sendChatMessage);
    
    // 按Enter发送消息
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChatMessage();
        }
    });
    
    // 发送聊天消息
    function sendChatMessage() {
        const message = chatInput.value.trim();
        if (!message) return;
        
        // 添加用户消息到历史记录
        addMessageToHistory('user', message);
        
        // 清空输入框
        chatInput.value = '';
        
        // 获取选中的模型
        const selectedModel = document.querySelector('input[name="chat-model"]:checked').value;
        
        // 更新当前模型显示
        document.getElementById('current-model').textContent = `当前模型: ${getModelDisplayName(selectedModel)}`;
        
        // 添加AI正在输入的提示
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'ai-message typing';
        typingIndicator.innerHTML = '<span>AI正在输入...</span>';
        chatHistory.appendChild(typingIndicator);
        chatHistory.scrollTop = chatHistory.scrollHeight;
        
        // 模拟AI响应
        setTimeout(() => {
            chatHistory.removeChild(typingIndicator);
            
            // 生成AI响应
            const aiResponse = generateAIResponse(selectedModel, message);
            
            // 添加AI响应到历史记录
            if (document.getElementById('stream-response').checked) {
                // 流式响应
                streamResponse(aiResponse);
            } else {
                // 一次性响应
                addMessageToHistory('ai', aiResponse);
            }
            
            // 保存对话历史
            if (document.getElementById('save-history').checked) {
                saveChatHistory();
            }
        }, 1000);
    }
    
    // 流式响应
    function streamResponse(text) {
        const responseElement = document.createElement('div');
        responseElement.className = 'ai-message';
        const responseText = document.createElement('p');
        responseElement.appendChild(responseText);
        chatHistory.appendChild(responseElement);
        
        let index = 0;
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                responseText.textContent += text.charAt(index);
                index++;
                chatHistory.scrollTop = chatHistory.scrollHeight;
            } else {
                clearInterval(typeInterval);
            }
        }, 20);
    }
}

// 添加消息到历史记录
function addMessageToHistory(sender, message) {
    const chatHistory = document.getElementById('chat-history');
    const messageElement = document.createElement('div');
    messageElement.className = sender === 'user' ? 'user-message' : 'ai-message';
    
    const messageText = document.createElement('p');
    messageText.textContent = message;
    messageElement.appendChild(messageText);
    
    chatHistory.appendChild(messageElement);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 保存聊天历史
function saveChatHistory() {
    const chatMessages = document.querySelectorAll('.chat-history > div');
    const history = Array.from(chatMessages).map(msg => ({
        type: msg.className,
        content: msg.querySelector('p').textContent
    }));
    
    const currentUser = localStorage.getItem('currentUser') || 'guest';
    const userHistory = JSON.parse(localStorage.getItem(`chatHistory_${currentUser}`) || '[]');
    userHistory.push(...history);
    
    // 限制历史记录大小
    if (userHistory.length > 100) {
        userHistory.splice(0, userHistory.length - 100);
    }
    
    localStorage.setItem(`chatHistory_${currentUser}`, JSON.stringify(userHistory));
}

// 初始化图像生成功能
function initImageGeneration() {
    const generateButton = document.getElementById('generate-image');
    
    generateButton.addEventListener('click', function() {
        const prompt = document.getElementById('image-prompt').value.trim();
        if (!prompt) {
            showNotification('请输入图像描述');
            return;
        }
        
        const resolution = document.getElementById('image-resolution').value;
        const style = document.getElementById('image-style').value;
        const selectedModel = document.querySelector('input[name="image-model"]:checked').value;
        
        // 显示加载状态
        const resultsContainer = document.getElementById('image-results');
        resultsContainer.innerHTML = '<div class="loading">正在生成图像...</div>';
        
        // 模拟生成延迟
        setTimeout(() => {
            // 生成模拟图像（实际应该调用API）
            const imageUrl = generateMockImageUrl(prompt, resolution, style);
            
            // 显示结果
            resultsContainer.innerHTML = `
                <div class="generated-image">
                    <img src="${imageUrl}" alt="生成的图像">
                    <div class="image-actions">
                        <button class="btn-secondary" onclick="downloadImage('${imageUrl}')">下载</button>
                        <button class="btn-secondary">分享</button>
                    </div>
                </div>
            `;
            
            // 保存生成记录
            saveGenerationRecord('image', { prompt, resolution, style, model: selectedModel });
        }, 3000);
    });
}

// 初始化音乐生成功能
function initMusicGeneration() {
    const generateButton = document.getElementById('generate-music');
    
    generateButton.addEventListener('click', function() {
        const prompt = document.getElementById('music-prompt').value.trim();
        if (!prompt) {
            showNotification('请输入音乐描述');
            return;
        }
        
        const style = document.getElementById('music-style').value;
        const duration = document.getElementById('music-duration').value;
        
        // 显示加载状态
        const resultsContainer = document.getElementById('music-results');
        resultsContainer.innerHTML = '<div class="loading">正在生成音乐...</div>';
        
        // 模拟生成延迟
        setTimeout(() => {
            // 生成模拟音频（实际应该调用API）
            const audioUrl = generateMockAudioUrl(prompt, style, duration);
            
            // 显示结果
            resultsContainer.innerHTML = `
                <div class="audio-player">
                    <audio controls>
                        <source src="${audioUrl}" type="audio/mpeg">
                        您的浏览器不支持音频播放
                    </audio>
                </div>
                <div class="music-actions">
                    <button class="btn-secondary" onclick="downloadMusic('${audioUrl}')">下载音乐</button>
                </div>
            `;
            
            // 保存生成记录
            saveGenerationRecord('music', { prompt, style, duration });
        }, 5000);
    });
}

// 初始化文档解析功能
function initDocumentAnalysis() {
    const analyzeButton = document.getElementById('analyze-document');
    
    analyzeButton.addEventListener('click', function() {
        const selectedOptions = Array.from(document.querySelectorAll('.analysis-options input[type="checkbox"]:checked'))
            .map(checkbox => checkbox.value);
        
        if (selectedOptions.length === 0) {
            showNotification('请选择解析选项');
            return;
        }
        
        const fileList = document.querySelectorAll('.file-item');
        if (fileList.length === 0) {
            showNotification('请上传文件');
            return;
        }
        
        // 显示加载状态
        const resultsContainer = document.getElementById('analysis-results');
        resultsContainer.innerHTML = '<div class="loading">正在解析文档...</div>';
        
        // 模拟解析延迟
        setTimeout(() => {
            let resultsHTML = '';
            
            if (selectedOptions.includes('summary')) {
                resultsHTML += `
                    <div class="analysis-section">
                        <h3>文档摘要</h3>
                        <p>这是文档的自动生成摘要。本文档主要讨论了AI技术在各个领域的应用和发展趋势，包括自然语言处理、计算机视觉、机器学习等方面。文档强调了AI技术的快速发展对社会和经济带来的深远影响。</p>
                    </div>
                `;
            }
            
            if (selectedOptions.includes('keywords')) {
                resultsHTML += `
                    <div class="analysis-section">
                        <h3>关键词提取</h3>
                        <div class="keywords">
                            <span class="keyword">人工智能</span>
                            <span class="keyword">机器学习</span>
                            <span class="keyword">深度学习</span>
                            <span class="keyword">自然语言处理</span>
                            <span class="keyword">计算机视觉</span>
                        </div>
                    </div>
                `;
            }
            
            if (selectedOptions.includes('qa')) {
                resultsHTML += `
                    <div class="analysis-section">
                        <h3>自动问答</h3>
                        <div class="qa-pair">
                            <div class="question">问：文档的主要内容是什么？</div>
                            <div class="answer">答：文档主要讨论了AI技术的应用和发展趋势。</div>
                        </div>
                        <div class="qa-pair">
                            <div class="question">问：AI技术涉及哪些主要领域？</div>
                            <div class="answer">答：包括自然语言处理、计算机视觉、机器学习等领域。</div>
                        </div>
                    </div>
                `;
            }
            
            resultsContainer.innerHTML = resultsHTML;
        }, 4000);
    });
}

// 初始化代码生成功能
function initCodeGeneration() {
    const generateButton = document.getElementById('generate-code');
    const copyButton = document.getElementById('copy-code');
    const downloadButton = document.getElementById('download-code');
    
    generateButton.addEventListener('click', function() {
        const prompt = document.getElementById('code-prompt').value.trim();
        if (!prompt) {
            showNotification('请输入代码需求');
            return;
        }
        
        const language = document.getElementById('programming-language').value;
        const framework = document.getElementById('framework').value;
        
        // 更新代码语言显示
        document.getElementById('code-language-display').textContent = language;
        
        // 显示加载状态
        const codeContent = document.getElementById('code-content');
        codeContent.innerHTML = '<span class="loading">正在生成代码...</span>';
        
        // 模拟生成延迟
        setTimeout(() => {
            // 生成模拟代码
            const code = generateMockCode(prompt, language, framework);
            
            // 显示代码
            codeContent.innerHTML = escapeHTML(code);
            
            // 保存生成记录
            saveGenerationRecord('code', { prompt, language, framework });
        }, 3000);
    });
    
    copyButton.addEventListener('click', function() {
        const codeText = document.getElementById('code-content').textContent;
        navigator.clipboard.writeText(codeText).then(() => {
            showNotification('代码已复制到剪贴板');
        });
    });
    
    downloadButton.addEventListener('click', function() {
        const codeText = document.getElementById('code-content').textContent;
        const language = document.getElementById('programming-language').value;
        const fileExtension = getFileExtension(language);
        const fileName = `generated-code.${fileExtension}`;
        
        const blob = new Blob([codeText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        
        URL.revokeObjectURL(url);
        showNotification('代码已下载');
    });
}

// 初始化拖放上传
function initDragAndDrop() {
    const dropZone = document.getElementById('drop-area');
    const fileInput = document.getElementById('file-upload');
    const fileList = document.getElementById('file-list');
    
    // 点击上传区域触发文件选择
    dropZone.addEventListener('click', function() {
        fileInput.click();
    });
    
    // 拖放事件
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight() {
        dropZone.classList.add('dragover');
    }
    
    function unhighlight() {
        dropZone.classList.remove('dragover');
    }
    
    // 处理文件拖放
    dropZone.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }
    
    // 处理文件选择
    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });
    
    function handleFiles(files) {
        [...files].forEach(addFileToUploadList);
    }
    
    function addFileToUploadList(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.setAttribute('data-file-id', Date.now());
        
        const fileSize = formatFileSize(file.size);
        
        fileItem.innerHTML = `
            <div class="file-info">
                <span class="file-icon">📄</span>
                <span class="file-name">${file.name}</span>
                <span class="file-size">${fileSize}</span>
            </div>
            <span class="remove-file" onclick="removeFile(this)">×</span>
        `;
        
        fileList.appendChild(fileItem);
    }
}

// 移除文件
function removeFile(element) {
    const fileItem = element.closest('.file-item');
    fileItem.remove();
}

// 模拟连接状态
function simulateConnectionStatus() {
    const statusElement = document.getElementById('connection-status');
    
    // 初始状态为已连接
    statusElement.className = 'status-connected';
    statusElement.textContent = '✓ 已连接';
    
    // 模拟偶尔的连接波动（实际应用中应该基于真实连接状态）
    setInterval(() => {
        const isConnected = Math.random() > 0.1; // 90%概率连接正常
        
        if (isConnected) {
            statusElement.className = 'status-connected';
            statusElement.textContent = '✓ 已连接';
        } else {
            statusElement.className = 'status-disconnected';
            statusElement.textContent = '✗ 连接断开';
        }
    }, 30000); // 每30秒检查一次
}

// 工具函数

// 显示通知
function showNotification(message) {
    // 简单的通知实现，可以替换为更复杂的通知组件
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 添加通知样式
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = '#333';
    notification.style.color = 'white';
    notification.style.padding = '1rem 2rem';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '3000';
    notification.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
    notification.style.animation = 'slideIn 0.3s ease-out';
    
    // 添加动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 3秒后移除通知
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// HTML转义
function escapeHTML(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// 获取文件扩展名
function getFileExtension(language) {
    const extensions = {
        'javascript': 'js',
        'python': 'py',
        'java': 'java',
        'c++': 'cpp',
        'go': 'go',
        'html': 'html',
        'css': 'css'
    };
    
    return extensions[language] || 'txt';
}

// 下载图像
function downloadImage(url) {
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-image.png';
    a.click();
}

// 下载音乐
function downloadMusic(url) {
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-music.mp3';
    a.click();
}

// 保存生成记录
function saveGenerationRecord(type, data) {
    const currentUser = localStorage.getItem('currentUser') || 'guest';
    const recordsKey = `generationRecords_${currentUser}`;
    
    const records = JSON.parse(localStorage.getItem(recordsKey) || '[]');
    records.push({
        type,
        data,
        timestamp: new Date().toISOString()
    });
    
    // 限制记录数量
    if (records.length > 50) {
        records.splice(0, records.length - 50);
    }
    
    localStorage.setItem(recordsKey, JSON.stringify(records));
}

// 生成模拟AI响应
function generateAIResponse(model, prompt) {
    const responses = {
        'gpt': '这是来自GPT模型的响应。根据您的问题，我需要提供详细而准确的信息。您可以继续提问以获取更多帮助。',
        'wenxin': '这是来自文心一言模型的响应。感谢您的提问，我将为您提供专业的解答和建议。',
        'tongyi': '这是来自通义千问模型的响应。针对您的问题，我已为您准备了详细的解答内容。',
        'penAI': '这是来自penAI模型的响应。我会根据您的需求提供最相关的信息和解决方案。',
        'DALL-ES': '这是来自DALL-ES模型的响应。虽然我主要擅长图像生成，但也能回答您的问题。',
        'unoAI': '这是来自unoAI模型的响应。很高兴为您提供帮助，您的问题我已收到并正在处理。'
    };
    
    return responses[model] || '感谢您的提问，我将为您提供详细的解答。';
}

// 获取模型显示名称
function getModelDisplayName(model) {
    const displayNames = {
        'gpt': 'GPT',
        'wenxin': '文心一言',
        'tongyi': '通义千问',
        'penAI': 'penAI',
        'DALL-ES': 'DALL-ES',
        'unoAI': 'unoAI',
        'dall-e': 'DALL-E',
        'midjourney': 'Midjourney',
        'stable-diffusion': 'Stable Diffusion'
    };
    
    return displayNames[model] || model;
}

// 生成模拟图像URL
function generateMockImageUrl(prompt, resolution, style) {
    // 在实际应用中，这里应该调用真实的图像生成API
    // 返回一个占位图像URL作为示例
    return `https://via.placeholder.com/${resolution.split('x')[0]}/${Math.floor(Math.random()*16777215).toString(16)}/ffffff?text=AI+Generated`;
}

// 生成模拟音频URL
function generateMockAudioUrl(prompt, style, duration) {
    // 在实际应用中，这里应该调用真实的音乐生成API
    // 返回一个占位音频URL作为示例
    return 'https://example.com/audio-sample.mp3';
}

// 生成模拟代码
function generateMockCode(prompt, language, framework) {
    const codeExamples = {
        'javascript': {
            'none': `// JavaScript代码示例
function greet(name) {
    console.log(\`Hello, \${name}!\`);
}

greet('World');`,
            'react': `// React组件示例
import React, { useState } from 'react';

function Greeting() {
    const [name, setName] = useState('World');
    
    return (
        <div>
            <h1>Hello, {name}!</h1>
            <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
            />
        </div>
    );
}

export default Greeting;`,
            'vue': `// Vue组件示例
<template>
    <div>
        <h1>Hello, {{ name }}!</h1>
        <input 
            type="text" 
            v-model="name" 
            placeholder="Enter your name"
        />
    </div>
</template>

<script>
export default {
    data() {
        return {
            name: 'World'
        };
    }
};
</script>`,
            'angular': `// Angular组件示例
import { Component } from '@angular/core';

@Component({
    selector: 'app-greeting',
    template: 
        '<div>\n' +
        '    <h1>Hello, {{ name }}!</h1>\n' +
        '    <input \n' +
        '        type="text" \n' +
        '        [(ngModel)]="name" \n' +
        '        placeholder="Enter your name"\n' +
        '    />\n' +
        '</div>'
})
export class GreetingComponent {
    name: string = 'World';
}`
        },
        'python': {
            'none': `# Python代码示例
def greet(name):
    print(f"Hello, {name}!")

greet("World")`,
            'react': `# React with Python (Flask backend) example
from flask import Flask, render_template, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/greet/<name>')
def greet_api(name):
    return jsonify({"message": f"Hello, {name}!"})

if __name__ == '__main__':
    app.run(debug=True)`,
            'vue': `# Vue with Python (FastAPI) example
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/greet/{name}")
def greet_api(name: str):
    return {"message": f"Hello, {name}!"}`
        },
        'java': {
            'none': `// Java代码示例
public class HelloWorld {
    public static void main(String[] args) {
        greet("World");
    }
    
    public static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }
}`
        },
        'c++': {
            'none': `// C++代码示例
#include <iostream>
#include <string>

void greet(const std::string& name) {
    std::cout << "Hello, " << name << "!" << std::endl;
}

int main() {
    greet("World");
    return 0;
}`
        },
        'go': {
            'none': `// Go代码示例
package main

import "fmt"

func greet(name string) {
    fmt.Printf("Hello, %s!\n", name)
}

func main() {
    greet("World")
}`
        }
    };
    
    return codeExamples[language]?.[framework] || `// ${language} code example
// Framework: ${framework || 'None'}
// Prompt: ${prompt}`;
}