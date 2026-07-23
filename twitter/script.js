// 全局状态
let currentUserInfo = {
    username: '大熊Jason',
    handle: '@JasonCharlie12',
    avatar: 'avatar.jpg',
    verified: true
};

// 身份管理全局状态
let identities = [
    {
        id: 'default',
        name: '默认身份',
        username: '大熊Jason',
        handle: '@JasonCharlie12',
        avatar: 'avatar.jpg',
        verified: true
    }
];
let currentIdentityId = 'default';

// 推文数据全局状态
let currentTweetData = {
    postTime: '下午12:48 · 2025/11/26',
    views: '11万',
    comments: '3',
    retweets: '4',
    likes: '21',
    bookmarks: '1.3K'
};

// 自动生成合理的推文数据（默认前3小时）
function autoGenerateTweetData() {
    generateTweetData(false);
}

// 生成随机当天时间和数据
function generateRandomTweetData() {
    generateTweetData(true);
}

// 核心生成函数
function generateTweetData(randomTime) {
    // 设置推文时间
    const now = new Date();
    let tweetTime;
    
    if (randomTime) {
        // 生成当天的随机时间（00:00 - 当前时间）
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const randomMs = Math.random() * (now - startOfDay);
        tweetTime = new Date(startOfDay.getTime() + randomMs);
    } else {
        // 默认：当前时间的前3小时
        tweetTime = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    }
    
    // 格式化时间为 "下午12:48 · 2025/11/26" 格式
    const hours = tweetTime.getHours();
    const minutes = tweetTime.getMinutes().toString().padStart(2, '0');
    const period = hours >= 12 ? '下午' : '上午';
    const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');
    const year = tweetTime.getFullYear();
    const month = (tweetTime.getMonth() + 1).toString().padStart(2, '0');
    const day = tweetTime.getDate().toString().padStart(2, '0');
    
    const formattedTime = `${period}${formattedHours}:${minutes} · ${year}/${month}/${day}`;
    
    // 生成合理的互动数据（基于正态分布，模拟真实推文数据）
    // 查看数：1万 - 50万
    const views = Math.floor(Math.random() * 490000) + 10000;
    const formattedViews = views >= 10000 ? `${(views / 10000).toFixed(1)}万` : views.toString();
    
    // 评论数：查看数的 0.1% - 1%
    const commentRate = Math.random() * 0.009 + 0.001;
    const comments = Math.floor(views * commentRate);
    
    // 转发数：评论数的 50% - 200%
    const retweetRate = Math.random() * 1.5 + 0.5;
    const retweets = Math.floor(comments * retweetRate);
    
    // 点赞数：评论数的 5 - 20 倍
    const likeRate = Math.random() * 15 + 5;
    const likes = Math.floor(comments * likeRate);
    
    // 收藏数：点赞数的 10% - 30%
    const bookmarkRate = Math.random() * 0.2 + 0.1;
    const bookmarks = Math.floor(likes * bookmarkRate);
    const formattedBookmarks = bookmarks >= 1000 ? `${(bookmarks / 1000).toFixed(1)}K` : bookmarks.toString();
    
    // 更新全局状态
    currentTweetData = {
        postTime: formattedTime,
        views: formattedViews,
        comments: comments.toString(),
        retweets: retweets.toString(),
        likes: likes.toString(),
        bookmarks: formattedBookmarks
    };
    
    // 保存到本地存储
    saveTweetData();
    
    // 更新编辑面板
    updateDataEditor();
    
    // 同步到所有卡片
    syncTweetDataToAllCards();
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadUserInfo();
    loadTweetData();
    loadIdentities();
    setupGlobalListeners();
    setupSourceEditor();
    setupDataEditorListeners();
    setupIdentityListeners();
    setupFontSizeListener();
    
    // 页面加载时自动生成推文数据
    autoGenerateTweetData();
    
    // 加载保存的风格设置
    loadDarkModeSetting();
    
    // 应用初始字号设置
    const fontSizeInput = document.getElementById('fontSize');
    if (fontSizeInput) {
        applyFontSize(parseInt(fontSizeInput.value) || 17);
    }
    
    // 初始渲染一次（如果有保存的内容）
    // const savedContent = localStorage.getItem('sourceContent');
    // if (savedContent) {
    //     document.getElementById('sourceEditor').innerHTML = savedContent;
    //     autoLayout();
    // }
});

