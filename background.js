/* XP 设备讲解助手 - 后台服务
 * 网页中的 <a href="chrome-extension://..."> 顶层导航会被浏览器静默阻止，
 * 说明书原文 / PDF 附件统一通过 chrome.tabs.create 打开。
 */
chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === 'open-resource' && typeof msg.path === 'string') {
    // 仅允许扩展内相对资源，拒绝外部 URL
    if (/^(https?:|javascript:|\/)/i.test(msg.path) || msg.path.indexOf('..') !== -1) return;
    chrome.tabs.create({ url: chrome.runtime.getURL(msg.path) });
  }
});
