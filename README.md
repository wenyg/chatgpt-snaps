---

【项目名称】
ChatGPT 网页悬浮 Prompt 快捷插件

---

【项目目标】
在 ChatGPT 网页中提供一个悬浮的 Prompt 快捷面板，支持一键将预设提示词插入到当前对话输入框，提高翻译、写 commit、总结等高频操作效率。

---

【使用场景】

1. 用户正在 ChatGPT 对话页面
2. 点击页面右下角悬浮按钮
3. 展开 Prompt 列表
4. 点击某一 Prompt
5. 对应文本被插入到 ChatGPT 输入框（不自动发送）

---

【功能需求】

### 1. 页面注入

* 仅在 `https://chatgpt.com/*` 生效
* 使用 Chrome Extension Content Script
* 不影响 ChatGPT 原有功能与样式

---

### 2. 悬浮 UI

* 固定悬浮在页面右下角
* 高 z-index，不被页面覆盖
* 可展开 / 收起
* 样式简洁，不依赖外部 CSS

**要求：**

* 使用 Shadow DOM 隔离样式
* 不污染 window 全局变量

---

### 3. Prompt 面板

* 内置若干 Prompt
* 每个 Prompt 至少包含：

  * title（展示名称）
  * text（实际插入内容）

示例 Prompt：

* 翻译成中文
* 写 Git Commit Message
* 总结要点

---

### 4. Prompt 插入逻辑

* 定位 ChatGPT 当前输入框（contenteditable）
* 点击 Prompt 后：

  * 聚焦输入框
  * 在当前光标位置插入文本
* 不自动发送消息

---

### 5. DOM 兼容性

* ChatGPT 输入框 DOM 结构变化时仍能工作
* 使用较稳妥的选择方式（如 contenteditable / aria 属性）
* 必要时使用 MutationObserver 重试绑定

---

### 6. 配置方式（第一阶段）

* Prompt 写在 JS 配置中即可
* JSON 结构清晰，方便后续扩展
* 不要求配置页面

---

【非功能性需求】

1. 技术约束

* Manifest V3
* 不使用 React / Vue（纯原生 JS）
* 不依赖外部 CDN
* 不引入第三方库

2. 性能

* 页面加载不明显变慢
* 注入逻辑仅执行一次

3. 安全

* 不采集、不上传任何用户数据
* 不读取对话内容
* 不请求任何远端接口

---

【目录结构要求】

```
chatgpt-prompt-extension/
├── manifest.json
├── content.js
└── README.md
```

---

【manifest.json 要求】

* manifest_version: 3
* 仅声明 content_scripts
* 不需要 background / permissions（除非必要）

---

【content.js 要求】

* 注入悬浮入口
* 注入 Prompt 面板
* 实现插入文本逻辑
* 代码清晰、可维护

---

【交付物】

1. 可直接在 Chrome 中「加载已解压扩展」运行
2. README 包含：

   * 如何安装
   * 如何新增 Prompt
3. 无报错、无控制台异常

---

【可选增强（不要求实现，但结构需可扩展）】

* 支持快捷键触发 Prompt
* 支持读取当前选中文本并拼接到 Prompt 后
* Prompt 分组 / 分类
* 一键插入并发送

---

【验收标准】

* 打开 chatgpt.com 后悬浮按钮出现
* 点击 Prompt 文本正确插入输入框
* ChatGPT 可正常发送消息
* 页面刷新 / 新对话后功能仍可用

---

## 安装说明

### 方式一：Chrome 加载已解压扩展（推荐）

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 开启右上角的「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择本项目文件夹 `chatgpt-snaps`
5. 安装完成！

### 方式二：Edge 浏览器

1. 打开 Edge 浏览器，访问 `edge://extensions/`
2. 开启左下角的「开发人员模式」
3. 点击「加载解压缩的扩展」
4. 选择本项目文件夹 `chatgpt-snaps`
5. 安装完成！

---

## 使用说明

1. 访问 [ChatGPT](https://chatgpt.com/)
2. 页面右下角会出现一个紫色渐变的悬浮按钮 ✨
3. 点击悬浮按钮，展开 Prompt 面板
4. 点击任意 Prompt，文本会自动插入到 ChatGPT 输入框
5. 可以继续编辑或直接发送

---

## 如何编辑 Prompt

### 方式一：可视化编辑（推荐） ✨

1. 在 ChatGPT 页面点击右下角悬浮按钮展开面板
2. 点击底部的「⚙️ 管理」按钮，会打开设置页面
3. 在设置页面中可以：
   - ➕ 添加新 Prompt
   - ✏️ 编辑现有 Prompt 的标题和内容
   - 🗑️ 删除不需要的 Prompt
   - 💾 保存设置（会自动同步）
   - 🔄 恢复默认设置

**或者直接右键点击扩展图标 → 选项**

### 方式二：手动编辑代码

编辑 `content.js` 文件，找到 `DEFAULT_PROMPTS` 配置数组（约第 8 行），按照格式添加新的 Prompt：

```javascript
const DEFAULT_PROMPTS = [
  {
    title: '📝 显示名称（可以使用 emoji）',
    text: '实际插入到输入框的文本内容\n\n'
  },
  // ... 其他 Prompt
];
```

添加完成后，重新加载扩展即可生效。

**注意**：手动编辑的默认配置只在首次使用或恢复默认时生效，日常使用建议通过可视化界面管理。

---

## 技术特点

- ✅ Manifest V3 标准
- ✅ 纯原生 JavaScript，无任何依赖
- ✅ Shadow DOM 样式隔离，不影响网页原有样式
- ✅ 不污染全局变量，使用 IIFE 封装
- ✅ 支持 ChatGPT 的 contenteditable 和 textarea 输入框
- ✅ 自动监听页面变化，适应 SPA 路由切换
- ✅ 完全本地运行，不采集任何数据
- ✅ 可视化 Prompt 编辑界面
- ✅ Chrome Storage API 同步配置（跨设备同步）
- ✅ 实时更新，修改配置后无需刷新页面

---

## 常见问题

### Q: 为什么看不到悬浮按钮？

A: 请确认：
1. 当前网址是 `https://chatgpt.com/*`
2. 扩展已正确安装并启用
3. 刷新页面（F5）重新加载扩展

### Q: 点击 Prompt 没有反应？

A: 可能是 ChatGPT 页面结构更新导致的。请：
1. 打开浏览器控制台（F12）查看是否有错误信息
2. 尝试刷新页面
3. 如果问题持续，请提 Issue

### Q: 如何卸载插件？

A: 访问 `chrome://extensions/`，找到本插件，点击「移除」即可。

---

## 开发日志

- 2026-01-22：v1.0.0 发布
  - ✅ 实现悬浮 UI
  - ✅ 实现 Prompt 插入功能
  - ✅ 内置 8 个常用 Prompt
  - ✅ 可视化 Prompt 编辑界面
  - ✅ Chrome Storage 同步配置
  - ✅ 实时更新机制

---

## License

MIT

---

不要啰嗦, 多干活