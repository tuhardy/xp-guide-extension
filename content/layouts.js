/* XP 设备讲解助手 - 停靠布局系统
 * 面板永不遮挡设备页面：通过推挤设备自身布局腾出空间。
 * 每种停靠方式是一个适配器 { mount, unmount }，新增 UI 样式只需注册新适配器。
 *
 * 设备布局（Argon 定制）：
 *   body > .main > (.main-left#mainmenu, .main-right > header + #maincontent)
 * right  ：#lg-dock 作为 .main 的第三列，内容区横向压缩；
 * bottom ：body 改为纵向 flex，#lg-dock 占底部一横条，内容区向上压缩。
 */
(function () {
  'use strict';
  var LG = window.LG = window.LG || {};

  var dock = null;
  var current = 'right';
  var size = { right: 380, bottom: 320 };

  function ensureDock() {
    if (dock && dock.isConnected) return dock;
    dock = document.createElement('div');
    dock.id = 'lg-dock';
    bindResize();
    return dock;
  }

  function applyBodyClasses() {
    document.body.classList.add('lg-on');
    document.body.classList.toggle('lg-bottom', current === 'bottom');
    document.body.classList.toggle('lg-right', current === 'right');
  }

  var adapters = {
    right: {
      mount: function () {
        var main = document.querySelector('.main');
        if (!main) return false;
        applyBodyClasses();
        dock.style.width = size.right + 'px';
        dock.style.height = '';
        main.appendChild(dock);
        return true;
      }
    },
    bottom: {
      mount: function () {
        applyBodyClasses();
        dock.style.height = size.bottom + 'px';
        dock.style.width = '';
        document.body.appendChild(dock);
        return true;
      }
    }
  };

  function unmountAll() {
    document.body.classList.remove('lg-on', 'lg-bottom', 'lg-right');
    if (dock && dock.isConnected) dock.remove();
  }

  function bindResize() {
    var handle = document.createElement('div');
    handle.className = 'lg-resize';
    dock.appendChild(handle);
    handle.addEventListener('mousedown', function (ev) {
      ev.preventDefault();
      var startX = ev.clientX, startY = ev.clientY;
      var startW = dock.offsetWidth, startH = dock.offsetHeight;
      function move(e) {
        if (current === 'right') {
          size.right = Math.min(600, Math.max(280, startW + (startX - e.clientX)));
          dock.style.width = size.right + 'px';
        } else {
          size.bottom = Math.min(600, Math.max(200, startH + (startY - e.clientY)));
          dock.style.height = size.bottom + 'px';
        }
      }
      function up() {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        var patch = { width: size.right, height: size.bottom };
        LG.store.setPref(patch);
      }
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }

  LG.layout = {
    init: function () {
      return LG.store.getPref().then(function (p) {
        if (p.width) size.right = p.width;
        if (p.height) size.bottom = p.height;
        // 用户手动选过则尊重；否则宽屏右侧、窄屏底部
        current = p.layout || (window.innerWidth < 1280 ? 'bottom' : 'right');
      });
    },
    mount: function () {
      // 防御：任何情况下 .main 中只允许存在一个 dock，多余实例一律清除
      document.querySelectorAll('#lg-dock').forEach(function (d) {
        if (d !== dock) d.remove();
      });
      ensureDock();
      if (!adapters[current].mount()) return false;
      return true;
    },
    unmount: unmountAll,
    toggle: function () {
      current = current === 'right' ? 'bottom' : 'right';
      LG.store.setPref({ layout: current });
      this.mount();
    },
    getDock: function () { return ensureDock(); },
    current: function () { return current; }
  };
})();