// 设置全局监听器（用于同步用户信息和推文数据）
function setupGlobalListeners() {
    // 监听所有卡片的用户信息变化
    document.getElementById('previewPanel').addEventListener('input', (e) => {
        const target = e.target;
        if (target.classList.contains('username')) {
            updateUserInfo('username', target.innerText);
        } else if (target.classList.contains('handle')) {
            updateUserInfo('handle', target.innerText);
        }
    });

    // 头像上传
    document.getElementById('avatarInput').addEventListener('change', handleAvatarUpload);

    // 点击任意头像触发上传
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('avatar')) {
            document.getElementById('avatarInput').click();
        }
    });
}

// 设置身份管理相关的监听器
function setupIdentityListeners() {
    // 身份选择下拉菜单变化
    const identitySelect = document.getElementById('identitySelect');
    if (identitySelect) {
        identitySelect.addEventListener('change', (e) => {
            switchIdentity(e.target.value);
        });
    }
    
    // 模态框关闭按钮
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeIdentityModal);
    }
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('identityModal');
        if (e.target === modal) {
            closeIdentityModal();
        }
    });
    
    // 身份头像上传
    const identityAvatarInput = document.getElementById('identityAvatarInput');
    if (identityAvatarInput) {
        identityAvatarInput.addEventListener('change', handleIdentityAvatarUpload);
    }
}

// 设置数据编辑器监听器
function setupDataEditorListeners() {
    // 可以在这里添加实时更新逻辑
    // 例如：当输入框内容变化时自动更新所有卡片
}

// 更新单个推文数据并同步到所有卡片
function updateTweetData(key, value) {
    currentTweetData[key] = value;
    saveTweetData();
    syncTweetDataToAllCards();
}

// 更新所有推文数据（从编辑面板获取）
function updateAllTweetData() {
    // 从编辑面板获取所有数据
    currentTweetData.postTime = document.getElementById('editPostTime').value;
    currentTweetData.views = document.getElementById('editViews').value;
    currentTweetData.comments = document.getElementById('editComments').value;
    currentTweetData.retweets = document.getElementById('editRetweets').value;
    currentTweetData.likes = document.getElementById('editLikes').value;
    currentTweetData.bookmarks = document.getElementById('editBookmarks').value;
    
    saveTweetData();
    syncTweetDataToAllCards();
}

// 同步推文数据到所有卡片
function syncTweetDataToAllCards() {
    const cards = document.querySelectorAll('.phone-container');
    cards.forEach(card => {
        // 更新时间
        const postTime = card.querySelector('.post-time');
        if (postTime) postTime.innerText = currentTweetData.postTime;
        
        // 更新查看数
        const views = card.querySelector('.views');
        if (views) views.innerText = currentTweetData.views;
        
        // 更新评论数
        const commentCount = card.querySelector('.comment-item .count');
        if (commentCount) commentCount.innerText = currentTweetData.comments;
        
        // 更新转发数
        const retweetCount = card.querySelector('.retweet-item .count');
        if (retweetCount) retweetCount.innerText = currentTweetData.retweets;
        
        // 更新点赞数
        const likeCount = card.querySelector('.like-item .count');
        if (likeCount) likeCount.innerText = currentTweetData.likes;
        
        // 更新收藏数
        const bookmarkCount = card.querySelector('.bookmark-item .count');
        if (bookmarkCount) bookmarkCount.innerText = currentTweetData.bookmarks;
    });
}

// 保存推文数据到localStorage
function saveTweetData() {
    localStorage.setItem('twitterTweetData', JSON.stringify(currentTweetData));
}

// 从localStorage加载推文数据
function loadTweetData() {
    const saved = localStorage.getItem('twitterTweetData');
    if (saved) {
        currentTweetData = JSON.parse(saved);
    }
    
    // 更新编辑面板
    updateDataEditor();
    
    // 同步到现有卡片
    syncTweetDataToAllCards();
}

// 更新数据编辑器面板
function updateDataEditor() {
    document.getElementById('editPostTime').value = currentTweetData.postTime;
    document.getElementById('editViews').value = currentTweetData.views;
    document.getElementById('editComments').value = currentTweetData.comments;
    document.getElementById('editRetweets').value = currentTweetData.retweets;
    document.getElementById('editLikes').value = currentTweetData.likes;
    document.getElementById('editBookmarks').value = currentTweetData.bookmarks;
}

