# 本地 API 桥（server/）

新界面（`frontend/`）和现有处理流程（`core/`）之间的中间层。
一句话：网页只会"点按钮"，真正干活的是 Python；这个服务负责把点击翻译成 Python 能听懂的命令，再把进度和文件端回去。

**它不实现任何业务逻辑**：不处理视频、不翻译、不配音，只调用 `core/` 里已有的函数，读写已有的 `output/`、`history/`、`config.yaml`。

## 启动

先按[根目录 README](../README.md)配置 FFmpeg 7 共享库，并执行
`uv run --no-project --python 3.13 setup_env.py` 创建项目环境。
`requirements.txt` 已明确声明 FastAPI、Uvicorn、python-multipart 和 Pydantic。
已有环境使用 `.venv\Scripts\python.exe installer.py --yes` 同步，
再运行 `.venv\Scripts\python.exe installer.py --check`。

```powershell
# 项目根目录
.venv\Scripts\python.exe server\serve.py     # http://127.0.0.1:8000
```

macOS / Linux 使用 `.venv/bin/python server/serve.py`。
前端另开一个终端，先进入 `frontend`，首次执行 `npm ci`，再执行 `npm run dev`。
需安装 Node.js（推荐 24，兼容范围 `^20.19.0 || >=22.12.0`）和 npm。
打开 **http://localhost:5180**，`/api` 自动代理到 8000。两个终端都需保持运行，
停止时分别按 `Ctrl+C`。不要同时从新旧界面运行处理任务。

首次启动会后台预加载处理引擎（torch/whisperx），可能要几十秒甚至更久。
检查 `http://127.0.0.1:8000/api/health` 及
`http://localhost:5180/api/health`，两者应返回 `ok: true`，用来确认后端和代理连接。
`warm` 表示预加载结束；当前实现会忽略预加载异常，所以 `warm: true` 不能证明
处理依赖全部可用。环境检查和真实素材验收方式见根目录 README。

## 接口

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/health` | 存活与预热状态 |
| GET | `/api/config` | 读取界面需要的配置项（Key 已脱敏） |
| PATCH | `/api/config` | 修改白名单内的配置项，写回 `config.yaml` |
| GET | `/api/media` | 当前媒体、纯音频标记、官方 SRT 状态 |
| POST | `/api/media/upload` | 上传本地媒体（multipart） |
| POST | `/api/media/url` | 按链接下载（yt-dlp） |
| DELETE | `/api/media` | 清空 output/ 并复位输入 |
| POST | `/api/media/source-srt` | 上传官方 SRT（跳过 Whisper） |
| DELETE | `/api/media/source-srt` | 移除官方 SRT |
| GET | `/api/tasks` | 字幕段与配音段的任务状态 |
| GET | `/api/tasks/stream` | SSE 进度推送（每秒；无变化只发心跳） |
| GET | `/api/tasks/{kind}/status` | 单段状态 |
| POST | `/api/tasks/{kind}/start` | 开始（`kind` = text / audio） |
| POST | `/api/tasks/{kind}/{action}` | pause / resume / stop / reset |
| GET | `/api/downloads` | 可下载产物（SRT、ZIP、视频、音频） |
| GET | `/api/downloads/{name}` | 下载单个产物 |
| POST | `/api/downloads/zip` | 打包选中的字幕 |
| POST | `/api/archive` | 归档到 `history/` |
| POST | `/api/dubbing/delete` | 删除配音文件（与原界面一致） |

## 设计约束

1. 任务就绪状态、步骤数量与文案全部来自后端（`steps.py` 复刻 `st.py` 的步骤定义），前端不写死。
2. 一个进程内每个 kind 只有一个 `TaskRunner`，与 Streamlit 按 session 保存的行为不同，但同样只允许一个任务运行。
3. 进度是"第几步 / 共几步"，不是真实百分比——和现有界面口径一致。
4. `core/` 的导入是懒加载 + 后台预热，避免启动时阻塞端口。

## 配置接口的两个约定

1. **密钥不出后端**。`GET /api/config` 只返回 `secrets` 里每个密钥的 `{set, masked}`，
   值是打码的（如 `sk-f52…dfd2`），浏览器永远拿不到明文；`api_key: 'YOUR_API_KEY'`
   这类模板占位符算"未设置"。
2. **只能写白名单**。`WRITE_KEYS` 之外的键、以及非标量值都会被 400 拒绝，避免前端某次
   误传把 `config.yaml` 的结构改坏。读写都走 `core/utils/config_utils.py`，所以和
   Streamlit 侧栏改的是同一份文件、同一套语义（例如改 `whisper.language` 会同步
   `detected_language`）。
   `GET` 用 `load_keys()` 一次解析读完全部键（30 个键逐个 `load_key` 要 1.8 秒，
   一次解析约 60 毫秒）。

## 自测

```powershell
.venv\Scripts\python.exe server\smoke_api.py
```

只走便宜路径（上传静音 WAV、解析 SRT、校验 409/400 分支），不会真的跑 Whisper 或配音，结束后自动清理。
