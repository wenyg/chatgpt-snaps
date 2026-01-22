// ChatGPT Prompt 快捷插件 - Background Script

// 监听来自 content script 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'openOptions') {
    // 打开选项页面
    chrome.runtime.openOptionsPage();
  }
});
