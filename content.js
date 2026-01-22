// ChatGPT Prompt 快捷插件 - Content Script
// 使用 IIFE 避免污染全局作用域
(function() {
  'use strict';

  // ==================== 配置区 ====================
  // 默认 Prompt（首次使用或加载失败时使用）
  const DEFAULT_PROMPTS = [
    {
      title: '📝 翻译成中文',
      text: '请将以下内容翻译成中文：\n\n'
    },
    {
      title: '🌐 翻译成英文',
      text: '请将以下内容翻译成英文：\n\n'
    },
    {
      title: '💻 写 Git Commit Message',
      text: '请根据以下代码变更，生成一个符合规范的 Git Commit Message（使用 Conventional Commits 格式）：\n\n'
    },
    {
      title: '📋 总结要点',
      text: '请总结以下内容的要点：\n\n'
    },
    {
      title: '🔍 代码审查',
      text: '请对以下代码进行审查，指出潜在问题和改进建议：\n\n'
    },
    {
      title: '📖 解释代码',
      text: '请详细解释以下代码的功能和实现原理：\n\n'
    },
    {
      title: '🐛 分析错误',
      text: '请分析以下错误信息并给出解决方案：\n\n'
    },
    {
      title: '✨ 优化代码',
      text: '请优化以下代码的性能和可读性：\n\n'
    }
  ];

  // 当前使用的 Prompt 列表
  let PROMPTS = [...DEFAULT_PROMPTS];

  // ==================== 工具函数 ====================
  
  /**
   * 查找 ChatGPT 输入框
   */
  function findChatGPTInput() {
    // 优先使用 contenteditable 属性定位
    const editables = document.querySelectorAll('[contenteditable="true"]');
    
    // 查找主输入框（通常是最后一个且包含特定属性的）
    for (let i = editables.length - 1; i >= 0; i--) {
      const el = editables[i];
      // ChatGPT 的输入框通常在底部且具有特定的 data 属性或 ID
      if (el.id === 'prompt-textarea' || 
          el.getAttribute('data-id') === 'root' ||
          el.closest('form') || 
          el.tagName === 'TEXTAREA') {
        return el;
      }
    }
    
    // 备用方案：查找 textarea
    const textarea = document.querySelector('textarea[placeholder*="Message"], textarea');
    if (textarea) return textarea;
    
    // 返回最后一个 contenteditable 元素
    return editables[editables.length - 1] || null;
  }

  /**
   * 插入文本到输入框
   */
  function insertTextToInput(text) {
    const input = findChatGPTInput();
    if (!input) {
      console.warn('[ChatGPT Prompt 插件] 未找到输入框');
      return false;
    }

    // 聚焦输入框
    input.focus();

    // 根据元素类型选择插入方式
    if (input.tagName === 'TEXTAREA') {
      // 标准 textarea
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const before = input.value.substring(0, start);
      const after = input.value.substring(end);
      input.value = before + text + after;
      
      // 设置光标位置
      const newPos = start + text.length;
      input.setSelectionRange(newPos, newPos);
      
      // 触发 input 事件（让 React 等框架感知变化）
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      // contenteditable 元素
      const selection = window.getSelection();
      
      // 如果光标在输入框内
      if (input.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        
        // 插入文本节点
        const textNode = document.createTextNode(text);
        range.insertNode(textNode);
        
        // 移动光标到文本末尾
        range.setStartAfter(textNode);
        range.setEndAfter(textNode);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // 光标不在输入框内，直接追加
        input.textContent = (input.textContent || '') + text;
        
        // 移动光标到末尾
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(input);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      
      // 触发 input 事件
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    return true;
  }

  // ==================== Prompt 加载 ====================

  /**
   * 从 Chrome Storage 加载 Prompt
   */
  async function loadPrompts() {
    try {
      const result = await chrome.storage.sync.get('prompts');
      if (result.prompts && result.prompts.length > 0) {
        PROMPTS = result.prompts;
      }
    } catch (error) {
      console.warn('[ChatGPT Prompt 插件] 加载 Prompt 失败，使用默认配置', error);
      PROMPTS = [...DEFAULT_PROMPTS];
    }
  }

  /**
   * 监听 Storage 变化，实时更新 Prompt
   */
  function watchStorageChanges() {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'sync' && changes.prompts) {
        PROMPTS = changes.prompts.newValue || [...DEFAULT_PROMPTS];
        // 重新创建 UI 以更新列表
        const existingRoot = document.querySelector('#chatgpt-prompt-extension-root');
        if (existingRoot) {
          existingRoot.remove();
        }
        createFloatingUI();
      }
    });
  }

  // ==================== UI 创建 ====================

  /**
   * 创建悬浮按钮和面板
   */
  function createFloatingUI() {
    // 检查是否已经创建
    if (document.querySelector('#chatgpt-prompt-extension-root')) {
      return;
    }

    // 创建容器
    const container = document.createElement('div');
    container.id = 'chatgpt-prompt-extension-root';
    
    // 使用 Shadow DOM 隔离样式
    const shadow = container.attachShadow({ mode: 'open' });

    // 创建样式
    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
      }

      .prompt-float-container {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      }

      .prompt-toggle-btn {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
        font-size: 24px;
      }

      .prompt-toggle-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      }

      .prompt-toggle-btn:active {
        transform: scale(0.95);
      }

      .prompt-panel {
        position: absolute;
        bottom: 72px;
        right: 0;
        width: 320px;
        max-height: 480px;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
        overflow: hidden;
        display: none;
        flex-direction: column;
      }

      .prompt-panel.show {
        display: flex;
        animation: slideUp 0.3s ease;
      }

      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .prompt-header {
        padding: 16px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-weight: 600;
        font-size: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .prompt-list {
        overflow-y: auto;
        flex: 1;
      }

      .prompt-item {
        padding: 14px 20px;
        cursor: pointer;
        border-bottom: 1px solid #f0f0f0;
        transition: background 0.2s ease;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: #333;
      }

      .prompt-item:hover {
        background: #f8f9fa;
      }

      .prompt-item:active {
        background: #e9ecef;
      }

      .prompt-item:last-child {
        border-bottom: none;
      }

      .prompt-footer {
        padding: 12px 20px;
        background: #f8f9fa;
        font-size: 12px;
        color: #6c757d;
        text-align: center;
        border-top: 1px solid #e9ecef;
        cursor: pointer;
        transition: background 0.2s ease;
      }

      .prompt-footer:hover {
        background: #e9ecef;
      }

      /* 滚动条样式 */
      .prompt-list::-webkit-scrollbar {
        width: 6px;
      }

      .prompt-list::-webkit-scrollbar-track {
        background: #f1f1f1;
      }

      .prompt-list::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
      }

      .prompt-list::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
      }
    `;

    // 创建 HTML 结构
    const wrapper = document.createElement('div');
    wrapper.className = 'prompt-float-container';
    wrapper.innerHTML = `
      <div class="prompt-panel" id="prompt-panel">
        <div class="prompt-header">
          💬 快捷 Prompt
        </div>
        <div class="prompt-list" id="prompt-list"></div>
        <div class="prompt-footer" id="prompt-footer">
          点击 Prompt 插入 | ⚙️ 管理
        </div>
      </div>
      <button class="prompt-toggle-btn" id="prompt-toggle-btn">
        ✨
      </button>
    `;

    // 添加样式和内容到 Shadow DOM
    shadow.appendChild(style);
    shadow.appendChild(wrapper);

    // 获取元素
    const toggleBtn = shadow.getElementById('prompt-toggle-btn');
    const panel = shadow.getElementById('prompt-panel');
    const listContainer = shadow.getElementById('prompt-list');
    const footer = shadow.getElementById('prompt-footer');

    // 生成 Prompt 列表
    PROMPTS.forEach(prompt => {
      const item = document.createElement('div');
      item.className = 'prompt-item';
      item.textContent = prompt.title;
      item.addEventListener('click', () => {
        const success = insertTextToInput(prompt.text);
        if (success) {
          // 插入成功后关闭面板
          panel.classList.remove('show');
        }
      });
      listContainer.appendChild(item);
    });

    // 切换面板显示
    toggleBtn.addEventListener('click', () => {
      panel.classList.toggle('show');
    });

    // 点击外部关闭面板
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        panel.classList.remove('show');
      }
    });

    // 点击底部打开设置页面
    footer.addEventListener('click', () => {
      chrome.runtime.sendMessage({ action: 'openOptions' });
      panel.classList.remove('show');
    });

    // 添加到页面
    document.body.appendChild(container);
  }

  // ==================== 初始化 ====================

  /**
   * 初始化插件
   */
  async function init() {
    // 检查是否在 ChatGPT 页面
    if (!window.location.hostname.includes('chatgpt.com')) {
      return;
    }

    // 先加载 Prompt
    await loadPrompts();

    // 监听 Storage 变化
    watchStorageChanges();

    // 等待页面加载完成
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', createFloatingUI);
    } else {
      createFloatingUI();
    }

    // 监听页面变化（处理 SPA 路由切换）
    const observer = new MutationObserver(() => {
      if (!document.querySelector('#chatgpt-prompt-extension-root')) {
        createFloatingUI();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: false
    });
  }

  // 执行初始化
  init();

  console.log('[ChatGPT Prompt 插件] 已加载');
})();
