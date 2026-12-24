# 二叉搜索树：有序性是怎么被维护的

> Web 前端开发课程项目 · 个人项目 · 第 9—16 周
> 仓库：https://gitee.com/AzureHyu/web-frontend-bst （镜像：https://github.com/echo33550336/web-frontend-bst）
> 在线访问：https://echo33550336.github.io/web-frontend-bst/ ｜ 本地入口见「怎么跑起来」

三个难点，三种交互，串成一条学习路径：

| 页面 | 难点 | 交互类型 |
| --- | --- | --- |
| `src/d1.html` | 插入时的比较路径 | 参数探索型（拖滑块，路径与区间实时重算） |
| `src/d2.html` | 删除双孩子节点为何用中序后继替换 | 步进推演型（第 5 步内嵌一次 A/B/C 操作判定） |
| `src/d3.html` | 插入顺序如何导致树退化 | 对照比较型（双画布同步插入 + 折线与统计读数） |

## 怎么跑起来

推荐用本地服务器；正式版 `src/` 必须通过 HTTP 访问（浏览器会拦截 `fetch` 读取 `data/*.json`）。展示版已内置离线数据，教师机没有 Python/Node 时可直接双击 `matrix/index.html`（或根目录 `index.html`，`file://` 下自动进展示版）。

在仓库根目录起静态服务器：

```bash
npm run serve                       # Node：/ 指向 /src/index.html
python tools/serve.py 8000 --open   # Python：/ 指向 /matrix/index.html，并自动开浏览器

# 不想自动开浏览器：
python tools/serve.py 8000          # 或 npm run serve:py

# VS Code：
#   Ctrl+Shift+B → 「本地预览：Python HTTP（自动打开）」
#   或「运行和调试」→「Python: 本地 HTTP 预览」
#   浏览器入口：http://127.0.0.1:8000/matrix/index.html
#   正式作业版：http://127.0.0.1:8000/src/index.html
```

离线数据由 `tools/build-bundle.js` 生成到 `data/bundle.js` 与 `matrix/data/bundle.js`；改完 `data/*.json` 后运行 `npm run bundle`。

`tools/serve.py` 只用 Python 标准库（`http.server`），不装任何包；`/` 默认跳到 `matrix/index.html` 展示版，正式作业版仍在 `/src/index.html`。两个服务器都带正确 MIME 与 `Cache-Control: no-store`，改完文件刷新即可。VS Code 的配置在 `.vscode/`（任务、调试、推荐扩展）；如果本机 `python` 命令指向 Microsoft Store 别名，直接用 VS Code 任务即可，它会按 `.vscode/settings.json` 里的解释器路径启动。

## 部署（GitHub Pages，已上线）

Gitee Pages 已不可用，站点改为 GitHub Pages 托管，线上地址：

**https://echo33550336.github.io/web-frontend-bst/**

站点是纯静态文件（HTML/CSS/JS/JSON），没有构建步骤，Pages 直接发布仓库根目录：

1. 推送到 GitHub 仓库 `echo33550336/web-frontend-bst` 的 `master` 分支。
2. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，Branch 选 `master`、目录选 `/ (root)`（当前已配置好）。
3. 根目录 `index.html` 会自动跳转到 `src/index.html`；也可以直接访问 `.../web-frontend-bst/src/index.html`。
4. 之后每次 `git push`，GitHub Pages 会在约 1 分钟内自动重新发布，不需要手动点「更新」。

> Gitee 仓库继续作为代码镜像保留；本地开发用 `npm run serve` 或 `python tools/serve.py` 预览，与线上行为一致。

## 目录结构

