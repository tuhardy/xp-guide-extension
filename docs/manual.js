/* 说明书完整页渲染（外部脚本：MV3 扩展页面 CSP 禁止内联脚本） */
fetch('manual.full.md')
  .then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  })
  .then(function (md) {
    document.getElementById('content').innerHTML = marked.parse(md);
    if (location.hash) {
      var t = document.querySelector(location.hash);
      if (t) setTimeout(function () { t.scrollIntoView(); }, 50);
    }
  })
  .catch(function (e) {
    document.getElementById('content').textContent =
      '说明书加载失败：' + e.message + '。请重载扩展后再试。';
  });
