/* XP 设备讲解助手 - 存储与数据访问
 * 内置内容：扩展包内 data/guide.zh.json + data/pages/*.md（说明书提取）。
 * 用户补充：chrome.storage.local，按设备 host 命名空间隔离，可导出/导入。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};

  var CUSTOM_KEY = 'xp-guide-custom-v1';
  var PREF_KEY = 'xp-guide-pref-v1';
  var builtIn = {}; // { zh: {...}, en: {...} }

  // 跟随设备界面语言：body class 含 lang_en 时用英文说明库
  function currentLang() {
    return document.body.classList.contains('lang_en') ? 'en' : 'zh';
  }
  LG.currentLang = currentLang;

  function storageGet(key) {
    return new Promise(function (resolve) {
      try {
        chrome.storage.local.get(key, function (r) { resolve(r && r[key]); });
      } catch (e) { resolve(undefined); }
    });
  }
  function storageSet(key, value) {
    return new Promise(function (resolve) {
      try { chrome.storage.local.set({ [key]: value }, resolve); }
      catch (e) { resolve(); }
    });
  }

  LG.store = {
    loadBuiltIn: function () {
      var lang = currentLang();
      if (builtIn[lang]) return Promise.resolve(builtIn[lang]);
      return fetch(chrome.runtime.getURL('data/guide.' + lang + '.json'))
        .then(function (r) { return r.json(); })
        .then(function (j) { builtIn[lang] = j; return j; });
    },

    /* 全文搜索索引：所有页面正文 + 摘要 + 字段说明，按语言懒加载并缓存 */
    buildSearchIndex: (function () {
      var cache = {};   // { lang: Promise<entries> }
      var docCache = {}; // docPath -> Promise<text>（同组页面共享文档，避免重复加载）
      return function () {
        var lang = currentLang();
        if (cache[lang]) return cache[lang];
        cache[lang] = this.loadBuiltIn().then(function (bi) {
          var entries = Object.keys(bi.pages || {});
          var tasks = entries.map(function (p) {
            var info = bi.pages[p];
            var base = {
              page: p,
              title: info.title || p,
              summary: info.summary || '',
              items: (info.items || []).map(function (it) { return it.text; }).join(' '),
              text: ''
            };
            if (!info.doc) return base;
            if (!docCache[info.doc]) {
              docCache[info.doc] = fetch(chrome.runtime.getURL('data/' + info.doc))
                .then(function (r) { return r.ok ? r.text() : ''; })
                .catch(function () { return ''; });
            }
            return docCache[info.doc].then(function (md) { base.text = md; return base; });
          });
          // 帮助首页（产品概述/规格/安全/接线/登录/顶栏说明）也纳入全文索引
          if (bi.home && bi.home.doc) {
            var homeBase = { page: '__home__', title: bi.home.title, summary: '', items: '', text: '' };
            if (!docCache[bi.home.doc]) {
              docCache[bi.home.doc] = fetch(chrome.runtime.getURL('data/' + bi.home.doc))
                .then(function (r) { return r.ok ? r.text() : ''; })
                .catch(function () { return ''; });
            }
            tasks.push(docCache[bi.home.doc].then(function (md) { homeBase.text = md; return homeBase; }));
          }
          return Promise.all(tasks);
        });
        return cache[lang];
      };
    })(),

    // 用户自定义按 host 隔离：{ "<host>": { "<page>": {doc, summary, items} } }
    getCustomAll: function () {
      return storageGet(CUSTOM_KEY).then(function (v) { return v || {}; });
    },
    getCustom: function (page) {
      return this.getCustomAll().then(function (all) {
        return (all[location.host] || {})[page] || {};
      });
    },
    setCustom: function (page, patch) {
      var self = this;
      return this.getCustomAll().then(function (all) {
        all[location.host] = all[location.host] || {};
        var cur = all[location.host][page] || {};
        Object.keys(patch).forEach(function (k) { cur[k] = patch[k]; });
        all[location.host][page] = cur;
        return storageSet(CUSTOM_KEY, all);
      });
    },
    importCustom: function (json) {
      var all = json && typeof json === 'object' ? json : {};
      return storageSet(CUSTOM_KEY, all);
    },

    getPref: function () {
      return storageGet(PREF_KEY).then(function (v) { return v || {}; });
    },
    setPref: function (patch) {
      return this.getPref().then(function (p) {
        Object.keys(patch).forEach(function (k) { p[k] = patch[k]; });
        return storageSet(PREF_KEY, p);
      });
    },

    // 合并内置与用户补充：doc/summary 用户优先，items 追加并标记来源
    getPage: function (page) {
      var self = this;
      return this.loadBuiltIn().then(function (bi) {
        var base = (bi.pages || {})[page];
        // 父级菜单 URL（alias 组）：回落到默认子页的说明
        if (!base && bi.aliases && bi.aliases[page]) {
          base = (bi.pages || {})[bi.aliases[page]];
        }
        base = base || {};
        return self.getCustom(page).then(function (custom) {
          var builtInItems = (base.items || []).map(function (it) {
            return { selector: it.selector, text: it.text, _src: 'builtin' };
          });
          var customItems = (custom.items || []).map(function (it, i) {
            return { selector: it.selector, text: it.text, _src: 'custom', _customIdx: i };
          });
          return {
            title: custom.title || base.title || page,
            summary: custom.summary !== undefined ? custom.summary : (base.summary || ''),
            doc: custom.doc !== undefined ? custom.doc : null, // 用户编辑的正文原文
            docPath: base.doc || null,                          // 内置正文文件路径
            manualPage: base.manualPage || null,
            items: builtInItems.concat(customItems),
            steps: base.steps || [],
            related: base.related || [],
            attachments: base.attachments || []
          };
        });
      });
    },

    // 取正文 Markdown：优先用户编辑，其次内置文件
    getDoc: function (pageInfo) {
      if (pageInfo.doc !== null && pageInfo.doc !== undefined) {
        return Promise.resolve(pageInfo.doc);
      }
      if (!pageInfo.docPath) return Promise.resolve('');
      return fetch(chrome.runtime.getURL('data/' + pageInfo.docPath))
        .then(function (r) { return r.ok ? r.text() : ''; })
        .catch(function () { return ''; });
    },

    getHome: function () {
      return this.loadBuiltIn().then(function (bi) { return bi.home || null; });
    }
  };
})();
