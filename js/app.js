// 万能AI部署系统 - 核心应用逻辑

// 模块切换功能
function switchModule(moduleId) {
    // 隐藏所有模块
    document.querySelectorAll('.module').forEach(module => {
        module.classList.remove('active');
    });
    
    // 显示选中的模块
    const activeModule = document.getElementById(moduleId);
    if (activeModule) {
        activeModule.classList.add('active');
    }
    
    // 更新导航高亮
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-module') === moduleId) {
            item.classList.add('active');
        }
    });
    
    // 保存当前模块到本地存储
    localStorage.setItem('currentModule', moduleId);
}

// 用户登录功能
function openLoginModal() {
    document.getElementById('login-modal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('login-modal').style.display = 'none';
}

function openRegisterModal() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('register-modal').style.display = 'block';
}

function closeRegisterModal() {
    document.getElementById('register-modal').style.display = 'none';
}

// 模型选择功能
function selectModel(modelName) {
    // 保存选中的模型
    localStorage.setItem('selectedModel', modelName);
    
    // 更新UI显示
    document.querySelector('#current-model').textContent = modelName;
    
    // 显示成功提示
    showNotification(`已切换至模型: ${modelName}`, 'success');
}

// 聊天功能
async function sendMessage() {
    const inputElement = document.querySelector('#chat-input textarea');
    const message = inputElement.value.trim();
    
    if (!message) return;
    
    // 清空输入框
    inputElement.value = '';
    
    // 添加用户消息到聊天历史
    addMessageToHistory('user', message);
    
    // 显示AI正在输入的状态
    const aiTypingElement = document.createElement('div');
    aiTypingElement.className = 'ai-message typing';
    aiTypingElement.innerHTML = '<div class="typing-indicator">AI正在思考...</div>';
    document.getElementById('chat-history').appendChild(aiTypingElement);
    
    try {
        // 获取选中的模型
        const selectedModel = localStorage.getItem('selectedModel') || 'GPT-3.5';
        
        // 使用模型进行响应
        const response = await generateResponse(selectedModel, message);
        
        // 移除typing状态
        aiTypingElement.remove();
        
        // 添加AI回复到聊天历史
        addMessageToHistory('ai', response);
        
    } catch (error) {
        // 移除typing状态
        aiTypingElement.remove();
        
        // 显示错误消息
        addMessageToHistory('system', `发生错误: ${error.message}`, 'error');
    }
}