// 更新用户信息并同步到所有卡片
function updateUserInfo(key, value) {
    currentUserInfo[key] = value;
    saveUserInfo();

    // 同步到所有卡片
    const cards = document.querySelectorAll('.phone-container');
    cards.forEach(card => {
        const el = card.querySelector(`.${key}`);
        if (el && el.innerText !== value) {
            el.innerText = value;
        }
    });
}

// 处理头像上传
function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (event) {
            const newAvatar = event.target.result;
            currentUserInfo.avatar = newAvatar;
            saveUserInfo();

            // 更新所有头像
            document.querySelectorAll('.avatar').forEach(img => {
                img.src = newAvatar;
            });
        };
        reader.readAsDataURL(file);
    }
}

// 保存/加载用户信息
function saveUserInfo() {
    localStorage.setItem('twitterUserInfo', JSON.stringify(currentUserInfo));
}

function loadUserInfo() {
    const saved = localStorage.getItem('twitterUserInfo');
    if (saved) {
        currentUserInfo = JSON.parse(saved);
        // 更新现有卡片（如果有）
        updateCardUserInfo(document.querySelector('.phone-container'));
    }
}

// 身份管理相关函数
function saveIdentities() {
    localStorage.setItem('twitterIdentities', JSON.stringify(identities));
    localStorage.setItem('twitterCurrentIdentityId', currentIdentityId);
}

function loadIdentities() {
    const savedIdentities = localStorage.getItem('twitterIdentities');
    const savedCurrentId = localStorage.getItem('twitterCurrentIdentityId');
    
    if (savedIdentities) {
        identities = JSON.parse(savedIdentities);
    }
    
    if (savedCurrentId) {
        currentIdentityId = savedCurrentId;
    }
    
    updateIdentitySelect();
    switchIdentity(currentIdentityId);
}

