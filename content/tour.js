/* XP 设备讲解助手 - 聚光灯分步演示（driver.js 封装）
 * steps 数据：data/guide.zh.json 中各页面的 steps 数组：
 *   [{ "element": "CSS选择器", "title": "步骤标题", "description": "支持纯文本" }]
 * 未配置 steps 的页面不显示"开始演示"按钮。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};
  var active = null;

  LG.tour = {
    start: function (steps) {
      var driverFn = window.driver && window.driver.js && window.driver.js.driver;
      if (!driverFn) { LG.toast(LG.t('tourNoLib')); return; }
      var usable = [];
      steps.forEach(function (s, index) {
        try {
          if (document.querySelector(s.element)) usable.push({ step: s, index: index });
        } catch (e) {}
      });
      if (!usable.length) { LG.toast(LG.t('tourNoEl')); return; }
      if (active) { active.destroy(); active = null; }
      LG.guide.tourActive = true;
      active = driverFn({
        showProgress: true,
        animate: true,
        overlayOpacity: 0.6,
        stagePadding: 8,
        stageRadius: 8,
        nextBtnText: LG.t('next'),
        prevBtnText: LG.t('prev'),
        doneBtnText: LG.t('done'),
        progressText: '{{current}} / {{total}}',
        steps: usable.map(function (entry) {
          var s = entry.step;
          return {
            element: s.element,
            popover: { title: s.title, description: s.description, side: s.side || 'right', align: 'start' }
          };
        }),
        onHighlighted: function () {
          if (!active || !LG.panel.setTourStep) return;
          var entry = usable[active.getActiveIndex()];
          if (entry) LG.panel.setTourStep(entry.index);
        },
        onDestroyed: function () {
          LG.guide.tourActive = false;
          active = null;
          if (LG.panel.clearTourStep) LG.panel.clearTourStep();
        }
      });
      active.drive();
    },
    stop: function () {
      if (active) { active.destroy(); active = null; }
      LG.guide.tourActive = false;
    }
  };
})();