function addMessageToHistory(sender, content, type = 'normal') {
    const chatHistory = document.getElementById('chat-history');
    const messageElement = document.createElement('div');
    messageElement.className = sender + '-message';
    
    if (type === 'error') {
        messageElement.style.backgroundColor = '#fee2e2';
        messageElement.style.color = '#991b1b';
    }
    
    messageElement.textContent = content;
    chatHistory.appendChild(messageElement);
    
    // 滚动到底部
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 图像生成功能
async function generateImage() {
    const prompt = document.querySelector('#image-prompt').value.trim();
    
    if (!prompt) {
        showNotification('请输入图像描述', 'error');
        return;
    }
    
    // 获取设置
    const model = document.querySelector('#image-model').value;
    const size = document.querySelector('#image-size').value;
    const count = document.querySelector('#image-count').value;
    
    // 显示加载状态
    document.querySelector('#image-results').innerHTML = '<div class="placeholder">正在生成图像...</div>';
    
    try {
        // 调用图像生成API
        const images = await generateImagesWithModel(model, prompt, size, count);
        
        // 显示结果
        const resultsContainer = document.querySelector('#image-results');
        resultsContainer.innerHTML = '';
        
        images.forEach(image => {
            const imgElement = document.createElement('img');
            imgElement.src = image.url;
            imgElement.alt = prompt;
            imgElement.className = 'generated-image';
            imgElement.style.maxWidth = '100%';
            imgElement.style.borderRadius = '5px';
            
            // 添加下载按钮
            const imageWrapper = document.createElement('div');
            imageWrapper.className = 'image-wrapper';
            imageWrapper.appendChild(imgElement);
            
            const downloadBtn = document.createElement('button');
            downloadBtn.textContent = '下载';
            downloadBtn.className = 'btn-secondary';
            downloadBtn.onclick = () => downloadImage(image.url, `image-${Date.now()}.png`);
            
            imageWrapper.appendChild(downloadBtn);
            resultsContainer.appendChild(imageWrapper);
        });
        
    } catch (error) {
        document.querySelector('#image-results').innerHTML = `<div class="placeholder error">生成失败: ${error.message}</div>`;
    }
}

// 音乐生成功能
async function generateMusic() {
    const prompt = document.querySelector('#music-prompt').value.trim();
    
    if (!prompt) {
        showNotification('请输入音乐描述', 'error');
        return;
    }
    
    // 获取设置
    const duration = document.querySelector('#music-duration').value;
    const genre = document.querySelector('#music-genre').value;
    
    // 显示加载状态
    document.querySelector('#music-results').innerHTML = '<div class="placeholder">正在生成音乐...</div>';
    
    try {
        // 调用音乐生成API
        const audioUrl = await generateMusicWithModel(prompt, duration, genre);
        
        // 显示结果
        const resultsContainer = document.querySelector('#music-results');
        resultsContainer.innerHTML = '';
        
        const audioPlayer = document.createElement('audio');
        audioPlayer.src = audioUrl;
        audioPlayer.controls = true;
        audioPlayer.className = 'audio-player';
        
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = '下载音乐';
        downloadBtn.className = 'btn-secondary';
        downloadBtn.onclick = () => downloadFile(audioUrl, `music-${Date.now()}.mp3`);
        
        resultsContainer.appendChild(audioPlayer);
        resultsContainer.appendChild(downloadBtn);
        
    } catch (error) {
        document.querySelector('#music-results').innerHTML = `<div class="placeholder error">生成失败: ${error.message}</div>`;
    }
}

// 文档解析功能
function setupDropZone() {
    const dropZone = document.querySelector('.drop-zone');
    const fileInput = dropZone.querySelector('input[type="file"]');
    const fileList = document.querySelector('.file-list');
    
    // 拖放事件
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            handleFiles(e.dataTransfer.files);
        }
    });
    
    // 点击上传
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
            handleFiles(fileInput.files);
        }
    });
    
    function handleFiles(files) {
        Array.from(files).forEach(file => {
            addFileToList(file);
        });
    }
    
    function addFileToList(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.setAttribute('data-file-id', Date.now());
        
        const fileInfo = document.createElement('div');
        fileInfo.className = 'file-info';
        
        const fileName = document.createElement('span');
        fileName.className = 'file-name';
        fileName.textContent = file.name;
        
        const fileSize = document.createElement('span');
        fileSize.className = 'file-size';
        fileSize.textContent = formatFileSize(file.size);
        
        fileInfo.appendChild(fileName);
        fileInfo.appendChild(fileSize);
        
        const removeBtn = document.createElement('span');
        removeBtn.className = 'remove-file';
        removeBtn.textContent = '×';
        removeBtn.onclick = () => fileItem.remove();
        
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(removeBtn);
        fileList.appendChild(fileItem);
    }
}

async function analyzeDocuments() {
    const fileItems = document.querySelectorAll('.file-item');
    
    if (fileItems.length === 0) {
        showNotification('请先上传文档', 'error');
        return;
    }
    
    // 获取分析选项
    const options = {
        summary: document.querySelector('#option-summary').checked,
        keyPoints: document.querySelector('#option-key-points').checked,
        sentiment: document.querySelector('#option-sentiment').checked
    };
    
    // 显示加载状态
    document.querySelector('#analysis-results').innerHTML = '<div class="placeholder">正在分析文档...</div>';
    
    try {
        // 模拟文档分析
        // 在实际应用中，这里会发送文件到服务器进行分析
        setTimeout(() => {
            const resultsContainer = document.querySelector('#analysis-results');
            resultsContainer.innerHTML = '';
            
            const summary = document.createElement('div');
            summary.className = 'analysis-section';
            summary.innerHTML = '<h3>文档摘要</h3><p>这是一个示例的文档分析结果。在实际应用中，系统会根据上传的文档内容进行详细分析。</p>';
            
            resultsContainer.appendChild(summary);
            
        }, 2000);
        
    } catch (error) {
        document.querySelector('#analysis-results').innerHTML = `<div class="placeholder error">分析失败: ${error.message}</div>`;
    }
}

