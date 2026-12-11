/* XP 设备讲解助手 - 特征自检
 * 扩展声明匹配所有 http/https 地址，但只有识别到 XP 系列设备的
 * LuCI/Argon 管理界面才激活；其他网页上立即退出，不读数据、不发请求。
 *
 * 识别依据（全部来自 DOM 特征，与设备 IP/域名/界面语言无关）：
 *   1. 加载了 /luci-static/argon/ 主题资源；
 *   2. body 带 data-page="admin-..."（LuCI 登录后的管理页标识）；
 *   3. 存在本系列定制的 SPA 结构 #maincontent > ... > #fragment。
 * 同系列不同型号（端口数/SIM 数不同）页面结构一致，均可命中。
 */
(function () {
  'use strict';
  window.LG = window.LG || {};

  window.LG.detect = function () {
    try {
      var argon = document.querySelector('script[src*="/luci-static/argon/"], link[href*="/luci-static/argon/"]');
      var page = document.body && document.body.getAttribute('data-page');
      var spa = document.getElementById('maincontent') && document.getElementById('fragment');
      return !!(argon && page && page.indexOf('admin-') === 0 && spa);
    } catch (e) {
      return false;
    }
  };

  // 当前页面 key：SPA 切页只替换 #fragment 且 pushState，data-page 不更新，
  // 因此以 URL 为准。返回形如 "admin/terminal/imeiSet"。
  window.LG.pageKey = function () {
    var m = location.pathname.match(/\/cgi-bin\/luci\/(admin\/.+)$/);
    if (m) return m[1].replace(/\/+$/, '');
    return (document.body.getAttribute('data-page') || '').replace(/-/g, '/');
  };
})();