function updateIdentitySelect() {
    const select = document.getElementById('identitySelect');
    if (!select) return;
    
    select.innerHTML = '';
    
    identities.forEach(identity => {
        const option = document.createElement('option');
        option.value = identity.id;
        option.textContent = identity.name;
        if (identity.id === currentIdentityId) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

function switchIdentity(identityId) {
    const identity = identities.find(id => id.id === identityId);
    if (identity) {
        currentIdentityId = identityId;
        currentUserInfo = {
            username: identity.username,
            handle: identity.handle,
            avatar: identity.avatar,
            verified: identity.verified
        };
        
        // 更新所有卡片的用户信息
        document.querySelectorAll('.phone-container').forEach(card => {
            updateCardUserInfo(card);
        });
        
        saveIdentities();
    }
}

// 模态框控制
function showAddIdentityForm() {
    document.getElementById('modalTitle').textContent = '添加身份';
    document.getElementById('identityName').value = '';
    document.getElementById('identityUsername').value = '';
    document.getElementById('identityHandle').value = '';
    document.getElementById('identityAvatarPreview').src = 'avatar.jpg';
    document.getElementById('identityVerified').checked = false;
    document.getElementById('identityModal').style.display = 'block';
}

function showEditIdentityForm(identity) {
    document.getElementById('modalTitle').textContent = '编辑身份';
    document.getElementById('identityName').value = identity.name;
    document.getElementById('identityUsername').value = identity.username;
    document.getElementById('identityHandle').value = identity.handle;
    document.getElementById('identityAvatarPreview').src = identity.avatar;
    document.getElementById('identityVerified').checked = identity.verified;
    document.getElementById('identityModal').style.display = 'block';
}

function closeIdentityModal() {
    document.getElementById('identityModal').style.display = 'none';
}

function editCurrentIdentity() {
    const currentIdentity = identities.find(id => id.id === currentIdentityId);
    if (currentIdentity && currentIdentityId !== 'default') {
        showEditIdentityForm(currentIdentity);
    }
}

function deleteCurrentIdentity() {
    if (currentIdentityId === 'default') {
        alert('默认身份不能删除');
        return;
    }
    
    if (confirm('确定要删除当前身份吗？')) {
        identities = identities.filter(id => id.id !== currentIdentityId);
        currentIdentityId = 'default';
        saveIdentities();
        updateIdentitySelect();
        switchIdentity('default');
    }
}

function saveIdentity() {
    const name = document.getElementById('identityName').value.trim();
    const username = document.getElementById('identityUsername').value.trim();
    const handle = document.getElementById('identityHandle').value.trim();
    const avatar = document.getElementById('identityAvatarPreview').src;
    const verified = document.getElementById('identityVerified').checked;
    
    if (!name || !username || !handle) {
        alert('请填写完整的身份信息');
        return;
    }
    
    if (document.getElementById('modalTitle').textContent === '添加身份') {
        // 添加新身份
        const newIdentity = {
            id: 'identity_' + Date.now(),
            name: name,
            username: username,
            handle: handle,
            avatar: avatar,
            verified: verified
        };
        identities.push(newIdentity);
        currentIdentityId = newIdentity.id;
    } else {
        // 编辑现有身份
        const identity = identities.find(id => id.id === currentIdentityId);
        if (identity) {
            identity.name = name;
            identity.username = username;
            identity.handle = handle;
            identity.avatar = avatar;
            identity.verified = verified;
        }
    }
    
    saveIdentities();
    updateIdentitySelect();
    switchIdentity(currentIdentityId);
    closeIdentityModal();
}

// 身份头像上传
function handleIdentityAvatarUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (event) {
            const newAvatar = event.target.result;
            document.getElementById('identityAvatarPreview').src = newAvatar;
        };
        reader.readAsDataURL(file);
    }
}

function updateCardUserInfo(card) {
    if (!card) return;
    card.querySelector('.username').innerText = currentUserInfo.username;
    card.querySelector('.handle').innerText = currentUserInfo.handle;
    const avatar = card.querySelector('.avatar');
    if (avatar) avatar.src = currentUserInfo.avatar;
}

// 更新单个卡片的推文数据
function updateCardTweetData(card) {
    if (!card) return;
    
    // 更新时间
    const postTime = card.querySelector('.post-time');
    if (postTime) postTime.innerText = currentTweetData.postTime;
    
    // 更新查看数
    const views = card.querySelector('.views');
    if (views) views.innerText = currentTweetData.views;
    
    // 更新评论数
    const commentCount = card.querySelector('.comment-item .count');
    if (commentCount) commentCount.innerText = currentTweetData.comments;
    
    // 更新转发数
    const retweetCount = card.querySelector('.retweet-item .count');
    if (retweetCount) retweetCount.innerText = currentTweetData.retweets;
    
    // 更新点赞数
    const likeCount = card.querySelector('.like-item .count');
    if (likeCount) likeCount.innerText = currentTweetData.likes;
    
    // 更新收藏数
    const bookmarkCount = card.querySelector('.bookmark-item .count');
    if (bookmarkCount) bookmarkCount.innerText = currentTweetData.bookmarks;
}

// 设置源编辑器
function setupSourceEditor() {
    const editor = document.getElementById('sourceEditor');
    const maxCharsInput = document.getElementById('maxChars');
    let timeout;

    const triggerLayout = () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            // 简化流程：只清理样式，直接生成卡片，不进行自动排版
            cleanEditorStyles(editor);
            autoLayout();
        }, 100); // 减少延迟时间，提高响应速度
    };

    // 监听多种事件，确保各种操作都能触发更新
    editor.addEventListener('input', triggerLayout);
    editor.addEventListener('keydown', (e) => {
        // 监听回车键，确保手动换行时触发更新
        if (e.key === 'Enter') {
            setTimeout(() => {
                cleanEditorStyles(editor);
                autoLayout();
            }, 0);
        }
    });
    maxCharsInput.addEventListener('input', triggerLayout);

    // 处理粘贴（只清理样式，直接生成卡片）
    editor.addEventListener('paste', (e) => {
        setTimeout(() => {
            cleanEditorStyles(editor);
            autoLayout();
        }, 0);
    });
    
    // 添加Mutation Observer监听内容变化，确保所有修改都被捕获
    const observer = new MutationObserver(() => {
        triggerLayout();
    });
    
    observer.observe(editor, {
        childList: true,
        subtree: true,
        characterData: true,
        characterDataOldValue: true
    });
}

