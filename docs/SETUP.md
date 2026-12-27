# Windows 安装与使用

在仓库根目录打开 PowerShell。主程序由 Rust 编译，直接提供网页和 API。运行时无需 PostgreSQL、Node.js 或 Python。

## 编译主程序

安装 [Rust](https://rust-lang.org/tools/install/) 的 Windows x64 MSVC 工具链。在 Visual Studio Installer 中选择「使用 C++ 的桌面开发」，确认包含 MSVC x64/x86 构建工具和 Windows 10 或 11 SDK。安装后重新打开终端。

```powershell
rustc --version
cargo --version
cargo build --locked
```

如果找不到 `cargo`，检查用户的 `.cargo\bin` 是否已加入 PATH。如果编译提示缺少 `link.exe`，在 Visual Studio Installer 中检查上述 C++ 组件。

## 用占位成员试排

模拟器和 QQ 接入共用同一套排位状态。下面的命令会在 `target` 下新建独立目录，只监听本机，关闭 LLM 和群回复。无需启动 NapCat。请在新终端中运行，保持 HTTP 端口 21081 和 WS 端口 19801 空闲。

```powershell
$demoDir = Join-Path (Get-Location) ('target/demo-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $demoDir | Out-Null
$demo = Get-Content -Raw -Encoding UTF8 config.example.json | ConvertFrom-Json
$demo.gateway.bind = '127.0.0.1:19801'
$demo.gateway.reply_enabled = $false
$demo.gateway.allowed_actions = @()
$demo.llm.enabled = $false
$demo.round.priority_window = $null
$demo.members.cache_path = Join-Path $demoDir 'members.json'
$env:PAIGU_CONFIG_PATH = Join-Path $demoDir 'app.json'
$env:PAIGU_ROUNDS_DIR = Join-Path $demoDir 'rounds'
$env:PAIGU_MESSAGES_DIR = Join-Path $demoDir 'messages'
$env:PAIGU_EVENTS_DIR = Join-Path $demoDir 'events'
$env:PAIGU_SNAPSHOT_DIR = Join-Path $demoDir 'snapshots'
$env:PAIGU_MEMBERS_SEED_PATH = Join-Path $demoDir 'members.seed.json'
$env:PAIGU_MEMBERS_EXAMPLE_PATH = Join-Path (Get-Location) 'data/members.example.json'
$env:PAIGU_HTTP_PORT = '21081'
$demoJson = $demo | ConvertTo-Json -Depth 30
[IO.File]::WriteAllText($env:PAIGU_CONFIG_PATH, $demoJson, [Text.UTF8Encoding]::new($false))
cargo run --locked -- run
```

启动成功后，按[网页操作手册](./WEB-GUIDE.md)完成图文练习。只想检查连接时，按以下步骤操作。

1. 打开[模拟器](http://127.0.0.1:21081/sim?api=http://127.0.0.1:21081&ws=ws://127.0.0.1:19801)，确认 WS 已连接。
2. 选择「成员01」，保持时间偏移为零，发送 `排 通行证 结城理 1`。
3. 等待状态变为 `Applied`，在[排谷现场](http://127.0.0.1:21081/?api=http://127.0.0.1:21081&source=local)查看排位和认领明细。这就是图文练习的第一条消息，无需重复发送。
4. 用 `Ctrl+C` 停止服务。关闭这个终端即可清除本次演示的环境变量。

## 使用自己的轮次

在新终端运行 `cargo run --locked -- run`。首次启动会根据 `config.example.json` 生成 `config/app.json`。在 [管理入口](http://127.0.0.1:21081/admin) 打开轮次或设置页。

| 页面 | 操作 |
|---|---|
| `/settings` | 设置白名单、成员拉取群号、成员 CN 和 LLM，按本机文件路径导入或导出快照 |
| `/round` | 创建或复制轮次，填写群号、商品、变体价格、别名和时间窗，检查后激活 |
| `/` | 查看实时排位、消息流和个人认领明细 |
| `/settlement` | 设置折扣和特典，比较下单方案，拖拽调整排包并试算 |
| `/replay` | 步进查看示例，或载入 [回放格式](../web/replay_view.json) 的 JSON 文件 |

同机 NapCat 可将 OneBot 反向 WS 指向 `ws://127.0.0.1:9801`。保持 `reply_enabled=false`。使用 LLM 时，在启动进程前设置 `llm.api_key_env` 指定的环境变量（默认 `DEEPSEEK_API_KEY`）。程序不会自动读取 `.env`。

实时排位只保存在内存中。重启后要续排，请在接收新消息前到「开团准备」找到原轮次，选择「清空并重放」，并核对结果。`continue` 只保留当前内存状态。切换或停止前建议先导出快照。长期运行见 [部署说明](../deploy/readme.md)。

## 测试

在新终端中先隔离测试数据，再运行 Rust 单测。离线模拟会把报告写入测试目录，保留原始语料。

```powershell
$testDir = Join-Path (Get-Location) ('target/check-' + [guid]::NewGuid().ToString('N'))
$env:PAIGU_ROUNDS_DIR = Join-Path $testDir 'rounds'
$env:PAIGU_MESSAGES_DIR = Join-Path $testDir 'messages'
$env:PAIGU_EVENTS_DIR = Join-Path $testDir 'events'
$env:PAIGU_SNAPSHOT_DIR = Join-Path $testDir 'snapshots'
cargo test --locked
cargo run --locked -- simulate --round-config simulation-corpus/agent-a-normal/round_config.json --queue simulation-corpus/agent-a-normal/queue.jsonl --out "$testDir/normal"
```

浏览器测试建议使用 Node.js 24，模拟脚本需要全局 `WebSocket`。在同一个测试终端继续执行。项目内的浏览器安装路径由 `PLAYWRIGHT_BROWSERS_PATH` 指定，每次新开测试终端都要设置它。

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.venv/playwright-browsers'
# 首次安装或锁文件变化后执行这两行
npm.cmd ci
& .\node_modules\.bin\playwright.cmd install chromium
npm.cmd run test:e2e
npm.cmd run privacy
```

## Excel 回归工具（可选）

建议使用 Python 3.11。已有 `.venv` 时跳过第一行。IDE 可直接选择 `.venv\Scripts\python.exe`。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pip check
```

[依赖清单](../requirements.txt)固定了 openpyxl 和 et-xmlfile 的版本。原始 Excel 不随仓库分发。[Excel 回归脚本](../simulation-corpus/real-xlsx/README.md)会在脚本所在的语料目录生成文件，请在临时副本中运行。

1. 将两份原始工作簿放到副本根目录，运行 `parse_xlsx.py` 提取认购记录。
2. 在副本根目录执行 `cargo build --locked`，再运行 `build_fixtures.py` 调用调试版程序逐格比对。
3. 需要逐步查看时，运行 `build_replay_view.py`，在 `/replay` 选择「载入 JSON」打开生成的 `viewer/replay_view.json`。
