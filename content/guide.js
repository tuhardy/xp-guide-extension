/* XP 设备讲解助手 - 主控
 * 职责：logo 开关、模式状态、路由跟踪、内容区点击拦截、元素气泡。
 *
 * 注意：MV3 content script 运行在隔离世界（isolated world）——
 * 设备页面劫持 addEventListener、切页 clearPageEvents() 的机制影响不到我们，
 * 无需油猴原型中的 __nopageEvent 豁免；但也访问不到页面 JS 变量，
 * 页面跳转通过"模拟点击菜单链接"完成。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};

  var guideMode = false;
  var currentPage = '';
  var $tip = null;

  /* ---------------- 元素气泡 ---------------- */
  function showTip(target, text, item, page) {
    hideTip();
    $tip = document.createElement('div');
    $tip.className = 'lg-tip';
    $tip.innerHTML = '<div class="lg-tip-text">' + LG.esc(text || LG.t('noTipText')) + '</div>'
      + '<div class="lg-tip-actions"><button class="lg-btn lg-plain" id="lg-tip-close">' + LG.t('close') + '</button>'
      + '<button class="lg-btn lg-plain" id="lg-tip-edit">' + (text ? LG.t('edit') : LG.t('addNote')) + '</button>'
      + '</div>';
    document.body.appendChild($tip);

    var r = target.getBoundingClientRect();
    var left = Math.min(Math.max(8, r.left), window.innerWidth - $tip.offsetWidth - 8);
    var top = r.bottom + 8;
    if (top + $tip.offsetHeight > window.innerHeight - 8) top = Math.max(8, r.top - $tip.offsetHeight - 8);
    $tip.style.left = left + 'px';
    $tip.style.top = top + 'px';

    $tip.querySelector('#lg-tip-close').onclick = hideTip;
    $tip.querySelector('#lg-tip-edit').onclick = function () {
      var oldText = text || '';
      var selector = item ? item.selector : uniqueSelector(target);
      $tip.innerHTML = '<div class="lg-tip-text">' + LG.t('tipSelector') + '<code>' + LG.esc(selector) + '</code>）</div>'
        + '<textarea class="lg-tip-editor" id="lg-tip-editor">' + LG.esc(oldText) + '</textarea>'
        + '<div class="lg-tip-actions"><button class="lg-btn lg-plain" id="lg-tip-cancel">' + LG.t('cancel') + '</button>'
        + '<button class="lg-btn" id="lg-tip-save">' + LG.t('save') + '</button></div>';
      $tip.querySelector('#lg-tip-cancel').onclick = hideTip;
      $tip.querySelector('#lg-tip-save').onclick = function () {
        var val = $tip.querySelector('#lg-tip-editor').value;
        LG.store.getCustom(page).then(function (cur) {
          var items = cur.items || [];
          if (item && item._customIdx !== undefined && items[item._customIdx]) {
            // 编辑已有补充项：原地更新
            items[item._customIdx].text = val;
          } else {
            // 内置项编辑或新补充：追加用户项（命中时用户项优先）
            items.push({ selector: selector, text: val });
          }
          return LG.store.setCustom(page, { items: items });
        }).then(function () {
          hideTip();
          applyMarks();
          LG.panel.renderPage(page);
        });
      };
    };
  }

  function hideTip() {
    if ($tip) { $tip.remove(); $tip = null; }
  }

  function uniqueSelector(node) {
    if (node.id) return '#' + CSS.escape(node.id);
    var parts = [];
    var el = node;
    while (el && el.nodeType === 1 && el.tagName !== 'BODY') {
      var part = el.tagName.toLowerCase();
      if (el.id) { parts.unshift('#' + CSS.escape(el.id)); break; }
      var cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/)
        .filter(function (c) { return c && c.indexOf('lg-') !== 0; })[0];
      if (cls) part += '.' + CSS.escape(cls);
      var parent = el.parentElement;
      if (parent) {
        var same = Array.prototype.filter.call(parent.children, function (c) { return c.tagName === el.tagName; });
        if (same.length > 1) part += ':nth-of-type(' + (same.indexOf(el) + 1) + ')';
      }
      parts.unshift(part);
      el = parent;
    }
    return parts.join(' > ');
  }

  /* ---------------- 高亮 ---------------- */
  function applyMarks() {
    document.querySelectorAll('.lg-mark').forEach(function (n) { n.classList.remove('lg-mark'); });
    if (!guideMode) return;
    LG.store.getPage(currentPage).then(function (info) {
      info.items.forEach(function (it) {
        var els;
        try { els = document.querySelectorAll(it.selector); } catch (e) { return; }
        els.forEach(function (n) { n.classList.add('lg-mark'); });
      });
    });
  }

  /* ---------------- 模式开关 ---------------- */
  function setMode(on) {
    guideMode = on;
    LG.tour.stop();
    hideTip();
    if (on) {
      if (!LG.layout.mount()) { LG.toast(LG.t('mountFail')); guideMode = false; return; }
      LG.banner.show();
      LG.toast(LG.t('toastEnter'));
      currentPage = LG.pageKey();
      applyMarks();
      LG.panel.renderPage(currentPage);
    } else {
      LG.layout.unmount();
      LG.banner.hide();
      LG.panel.clear();
      applyMarks();
    }
  }

  /* 跳转到指定功能页：优先模拟点击左侧菜单（走设备 SPA）；
   * 菜单未命中时，借设备自身的 popstate 处理（spaPopState → loadContent）完成
   * SPA 导航——任何情况下都不整页刷新，说明模式状态始终保留。 */
  function gotoPage(page) {
    var path = '/cgi-bin/luci/' + page;
    var links = document.querySelectorAll('#mainmenu a[href]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (href && (href === path || href.endsWith('/' + page) || href.indexOf(page) !== -1)) {
        links[i].click();
        return;
      }
    }
    // 设备 spaPopState(ev) 在 ev.state.url 存在时调用 loadContent 局部刷新
    history.pushState({ url: path }, '', path);
    window.dispatchEvent(new PopStateEvent('popstate', { state: { url: path } }));
  }

  /* ---------------- 全局事件 ---------------- */
  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var brand = t.closest('a.brand');
      if (brand) {
        ev.preventDefault();
        ev.stopPropagation();
        setMode(!guideMode);
        return;
      }
      if (!guideMode || LG.guide.tourActive) return;
      if (t.closest('#lg-dock, .lg-tip, .lg-toast, .lg-topbanner, .driver-popover')) return;
      // 放行导航与页内 tab，说明模式下可正常切换页面
      if (t.closest('#mainmenu, #tabmenu, header, .cbi-tabmenu, [data-tab]')) return;
      if (!t.closest('#maincontent')) return;
      ev.preventDefault();
      ev.stopPropagation();
      LG.store.getPage(currentPage).then(function (info) {
        // 从后往前：用户补充的说明优先于内置
        for (var i = info.items.length - 1; i >= 0; i--) {
          var hit = null;
          try { hit = t.closest(info.items[i].selector); } catch (e) {}
          if (hit) { showTip(hit, info.items[i].text, info.items[i], currentPage); return; }
        }
        showTip(t, '', null, currentPage);
      });
    }, true);

    // SPA 切页跟踪：#fragment 替换会触发 childList；popstate 由 URL 变化兜底
    var obs = new MutationObserver(function () {
      var p = LG.pageKey();
      if (p !== currentPage) {
        currentPage = p;
        hideTip();
        if (guideMode) { applyMarks(); LG.panel.renderPage(p); }
      }
      if (guideMode) {
        var dock = LG.layout.getDock();
        if (!dock.isConnected) { LG.layout.mount(); LG.panel.renderPage(currentPage); }
        if (!document.body.classList.contains('lg-on')) document.body.classList.add('lg-on');
      }
      ensureBadge();
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['data-page'], subtree: true, childList: true });
  }

  function ensureBadge() {
    var brand = document.querySelector('.sidenav-header a.brand') || document.querySelector('a.brand');
    if (!brand || brand.querySelector('.lg-badge')) return;
    brand.style.position = 'relative';
    var badge = document.createElement('span');
    badge.className = 'lg-badge';
    badge.textContent = '?';
    brand.appendChild(badge);
    brand.title = LG.t('logoTitle');
  }

  /* ---------------- 启动 ---------------- */
  if (!LG.detect()) return; // 非 XP 设备页面：完全退出，零行为
  LG.layout.init().then(function () {
    currentPage = LG.pageKey();
    ensureBadge();
    bindEvents();
  });

  LG.guide = {
    setMode: setMode,
    gotoPage: gotoPage,
    showTip: showTip,
    applyMarks: applyMarks,
    tourActive: false
  };
})();
