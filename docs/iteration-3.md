# 迭代进展报告 ③（第 15—16 周 · 结项版）

> 第 15—16 周围绕「收尾、展示、交付」推进：三个难点的交互和测试在第 14 周已完成，本轮补上了 Vue 3 状态层接入、一套可切换的展示视觉、启幕转场与离线数据、D3 对照演示，以及 `finalProj/` 结项目录、报告和演示视频。
>
> 项目成果网站首页：**http://202.112.195.45/space/202511691815/index.html**（原作业索引页顶部新增结项项目介绍与入口，原网页内容保留）
> 仓库：https://gitee.com/AzureHyu/web-frontend-bst （GitHub Pages 镜像：https://github.com/echo33550336/web-frontend-bst）

## 1. 本迭代目标与完成情况

| 目标 | 结果 |
| --- | --- |
| 三个难点串成一条可顺序浏览的学习路径 | 达成：首页三张卡片 + 「开始：难点 1」主按钮；每页有上一页/下一页与顶部直达；首页显示学习进度 |
| 真实接入框架，而不是只在 README 里写 Vue | 达成：首页卡片/进度/开始按钮、d1 的参数面板由 Vue 3 组件驱动；算法、树布局与 SVG 绘制保留原生 JS，并在 `finalProj/` 与 `matrix/` 中都接上 |
| 展示视觉（对照稿） | 达成：`matrix/` 的冷紫玻璃 + 宋体视觉；启幕包含翻牌、冰白透明玻璃棱片、星芒、裂纹与 Web Audio 音效；已复制到 `finalProj/matrix/` 作为展示版，个人网站首页提供“特效展示版”入口 |
| 教师机无服务器演示 | 达成：`finalProj/src` 与 `week15frame` 都能直接双击打开；数据由 `data/bundle.js` 同步加载，无 `fetch` CORS 问题 |
| 部署与交付 | 达成：`finalProj/` 包含 `src`、`data`、`docs`（期末报告与演示脚本）、`matrix/` 展示版与跳转首页，默认入口为特效展示版 `matrix/`；个人网站根 `index.html` 保留原作业索引并在顶部新增结项项目介绍与入口，主按钮直达特效展示版；GitHub Pages 作为备份 |
| 结项文档与演示视频 | 达成：本报告；`docs/迭代3成果演示.mp4`（3 分钟内） |

## 2. 本迭代主要改动

### 2.1 Vue 3 接入（正式版与展示版）

- **首页**：`src/js/home-vue.js` 用 Vue 3 管理三张难点卡片、学习进度、开始按钮和卡片访问状态；进度从 `localStorage` 读取，卡片和 CTA 由 `ref/computed` 驱动。
- **难点一参数面板**：`src/js/d1-vue.js` 把「待插入值 / 树规模 / 演示速度」做成 Vue 组件，滑块值、候选数量、播放状态通过 `reactive` / `watchEffect` 同步；`d1.js` 作为算法和渲染层，通过 `window.D1Panel.mount()` 挂载参数面板。
- **边界**：d2（分步判定）和 d3（双树同步与折线）保留原生 JS；树算法、布局和 SVG 绘制仍用原生实现，避免为了框架重写已经稳定验证的算法层。
- **依赖**：Vue 3.5.13 打包在 `src/vendor/vue.global.prod.js`，不依赖外网 CDN。

### 2.2 展示版视觉与转场（`matrix/`）

- 冷紫 / 青蓝 / 淡粉的 Lower 配色，全站宋体；首页卡片加了三张迷你树示意图。
- 启幕从「舞台拉幕」改为「塔罗牌翻牌 + 星芒 + 玻璃碎裂 + 黑场」，玻璃棱片使用透明填充、渐变折射和白色高光边；启幕期间先隐藏页面内容，避免转场前内容提前出现。
- 启幕音效使用 Web Audio 纯合成，无音频文件；不支持时自动静默降级。
- 性能上移除了大面积 `backdrop-filter`、逐片 `drop-shadow` 与色相循环，只保留必要的 `mix-blend-mode` 和轻量动画；提供 `prefers-reduced-motion` 降级。

### 2.3 离线双击演示

- 新增构建产物 `src/data/bundle.js` / `matrix/data/bundle.js`（以及 `week15frame` 内联数据），把 JSON 挂到 `window.__BST_BUNDLE__`；`common.js` 读取时优先读内存数据，读不到再 `fetch` JSON。
- `tools/serve.js` 是零依赖 Node 静态服务器；`npm run serve` 可本地预览。直接双击 `finalProj/src/index.html` 或 `matrix/index.html` 也能演示。

### 2.4 第 15 周框架交流材料

- 新增 `week15frame/`：同一棵 BST 的「原生 SVG 重建」与「D3.js data join 增量更新」并排对照，可插入、删除、随机插入、重置，并显示 enter/update/exit 计数。
- 新增 `docs/框架交流报告.md` 与 `week15frame/README.md`；记录 D3 的 data join、布局函数与交互分工。
- 个人讲稿与 D 角色讲稿只保留在本地 `docs/`，不纳入仓库（`.gitignore` 已排除）。

### 2.5 结项目录

`finalProj/` 按老师要求建立：

```
finalProj/
├─ index.html      # 跳转到 src/index.html
├─ src/            # 正式版页面、样式、脚本与 Vue 本地副本
├─ data/           # d1/d2/d3 JSON 与离线 bundle
├─ docs/           # 期末报告.md、演示脚本.md、iteration-3.md、迭代3成果演示.mp4
└─ README.md
```

