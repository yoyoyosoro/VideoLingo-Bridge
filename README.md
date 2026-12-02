# VideoLingo Bridge

基于 [Huanshere/VideoLingo](https://github.com/Huanshere/VideoLingo) 的个人增强版（默认分支：`custom`），在原版语音识别、字幕翻译与配音基础上增加了：

- **官方 SRT 翻译**：上传视频 + 官方 SRT，跳过语音识别，保留原时间轴和编号直接翻译并生成双语字幕。
- **视频背景与翻译风格**：处理前填写背景、术语和语气要求，自动注入摘要与翻译流程。
- **灵活导出**：自由勾选原文、译文、双语字幕；单选导出 SRT，多选自动打包 ZIP，保留原视频文件名。
- **多模型接入**：支持 OpenAI Compatible、Claude Messages API，以及 CC Switch 本地路由。
- **新版 Web 界面**：前后端分离的现代界面（同时保留原版 Streamlit 界面）。

---

## 给 AI Agent 的快速指引

如果你是 AI Agent，用户把本仓库交给你安装和启动，请直接按下方步骤执行：

1. 检查前置环境：`git`、`uv`、`ffmpeg`（需 **7.x shared 共享库版**）、`node`（20.19+ 或 22.12+）。
2. 克隆 `custom` 分支并用 `uv run --no-project --python 3.13 setup_env.py` 创建项目 `.venv` 并安装依赖。
3. 运行 `.venv` 内的 `installer.py --check`，确认无 `ERROR`。
4. 启动后端（`server/serve.py`，端口 `8000`）与前端（`frontend` 下 `npm ci && npm run dev`，端口 `5180`）。
5. 访问 `http://127.0.0.1:8000/api/health` 和 `http://localhost:5180/api/health`，确认均返回正常 JSON。
6. 向用户返回：**安装目录、访问地址 `http://localhost:5180`、以及后续启动/停止命令**。不要替用户填写或测试付费 API Key，留给用户在页面右上角设置中填写。

---

## 1. 环境准备

| 工具 | 要求 |
| --- | --- |
| **Git & uv** | 安装 [Git](https://git-scm.com/downloads) 和 [uv](https://docs.astral.sh/uv/getting-started/installation/)（不需要提前安装 Python，`uv` 会自动下载 Python 3.13）。 |
| **FFmpeg** | 必须使用 **FFmpeg 7 共享库版（shared）**，并将含 `ffmpeg`、`ffprobe` 和共享库的 `bin` 目录加入 `PATH`（FFmpeg 8/9 或非 shared 版会导致 TorchCodec 报错）。Windows 参考：[FFmpeg 配置说明](docs/pages/docs/start.zh-CN.md#ffmpeg-runtime)。 |
| **Node.js** | 仅新版界面需要：Node.js `20.19+` 或 `22.12+`（推荐 24）。 |
| **NVIDIA GPU（可选）** | 有 NVIDIA 显卡时安装器会自动选择 CUDA 版 PyTorch，无显卡则自动安装 CPU 版。本地 GPU 识别需系统具备 CUDA 12 cuBLAS 与 cuDNN 9，参考 [GPU 说明](docs/pages/docs/start.zh-CN.md#gpu-runtime)。 |

安装完前置工具后，重开终端确认命令可用：

```bash
git --version
uv --version
ffmpeg -version
node --version
```

---

## 2. 下载与安装

在目标目录执行：

```bash
git clone --branch custom --single-branch https://github.com/yoyoyosoro/VideoLingo-Bridge.git
cd VideoLingo-Bridge
uv run --no-project --python 3.13 setup_env.py
```

> 说明：`setup_env.py` 会自动创建项目内 `.venv`、安装匹配显卡的 PyTorch、依赖包及语言资源。不要用 `pip install -r requirements.txt` 替代。

安装完成后运行环境自检（不消耗 API）：

```powershell
# Windows
.venv\Scripts\python.exe installer.py --check
```

```bash
# macOS / Linux
.venv/bin/python installer.py --check
```

退出无 `ERROR` 即表示 Python 环境就绪。若拉取更新后提示依赖变更，执行 `installer.py --yes` 同步。

---

## 3. 启动服务

### 方式 A：新版界面（推荐，需开两个终端）

**终端 1 — 启动后端（项目根目录）：**

```powershell
# Windows
.venv\Scripts\python.exe server\serve.py
```

```bash
# macOS / Linux
.venv/bin/python server/serve.py
```

**终端 2 — 启动前端：**

```bash
cd frontend
npm ci        # 仅首次或依赖更新时需要
npm run dev
```

打开浏览器访问：**http://localhost:5180**（请使用 `localhost` 而非 `127.0.0.1`），在右上角设置中填入你的 API 地址、Key 和模型即可使用。

- **健康检查**：`http://127.0.0.1:8000/api/health`（后端）与 `http://localhost:5180/api/health`（前端代理）均返回 JSON 即正常。
- **停止服务**：在两个终端中分别按 `Ctrl+C`。

### 方式 B：原版界面（Streamlit）

如需使用旧侧栏中的全部高级选项（如推理强度、提示缓存开关、刷新模型列表等），可启动旧界面：

```powershell
# Windows（项目根目录，也可直接双击 OneKeyStart_uv.bat）
.venv\Scripts\python.exe -m streamlit run st.py
```

```bash
# macOS / Linux
.venv/bin/python -m streamlit run st.py
```

打开浏览器访问：**http://localhost:8501**。

> 注意：新旧界面共用配置和输出目录，请勿同时运行处理任务。

---

## 4. API 与 CC Switch 配置

- **Direct API**：在界面设置中填写 OpenAI Compatible 或 Claude Messages API 的地址、密钥与模型名称。
- **CC Switch**：在 CC Switch 的 Claude Code 页面开启 Local Routing，在 VideoLingo 中选择 CC Switch（默认地址 `http://127.0.0.1:15721`），点击“刷新模型”即可读取当前 Provider 映射的模型。

---

## 5. 常见问题

- **FFmpeg / DLL / TorchCodec 报错**：确认安装的是 **FFmpeg 7 shared** 版本，且其 `bin` 目录位于 `PATH` 靠前位置，重开终端后再跑 `installer.py --check`。
- **依赖或模型下载失败**：查看 [网络与下载说明](docs/download-network.md)。
- **端口被占用**：后端默认 `8000`，前端默认 `5180`，旧界面默认 `8501`，请先释放对应端口。
- **更新记录与分支说明**：见 [CUSTOM_UPDATE.md](CUSTOM_UPDATE.md) 与 [新界面说明](frontend/README.md)。

---

## 上游项目与开源协议

本项目基于 [Huanshere/VideoLingo](https://github.com/Huanshere/VideoLingo) 二次开发，遵循 [Apache 2.0](LICENSE) 协议。详细原版文档见 [中文文档](docs/pages/docs/start.zh-CN.md) / [English Docs](docs/pages/docs/start.en-US.md)。
