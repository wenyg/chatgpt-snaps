// ChatGPT Prompt 快捷插件 - 配置页面脚本

// 默认 Prompt 配置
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

let currentPrompts = [];

// ==================== DOM 操作 ====================

/**
 * 渲染 Prompt 列表
 */
function renderPromptList() {
  const container = document.getElementById('promptList');
  container.innerHTML = '';

  if (currentPrompts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <p>还没有 Prompt，点击下方按钮添加</p>
      </div>
    `;
    return;
  }

  currentPrompts.forEach((prompt, index) => {
    const item = createPromptItem(prompt, index);
    container.appendChild(item);
  });
}

/**
 * 创建单个 Prompt 项
 */
function createPromptItem(prompt, index) {
  const div = document.createElement('div');
  div.className = 'prompt-item';
  div.dataset.index = index;

  div.innerHTML = `
    <div class="drag-handle" title="拖动排序">⋮⋮</div>
    <div class="prompt-item-content">
      <input 
        type="text" 
        placeholder="标题（例如：📝 翻译成中文）" 
        value="${escapeHtml(prompt.title)}"
        data-field="title"
      />
      <textarea 
        placeholder="提示词内容（例如：请将以下内容翻译成中文：）"
        data-field="text"
      >${escapeHtml(prompt.text)}</textarea>
    </div>
    <div class="prompt-item-actions">
      <button class="btn btn-small btn-danger delete-btn" data-index="${index}">🗑️ 删除</button>
    </div>
  `;

  // 绑定输入事件
  const titleInput = div.querySelector('input[data-field="title"]');
  const textArea = div.querySelector('textarea[data-field="text"]');

  titleInput.addEventListener('input', (e) => {
    currentPrompts[index].title = e.target.value;
  });

  textArea.addEventListener('input', (e) => {
    currentPrompts[index].text = e.target.value;
  });

  // 绑定删除按钮
  div.querySelector('.delete-btn').addEventListener('click', () => {
    deletePrompt(index);
  });

  return div;
}

/**
 * 添加新 Prompt
 */
function addPrompt() {
  currentPrompts.push({
    title: '',
    text: ''
  });
  renderPromptList();
  
  // 聚焦到新添加的输入框
  setTimeout(() => {
    const inputs = document.querySelectorAll('.prompt-item input[data-field="title"]');
    const lastInput = inputs[inputs.length - 1];
    if (lastInput) {
      lastInput.focus();
    }
  }, 100);
}

/**
 * 删除 Prompt
 */
function deletePrompt(index) {
  if (confirm('确定要删除这个 Prompt 吗？')) {
    currentPrompts.splice(index, 1);
    renderPromptList();
  }
}

/**
 * 保存设置
 */
async function saveSettings() {
  // 过滤掉空的 Prompt
  const validPrompts = currentPrompts.filter(p => p.title.trim() && p.text.trim());

  if (validPrompts.length === 0) {
    showToast('请至少添加一个有效的 Prompt', 'error');
    return;
  }

  try {
    await chrome.storage.sync.set({ prompts: validPrompts });
    showToast('保存成功！', 'success');
  } catch (error) {
    console.error('保存失败：', error);
    showToast('保存失败，请重试', 'error');
  }
}

/**
 * 恢复默认设置
 */
function resetSettings() {
  if (confirm('确定要恢复默认设置吗？这将覆盖当前所有 Prompt。')) {
    currentPrompts = JSON.parse(JSON.stringify(DEFAULT_PROMPTS));
    renderPromptList();
    showToast('已恢复默认设置，记得点击保存', 'success');
  }
}

/**
 * 显示提示消息
 */
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  
  toastMessage.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

/**
 * HTML 转义
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== 初始化 ====================

/**
 * 加载保存的设置
 */
async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get('prompts');
    if (result.prompts && result.prompts.length > 0) {
      currentPrompts = result.prompts;
    } else {
      // 首次使用，使用默认配置
      currentPrompts = JSON.parse(JSON.stringify(DEFAULT_PROMPTS));
    }
    renderPromptList();
  } catch (error) {
    console.error('加载设置失败：', error);
    currentPrompts = JSON.parse(JSON.stringify(DEFAULT_PROMPTS));
    renderPromptList();
  }
}

/**
 * 绑定事件
 */
function bindEvents() {
  document.getElementById('addPromptBtn').addEventListener('click', addPrompt);
  document.getElementById('saveBtn').addEventListener('click', saveSettings);
  document.getElementById('resetBtn').addEventListener('click', resetSettings);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  loadSettings();
});
