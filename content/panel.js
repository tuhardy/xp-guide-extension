/* XP 设备讲解助手 - 说明面板
 * 结构：头部(标题/布局切换/退出) + 搜索 + 摘要/步骤陪伴
 *       + 图解说明/字段解释/资料页签 + 更多操作(编辑/导出/导入)。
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

  /* 统一图标系统：单一线性 SVG（feather 风格，stroke 1.8），不用 emoji 充当图标 */
  var ICON_PATHS = {
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    swap: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    locate: '<circle cx="12" cy="12" r="9"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/>'
  };
  var icon = LG.icon = function (name) {
    return '<svg class="lg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
      + ' stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + (ICON_PATHS[name] || '') + '</svg>';
  };

  // 网页顶层导航 chrome-extension:// 会被浏览器阻止，统一走后台打开
  function openResource(path) {
    try { chrome.runtime.sendMessage({ type: 'open-resource', path: path }); }
    catch (e) { LG.toast(LG.t('openFail')); }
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
        icon('book') + '<span>' + esc(LG.t('banner')) + '</span>' +
        '<span class="lg-topbanner-exit">' + esc(LG.t('bannerExit')) + '</span>');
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
      + '<span class="lg-title">' + icon('book') + esc(info.title) + '</span>'
      + '<span class="lg-head-btns">'
      + '<button class="lg-iconbtn" id="lg-home" title="' + esc(LG.t('homeTitle')) + '" aria-label="home">' + icon('home') + '</button>'
      + '<button class="lg-iconbtn" id="lg-layout" title="' + esc(LG.t('layoutTitle')) + '" aria-label="dock">' + icon('swap') + '</button>'
      + '<button class="lg-iconbtn" id="lg-quit" title="' + esc(LG.t('quitTitle')) + '" aria-label="quit">' + icon('x') + '</button>'
      + '</span></div>'
      + '<div class="lg-searchbox">' + icon('search') + '<input id="lg-search" placeholder="' + esc(LG.t('searchPlaceholder')) + '" autocomplete="off">'
      + '<div class="lg-search-results" id="lg-search-results"></div></div>';
  }

  function bindCommon() {
    root.onclick = null;
    root.querySelector('#lg-quit').onclick = function () { LG.guide.setMode(false); };
    root.querySelector('#lg-layout').onclick = function () { LG.layout.toggle(); };
    root.querySelector('#lg-home').onclick = function () { renderHome(); };
    bindSearch();
  }

  /* 全文搜索：标题/摘要/正文/字段说明，分词 AND，跳转后高亮命中段落 */
  var searchTimer = null;
  var pendingFlash = null;

  function markTerms(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function bindSearch() {
    var input = root.querySelector('#lg-search');
    var box = root.querySelector('#lg-search-results');

    function run() {
      var q = input.value.trim();
      if (q.length < 2) { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.innerHTML = '<div class="lg-search-none">' + esc(LG.t('searchingIndex')) + '</div>';
      box.style.display = 'block';
      LG.store.buildSearchIndex().then(function (entries) {
        var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
        var hits = [];
        entries.forEach(function (e) {
          var titleL = e.title.toLowerCase();
          var sumL = e.summary.toLowerCase();
          var bodyL = (e.text + ' ' + e.items).toLowerCase();
          var inTitle = terms.every(function (t) { return titleL.indexOf(t) !== -1; });
          var inSum = terms.every(function (t) { return sumL.indexOf(t) !== -1; });
          var inBody = terms.every(function (t) { return bodyL.indexOf(t) !== -1; });
          if (!inTitle && !inSum && !inBody) return;
          var snippet = '';
          if (!inTitle) {
            var source = inSum ? e.summary : (e.text + ' ' + e.items);
            var idx = source.toLowerCase().indexOf(terms[0]);
            if (idx >= 0) {
              var start = Math.max(0, idx - 40);
              snippet = (start > 0 ? '…' : '') + source.substr(start, 110).replace(/\s+/g, ' ')
                + (start + 110 < source.length ? '…' : '');
            }
          }
          hits.push({ page: e.page, title: e.title, score: inTitle ? 0 : (inSum ? 1 : 2), snippet: snippet });
        });
        hits.sort(function (a, b) { return a.score - b.score; });
        box.innerHTML = hits.length
          ? hits.slice(0, 15).map(function (h) {
              return '<div class="lg-search-item" data-page="' + esc(h.page) + '">'
                + '<span class="lg-search-title">' + markTerms(h.title, terms) + '</span>'
                + '<span class="lg-search-path">' + esc(h.page) + '</span>'
                + (h.snippet ? '<span class="lg-search-snippet">' + markTerms(h.snippet, terms) + '</span>' : '')
                + '</div>';
            }).join('')
          : '<div class="lg-search-none">' + esc(LG.t('searchNone')) + '</div>';
        box.querySelectorAll('.lg-search-item').forEach(function (item) {
          item.onclick = function () {
            box.style.display = 'none';
            input.value = '';
            pendingFlash = terms[0];
            var p = item.getAttribute('data-page');
            if (p === '__home__') renderHome();
            else LG.guide.gotoPage(p);
          };
        });
      });
    }

    input.oninput = function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(run, 250);
    };
    input.onblur = function () { setTimeout(function () { box.style.display = 'none'; }, 200); };
  }

  // 跳转后在目标页正文中定位并短暂高亮命中段落
  function applyFlash() {
    if (!pendingFlash) return;
    var q = pendingFlash;
    pendingFlash = null;
    var container = root.querySelector('.lg-body');
    if (!container) return;
    var els = container.querySelectorAll('.lg-doc p, .lg-doc li, .lg-doc h1, .lg-doc h2, .lg-doc h3, .lg-doc h4, .lg-doc h5, .lg-doc td, .lg-doc blockquote, .lg-summary, .lg-item-text');
    for (var i = 0; i < els.length; i++) {
      if (els[i].textContent.toLowerCase().indexOf(q) !== -1) {
        (function (el) {
          var panel = el.closest('.lg-tab-panel');
          if (panel && panel.hidden) showTab(panel.getAttribute('data-panel'), false);
          el.classList.add('lg-flash');
          el.scrollIntoView({ block: 'center' });
          setTimeout(function () { el.classList.remove('lg-flash'); }, 2200);
        })(els[i]);
        return;
      }
    }
  }

  // 正文图片：相对路径转为扩展资源 URL，点击新标签放大
  function fixDocImages() {
    root.querySelectorAll('.lg-doc img').forEach(function (img) {
      var src = img.getAttribute('src') || '';
      var rel = src.replace(/^(\.\.\/)+/, '');
      if (!rel || /^(https?:|chrome-extension:)/.test(rel)) return;
      img.src = chrome.runtime.getURL(rel);
      img.loading = 'lazy';
      img.style.cursor = 'zoom-in';
      img.title = LG.t('zoomTitle');
      img.addEventListener('click', function () { openResource(rel); });
    });
  }

  function cleanStepTitle(title) {
    return String(title || '')
      .replace(/^第\s*\d+\s*步\s*[：:]\s*/, '')
      .replace(/^step\s+\d+\s*[:\-.]?\s*/i, '');
  }

  function stepsHtml(steps) {
    return '<section class="lg-stepbox" aria-label="' + esc(LG.t('stepsTitle')) + '">'
      + '<div class="lg-stepbox-head"><span>' + esc(LG.t('stepsTitle')) + '</span>'
      + '<span class="lg-step-count">' + steps.length + ' ' + esc(LG.t('stepsUnit')) + '</span></div>'
      + '<ol class="lg-steps">' + steps.map(function (step, i) {
          return '<li class="lg-step" data-step="' + i + '">'
            + '<span class="lg-step-index" aria-hidden="true">' + (i + 1) + '</span>'
            + '<div class="lg-step-content"><div class="lg-step-title">' + esc(cleanStepTitle(step.title)) + '</div>'
            + '<div class="lg-step-detail">' + esc(step.description) + '</div></div></li>';
        }).join('') + '</ol></section>';
  }

  function showTab(name, moveFocus) {
    if (!root) return;
    var selected = null;
    root.querySelectorAll('.lg-tab').forEach(function (tab) {
      var active = tab.getAttribute('data-tab') === name;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (active) selected = tab;
    });
    root.querySelectorAll('.lg-tab-panel').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-panel') !== name;
    });
    if (moveFocus && selected) selected.focus();
  }

  function bindTabs() {
    var tabs = Array.from(root.querySelectorAll('.lg-tab'));
    tabs.forEach(function (tab, i) {
      tab.onclick = function () { showTab(tab.getAttribute('data-tab'), false); };
      tab.onkeydown = function (ev) {
        var next = -1;
        if (ev.key === 'ArrowRight') next = (i + 1) % tabs.length;
        if (ev.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        if (ev.key === 'Home') next = 0;
        if (ev.key === 'End') next = tabs.length - 1;
        if (next < 0) return;
        ev.preventDefault();
        showTab(tabs[next].getAttribute('data-tab'), true);
      };
    });
  }

  /* 渲染某页面的完整说明 */
  function renderPage(page) {
    if (LG.guide.tourActive) LG.tour.stop();
    LG.store.getPage(page).then(function (info) {
      return LG.store.getDoc(info).then(function (md) {
        var summaryDup = md && info.summary
          && md.replace(/\s+/g, '').indexOf(info.summary.replace(/\s+/g, '').slice(0, 30)) !== -1;
        var showSummary = info.summary && !summaryDup;
        var hasSteps = info.steps.length > 0;
        var html = headerHtml(info) + '<div class="lg-body lg-page">';

        if (showSummary || hasSteps) {
          html += '<div class="lg-overview' + (hasSteps ? ' has-steps' : '') + '"><div class="lg-page-lead">';
          if (showSummary) html += '<p class="lg-summary">' + esc(info.summary) + '</p>';
          if (hasSteps) {
            html += '<div class="lg-top-actions"><button class="lg-btn lg-tour" id="lg-tour">'
              + icon('play') + '<span class="lg-tour-label">' + esc(LG.t('startTour')) + '</span>'
              + '<span class="lg-tour-count">' + info.steps.length + ' ' + esc(LG.t('stepsUnit')) + '</span></button></div>';
          }
          html += '</div>';
          if (hasSteps) html += stepsHtml(info.steps);
          html += '</div>';
        }

        html += '<div class="lg-tabs" role="tablist" aria-label="' + esc(LG.t('contentTabs')) + '">'
          + '<button type="button" class="lg-tab" id="lg-tab-doc" data-tab="doc" role="tab" aria-selected="true" aria-controls="lg-panel-doc">' + esc(LG.t('guideTab')) + '</button>'
          + '<button type="button" class="lg-tab" id="lg-tab-items" data-tab="items" role="tab" aria-selected="false" aria-controls="lg-panel-items" tabindex="-1">' + esc(LG.t('itemsTab')) + '<span class="lg-tab-count">' + info.items.length + '</span></button>'
          + '<button type="button" class="lg-tab" id="lg-tab-resources" data-tab="resources" role="tab" aria-selected="false" aria-controls="lg-panel-resources" tabindex="-1">' + esc(LG.t('resourcesTab')) + '</button></div>';

        html += '<section class="lg-tab-panel" id="lg-panel-doc" data-panel="doc" role="tabpanel" aria-labelledby="lg-tab-doc">';
        if (md) html += '<div class="lg-doc">' + window.marked.parse(md) + '</div>';
        else html += '<p class="lg-empty lg-tab-empty">' + esc(LG.t(info.summary ? 'emptyDetail' : 'emptyDoc')) + '</p>';
        html += '</section>';

        html += '<section class="lg-tab-panel" id="lg-panel-items" data-panel="items" role="tabpanel" aria-labelledby="lg-tab-items" hidden>';
        if (info.items.length) {
          info.items.forEach(function (it, i) {
            html += '<div class="lg-item" data-idx="' + i + '">'
              + '<div class="lg-item-head"><div class="lg-item-text">' + esc(it.text) + '</div>'
              + (it._src === 'custom' ? '<span class="lg-tag">' + esc(LG.t('custom')) + '</span>' : '<span class="lg-tag lg-tag-builtin">' + esc(LG.t('builtin')) + '</span>') + '</div>'
              + '<div class="lg-item-btns"><button class="lg-mini" data-act="locate">' + icon('locate') + esc(LG.t('locate')) + '</button>'
              + (it._src === 'custom'
                  ? '<button class="lg-mini" data-act="edit">' + icon('edit') + esc(LG.t('edit')) + '</button>'
                    + '<button class="lg-mini lg-mini-danger" data-act="del">' + icon('trash') + esc(LG.t('del')) + '</button>'
                  : '') + '</div>'
              + '<details class="lg-item-tech"><summary>' + esc(LG.t('selectorDetails')) + '</summary><code>' + esc(it.selector) + '</code></details>'
              + '</div>';
          });
        } else {
          html += '<p class="lg-empty lg-tab-empty">' + esc(LG.t('emptyItems')) + '</p>';
        }
        html += '</section>';

        html += '<section class="lg-tab-panel" id="lg-panel-resources" data-panel="resources" role="tabpanel" aria-labelledby="lg-tab-resources" hidden>';
        if (info.manualPage) {
          html += '<button class="lg-resource" id="lg-manual" title="' + esc(LG.t('manualTitle').replace('N', info.manualPage)) + '">'
            + icon('file') + '<span>' + esc(LG.t('manualOriginal')) + '</span>'
            + '<span class="lg-resource-meta">' + esc(LG.t('manualPage').replace('N', info.manualPage)) + '</span>' + icon('external') + '</button>';
        }
        (info.attachments || []).forEach(function (a) {
          html += '<button class="lg-resource lg-attach" data-file="' + esc(a.file) + '">' + icon('clip')
            + '<span>' + esc(a.label) + '</span>' + icon('external') + '</button>';
        });
        if (info.related.length) {
          html += '<div class="lg-sec">' + esc(LG.t('relatedSec')) + '</div><div class="lg-related">';
          info.related.forEach(function (r) {
            html += '<button type="button" class="lg-rel" data-page="' + esc(r.page) + '"><span>' + esc(r.title) + '</span>' + icon('arrow') + '</button>';
          });
          html += '</div>';
        }
        if (!info.manualPage && !(info.attachments || []).length && !info.related.length) {
          html += '<p class="lg-empty lg-tab-empty">' + esc(LG.t('emptyResources')) + '</p>';
        }
        html += '</section></div>';

        html += '<div class="lg-foot lg-page-foot"><span class="lg-foot-note">' + esc(LG.t('customLocal')) + '</span>'
          + '<div class="lg-more"><button type="button" class="lg-btn lg-plain" id="lg-more" aria-expanded="false" aria-controls="lg-more-menu">'
          + icon('more') + esc(LG.t('moreActions')) + '</button>'
          + '<div class="lg-more-menu" id="lg-more-menu" hidden>'
          + '<button type="button" class="lg-menu-item" id="lg-edit">' + icon('edit') + esc(LG.t('editPage')) + '</button>'
          + '<button type="button" class="lg-menu-item" id="lg-export" title="' + esc(LG.t('exportTitle')) + '">' + icon('download') + esc(LG.t('export')) + '</button>'
          + '<button type="button" class="lg-menu-item" id="lg-import" title="' + esc(LG.t('importTitle')) + '">' + icon('upload') + esc(LG.t('import')) + '</button>'
          + '</div></div></div>';

        ensureRoot().innerHTML = html;
        bindCommon();
        bindTabs();
        fixDocImages();
        applyFlash();

        var tourBtn = root.querySelector('#lg-tour');
        if (tourBtn) tourBtn.onclick = function () { LG.tour.start(info.steps); };
        var manualBtn = root.querySelector('#lg-manual');
        if (manualBtn) manualBtn.onclick = function () {
          var pdf = LG.currentLang() === 'en' ? 'docs/xp-manual.en.pdf' : 'docs/xp-manual.pdf';
          openResource(pdf + '#page=' + info.manualPage);
        };
        root.querySelectorAll('.lg-attach').forEach(function (btn) {
          btn.onclick = function () { openResource(btn.getAttribute('data-file')); };
        });

        var moreBtn = root.querySelector('#lg-more');
        var moreMenu = root.querySelector('#lg-more-menu');
        function closeMore() {
          moreMenu.hidden = true;
          moreBtn.setAttribute('aria-expanded', 'false');
        }
        moreBtn.onclick = function () {
          var open = moreMenu.hidden;
          moreMenu.hidden = !open;
          moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        moreBtn.onkeydown = moreMenu.onkeydown = function (ev) {
          if (ev.key !== 'Escape') return;
          closeMore();
          moreBtn.focus();
        };
        root.onclick = function (ev) {
          if (!ev.target.closest('.lg-more')) closeMore();
        };
        root.querySelector('#lg-edit').onclick = function () { renderEditor(page, info, md); };
        root.querySelector('#lg-export').onclick = function () { closeMore(); exportCustom(); };
        root.querySelector('#lg-import').onclick = function () { closeMore(); importCustom(); };
        root.querySelectorAll('.lg-item').forEach(function (card) {
          var it = info.items[+card.getAttribute('data-idx')];
          card.querySelectorAll('.lg-mini').forEach(function (btn) {
            btn.onclick = function () {
              var act = btn.getAttribute('data-act');
              if (act === 'locate') {
                var target = document.querySelector(it.selector);
                if (target) {
                  target.scrollIntoView({ block: 'center', behavior: 'smooth' });
                  LG.guide.showTip(target, it.text, it, page);
                } else {
                  LG.toast(LG.t('notFoundEl'));
                }
              } else if (act === 'edit') {
                editItem(page, it);
              } else if (act === 'del') {
                if (!window.confirm(LG.t('delConfirm'))) return;
                LG.store.getCustom(page).then(function (cur) {
                  var items = cur.items || [];
                  items.splice(it._customIdx, 1);
                  return LG.store.setCustom(page, { items: items });
                }).then(function () {
                  LG.toast(LG.t('deleted'));
                  LG.guide.applyMarks();
                  renderPage(page);
                });
              }
            };
          });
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
          fixDocImages();
          applyFlash();
        });
    });
  }

  /* 编辑器：直接编辑本页 Markdown 正文，存 chrome.storage.local */
  function renderEditor(page, info, md) {
    var html = headerHtml(info)
      + '<div class="lg-body">'
      + '<p class="lg-empty">' + esc(LG.t('editHint')) + '</p>'
      + '<textarea id="lg-editor" spellcheck="false"></textarea></div>'
      + '<div class="lg-foot"><button class="lg-btn lg-plain" id="lg-cancel">' + LG.t('cancel') + '</button>'
      + '<button class="lg-btn" id="lg-save">' + LG.t('save') + '</button></div>';
    ensureRoot().innerHTML = html;
    root.querySelector('#lg-editor').value = md || info.summary || '';
    bindCommon();
    root.querySelector('#lg-cancel').onclick = function () { renderPage(page); };
    root.querySelector('#lg-save').onclick = function () {
      var text = root.querySelector('#lg-editor').value;
      LG.store.setCustom(page, { doc: text }).then(function () {
        LG.toast(LG.t('saved'));
        renderPage(page);
      });
    };
  }

  /* 编辑单条补充说明（更新原条目，不新增） */
  function editItem(page, item) {
    LG.store.getPage(page).then(function (info) {
      var html = headerHtml(info)
        + '<div class="lg-body">'
        + '<p class="lg-empty">' + esc(LG.t('editNoteTitle')) + esc(item.selector) + '）</p>'
        + '<textarea id="lg-item-editor" spellcheck="false"></textarea></div>'
        + '<div class="lg-foot"><button class="lg-btn lg-plain" id="lg-cancel">' + LG.t('cancel') + '</button>'
        + '<button class="lg-btn" id="lg-save">' + LG.t('save') + '</button></div>';
      ensureRoot().innerHTML = html;
      root.querySelector('#lg-item-editor').value = item.text;
      bindCommon();
      root.querySelector('#lg-cancel').onclick = function () { renderPage(page); };
      root.querySelector('#lg-save').onclick = function () {
        var val = root.querySelector('#lg-item-editor').value;
        LG.store.getCustom(page).then(function (cur) {
          var items = cur.items || [];
          if (items[item._customIdx]) items[item._customIdx].text = val;
          return LG.store.setCustom(page, { items: items });
        }).then(function () {
          LG.toast(LG.t('saved'));
          LG.guide.applyMarks();
          renderPage(page);
        });
      };
    });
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
            LG.toast(LG.t('importOk'));
            renderPage(LG.pageKey());
          });
        } catch (e) { LG.toast(LG.t('importBad')); }
      };
      reader.readAsText(f);
    };
    input.click();
  }

  LG.panel = {
    renderPage: renderPage,
    renderHome: renderHome,
    setTourStep: function (index) {
      if (!root || !root.isConnected) return;
      root.querySelectorAll('.lg-step').forEach(function (step, i) {
        var current = i === index;
        step.classList.toggle('is-current', current);
        if (current) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
    },
    clearTourStep: function () {
      if (!root || !root.isConnected) return;
      root.querySelectorAll('.lg-step').forEach(function (step) {
        step.classList.remove('is-current');
        step.removeAttribute('aria-current');
      });
    },
    clear: function () { if (root && root.isConnected) root.innerHTML = ''; }
  };
})();
