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

## 发布到 Chrome 应用商店

### 📋 发布前准备

#### 1. 准备资源文件

- **图标文件**（PNG 格式，必需）：
  - 128x128（必需，用于商店展示）
  - 可选：16x16, 32x32, 48x48

- **宣传图片**（PNG 或 JPEG）：
  - 小图标：128x128（必需）
  - 截图：1280x800 或 640x400（至少 1 张，最多 5 张）
  - 宣传图（可选）：440x280, 920x680, 1400x560

- **说明文本**：
  - 简短描述（132 字符以内）
  - 详细描述（支持中英文）

#### 2. 注册开发者账号

1. 访问 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. 使用 Google 账号登录
3. 支付一次性注册费用：**$5 USD**（仅首次注册）
4. 同意开发者协议

---

### 🚀 发布步骤

#### Step 1: 打包扩展

```bash
# 在项目根目录下，将所有文件打包成 zip
cd /path/to/chatgpt-snaps
zip -r chatgpt-snaps.zip . -x "*.git*" -x "*.history*" -x ".DS_Store"
```

**或者手动打包**：
- 选择所有文件（除了 `.git`、`.history` 等）
- 右键 → 压缩
- 确保 zip 根目录直接包含 `manifest.json`

#### Step 2: 上传到商店

1. 登录 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. 点击「新建商品」
3. 上传 `chatgpt-snaps.zip`
4. 等待系统验证（约 1-2 分钟）

#### Step 3: 填写商品信息

##### 基本信息

- **商品名称**：ChatGPT Prompt 快捷插件
- **摘要**（简短描述，132 字符）：
  ```
  在 ChatGPT 网页中提供悬浮快捷面板，支持一键插入预设提示词，提高翻译、写代码、总结等高频操作效率
  ```

- **详细说明**：
  ```
  ChatGPT Prompt 快捷插件是一个轻量级的浏览器扩展，为 ChatGPT 用户提供高效的 Prompt 快捷面板。

  🎯 核心功能
  • 悬浮面板：页面右下角优雅的悬浮按钮，随时可用
  • 一键插入：点击 Prompt 即可插入到输入框，无需重复输入
  • 自定义管理：可视化编辑界面，随时添加/编辑/删除 Prompt
  • 云端同步：配置自动同步到所有 Chrome 浏览器
  • 实时生效：修改配置后无需刷新页面

  📦 内置 Prompt
  • 翻译（中英互译）
  • Git Commit Message 生成
  • 代码审查与优化
  • 内容总结与解释
  • 错误分析
  • 等更多...

  ✨ 技术特点
  • Manifest V3 标准
  • 纯原生 JavaScript，无任何依赖
  • Shadow DOM 样式隔离
  • 完全本地运行，零数据采集
  • 轻量级，不影响页面性能

  🔒 隐私保护
  • 不采集任何用户数据
  • 不读取对话内容
  • 不请求任何远端接口
  • 完全本地运行

  💡 使用场景
  • 程序员：快速生成 Git Commit、代码审查、错误分析
  • 翻译工作者：一键切换中英翻译提示词
  • 内容创作者：快速总结、润色、优化文本
  • 学生/研究者：快速解释概念、分析问题

  ⚙️ 如何使用
  1. 访问 chatgpt.com
  2. 点击右下角悬浮按钮
  3. 选择需要的 Prompt
  4. 继续对话或编辑后发送
  5. 点击底部"管理"按钮可自定义 Prompt

  📖 开源项目
  本扩展完全开源，欢迎贡献代码和反馈建议。
  ```

- **类别**：生产力工具（Productivity）

- **语言**：中文（简体）、English

##### 图标和截图

- **商店图标**：上传 128x128 PNG（必需）
- **截图**：上传 1-5 张使用场景截图
  - 建议：悬浮按钮、Prompt 面板、设置页面

##### 隐私政策

- **单用途说明**：
  ```
  本扩展为 ChatGPT 网页提供快捷 Prompt 插入功能，提高用户对话效率。
  ```

- **权限说明**：
  - `storage`：用于保存用户自定义的 Prompt 配置

- **隐私政策链接**（可选但推荐）：
  - 如果没有独立网站，可以使用 GitHub README 链接
  - 或者在 GitHub 创建 PRIVACY.md 文件

- **主机权限说明**：
  ```
  本扩展仅在 https://chatgpt.com/* 运行，用于识别 ChatGPT 输入框并插入用户选择的 Prompt。
  不访问、采集或上传任何用户数据。
  ```

#### Step 4: 提交审核

1. 检查所有信息是否填写完整
2. 点击「提交审核」
3. 等待审核结果（通常 1-3 个工作日）

---

### 📊 审核标准

Chrome 商店审核主要检查：

✅ **必须满足**：
- Manifest V3 标准
- 清晰的隐私政策
- 权限使用合理且有说明
- 无恶意代码
- 商品描述准确
- 图标清晰、无版权问题

❌ **常见拒绝原因**：
- 过度请求权限
- 隐私政策不清晰
- 描述夸大或误导
- 代码混淆（故意）
- 侵犯版权或商标

---

### 🔄 更新发布

发布后如需更新：

1. 修改 `manifest.json` 中的 `version`（如 `1.0.0` → `1.1.0`）
2. 重新打包 zip
3. 在开发者控制台上传新版本
4. 提交审核
5. 审核通过后自动推送给用户

---

### 💡 发布建议

#### 提高通过率

1. **准备高质量截图**：
   - 使用真实使用场景
   - 添加简短文字说明
   - 保持界面整洁

2. **详细的隐私说明**：
   - 明确说明每个权限的用途
   - 强调数据安全和隐私保护

3. **完善的文档**：
   - README 包含详细使用说明
   - 提供支持邮箱或 GitHub Issues 链接

#### 提高下载量

1. **优化关键词**：
   - 标题和描述包含：ChatGPT、Prompt、快捷、效率
   - 英文版：ChatGPT Prompt Shortcuts

2. **社区推广**：
   - GitHub 添加完善的 README
   - Reddit、V2EX 等社区分享
   - Product Hunt 发布

3. **持续更新**：
   - 根据用户反馈优化功能
   - 保持版本活跃

---

### 📝 快速打包命令

```bash
# 创建发布版本（排除不必要的文件）
zip -r chatgpt-snaps-v1.0.0.zip \
  manifest.json \
  content.js \
  background.js \
  options.html \
  options.js \
  icon*.svg \
  README.md
```

---

### 🔗 相关链接

- [Chrome Web Store 开发者文档](https://developer.chrome.com/docs/webstore/)
- [Manifest V3 迁移指南](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Chrome 扩展最佳实践](https://developer.chrome.com/docs/extensions/mv3/architecture-overview/)
- [隐私政策要求](https://developer.chrome.com/docs/webstore/program-policies/)

---

## License

MIT

---

不要啰嗦, 多干活