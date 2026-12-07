# 杭城周末 · 杭州城市周末微旅行指南

> 《人工智能基础与应用》课程大作业 ｜ 纯前端静态网站
> 目标用户：杭州的大学生、工作 1–3 年的年轻上班族

周末想出门，却不知道去哪、半天还是一天、要花多少钱、会不会人挤人。
这个网站只回答一个问题：**今天这半天，去哪。**

![首页](docs/screenshots/01-home-mobile.png)

---

## 一、它解决什么

| 痛点 | 做法 |
| --- | --- |
| 决策成本高 | 首屏给出「今天就走的 3 条路线」+ 4 个快捷入口（半天 / 一天 / 不花钱 / 下雨也能去） |
| 时间与钱算不清 | 每个去处都有明确时长、人均预算拆解、最佳时段与人流经验值 |
| 收藏即遗忘 | 「我的周末」把去处 / 路线排进周六周日，自动汇总时长与花费，可排序、可导出 |

## 二、功能清单

- **首页**：主视觉 + 搜索 + 快捷筛选 + 3 条精选路线 + 6 个精选去处 + 雨天专区
- **去处库**：12 个去处，按类型 / 时长 / 预算 / 条件（雨天可去、人少）四维筛选，支持关键词搜索，带空状态
- **去处详情**：亮点、预算拆解表、交通、避坑提醒，侧栏一键加入周六 / 周日
- **路线**：6 条现成动线（半天 4 条、一天 2 条），时间轴精确到几点上山看日落
- **我的周末**：清单存在浏览器本地，自动算总时长与人均总花费，支持上移 / 下移 / 移除 / 清空 / 复制成文本 / 下载 `.md`
- **地图**：SVG 手绘杭州示意图，12 个去处标点与右侧清单双向联动
- **响应式**：375px 起适配，手机端使用抽屉式导航，地图可横向滑动

| 去处库 | 我的周末 | 地图 |
| --- | --- | --- |
| ![](docs/screenshots/02-spots-mobile.png) | ![](docs/screenshots/05-plan-mobile.png) | ![](docs/screenshots/06-map-mobile.png) |

## 三、目录结构

```
.
├─ index.html               # 页面骨架（唯一 HTML）
├─ .nojekyll                # 关闭 Jekyll 预处理（GitHub Pages 需要）
├─ .github/workflows/
│  └─ static.yml            # GitHub Actions 部署工作流
├─ assets/
│  ├─ css/style.css         # 全部样式，含设计变量与响应式断点
│  └─ js/
│     ├─ data.js            # 12 个去处 + 6 条路线的数据
│     └─ app.js             # hash 路由、渲染、清单存储、地图、插画生成
├─ docs/
│  ├─ 项目方案.md            # 立项方案（用户、痛点、信息架构、视觉方向）
│  ├─ 迭代记录.md            # AI 协作与迭代过程（含线上验收实测）
│  ├─ 待核实事实表.md         # 12 去处 + 6 路线的待核事实与把握度
│  ├─ 保守替换文案.md         # 拿不准的事实改写为不依赖它的写法
│  ├─ 部署清单.md            # 上传清单、Pages 设置、子路径实测
│  └─ screenshots/          # 成果截图（移动端 + 桌面端）
└─ README.md
```

## 四、本地运行

不需要 Node、不需要构建、不需要联网。

**方式一（最简单）**：双击 `index.html`，浏览器直接打开。

**方式二（推荐，行为与线上一致）**：

```bash
# 在项目根目录执行
python3 -m http.server 8000
# 然后访问 http://localhost:8000
```

**方式三**：VS Code 装 Live Server 插件，右键 `index.html` → Open with Live Server。

> 说明：本项目没有使用 `fetch` 读取外部数据（数据直接写在 `data.js` 里），所以直接双击打开也能完整运行。

## 五、部署到 GitHub Pages（GitHub Actions）

- **线上地址**：https://3088235112-ops.github.io/hangzhou-weekend/
- **仓库**：https://github.com/3088235112-ops/hangzhou-weekend

本仓库**不使用**「Deploy from a branch」，而是 GitHub 官方的 **Static HTML** 工作流：每次 push 到 `main` 自动构建并发布。

### 5.1 仓库里已有的工作流

`.github/workflows/static.yml`

