/* XP 设备讲解助手 - 说明面板
 * 结构：头部(标题/布局切换/退出) + 搜索 + 演示入口 + Markdown 正文
 *       + 元素说明 + 附件 + 相关页面 + 编辑/导出/导入。
 * 正文用 marked 渲染；内容来自内置说明书或用户本地编辑，均为可信来源。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};

  var esc = LG.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  /* ---------- Toast 与常驻提示条 ---------- */
  LG.toast = function (text, ms) {
    var old = document.querySelector('.lg-toast');
    if (old) old.remove();
    var t = el('div', 'lg-toast', esc(text));
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('lg-fade'); }, (ms || 2500) - 300);
    setTimeout(function () { t.remove(); }, ms || 2500);
  };

  LG.banner = {
    show: function () {
      if (document.querySelector('.lg-topbanner')) return;
      var b = el('div', 'lg-topbanner',
        '📖 说明模式：本模式仅用于辅助说明设备功能，点击内容区仅查看说明、不会执行操作。' +
        '<span class="lg-topbanner-exit">点击 logo 退出</span>');
      var header = document.querySelector('.main-right > header');
      if (header && header.parentNode) header.parentNode.insertBefore(b, header.nextSibling);
      else document.body.appendChild(b);
    },
    hide: function () {
      var b = document.querySelector('.lg-topbanner');
      if (b) b.remove();
    }
  };

  /* ---------- 面板 ---------- */
  var root = null;

  function ensureRoot() {
    var dock = LG.layout.getDock();
    if (root && root.isConnected) return root;
    root = dock.querySelector('.lg-panel-root');
    if (!root) {
      root = el('div', 'lg-panel-root');
      dock.appendChild(root);
    }
    return root;
  }

  function headerHtml(info) {
    return '<div class="lg-head">'
      + '<span class="lg-title">📖 ' + esc(info.title) + '</span>'
      + '<span class="lg-head-btns">'
      + '<button class="lg-btn lg-plain" id="lg-layout" title="切换面板停靠位置（右侧/底部）">⇄</button>'
      + '<button class="lg-btn lg-plain" id="lg-quit" title="退出说明模式">✕</button>'
      + '</span></div>'
      + '<div class="lg-searchbox"><input id="lg-search" placeholder="搜索全部页面说明…" autocomplete="off">'
      + '<div class="lg-search-results" id="lg-search-results"></div></div>';
  }

  function bindCommon() {
    root.querySelector('#lg-quit').onclick = function () { LG.guide.setMode(false); };
    root.querySelector('#lg-layout').onclick = function () { LG.layout.toggle(); };
    bindSearch();
  }

  function bindSearch() {
    var input = root.querySelector('#lg-search');
    var box = root.querySelector('#lg-search-results');
    input.oninput = function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
      LG.store.loadBuiltIn().then(function (bi) {
        var hits = [];
        Object.keys(bi.pages || {}).forEach(function (p) {
          var info = bi.pages[p];
          var hay = (info.title + ' ' + (info.summary || '') + ' ' + p).toLowerCase();
          if (hay.indexOf(q) !== -1) hits.push({ page: p, title: info.title });
        });
        box.innerHTML = hits.length
          ? hits.slice(0, 12).map(function (h) {
              return '<div class="lg-search-item" data-page="' + esc(h.page) + '">' + esc(h.title)
                + '<span class="lg-search-path">' + esc(h.page) + '</span></div>';
            }).join('')
          : '<div class="lg-search-none">未找到匹配说明</div>';
        box.style.display = 'block';
        box.querySelectorAll('.lg-search-item').forEach(function (item) {
          item.onclick = function () {
            box.style.display = 'none';
            input.value = '';
            LG.guide.gotoPage(item.getAttribute('data-page'));
          };
        });
      });
    };
    input.onblur = function () { setTimeout(function () { box.style.display = 'none'; }, 200); };
  }

  /* 渲染某页面的完整说明 */
  function renderPage(page) {
    LG.store.getPage(page).then(function (info) {
      return LG.store.getDoc(info).then(function (md) {
        var html = headerHtml(info);
        if (info.steps.length) {
          html += '<button class="lg-btn lg-tour" id="lg-tour">▶ 开始演示（' + info.steps.length + ' 步）</button>';
        }
        html += '<div class="lg-body">';
        if (info.summary) html += '<p class="lg-summary">' + esc(info.summary) + '</p>';
        if (md) {
          html += '<div class="lg-doc">' + window.marked.parse(md) + '</div>';
        } else if (!info.summary) {
          html += '<p class="lg-empty">本页暂无说明，点击底部"编辑本页"补充。</p>';
        }
        if (info.items.length) {
          html += '<div class="lg-sec">页面元素说明（页面中橙色虚线框）</div><ul class="lg-items">';
          info.items.forEach(function (it, i) {
            html += '<li data-idx="' + i + '">' + esc(it.text.slice(0, 50)) + '</li>';
          });
          html += '</ul>';
        }
        (info.attachments || []).forEach(function (a) {
          html += '<a class="lg-attach" href="' + esc(chrome.runtime.getURL(a.file)) + '" target="_blank" rel="noopener">📎 ' + esc(a.label) + '</a>';
        });
        if (info.related.length) {
          html += '<div class="lg-sec">相关页面</div><div class="lg-related">';
          info.related.forEach(function (r) {
            html += '<a class="lg-rel" data-page="' + esc(r.page) + '">' + esc(r.title) + '</a>';
          });
          html += '</div>';
        }
        html += '</div>'
          + '<div class="lg-foot">'
          + '<button class="lg-btn lg-plain" id="lg-edit">✎ 编辑本页</button>'
          + '<button class="lg-btn lg-plain" id="lg-export">导出</button>'
          + '<button class="lg-btn lg-plain" id="lg-import">导入</button>'
          + '</div>';
        ensureRoot().innerHTML = html;
        bindCommon();

        var tourBtn = root.querySelector('#lg-tour');
        if (tourBtn) tourBtn.onclick = function () { LG.tour.start(info.steps); };
        root.querySelector('#lg-edit').onclick = function () { renderEditor(page, info, md); };
        root.querySelector('#lg-export').onclick = exportCustom;
        root.querySelector('#lg-import').onclick = importCustom;
        root.querySelectorAll('.lg-items li').forEach(function (li) {
          li.onclick = function () {
            var it = info.items[+li.getAttribute('data-idx')];
            var target = document.querySelector(it.selector);
            if (target) {
              target.scrollIntoView({ block: 'center', behavior: 'smooth' });
              LG.guide.showTip(target, it.text, it, page);
            } else {
              LG.toast('未在当前页面找到该元素（选择器可能已失效）');
            }
          };
        });
        root.querySelectorAll('.lg-rel').forEach(function (a) {
          a.onclick = function () { LG.guide.gotoPage(a.getAttribute('data-page')); };
        });
      });
    });
  }

  /* 首页：设备总览与首次使用（说明书第一~三章） */
  function renderHome() {
    LG.store.getHome().then(function (home) {
      if (!home) return renderPage(LG.pageKey());
      fetch(chrome.runtime.getURL('data/' + home.doc))
        .then(function (r) { return r.text(); })
        .then(function (md) {
          var html = headerHtml(home)
            + '<div class="lg-body"><div class="lg-doc">' + window.marked.parse(md) + '</div></div>';
          ensureRoot().innerHTML = html;
          bindCommon();
        });
    });
  }

  /* 编辑器：直接编辑本页 Markdown 正文，存 chrome.storage.local */
  function renderEditor(page, info, md) {
    var html = headerHtml(info)
      + '<div class="lg-body">'
      + '<p class="lg-empty">支持 Markdown 语法；仅保存在本浏览器，可用"导出"备份或迁移。</p>'
      + '<textarea id="lg-editor" spellcheck="false"></textarea></div>'
      + '<div class="lg-foot"><button class="lg-btn lg-plain" id="lg-cancel">取消</button>'
      + '<button class="lg-btn" id="lg-save">保存</button></div>';
    ensureRoot().innerHTML = html;
    root.querySelector('#lg-editor').value = md || info.summary || '';
    bindCommon();
    root.querySelector('#lg-cancel').onclick = function () { renderPage(page); };
    root.querySelector('#lg-save').onclick = function () {
      var text = root.querySelector('#lg-editor').value;
      LG.store.setCustom(page, { doc: text }).then(function () {
        LG.toast('已保存');
        renderPage(page);
      });
    };
  }

  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportCustom() {
    LG.store.getCustomAll().then(function (all) {
      download('xp-guide-custom.json', JSON.stringify(all, null, 2));
    });
  }

  function importCustom() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function () {
      var f = input.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var json = JSON.parse(reader.result);
          LG.store.importCustom(json).then(function () {
            LG.toast('导入成功');
            renderPage(LG.pageKey());
          });
        } catch (e) { LG.toast('导入失败：JSON 格式错误'); }
      };
      reader.readAsText(f);
    };
    input.click();
  }

  LG.panel = {
    renderPage: renderPage,
    renderHome: renderHome,
    clear: function () { if (root && root.isConnected) root.innerHTML = ''; }
  };
})();
