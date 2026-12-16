# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

主要用户是 XP 系列短信网关的设备使用者。他们通常正在设备 Web 管理页面中查看或配置功能，需要理解当前页面、字段含义与操作顺序，而不是先阅读整本说明书。

## Product Purpose

在 XP 系列短信网关的实际管理界面内提供说明书级功能讲解，帮助设备使用者看懂当前页面并安全地完成学习与操作。成功意味着用户能快速找到相关说明、理解字段和注意事项，并在需要时跟随分步演示定位到真实界面元素。

## Positioning

讲解直接嵌入设备当前页面，并随 SPA 页面切换更新；它将双语说明书、原文页码、字段定位、点击气泡和聚光灯分步演示连接到真实管理界面，而不是提供一份脱离设备上下文的独立文档。

## Operating Context

- Chrome / Edge 的 Manifest V3 扩展，注入 LuCI + 定制 Argon 管理界面。
- 右侧或底部停靠，推挤设备页面而不遮挡内容；窄屏默认底部停靠，尺寸和布局偏好可记忆。
- 中英文说明跟随设备界面语言切换。
- 本次 UI 工作面向设备使用者，保留现有功能和内容，允许重排信息层级、布局、导航和交互。

## Capabilities and Constraints

- 当前页说明、跨页全文搜索、相关页面、说明书原图和 PDF 原文定位。
- 字段说明与真实元素定位、内容区点击气泡、聚光灯分步演示。
- 本页 Markdown 编辑、补充说明管理，以及本地内容 JSON 导入导出。
- 不修改设备文件、不需要 SSH；说明模式下内容区点击只显示解释，不执行设备真实操作。
- 个人补充内容保存在 `chrome.storage.local`，按设备地址隔离。
- 原生 JavaScript + marked + driver.js，无构建流程；扩展资源本地打包。

## Brand Commitments

产品名为“XP 设备功能讲解助手”。界面需要与设备现有的定制 LuCI / Argon 环境共存。

## Evidence on Hand

- 中英文页面索引：`data/guide.zh.json`、`data/guide.en.json`。
- 分页 Markdown：`data/pages/`、`data/pages-en/`。
- 中英文说明书插图：`images/`、`images-en/`。
- 原始说明书 PDF：`docs/xp-manual.pdf`、`docs/xp-manual.en.pdf`。
- 现有交互实现：`content/panel.js`、`content/layouts.js`、`content/guide.js`、`content/tour.js`。

## Product Principles

- 当前页面优先：让用户先理解正在看的功能，再扩展到完整资料。
- 引导优先于管理：设备使用者首先需要清晰说明和可跟随的演示，高级维护功能不应抢占主要注意力。
- 解释与真实界面相连：每个定位、演示和原文入口都应保留明确上下文。
- 不干扰设备操作：面板布局、点击拦截和反馈必须让用户清楚当前处于讲解模式。
- 中英双语保持同等的信息层级与可用性。
