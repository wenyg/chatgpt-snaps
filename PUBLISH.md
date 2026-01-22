# 发布检查清单

## 📋 发布前检查

### 代码检查
- [ ] 所有功能正常工作
- [ ] 无控制台错误
- [ ] 在 chatgpt.com 测试通过
- [ ] 测试添加/编辑/删除 Prompt
- [ ] 测试配置同步
- [ ] 代码已格式化

### 文件检查
- [ ] manifest.json 版本号正确
- [ ] README.md 完整
- [ ] PRIVACY.md 已创建
- [ ] 所有图标文件就绪
- [ ] .gitignore 配置正确

### 资源准备
- [ ] 128x128 PNG 图标（商店必需）
- [ ] 至少 1 张截图（1280x800 或 640x400）
- [ ] 商品描述（中英文）
- [ ] 隐私政策链接

## 📦 打包命令

```bash
# 创建干净的发布包
zip -r chatgpt-snaps-v1.0.0.zip \
  manifest.json \
  content.js \
  background.js \
  options.html \
  options.js \
  icon16.svg \
  icon48.svg \
  icon128.svg \
  README.md

# 验证 zip 内容
unzip -l chatgpt-snaps-v1.0.0.zip
```

## 🎯 商店信息

### 基本信息
- **名称**: ChatGPT Prompt 快捷插件
- **类别**: 生产力工具
- **语言**: 中文（简体）

### 简短描述（132 字符）
```
在 ChatGPT 网页中提供悬浮快捷面板，支持一键插入预设提示词，提高翻译、写代码、总结等高频操作效率
```

### 关键词
- ChatGPT
- Prompt
- 快捷工具
- 效率
- 生产力

## 🔗 需要的链接

- 隐私政策: `https://github.com/[username]/chatgpt-snaps/blob/main/PRIVACY.md`
- 支持页面: `https://github.com/[username]/chatgpt-snaps/issues`
- 主页: `https://github.com/[username]/chatgpt-snaps`

## 📸 截图建议

1. **主界面**：ChatGPT 页面 + 悬浮按钮
2. **Prompt 面板**：展开的 Prompt 列表
3. **设置页面**：Prompt 编辑界面
4. **使用场景**：插入 Prompt 的效果展示

## ⚠️ 注意事项

1. 确保 manifest.json 中没有不必要的权限
2. 隐私政策必须清楚说明每个权限的用途
3. 描述不要夸大功能
4. 图标和截图要清晰、专业
5. 首次发布审核时间较长（1-3 天）

## 🚀 发布后

1. 在 GitHub 创建 Release
2. 更新 README 添加商店链接
3. 社区推广
4. 收集用户反馈
5. 规划下一版本功能