// 代码生成功能
async function generateCode() {
    const prompt = document.querySelector('#code-prompt').value.trim();
    
    if (!prompt) {
        showNotification('请输入代码需求', 'error');
        return;
    }
    
    // 获取设置
    const language = document.querySelector('#code-language').value;
    const framework = document.querySelector('#code-framework').value;
    
    // 显示加载状态
    document.querySelector('#code-content').textContent = '正在生成代码...';
    
    try {
        // 调用代码生成API
        const code = await generateCodeWithModel(prompt, language, framework);
        
        // 显示结果
        document.querySelector('#code-content').textContent = code;
        
    } catch (error) {
        document.querySelector('#code-content').textContent = `生成失败: ${error.message}`;
    }
}

function copyCode() {
    const codeContent = document.querySelector('#code-content').textContent;
    navigator.clipboard.writeText(codeContent).then(() => {
        showNotification('代码已复制到剪贴板', 'success');
    });
}

function downloadCode() {
    const codeContent = document.querySelector('#code-content').textContent;
    const language = document.querySelector('#code-language').value;
    const fileExtension = getFileExtension(language);
    
    const blob = new Blob([codeContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated-code-${Date.now()}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 工具函数
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getFileExtension(language) {
    const extensions = {
        'javascript': 'js',
        'python': 'py',
        'java': 'java',
        'csharp': 'cs',
        'php': 'php',
        'html': 'html',
        'css': 'css',
        'typescript': 'ts',
        'go': 'go',
        'rust': 'rs'
    };
    
    return extensions[language.toLowerCase()] || 'txt';
}

function downloadImage(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function downloadFile(url, filename) {
    fetch(url).then(response => {
        response.blob().then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    });
}

function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 自动移除
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}

// 会话恢复功能
function restoreSession() {
    // 恢复上次选中的模块
    const lastModule = localStorage.getItem('currentModule');
    if (lastModule) {
        switchModule(lastModule);
    }
    
    // 恢复上次选中的模型
    const lastModel = localStorage.getItem('selectedModel');
    if (lastModel) {
        document.querySelector('#current-model').textContent = lastModel;
    }
    
    // 恢复用户登录状态
    checkLoginStatus();
}

function checkLoginStatus() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        const user = JSON.parse(userData);
        document.querySelector('#user-name').textContent = user.username;
        document.querySelector('#login-btn').style.display = 'none';
        document.querySelector('#logout-btn').style.display = 'inline-block';
    } else {
        document.querySelector('#user-name').textContent = '未登录';
        document.querySelector('#login-btn').style.display = 'inline-block';
        document.querySelector('#logout-btn').style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('userData');
    checkLoginStatus();
    showNotification('已退出登录', 'info');
}

// 模拟模型生成功能（实际应用中会调用真实API）
async function generateResponse(model, prompt) {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 多样化的回复模板
    const responseTemplates = [
        `根据您的问题，我可以提供一些见解。${prompt} 是一个很好的问题，在实际应用中，我会使用 ${model} 模型为您提供详细解答。`,
        `感谢您的提问！关于 ${prompt}，我可以从多个角度进行分析。在连接真实API后，${model} 将为您生成更精确的回答。`,
        `您的问题很有深度。在完整部署后，系统将调用 ${model} 模型的API，针对 "${prompt}" 提供个性化的专业解答。`,
        `关于 "${prompt}"，我理解您需要更多信息。这是使用 ${model} 模拟环境的回复，在实际部署中您将获得更具体的回答。`,
        `我正在思考您的问题... "${prompt}" 是一个值得探讨的话题。当您配置好API密钥并连接到真实的 ${model} 服务后，将获得全面的回应。`,
        `谢谢提问！在当前模拟模式下，我无法提供关于 "${prompt}" 的完整解答。连接到实际的 ${model} API后，您将获得更有价值的回复。`,
        `${prompt} 是一个有趣的问题。在模拟环境中，${model} 会先分析问题，然后生成相应的回答。配置API后您将体验到完整功能。`
    ];
    
    // 随机选择一个回复模板
    const randomIndex = Math.floor(Math.random() * responseTemplates.length);
    return responseTemplates[randomIndex];
}

async function generateImagesWithModel(model, prompt, size, count) {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 返回模拟图像URL
    const images = [];
    for (let i = 0; i < parseInt(count); i++) {
        // 使用占位图像服务
        images.push({
            url: `https://picsum.photos/seed/${Date.now() + i}/${size.split('x')[0]}/${size.split('x')[1]}`
        });
    }
    
    return images;
}

async function generateMusicWithModel(prompt, duration, genre) {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 返回模拟音频URL（使用免费的示例音频）
    return 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
}

async function generateCodeWithModel(prompt, language, framework) {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 返回模拟代码
    return `// 使用 ${language} 和 ${framework} 生成的代码\n// 根据需求: ${prompt}\n\nfunction exampleFunction() {\n    console.log("Hello from AI code generation!");\n    // 在实际应用中，这里将显示AI生成的完整代码\n}\n\n// 导出函数（如果需要）\nmodule.exports = { exampleFunction };`;
}

// 初始化应用
function initApp() {
    // 设置模块切换事件
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const moduleId = item.getAttribute('data-module');
            switchModule(moduleId);
        });
    });
    
    // 设置聊天功能
    document.querySelector('#chat-input button').addEventListener('click', sendMessage);
    document.querySelector('#chat-input textarea').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            sendMessage();
        }
    });
    
    // 设置图像生成功能
    document.querySelector('#generate-image-btn').addEventListener('click', generateImage);
    
    // 设置音乐生成功能
    document.querySelector('#generate-music-btn').addEventListener('click', generateMusic);
    
    // 设置文档解析功能
    setupDropZone();
    document.querySelector('#analyze-docs-btn').addEventListener('click', analyzeDocuments);
    
    // 设置代码生成功能
    document.querySelector('#generate-code-btn').addEventListener('click', generateCode);
    document.querySelector('#copy-code-btn').addEventListener('click', copyCode);
    document.querySelector('#download-code-btn').addEventListener('click', downloadCode);
    
    // 设置模型选择
    document.querySelectorAll('.model-option').forEach(option => {
        option.addEventListener('change', () => {
            const modelName = option.querySelector('label').textContent;
            selectModel(modelName);
        });
    });
    
    // 设置用户认证
    document.querySelector('#login-btn').addEventListener('click', openLoginModal);
    document.querySelector('#logout-btn').addEventListener('click', logout);
    
    // 关闭模态框
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            modal.style.display = 'none';
        });
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // 注册表单提交
    document.querySelector('#register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.querySelector('#register-username').value;
        const password = document.querySelector('#register-password').value;
        
        // 简单的表单验证
        if (username && password.length >= 6) {
            // 保存用户数据
            localStorage.setItem('userData', JSON.stringify({ username, password }));
            closeRegisterModal();
            checkLoginStatus();
            showNotification('注册成功', 'success');
        } else {
            showNotification('请输入有效的用户名和密码（密码至少6位）', 'error');
        }
    });
    
    // 登录表单提交
    document.querySelector('#login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.querySelector('#login-username').value;
        const password = document.querySelector('#login-password').value;
        
        // 获取保存的用户数据
        const savedUserData = localStorage.getItem('userData');
        
        if (savedUserData) {
            const user = JSON.parse(savedUserData);
            if (user.username === username && user.password === password) {
                localStorage.setItem('userData', JSON.stringify(user));
                closeLoginModal();
                checkLoginStatus();
                showNotification('登录成功', 'success');
            } else {
                showNotification('用户名或密码错误', 'error');
            }
        } else {
            showNotification('用户不存在，请先注册', 'error');
        }
    });
    
    // 恢复会话
    restoreSession();
    
    // 添加通知样式
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 3000;
            animation: slideIn 0.3s ease-out;
        }
        .notification-success {
            background-color: #52c41a;
        }
        .notification-error {
            background-color: #ff4d4f;
        }
        .notification-info {
            background-color: #1890ff;
        }
        .fade-out {
            animation: fadeOut 0.5s ease-out;
        }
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
        @keyframes fadeOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }
        .typing-indicator {
            display: flex;
            align-items: center;
        }
        .typing-indicator::after {
            content: '';
            display: inline-block;
            width: 20px;
            height: 20px;
            margin-left: 10px;
            border: 2px solid #ddd;
            border-radius: 50%;
            border-top-color: #0071e3;
            animation: spin 1s ease-in-out infinite;
        }
        @keyframes spin {
            to {
                transform: rotate(360deg);
            }
        }
    `;
    document.head.appendChild(style);
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initApp);