| 配置项 | 值 |
| --- | --- |
| 名称 | `Deploy static content to Pages` |
| 触发 | push 到 `main`；也支持 Actions 页手动 `workflow_dispatch` |
| 权限 | `contents: read`、`pages: write`、`id-token: write` |
| 并发 | group `pages`，`cancel-in-progress: false`（不打断在生产中的部署） |
| 步骤 | `actions/checkout@v4` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3`（`path: '.'`）→ `actions/deploy-pages@v5` |

### 5.2 从零复现（三步）

1. 建一个 **public** 仓库，上传源码：`index.html`、`assets/`、`docs/`、`.nojekyll`、`README.md`；
2. 仓库页 **Settings → Pages → Build and deployment → Source 选 `GitHub Actions`**（**不是** `Deploy from a branch`）；
3. **Actions → Deploy static content to Pages → Run workflow**（或直接往 `main` push 一次），等 `deploy` 变绿，站点即上线。首次可能要在一分钟内等证书生效。

上传产物是**整个仓库根目录**（`path: '.'`），因此 `index.html` 必须在根目录——若被放进子文件夹，线上会只剩空页面。这也是本项目额外放一个 `.nojekyll` 的原因：关掉 Jekyll 预处理，避免特殊字符文件名被跳过。

### 5.3 为什么不选「Deploy from a branch」

| 方式 | 触发 | 部署日志 | 适用 |
| --- | --- | --- | --- |
| **GitHub Actions**（本项目实际使用） | push 自动 | Actions 页可见 `build` / `deploy` 每步，有环境与 URL 输出 | 想留部署记录，答辩时可直接演示流水线 |
| Deploy from a branch | push 自动（内部仍跑 `pages-build-deployment`） | 只有构建，无自定义步骤 | 最省事，零配置 |

两种方式都能跑通；本项目的实际状态是 **Source = GitHub Actions**，故文档按实际写。

### 5.4 上线验收（2026-12-07 实测，非推断）

- [x] `deploy` 作业成功（Actions 页确认）
- [x] `index.html`、`style.css`、`data.js`、`app.js`、截图资源全部 HTTP **200**；无 4xx / 5xx
- [x] 7 个路由逐页渲染正确：首页 / 去处库 / 去处详情 / 路线列表 / 路线详情 / 地图 / 我的周末
- [x] 390px 与 1280px 双端走查：无横向溢出、无文字裁切
- [x] 详情页「加入周六」→ **刷新后清单仍在**（localStorage 持久化成立）
- [x] 直接刷新 `#/spot/lingyin` **不 404**，仍正确渲染灵隐详情
- [x] 控制台无 JS 报错

完整证据（状态码表、逐路由结果、交互断言）见 `docs/迭代记录.md`「第 6 轮｜线上验收」。

## 六、制作说明（人机分工）

**使用工具**：WorkBuddy（自然语言驱动，负责方案讨论、代码编写、本地运行与自动化截图验收）；浏览器开发者工具（人工核对布局与交互）。

**AI 承担**：需求拆解、信息架构、文案与数据整理、HTML/CSS/JS 全部代码、SVG 插画绘制、本地服务与截图自测、README 撰写。

**本人承担**：选题与视觉方向决策、内容事实核对（门票、开放时间、交通）、页面结构取舍、验收与迭代意见提出。

**技术选择与理由**

| 选择 | 理由 |
| --- | --- |
| 原生 HTML/CSS/JS，无框架 | 无构建步骤，GitHub Pages 直接托管；评审时任何人打开就能读代码 |
| 单页 + hash 路由 | 只有一个 HTML，路径不依赖服务器重写规则，Pages 上刷新不会 404 |
| 数据写在 `data.js` | 内容与视图分离，改内容不需要动模板；离线可用，不依赖 API |
| 插画用内联 SVG + CSS 渐变 | 零图片素材、零版权风险、加载体积小；不同类别有不同线稿母题 |
| 清单存在 `localStorage` | 无需后端与账号即可保存「我的周末」，符合纯前端约束 |

## 七、内容维护

改内容只需要动 `assets/js/data.js`：

- 新增去处：往 `SPOTS` 数组里加一项，字段含义见文件顶部注释（`duration` 小时、`budget` 人均元、`rain` 雨天可去、`crowd` 人流、`hue` 插画色相、`x/y` 地图坐标）
- 新增路线：往 `ROUTES` 数组里加一项，`steps[].spot` 填去处 id 即可自动生成跳转链接
- 分类改动：修改 `CATEGORIES` 数组

## 八、已知限制

- 门票、开放时间、交通为编写时整理，**可能有变动**，出行前需以官方公告为准
- 人流为经验性主观描述，不是实时数据
- 地图是示意图，坐标做过简化，不能用于导航
- 清单数据存在本机浏览器，换设备或清缓存后不保留

---

© 2026 杭城周末 · 课程作业作品，非商业用途。图片与插画均为代码绘制，无第三方素材版权问题。
