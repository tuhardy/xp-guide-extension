/* XP 设备讲解助手 - 界面文案（i18n）
 * 说明内容（guide.zh/en.json）之外的 UI 字符串统一在此，按设备界面语言取用。
 * 用法：LG.t('key')；新增文案时在 zh/en 两处都加。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};

  var STR = {
    searchPlaceholder: { zh: '搜索全部页面说明…', en: 'Search all pages…' },
    searchNone: { zh: '未找到匹配说明', en: 'No matches found' },
    homeTitle: { zh: '设备总览与首次使用', en: 'Overview & first-time setup' },
    searchingIndex: { zh: '正在构建全文搜索索引…', en: 'Building full-text search index…' },
    emptyDoc: {
      zh: '本页暂无说明，可在"更多操作 → 编辑本页"补充，或在左侧菜单选择具体功能页。',
      en: 'No guide for this page yet. Use "More actions → Edit page" to add notes, or select a feature page from the menu.'
    },
    startTour: { zh: '开始演示', en: 'Start tour' },
    stepsUnit: { zh: '步', en: 'steps' },
    stepsTitle: { zh: '操作步骤', en: 'Steps' },
    contentTabs: { zh: '本页说明分类', en: 'Guide sections' },
    guideTab: { zh: '图解说明', en: 'Guide' },
    itemsTab: { zh: '字段解释', en: 'Fields' },
    resourcesTab: { zh: '资料', en: 'Resources' },
    moreActions: { zh: '更多操作', en: 'More actions' },
    customLocal: { zh: '补充内容保存在本浏览器', en: 'Custom notes stay in this browser' },
    selectorDetails: { zh: '元素选择器', en: 'Element selector' },
    manualPage: { zh: '第 N 页', en: 'Page N' },
    emptyItems: {
      zh: '本页暂无字段说明。点击设备页面中的元素，可查看或补充说明。',
      en: 'No field notes for this page yet. Click an element on the device page to view or add a note.'
    },
    emptyResources: {
      zh: '本页暂无原文、附件或相关页面。',
      en: 'No manual references, attachments, or related pages for this page.'
    },
    emptyDetail: {
      zh: '本页目前只有简要说明，暂无更多图文内容。',
      en: 'This page currently has a summary only; no detailed illustrated guide is available.'
    },
    manualOriginal: { zh: '说明书原文', en: 'Manual (PDF)' },
    manualTitle: {
      zh: '在原始说明书 PDF 中查看本页对应位置（第 N 页）',
      en: 'Open the original manual PDF at this page (page N)'
    },
    editPage: { zh: '编辑本页', en: 'Edit page' },
    export: { zh: '导出', en: 'Export' },
    import: { zh: '导入', en: 'Import' },
    exportTitle: { zh: '导出个人补充说明', en: 'Export your custom notes' },
    importTitle: { zh: '导入补充说明 JSON', en: 'Import notes from JSON' },
    locate: { zh: '定位', en: 'Locate' },
    edit: { zh: '编辑', en: 'Edit' },
    del: { zh: '删除', en: 'Delete' },
    save: { zh: '保存', en: 'Save' },
    cancel: { zh: '取消', en: 'Cancel' },
    close: { zh: '关闭', en: 'Close' },
    addNote: { zh: '补充说明', en: 'Add note' },
    noTipText: {
      zh: '该元素暂无说明，可点击"补充说明"添加。',
      en: 'No note for this element yet. Click "Add note" to add one.'
    },
    builtin: { zh: '内置', en: 'Built-in' },
    custom: { zh: '补充', en: 'Custom' },
    itemsSecTitle: {
      zh: '页面元素说明（页面中橙色虚线框）',
      en: 'Element guides (orange dashed outlines on the page)'
    },
    relatedSec: { zh: '相关页面', en: 'Related pages' },
    banner: {
      zh: '说明模式：本模式仅用于辅助说明设备功能，点击内容区仅查看说明、不会执行操作。',
      en: 'Guide mode: feature explanation only. Clicks in the content area show guides and never execute actions.'
    },
    bannerExit: { zh: '点击 logo 退出', en: 'Click logo to exit' },
    toastEnter: {
      zh: '已进入说明模式，本模式仅用于辅助说明设备功能',
      en: 'Guide mode enabled — feature explanation only'
    },
    logoTitle: { zh: '点击进入/退出说明模式', en: 'Click to toggle guide mode' },
    quitTitle: { zh: '退出说明模式', en: 'Exit guide mode' },
    layoutTitle: { zh: '切换面板停靠位置（右侧/底部）', en: 'Toggle panel dock (right/bottom)' },
    saved: { zh: '已保存', en: 'Saved' },
    deleted: { zh: '已删除', en: 'Deleted' },
    delConfirm: { zh: '删除这条补充说明？', en: 'Delete this note?' },
    importOk: { zh: '导入成功', en: 'Import succeeded' },
    importBad: { zh: '导入失败：JSON 格式错误', en: 'Import failed: invalid JSON' },
    notFoundEl: {
      zh: '未在当前页面找到该元素（选择器可能已失效）',
      en: 'Element not found on this page (selector may be outdated)'
    },
    mountFail: {
      zh: '页面结构异常，无法挂载说明面板',
      en: 'Unexpected page structure; cannot attach the guide panel'
    },
    tourNoEl: {
      zh: '本页演示步骤的元素未找到，请检查 steps 选择器',
      en: 'Tour elements not found on this page. Check the step selectors.'
    },
    tourNoLib: { zh: '演示组件未加载', en: 'Tour component not loaded' },
    next: { zh: '下一步', en: 'Next' },
    prev: { zh: '上一步', en: 'Back' },
    done: { zh: '完成', en: 'Done' },
    editHint: {
      zh: '支持 Markdown 语法；仅保存在本浏览器，可用"导出"备份或迁移。',
      en: 'Markdown supported. Stored in this browser only; use Export to back up or migrate.'
    },
    openFail: {
      zh: '打开失败，请重载扩展后再试',
      en: 'Failed to open. Reload the extension and try again.'
    },
    zoomTitle: { zh: '点击放大', en: 'Click to enlarge' },
    editNoteTitle: { zh: '编辑补充说明（选择器：', en: 'Edit note (selector: ' },
    tipSelector: { zh: '元素说明（选择器：', en: 'Element note (selector: ' }
  };

  LG.t = function (key) {
    var lang = LG.currentLang ? LG.currentLang() : 'zh';
    var entry = STR[key];
    if (!entry) return key;
    return entry[lang] || entry.zh;
  };
})();