```
web-frontend-bst/
├─ README.md
├─ index.html              根目录跳转页：GitHub Pages 入口，自动进 src/index.html
├─ docs/
│  ├─ 开题说明.md          三个难点 + 三种交互 + 迭代计划
│  ├─ 选题自检.md          七问自查表
│  ├─ iteration-1.md       迭代进展报告 ①（第 12 周）
│  ├─ iteration-2.md       迭代进展报告 ②（第 14 周收尾 + 第 15—16 周记录）
│  ├─ 期末报告.md          项目概述、实现、测试、AI 使用与不足
│  ├─ 演示脚本.md          4—5 分钟演示分镜与备用方案
│  └─ img/                  截图与 Lighthouse 报告（home/d1/d2/d3、移动端与折线）
├─ tools/
│  ├─ serve.js             零依赖静态服务器（npm run serve）
│  ├─ serve.py             本地 HTTP 服务器（python tools/serve.py）
│  ├─ build-bundle.js      生成 file:// 离线数据包（npm run bundle）
│  └─ bench.js              Node 基准脚本（npm run bench）
├─ .vscode/
│  ├─ tasks.json           Ctrl+Shift+B 本地预览 / 测试
│  ├─ launch.json          Python 调试配置
│  └─ extensions.json      推荐 Python 扩展
├─ src/
│  ├─ index.html           首页：三个难点的入口 + 学习进度
│  ├─ d1.html / d2.html / d3.html
│  ├─ css/style.css
│  ├─ vendor/vue.global.prod.js  本地 Vue 3.5（无 CDN、无构建）
│  └─ js/
│     ├─ common.js         共用外壳：JSON 加载、播放控件、学习进度
│     ├─ home-vue.js       首页 Vue 3 应用：难点卡片、开始按钮、学习进度
│     ├─ d1-vue.js         难点 1 参数面板 Vue 组件
│     ├─ tree.js           共用树模块：BST 纯函数 + 布局 + SVG 渲染
│     ├─ d1.js             难点 1：参数驱动的插入路径探索（Vue 面板桥接）
│     ├─ d2.js             难点 2：删除三情形快照推演 + A/B/C 判定
│     └─ d3.js             难点 3：双画布同步插入 + 折线与统计
├─ data/
│  ├─ d1.json              难点 1 的讲解文字与步骤模板
│  ├─ d2.json              难点 2 的三情形、八步文案与 A/B/C 选项
│  └─ d3.json              难点 3 的参数、折线、读数与结论
├─ test/                   Node 下的纯函数测试 + jsdom 页面冒烟测试
│  ├─ d1.test.js / d2.test.js / d3.test.js
│  ├─ tree.test.js
│  └─ mount*.smoke.js
├─ matrix/                 展示版：自包含副本，视觉主题 + Vue 3 首页/d1 参数面板
│  ├─ index.html / d1.html / d2.html / d3.html
│  ├─ matrix.css           主题覆盖层（纯 CSS 极光背景）
│  ├─ js/home.js           Vue 3 首页应用
│  ├─ js/d1-vue.js         d1 参数面板 Vue 组件
│  ├─ vendor/              本地 Vue 3.5 全局构建
│  ├─ css/ js/ data/       src/css、src/js 与 data/ 的副本（含离线 bundle）
│  └─ img/                 皮肤预览截图
└─ assets/
```

`matrix/` 是一套独立的视觉对照版本：页面结构复制自 `src/`，并自带 `css/`、`js/`、`data/` 副本，部署时把 `matrix/` 单独作为站点根也能运行；视觉由 `matrix.css` 覆盖，另外接入了 Vue 3 首页与 d1 参数面板（见下节）。预览入口 `/matrix/index.html`，细节见 `matrix/README.md`；不引用它时删除整个目录即可，不影响正式版。

## Vue 3 集成（src 正式版 + matrix 展示版）

两套页面都接入了 Vue 3.5（本地 `vendor/vue.global.prod.js`，无 CDN、无构建步骤），用于 UI 状态与组件；树算法、SVG 渲染、播放状态机仍是原生 JS：

- 首页 `src/index.html` + `src/js/home-vue.js`：Vue 渲染三张难点卡片、开始按钮、学习进度；`matrix/index.html` 复用同一套做法。
- 难点 1 `src/d1.html` + `src/js/d1-vue.js`：右侧参数面板改为 Vue 组件，滑块值用 `v-model.number`；候选数、播放状态由 `D1Panel` 的响应式 ref 驱动，`src/js/d1.js` 只加桥接函数，未加载 Vue 时自动回退原生面板。
- d2/d3 暂不迁移，作为“算法层与渲染层分离”的对照；`matrix/` 同步接入，便于对照视觉主题。
- 入口与部署不变：正式版 `/src/index.html`，展示版 `/matrix/index.html`；细节见 `matrix/README.md`。

## 三条设计约束

