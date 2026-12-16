# XP 设备功能讲解助手（浏览器扩展）

为 XP 系列短信网关（LuCI / Argon 界面）提供说明书级功能讲解。
**不改设备任何文件、不需要 SSH**，安装扩展后打开设备页面即可使用。

## 安装

1. 确保 `vendor/` 下有三个依赖文件（见下文"依赖"）
2. Chrome / Edge 打开 `chrome://extensions`，开启右上角"开发者模式"
3. 点"加载已解压的扩展程序"，选择本目录（`luci-guide-extension`）
4. 打开并登录设备 Web 页面，点**左上角 logo** 进入说明模式

## 功能

- **双语说明**：跟随设备界面语言（`lang_en`）自动切换中英文说明库；
  说明书原文 PDF 也按语言打开中文版或英文版（页码分别提取）
- **图文对照**：面板内嵌说明书全部 91 张插图，点击可新标签放大
- 其余功能见下文"使用"

## 使用

- **点 logo**：进入/退出说明模式。进入时 logo 变色、顶部弹出提示
- **说明面板**：优先显示当前页摘要与演示入口，随菜单切换自动更新
  - 「图解说明 / 字段解释 / 资料」页签分别承载正文、字段定位和原文附件；字段数量直接显示
  - 右侧 ⇄ 底部两种停靠方式，头部 `⇄` 按钮切换，边缘拖拽调大小，偏好自动记忆
  - 面板**推挤布局、永不遮挡设备页面**；窄屏（<1280px）默认底部停靠
  - 顶部搜索框可跨页面搜索说明并跳转，命中字段时自动打开对应页签
- **▶ 开始演示**：配置了 steps 的页面提供聚光灯分步讲解，面板步骤列表同步高亮当前步骤
  - 支持 上一步/下一步、Esc 退出、←→ 键切换；无 steps 的页面自动回退为图文导读
- **📄 说明书原文**：在「资料」页签打开**原始说明书 PDF**（`docs/xp-manual.pdf`，
  保留原排版与全部截图），通过 `#page=N` 直接定位到本页对应页码；
  页码映射由 Word 分页信息提取（`tools/convert_manual.ps1` 生成 `tools/manual_pages.json`）
- **内容区点击**：只弹说明气泡，**不会执行设备真实操作**；菜单、tab、顶栏正常可用
- **✎ 编辑本页**：通过「更多操作 → 编辑本页」编辑 Markdown；点无说明的元素可"补充说明"
- **补充说明管理**：「字段解释」页签展示说明与定位操作，元素选择器收进可展开详情；
  补充的条目（"补充"标签）可**编辑、删除**，内置条目来自说明书
- **导出 / 导入**：通过「更多操作」备份或导入个人补充内容；数据存于浏览器 `chrome.storage.local`
  （按设备地址隔离），导出为 JSON 可分享给同事导入

## 设备识别

扩展声明匹配所有 http/https 地址，但注入的检测脚本只在识别到
"Argon 主题资源 + `body[data-page=admin-...]` + 定制 SPA 结构（#maincontent/#fragment）"
时才激活，其余网页零行为、零请求。同系列各型号（端口/SIM 数不同）结构一致，均可使用。

## 目录结构

```
manifest.json           MV3 清单
content/
  detect.js             设备特征自检 + 页面 key（URL 驱动）
  store.js              内置数据加载 + 用户补充（chrome.storage.local）
  layouts.js            停靠布局适配器（right/bottom，可扩展新样式）
  panel.js              说明面板、搜索、编辑、导入导出、toast/横幅
  tour.js               聚光灯分步演示（driver.js 封装）
  guide.js              主控：logo、路由跟踪、内容区点击拦截、气泡
  guide.css             Argon 风格样式（lg- 前缀隔离）
data/
  guide.zh.json         页面索引：title/summary/doc/items/steps/related/attachments
  guide.en.json         英文骨架（内容待翻译）
  pages/*.md            各页面说明书正文（由官方说明书自动拆分）
docs/xp-smpp.pdf        SMPP 协议文档（SMPP 设置页附件链接）
vendor/                 marked / driver.js（本地打包，MV3 要求）
images/                 预留：说明书截图
```

## 内容维护

- **改说明文字**：直接编辑 `data/pages/*.md` 或 `data/guide.zh.json`，
  在扩展管理页点"重新加载"即可
- **从说明书重新生成**：`python tools/build_content.py`（在仓库根目录，
  读取 `文档/extracted/xp-manual.zh.md`，重新生成全部 data 内容；
  注意会覆盖手工修改，个性化内容请用页内编辑 + 导出）
- **加分步演示**：在 `guide.zh.json` 目标页面加 `steps`：
  ```json
  "steps": [
    {"element": "#元素ID", "side": "bottom", "title": "第 1 步：…", "description": "…"}
  ]
  ```
  选择器在设备页面 F12 控制台用 `document.querySelector("...")` 验证。
  注意 id 含 `.` 时需转义，如 `#sms\\.send\\.data\\.contacts`
- **加字段气泡说明**：目标页面加 `items`：`[{"selector": "#id", "text": "…"}]`

## 依赖

MV3 不允许远程脚本，以下库需本地打包（MIT 协议）：

| 文件 | 来源 |
|---|---|
| `vendor/marked.min.js` | https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js |
| `vendor/driver.js` | https://cdn.jsdelivr.net/npm/driver.js@1.3.1/dist/driver.js.iife.js |
| `vendor/driver.css` | https://cdn.jsdelivr.net/npm/driver.js@1.3.1/dist/driver.css |

下载后放入 `vendor/` 即可，无需任何构建工具。

## 已知事项

- 说明书 4.7.4"短信转发"在当前设备菜单中无页面，暂未收录
- `admin/sim/autoTopUp`（自动充值）说明书无对应章节，为占位说明
- 技术说明：content script 运行于浏览器隔离世界，设备 SPA 的
  事件清理机制不影响本扩展；页面跳转通过模拟点击菜单链接实现
