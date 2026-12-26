# web · 排谷机器人前端（A4）

前端使用原生 JavaScript，由 Rust 服务直接提供静态页面、HTTP API 和模拟器所需的 WebSocket。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 入口导航 + `/api/health` 检查 |
| `display.html` / `display.js` | 展示页：排位表 + 消息流 + who-whats + 状态 |
| `admin.html` / `admin.js` | 管理导航与工作流概览 |
| `round.html` / `round.js` | 轮次、商品、变体、别名和阶段时间窗 |
| `settings.html` / `settings.js` | 接入、LLM、成员、展示和快照 |
| `settlement.html` / `settlement.js` | 排包、下单方案对比和结算试算 |
| `sim.html` / `sim.js` | 模拟器：身份、时间偏移、发送、转录、实时排位 |
| `replay.html` / `replay.js` / `replay.css` | 重放步进查看器：步进/播放、累积排位与状态差异高亮、列视图、Mermaid、核对条、双向联动 |
| `display.css` | 各页共用样式（含排位渲染器、状态差异高亮） |
| `common.js` | 共用：API 封装、数据归一化、keyed diff 排位渲染器、smart-scroll、成员子集 |

## 打开方式

在仓库根目录运行 `cargo run --locked -- run`，浏览器打开 [展示页](http://127.0.0.1:21081/) 或 [导航页](http://127.0.0.1:21081/index.html)。首次模拟请按[安装指南](../docs/SETUP.md)启动独立实例。

API 未就绪时，展示页和模拟器会提示并重试。模拟器无法读取成员时可使用内置占位成员。

## 配置覆盖（优先级从高到低）

1. URL 查询参数：`?api=<base>`、`?source=local|remote`、`?remote=<base>`、`?round=<round_id>`
2. `localStorage`（在页面上改过 API/数据源后记住）
3. 页面内联：`window.PAIGU_WEB = { apiBase, dataSource, remoteBaseUrl, refreshMs }`
4. 默认：`API_BASE = http://127.0.0.1:21081`，`refreshMs = 5000`
示例：`display.html?source=remote&remote=https://example.pages.dev&round=月行水上`

## 展示页行为

- 5s 增量轮询 `GET /api/display?since=<version>`；`changed=false` 且版本不变时跳过重渲染。
- keyed diff：单元格以 `item|variant#box:slot` 为 key，只更新变化格并高亮（3s 后淡出）；消息、who-whats、状态同样按 key 复用 DOM 节点。
- smart-scroll：消息容器贴近底部（阈值 60px）时自动跟随；否则不动滚动，只显示「有新内容 N 条」按钮。
- 不打断交互：不使用 `innerHTML` 重建容器，不移动无关节点；文字仅在变化时写入，尽量不破坏划词/点击。
- 数据源：`local`（本机 API）/ `remote`（静态 JSON）。remote 依次尝试 `<base>/rounds/<round_id>/current`、`<base>/current`（`<base>` 本身以 `.json` 结尾则直接用）。

## 管理面板

- `GET /api/config` 载入 → 编辑 → `PUT /api/config`（带 `revision`）；HTTP 409 显示冲突提示，需「重新载入」后再编辑。
- 「从磁盘重载」= `POST /api/config/reload`。
- 商品编辑器：items / variants 增删改（`item_id/name/kind/aliases`，variant `variant_id/name/capacity/aliases`）。
- 时段窗口：`datetime-local` ↔ `priority_window.start_ms/end_ms`（本地时区，end 独占）。
- 「拉取群成员」= `POST /api/members/refresh`，再 `GET /api/members` 渲染；昵称按 POLICY §2 去括号备注展示。

## 模拟器

- 身份来自 `GET /api/members`，也可选择「＋ 新建占位身份」。
- 时间偏移 `±DD HH MM SS` 只改变本条 OneBot 消息的 `time` 字段。
- 点击发送或按 `Ctrl/Cmd+Enter`，页面通过 WebSocket 把消息送到 Gateway，随后轮询处理结果和排位。
- 「重置模拟会话」调用 `POST /api/sim/reset`，会清空所连接服务的实时排位。请在独立演示实例操作。

## 重放步进（`replay.html`，路由 `/replay`）

- **数据源**：页面默认读取 [replay_view.json](./replay_view.json)，失败时回退到内嵌示例。可用「载入 JSON」打开同格式的文件，至少需要 `items` 和 `steps` 两个数组。
- **差异高亮**：重放页调用 `createBoardRenderer(host, { persistent: true })` 让高亮保持到下一步。`changed-move` 标出自动前移（↷）或规则重算（↻），对应样式见 `display.css`。
- **视图**：表格（累积排位 + 本步差异）、列视图（列=消息，行=商品/变体）、Mermaid（商品→变体→用户，当前步变更节点/边高亮）。
- **交互**：首/上/播放/下/末 + `←/→/空格/Home/End`；点单元格反查「最后一次修改该格」的步并聚焦；点消息/列头跳到该步；底部 who-whats 可折叠；存在 `expected` 时显示 PASS/FAIL 核对条。

## 工作流导航与双色主题

| 文件 | 说明 |
|---|---|
| `theme.css` | 设计 token：`:root`（浅色） + `[data-theme="dark"]`（深色），并覆盖 display/replay/settlement 中的硬编码浅色 |
| `app.css` | 外壳/Stepper/KPI/响应式与组件皮肤 |
| `shell.js` | 统一外壳：品牌 + **工作流 Stepper** + 状态徽标（API / NapCat `clients` / `version` / `locked` / 阶段）+ 主题切换（持久化 `paigu.theme`，首绘前生效防闪烁）+ `/api/workflow` 轮询（5s）+ 移动端底部阶段 Tab + 面板切换 |

- **流程来源**：只读 `GET /api/workflow`（阶段 `phase`/`phase_label`、`locked`、`version`、`claims`、`gateway.bound_addr`、`settlement_configured`、`priority_window`）。
- **Stepper 五步**：开团（`/round`）、排谷（`/`）、结算（`/settlement`）、下单（`/settlement#order`）、复盘（`/replay`）。高亮表示当前页面，阶段进度单独标记。
- **响应式**：`≥1200` 桌面多列；`768–1199` 平板（Stepper 可横滚）；`<768` 移动（底部阶段 Tab + 单列 + 吸附操作条）。
- **图标**：全部内联 SVG；**零新增依赖**（replay 的 Mermaid 视图由 `shell.js` 内置的 Mermaid-lite 渲染，不再依赖 CDN）。