function cleanEditorStyles(editor) {
    // 简单清理：移除所有 style 属性
    const elements = editor.querySelectorAll('*');
    elements.forEach(el => {
        el.removeAttribute('style');
    });
}

// 自动排版内容，处理换行和段落，保留图片
function autoFormatContent(editor) {
    // 获取编辑器内容
    const content = editor.innerHTML;
    
    // 创建一个临时容器来处理内容
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = content;
    
    // 处理所有文本节点，保留图片等媒体元素
    const processNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            let text = node.textContent;
            
            // 去除多余空格
            text = text.replace(/\s+/g, ' ').trim();
            
            if (text) {
                // 处理句子：在句号、问号、感叹号后添加适当的换行
                text = text.replace(/([。！？\.!\?])([^\s])/g, '$1\n$2');
                
                // 处理长句子：仅在句子长度超过120字符时，在逗号、分号后添加换行
                if (text.length > 120) {
                    text = text.replace(/([，,；;])([^\s])/g, '$1\n$2');
                }
                
                // 去除多余的空行（只保留最多1个连续换行）
                text = text.replace(/\n{2,}/g, '\n');
                
                // 创建新的文本节点和br标签
                const parts = text.split('\n');
                const parent = node.parentNode;
                let currentNode = node;
                
                parts.forEach((part, index) => {
                    if (part) {
                        // 替换当前文本节点
                        const newTextNode = document.createTextNode(part);
                        if (currentNode === node) {
                            parent.replaceChild(newTextNode, currentNode);
                        } else {
                            parent.insertBefore(newTextNode, currentNode);
                        }
                    }
                    
                    // 添加br标签（除了最后一个部分）
                    if (index < parts.length - 1) {
                        const br = document.createElement('br');
                        parent.insertBefore(br, currentNode);
                    }
                });
                
                // 如果原节点被完全替换，移除它
                if (currentNode === node && !parent.contains(node)) {
                    // 节点已被替换
                }
            } else {
                // 移除空文本节点
                node.parentNode.removeChild(node);
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            // 递归处理子节点
            Array.from(node.childNodes).forEach(child => processNode(child));
            
            // 移除空的容器节点
            if (node.tagName !== 'IMG' && node.innerHTML.trim() === '') {
                node.parentNode.removeChild(node);
            }
        }
    };
    
    // 处理所有子节点
    Array.from(tempContainer.childNodes).forEach(node => processNode(node));
    
    // 确保没有连续的br标签
    let current = tempContainer.firstChild;
    while (current && current.nextSibling) {
        if (current.nodeName === 'BR' && current.nextSibling.nodeName === 'BR') {
            const next = current.nextSibling;
            current.parentNode.removeChild(next);
        } else {
            current = current.nextSibling;
        }
    }
    
    // 更新编辑器内容
    editor.innerHTML = tempContainer.innerHTML;
    
    // 触发自动排版
    autoLayout();
}

// 核心功能：自动排版
function autoLayout() {
    const editor = document.getElementById('sourceEditor');
    const previewPanel = document.getElementById('previewPanel');
    const template = document.getElementById('cardTemplate');

    // 获取编辑器内容
    const content = editor.innerText.trim();
    const nodes = Array.from(editor.childNodes);
    
    // 只有当编辑器真正为空时才返回
    if (content === '' && nodes.length === 0) return;

    // 分割内容
    let pages = splitContent(nodes);
    
    // 确保至少有一个页面
    if (pages.length === 0 && content !== '') {
        // 如果没有生成页面，但编辑器有内容，创建一个包含所有内容的页面
        pages = [content.replace(/\n/g, '<br>')];
    }

    // 清空预览区
    previewPanel.innerHTML = '';

    // 渲染页面
    pages.forEach((pageContent, index) => {
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.phone-container');

        // 设置ID方便调试
        card.id = `card-${index}`;

        // 填充用户信息
        updateCardUserInfo(card);
        
        // 填充推文数据
        updateCardTweetData(card);

        // 填充内容
        const contentArea = card.querySelector('.post-content');
        contentArea.innerHTML = pageContent;

        previewPanel.appendChild(card);
    });
    
    // 应用保存的风格设置
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    applyDarkMode(isDarkMode);
    
    // 应用字号设置
    const fontSizeInput = document.getElementById('fontSize');
    if (fontSizeInput) {
        applyFontSize(parseInt(fontSizeInput.value) || 17);
    }
}

