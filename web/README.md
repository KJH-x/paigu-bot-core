# 排谷 Web 前端

团长和首次使用者请看[排谷网页操作手册](../docs/WEB-GUIDE.md)，其中包含模拟排谷、开团、结算、复盘和私有数据调试步骤。

前端使用原生 JavaScript，由 Rust 服务直接提供静态页面、HTTP API 和模拟器所需的 WebSocket。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 入口导航 + `/api/health` 检查 |
| `display.html` / `display.js` | 排谷现场、消息动态、认领明细和连接状态 |
| `admin.html` / `admin.js` | 管理概览和各页入口 |
| `round.html` / `round.js` | 轮次、商品、变体、别名和阶段时间窗 |
| `settings.html` / `settings.js` | 接入、LLM、成员、展示和快照 |
| `settlement.html` / `settlement.js` | 排包、下单方案对比和结算试算 |
| `sim.html` / `sim.js` | 模拟器：身份、时间偏移、发送、转录、实时排位 |
| `replay.html` / `replay.js` / `replay.css` | 重放步进查看器：步进/播放、累积排位与状态差异高亮、列视图、Mermaid、核对条、双向联动 |
| `theme.css` / `app.css` / `shell.js` | 双色主题、公共布局、导航和工作流状态 |
| `night.svg` | 排谷现场的轮次背景图 |
| `manage.css` / `manage.js` / `msglog.js` | 配置表单、编辑控件和本机消息日志 |
| `display.css` | 各页共用样式（含排位渲染器、状态差异高亮） |
| `common.js` | 共用：API 封装、数据归一化、keyed diff 排位渲染器、smart-scroll、成员子集 |

## 打开方式

在仓库根目录运行 `cargo run --locked -- run`，浏览器打开 [排谷现场](http://127.0.0.1:21081/) 或 [导航页](http://127.0.0.1:21081/index.html)。首次模拟请按[安装指南](../docs/SETUP.md)启动独立实例。

API 未就绪时，展示页和模拟器会提示并重试。模拟器无法读取成员时可使用内置占位成员。

## 配置覆盖（优先级从高到低）

1. URL 查询参数：`?api=<base>`、`?source=local|remote`、`?remote=<base>`、`?round=<round_id>`
2. `localStorage`（在页面上改过 API/数据源后记住）
3. 页面内联：`window.PAIGU_WEB = { apiBase, dataSource, remoteBaseUrl, refreshMs }`
4. 默认：`API_BASE = http://127.0.0.1:21081`，`refreshMs = 5000`
示例：`display.html?source=remote&remote=https://example.pages.dev&round=月行水上`

## 导航与布局

- 顶部主导航依次进入「排谷现场」「开团准备」「结算试算」「复盘」。点击左上角的「排谷」返回导航页。
- 右上角「工具」可进入系统设置、消息模拟器、管理概览，或直达结算页中的下单表。修改 API 地址会重新载入当前页，请先保存编辑。
- 排谷现场在桌面上并排显示排位和消息。宽度不超过 860px 时，点「排位表」「消息流」「名单 / 状态」切换面板。排位表左侧固定款式，横向滑动可查看后续各盒。
- 主题初始跟随系统，手动切换后保存在 `paigu.theme`。导航和轮次状态使用 `GET /api/workflow`，每 5 秒刷新一次。

## 排谷现场

- 按商品切换排位表。每行对应一个款式，每列对应一盒。「—」表示当前快照未返回该格，实际空位、锁位和预留位单独标注。
- 默认每 5 秒轮询 `GET /api/display?since=<lastSeq>&generation=<generation>`。`since` 取已收到的最大消息序号，`generation` 变化时用返回的消息替换旧列表。页面按商品、款式、盒号和位置复用单元格，更新并高亮变化格。沿用其他轮次的排位时，页首显示来源轮次。
- 首次打开消息流时定位到最新消息。向上翻阅时保留阅读位置，点击「有新内容」回到底部。
- 在「工具」中切换数据源。本机消息日志仅在本机模式下加载，修改或删除消息将触发重算。
- 数据源：`local`（本机 API）/ `remote`（静态 JSON）。remote 依次尝试 `<base>/rounds/<round_id>/current`、`<base>/current`（`<base>` 本身以 `.json` 结尾则直接用）。

## 开团准备和系统设置

- 在「开团准备」中创建、检查或切换轮次，编辑商品和阶段时间窗。手机上按款式分组编辑。接入、成员和展示配置在「系统设置」中。
- `GET /api/config` 载入 → 编辑 → `PUT /api/config`（带 `revision`）；HTTP 409 显示冲突提示，需「重新载入」后再编辑。
- 「从磁盘重载」= `POST /api/config/reload`。
- 商品编辑器：items / variants 增删改（`item_id/name/kind/aliases`，variant `variant_id/name/capacity/aliases`）。
- 时段窗口：`datetime-local` ↔ `priority_window.start_ms/end_ms`（按本地时区填写，结束时刻不包含在内）。
- 「拉取群成员」= `POST /api/members/refresh`，再 `GET /api/members` 渲染；昵称按 POLICY §2 去括号备注展示。

## 模拟器

- 身份来自 `GET /api/members`，也可选择「＋ 新建占位身份」。
- 时间偏移 `±DD HH MM SS` 只改变本条 OneBot 消息的 `time` 字段。
- 点击发送或按 `Ctrl/Cmd+Enter`，页面通过 WebSocket 把消息送到 Gateway，随后轮询处理结果和排位。
- 「重置模拟会话」调用 `POST /api/sim/reset`，会清空所连接服务的实时排位。请在独立演示实例操作。

## 复盘（`replay.html`，路由 `/replay`）

- **数据源**：页面默认读取 [replay_view.json](./replay_view.json)，失败时回退到内嵌示例。可用「载入 JSON」打开同格式的文件，至少需要 `items` 和 `steps` 两个数组。
- **差异高亮**：重放页调用 `createBoardRenderer(host, { persistent: true })` 让高亮保持到下一步。`changed-move` 标出自动前移（↷）或规则重算（↻），对应样式见 `display.css`。
- **视图**：表格（累积排位 + 本步差异）、列视图（列=消息，行=商品/变体）、Mermaid（由 `shell.js` 在本地绘制商品、变体和用户的关系）。
- **交互**：首/上/播放/下/末 + `←/→/空格/Home/End`；点单元格反查「最后一次修改该格」的步并聚焦；点消息/列头跳到该步；底部 who-whats 可折叠；存在 `expected` 时显示 PASS/FAIL 核对条。