## 3. 测试与性能

- 最终回归：`npm run test:all` 全部通过；纯函数断言 14 / 28 / 549 / 154，jsdom 冒烟 28 / 80 / 131。
- 体积：`src` + `data` 约 172 KiB（第 14 周统计，不含 `matrix` 展示版与 `week15frame`）。
- 第 14 周 Lighthouse 移动模拟基线：首页 100 / d1 99 / d2 97 / d3 99（Performance），Accessibility / Best Practices / SEO 均为 100；本轮新增了 Vue 与离线 bundle，未重新跑完整 Lighthouse，交互与离线路径改用页面截图和 jsdom 冒烟验证。
- 离线验证：`file://` 打开 `finalProj/src`、`matrix/index.html`、`week15frame/index.html` 均正常渲染；本地 `tools/serve.js` 下页面与 JSON 返回 200。

## 4. AI 辅助记录

| 项 | 内容 |
| --- | --- |
| 用 AI 做了什么 | ① Vue 3 接入首页与 d1 参数面板；② 启幕玻璃/音效/字体和性能调整；③ 第 15 周 D3 对照 demo；④ 结项报告、离线打包与 `finalProj` 交付结构 |
| AI 给的关键建议 | 首页和 d1 用 Vue 组件，算法与 SVG 保持原生；玻璃碎片必须透明、随机散开；离线演示用 `bundle.js` 而不是 `fetch`；d3 数据 join 用 key 配对 |
| 我如何验证 | `npm run test:all`；headless Edge 截 1440/1024/680；`file://` 离线截图；真实浏览器手动点滑块、播放、A/B/C 判定、折线切换、重置 |
| AI 版的问题 | ① 用 PowerShell 改 UTF-8 中文文件导致乱码（已回退并改用 UTF-8 读写）；② Vue 接入时 d1 的播放状态文案一度被重复覆盖；③ 玻璃碎片过亮/过暗、启幕转场卡顿，经过几轮截图调整后移除重滤镜 |
| 我做的修改 | 保留 `D1Panel.mount()` 的 fallback；给 d1 的 DOM 文本更新加统一 helper；把启幕 `backdrop-filter/drop-shadow` 换成轻量透明边与高光；为离线模式补 `bundle.js` 与加载 fallback |

## 5. 部署与访问

- 个人网站根入口：http://202.112.195.45/space/202511691815/index.html（原作业索引内容保留，顶部新增“本学期结项项目”介绍，主按钮直达特效展示版）
- 项目默认入口（特效展示版）：http://202.112.195.45/space/202511691815/finalProj/ （自动进入 `matrix/index.html`）
- 特效展示版直达（翻牌启幕、玻璃与星云视觉）：http://202.112.195.45/space/202511691815/finalProj/matrix/index.html
- 正式版（浅色、src）：http://202.112.195.45/space/202511691815/finalProj/src/index.html
- 个人网站首页的项目介绍里也直接提供“正式版（src）”入口
- 报告网页版（个人站点可直接打开）：http://202.112.195.45/space/202511691815/finalProj/docs/iteration-3.html
- 视频网页版（内嵌播放）：http://202.112.195.45/space/202511691815/finalProj/docs/video.html
- 备份地址：https://echo33550336.github.io/web-frontend-bst/finalProj/
- 发布方式：`finalProj/` 已通过 FTP 上传到个人网站空间根目录；根 `index.html` 恢复为原作业索引页并新增结项项目入口；同时 `master` 推送到 GitHub `echo33550336/web-frontend-bst`，GitHub Pages 作为备份在线。
- 结项项目三个难点的页面链接从 `finalProj/src/` 进入；`matrix/` 展示版与 `week15frame/` 对照 demo 也一起在线。
- 本地预览：`npm run serve`，然后打开 `http://localhost:8000/src/index.html` 或 `http://localhost:8000/finalProj/`。
- Gitee 仓库仅作为代码镜像，不提供 Pages。

## 6. 演示视频

- 文件：`docs/迭代3成果演示.mp4`（结项站内副本：`finalProj/docs/迭代3成果演示.mp4`）
- 在线播放（个人站点 HTML 内嵌版）：http://202.112.195.45/space/202511691815/finalProj/docs/video.html
- 时长：2 分 17 秒（实测 2:16.64，不超过 3 分钟）
- 内容：项目介绍 → 首页三路径 → d1 插入路径 → d2 双孩子删除与 A/B/C 判定 → d3 树退化对比 → Vue 结构 → 离线/部署与收尾。
- 图文脚本：`docs/演示脚本.md`。

## 7. 遗留与说明

- d2/d3 仍是原生 JS：三个页面共用 `tree.js` 的算法与布局，d2/d3 的分步状态机与双树同步没有强行改写成 Vue 组件；如果后续要把全站统一到 Vue，需要按页拆分状态再迁移。
- `matrix/` 是展示版对照；结项正式版以 `finalProj/src` 为准，不把展示视觉当作功能依赖。
- G6 未接入个人项目：G6 适合关系图/大规模节点场景，本项目的 BST 固定 8—20 个节点，D3 data join 已足够；第 15 周已用独立 demo 说明分工。
- 讲稿文件仅本地保留，不随仓库发布；`finalProj/docs` 含期末报告、演示脚本、迭代进展报告与演示视频。