// 内容分割逻辑 - 基于字符数分割，支持HTML元素
function splitContent(nodes) {
    const pages = [];
    const maxCharsInput = document.getElementById('maxChars');
    const MAX_CHARS = parseInt(maxCharsInput.value) || 140;
    
    console.log('当前设置的每页字符数:', MAX_CHARS);
    
    // 获取纯文本内容和字符数
    const fullText = document.getElementById('sourceEditor').innerText;
    
    // 如果文本为空，返回空数组
    if (fullText.trim() === '') {
        return pages;
    }
    
    // 分割纯文本内容
    const textPages = [];
    let currentPage = '';
    
    for (let i = 0; i < fullText.length; i++) {
        const char = fullText[i];
        currentPage += char;
        
        // 检查当前页面是否超过最大字符数
        if (currentPage.length > MAX_CHARS) {
            // 寻找最近的分割点
            let splitIndex = currentPage.length - 1;
            while (splitIndex > 0 && !/[\s,.;!?，。；！？]/.test(currentPage[splitIndex])) {
                splitIndex--;
            }
            
            // 如果找不到合适的分割点，就强制分割
            if (splitIndex === 0) {
                splitIndex = currentPage.length - 1;
            }
            
            // 添加当前页面
            textPages.push(currentPage.slice(0, splitIndex + 1).trim());
            
            // 重置当前页面
            currentPage = currentPage.slice(splitIndex + 1).trim();
        }
    }
    
    // 添加最后一页
    if (currentPage.trim() !== '') {
        textPages.push(currentPage.trim());
    }
    
    // 将每个纯文本页转换为HTML内容
    textPages.forEach((textPage, index) => {
        let htmlContent = '';
        
        // 去除连续的换行符，只保留单个换行
        const cleanedText = textPage.replace(/\n{2,}/g, '\n');
        
        // 替换文本中的换行符为<br>
        htmlContent = cleanedText.replace(/\n/g, '<br>');
        
        // 添加HTML内容到页面
        pages.push(htmlContent);
    });
    
    // 确保至少有一个页面
    if (pages.length === 0) {
        // 创建一个包含所有内容的页面
        let allContent = fullText.replace(/\n/g, '<br>');
        pages.push(allContent);
    }
    
    console.log('生成的页数:', pages.length);
    return pages;
}

// 导出功能
async function exportAllImages() {
    const cards = document.querySelectorAll('.phone-container');
    if (cards.length === 0) {
        alert('没有可导出的内容');
        return;
    }

    // 安全检查：如果在 file:// 协议下且使用默认头像（非 Base64），提示用户
    const isLocalFile = window.location.protocol === 'file:';
    const isDefaultAvatar = !currentUserInfo.avatar.startsWith('data:');

    if (isLocalFile && isDefaultAvatar) {
        const proceed = confirm('⚠️ 提示：\n检测到你正在直接运行 HTML 文件，且使用的是默认头像。\n\n浏览器的安全策略可能会阻止导出图片。\n\n建议：\n👉 点击头像上传一张本地图片（即使是同一张）\n👉 或者使用 VS Code "Live Server" 插件运行\n\n是否仍要尝试导出？');
        if (!proceed) return;
    } else if (!confirm(`准备导出 ${cards.length} 张图片，是否继续？`)) {
        return;
    }

    let successCount = 0;
    let failCount = 0;

    try {
        // 加载库
        if (typeof domtoimage === 'undefined') {
            await loadDomToImage();
        }

        for (let i = 0; i < cards.length; i++) {
            const success = await exportSingleCard(cards[i], i + 1);
            if (success) {
                successCount++;
            } else {
                failCount++;
            }
            // 稍微暂停
            await new Promise(r => setTimeout(r, 500));
        }

        if (successCount === 0) {
            alert('导出失败！\n请尝试手动上传一张头像后再试。');
        } else {
            alert(`导出完成！\n成功: ${successCount}\n失败: ${failCount}`);
        }

    } catch (error) {
        console.error('导出过程出错:', error);
        alert('导出过程发生错误，请检查控制台。');
    }
}