1. **知识内容与代码分离**：所有讲解文字、步骤说明、参数定义、A/B/C 选项、结论模板都在 `data/*.json`。改文案只改 JSON，不碰 JS。
2. **三个难点的交互互相独立**：`d1.js` / `d2.js` / `d3.js` 各自负责一页；只共用 `common.js`（JSON 加载、播放控件、学习进度）、`tree.js`（BST 纯函数、布局、渲染器）与 `style.css`（共享版式；每页另有少量页内样式），改一页不影响另外两页。
3. **零构建、零 CDN**：正式版 `src/` 与展示版 `matrix/` 都是静态 HTML/CSS/JS，Vue 3 用本地 `vendor/` 文件、无构建；`tools/serve.js` 零依赖。克隆后 `npm install` 只装测试用的 jsdom。

## 当前进度（第 12—16 周）

- [x] 开题说明、七问自查
- [x] 仓库骨架、数据分离（`data/*.json` 已可被读取渲染）
- [x] 共用树模块 `tree.js`：插入/删除/查找/区间/布局/渲染，全部纯函数
- [x] 难点 1：树渲染、区间标注、候选位置计数、播放控件、过渡动画与响应式
- [x] 难点 2：叶子 / 单孩子 / 双孩子三种删除情形，八步推演，A/B/C 判定（选错演示断链与丢节点）、指针高亮、快照式前进/后退/重置
- [x] 难点 3：双画布同步插入、规模与有序程度双滑块、树高/平均/最坏查找步数、折线对比、结论
- [x] 学习进度持久化（localStorage，首页显示已探索的难点）
- [x] 三页串成一条学习路径的期末演示脚本（`docs/演示脚本.md`，含分镜与备用方案）与期末报告（`docs/期末报告.md`）
- [x] 折线读数切换（树高 / 平均查找步数 / 最坏查找步数，仍由 JSON 配置）
- [x] Lighthouse 体检（移动模拟）：首页 100/100/100/100（CLS 0，FCP/LCP 0.9s），d1 99/100/100/100（CLS 0.063），d2 97/100/100/100（CLS 0.107），d3 99/100/100/100（CLS 0.05）；报告在 `docs/img/lh-*.report.json`，截图在 `docs/img/`
- [x] Vue 3 接入 src 正式版与 matrix 展示版：首页卡片/开始按钮/学习进度、d1 参数面板；d2/d3 与树算法保持原生，作为“UI 组件层 + 算法渲染层”对照
- [x] 部署到 GitHub Pages：https://echo33550336.github.io/web-frontend-bst/ （Gitee Pages 已不可用，已切换托管；GitHub 推送后约 1 分钟自动发布）

站点体积约 220 KiB（含本地 Vue 3 运行时），无构建、无 CDN。`npm run bench` 可复现关键路径的 Node 基准（最慢项为 2000 次树查找合计约 0.98 ms，远低于一帧 16.7 ms）。

## 测试

`test/` 下分两层：纯函数测试在 Node 里直接跑，页面测试用 jsdom 加载真实 HTML 并断言 DOM。先装测试依赖（仓库同时提供 `pnpm-lock.yaml`，用 npm 或 pnpm 均可）：

```bash
npm install     # 或 pnpm install（pnpm-lock.yaml 已提交；本机没装 pnpm 时用 npm）
npm test        # d1 / tree / d2 / d3 的纯函数测试：14 + 28 + 549 + 154 项
npm run smoke   # 三个页面的 jsdom 冒烟测试：28 + 80 + 131 项
npm run test:all
npm run bench   # 可选：Node 基准，输出关键路径耗时
```

## 期末材料

- 期末报告：`docs/期末报告.md`（含测试计数、Lighthouse 结果与截图索引）
- 演示脚本（4—5 分钟）：`docs/演示脚本.md`
- 迭代报告：`docs/iteration-1.md`、`docs/iteration-2.md`
- 截图与 Lighthouse 报告：`docs/img/`
- 部署入口：`https://echo33550336.github.io/web-frontend-bst/`（GitHub Pages，已上线）
- 演示视频：待录制（按 `docs/演示脚本.md` 的分镜；沙箱内无录屏能力，需在有图形界面的环境完成）

也可以单独跑，例如：

```bash
node test/d1.test.js
node test/mount-d2.smoke.js
```