async function exportSingleCard(element, index) {
    try {
        // 准备截图
        const originalOutline = element.style.outline;
        element.style.outline = 'none';

        // 处理 contenteditable
        const editables = element.querySelectorAll('[contenteditable]');
        editables.forEach(el => el.setAttribute('contenteditable', 'false'));
        
        // 隐藏滚动条
        const contentElement = element.querySelector('.content');
        const originalOverflow = contentElement.style.overflow;
        contentElement.style.overflow = 'hidden';
        
        // 确保内容完全渲染
        await new Promise(resolve => setTimeout(resolve, 100));

        // 使用 dom-to-image 导出（高清晰度）
        const scale = 3; // 3倍分辨率，提高清晰度
        const width = element.offsetWidth * scale;
        const height = element.offsetHeight * scale;

        const dataUrl = await domtoimage.toPng(element, {
            bgcolor: '#ffffff',
            quality: 1.0,
            width: width,
            height: height,
            style: {
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                width: element.offsetWidth + 'px',
                height: element.offsetHeight + 'px'
            }
        });

        // 恢复
        element.style.outline = originalOutline;
        editables.forEach(el => el.setAttribute('contenteditable', 'true'));
        
        // 恢复滚动条
        contentElement.style.overflow = originalOverflow;

        // 下载
        const link = document.createElement('a');
        link.download = `twitter-post-${index}-${new Date().getTime()}.png`;
        link.href = dataUrl;
        link.click();

        return true;

    } catch (e) {
        console.error(`导出第 ${index} 张失败:`, e);
        // 尝试恢复
        const editables = element.querySelectorAll('[contenteditable]');
        editables.forEach(el => el.setAttribute('contenteditable', 'true'));
        return false;
    }
}

// 加载 dom-to-image 库
function loadDomToImage() {
    return new Promise((resolve, reject) => {
        if (window.domtoimage) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// 重置内容
function resetContent() {
    if (confirm('确定要清空所有内容吗？')) {
        document.getElementById('sourceEditor').innerHTML = '';
        document.getElementById('previewPanel').innerHTML = '';
        // 恢复默认卡片
        autoLayout();
    }
}

// 切换黑底白字风格
function toggleDarkMode() {
    // 切换风格状态
    const isDarkMode = !localStorage.getItem('darkMode') || localStorage.getItem('darkMode') === 'false';
    localStorage.setItem('darkMode', isDarkMode.toString());
    
    // 应用风格
    applyDarkMode(isDarkMode);
}

// 应用黑底白字风格
function applyDarkMode(isDarkMode) {
    // 获取所有推文卡片
    const cards = document.querySelectorAll('.phone-container');
    
    // 为每个卡片应用或移除dark-mode类
    cards.forEach(card => {
        if (isDarkMode) {
            card.classList.add('dark-mode');
        } else {
            card.classList.remove('dark-mode');
        }
    });
}

// 保存黑底白字风格设置
function saveDarkModeSetting(isDarkMode) {
    localStorage.setItem('darkMode', isDarkMode.toString());
}

// 加载黑底白字风格设置
function loadDarkModeSetting() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    applyDarkMode(isDarkMode);
}

// 字号调节功能
function adjustFontSize(delta) {
    const fontSizeInput = document.getElementById('fontSize');
    let currentSize = parseInt(fontSizeInput.value) || 17;
    currentSize += delta;
    
    // 限制范围
    if (currentSize < 10) currentSize = 10;
    if (currentSize > 30) currentSize = 30;
    
    fontSizeInput.value = currentSize;
    applyFontSize(currentSize);
}

function applyFontSize(size) {
    const cards = document.querySelectorAll('.phone-container');
    cards.forEach(card => {
        const postContent = card.querySelector('.post-content');
        if (postContent) {
            postContent.style.fontSize = size + 'px';
        }
    });
}

function setupFontSizeListener() {
    const fontSizeInput = document.getElementById('fontSize');
    if (fontSizeInput) {
        fontSizeInput.addEventListener('input', (e) => {
            let size = parseInt(e.target.value);
            if (isNaN(size) || size < 10) size = 10;
            if (size > 30) size = 30;
            e.target.value = size;
            applyFontSize(size);
        });
    }
}

console.log('Twitter 自动排版编辑器已加载');
