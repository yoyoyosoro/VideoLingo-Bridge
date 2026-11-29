# VideoLingo Bridge

连接官方字幕、翻译风格与多种 AI 模型的 VideoLingo 增强版。

本仓库是基于 [Huanshere/VideoLingo](https://github.com/Huanshere/VideoLingo) 的个人自定义版，日常使用 **`custom` 分支**。原项目说明保留在下方；自定义版的使用方法和更新摘要以本节为准。

## 自定义功能

- **官方 SRT 翻译**：上传视频和官方 SRT，跳过 ASR，保留原字幕编号、时间轴、顺序和原文，生成译文及双语字幕。由于不运行 ASR，请明确选择源语言。
- **视频背景 / 翻译风格**：处理前输入背景、术语和语气要求，传入摘要与翻译；任务开始后固定本次输入。
- **灵活下载**：选择原文、译文、原文 + 译文、译文 + 原文。单选直接下载 SRT，多选下载 ZIP，空选禁用；选择保存在本机，文件名保留原始视频名称。
- **多种 LLM 接入**：支持 OpenAI Compatible、Claude Messages API，以及 CC Switch 的 Claude Code 本地路由。Direct API 按模型家族提供推理选项，涵盖 GPT、Claude、DeepSeek、Gemini、MiMo；具体可用性取决于所选协议和上游支持。
- **独立路由配置与缓存**：CC Switch 模型、推理档位与 Direct API 分开保存；本地答案缓存区分模型、协议、推理档位、Provider 和映射。路由状态不明、自动 failover 或请求期间切换时，不复用不确定的缓存。

## 交给 Agent 安装

将仓库链接和下面这段话交给能在电脑上执行命令的 Agent：

> 请将 https://github.com/yoyoyosoro/VideoLingo-Bridge 的 custom 分支下载到我的电脑，先阅读 README 的环境要求和启动步骤，再完成安装并启动新界面。检查系统、FFmpeg 共享库、Python 依赖和 Node.js 版本，使用项目自己的 .venv。保留已有配置和任务，不覆盖现有目录，不关闭无关进程。检查后端、前端页面和 API 代理是否可访问，最后告诉我安装目录、打开网址、下次启动和停止方法。需要 API 密钥时让我在本机界面填写；未得到同意不要发起收费测试。遇到安装失败，保留错误信息并说明具体卡点，不把页面打开当成视频处理已经验收。

仓库默认分支是 `custom`；仍建议在下载命令中明确指定。源码 ZIP 也可从[这里下载](https://github.com/yoyoyosoro/VideoLingo-Bridge/archive/refs/heads/custom.zip)。ZIP 不是免安装包，不包含本机环境、模型、真实 API 配置或运行产物。

## 环境要求

| 项目 | 要求 |
| --- | --- |
| 系统 | Windows 为本自定义版主要使用环境；macOS / Linux 有安装入口，新界面尚未在这两种系统上完整实测。 |
| Git、uv | 先安装 [Git](https://git-scm.com/downloads) 和 [uv](https://docs.astral.sh/uv/getting-started/installation/)。uv 可独立安装，不需要预装 Python。 |
| Python | 新环境由 uv 下载 Python 3.13；已有应用环境支持 3.10–3.13，不支持 3.14。 |
| FFmpeg | 使用 **FFmpeg 7 共享库版（shared）**，将包含 ffmpeg、ffprobe 和共享库的 `bin` 目录放在 PATH 前面。只有命令行程序或只有 FFmpeg 8/9 不够；详见[已验证的 Windows 构建及 GPU 运行库说明](docs/pages/docs/start.zh-CN.md#ffmpeg-runtime)。仓库不附带 `runtime/` 中的本机文件。 |
| Node.js | **只有新界面需要**。推荐 Node.js 24；Vite 7 要求 Node.js 20.19.x 或更新的 20.x，或 22.12 及以上版本。npm 随 Node.js 提供。 |
| 显卡 | NVIDIA 可加速本地识别；没有 NVIDIA 时安装器选择 CPU 包。本地 GPU 识别还需要 CUDA 12 cuBLAS、cuDNN 9；安装器不会替你安装系统 CUDA Toolkit。详见 [GPU 要求](docs/pages/docs/start.zh-CN.md#gpu-runtime)。 |
| 网络与服务 | 安装需下载依赖，首次识别可能下载模型；翻译需配置自己的 API 地址、密钥和模型，CC Switch 为可选接入。配音所需服务另行配置。 |

重开终端后检查 `git --version`、`uv --version`、`ffmpeg -version`、`ffprobe -version`；新界面另检查 `node --version`、`npm --version`。依赖、模型和缓存会占用额外磁盘空间，大小取决于 CPU / GPU 包和所选模型。

## 下载与安装

在希望保存项目的位置打开终端，执行：

```bash
git clone --branch custom --single-branch https://github.com/yoyoyosoro/VideoLingo-Bridge.git
cd VideoLingo-Bridge
uv run --no-project --python 3.13 setup_env.py
```

`setup_env.py` 创建项目内的 `.venv`，并通过 `installer.py` 安装应用和本地 API 桥的依赖。不要只运行 `pip install -r requirements.txt` 代替完整安装，安装器还会处理匹配的 Torch 包和语言资源。已有同名目录时先核对内容，不要覆盖。下载 ZIP 时，解压后在包含 `setup_env.py` 的目录执行最后一条命令。

## 启动新界面（两个终端）

新界面仍在迁移中，已接入真实处理流程。两个服务都要保持运行；双击现有 BAT 文件启动的是旧界面。新旧界面共用配置和输出目录，请勿同时处理任务。

终端 1：在项目根目录启动后端。

```powershell
# Windows
.venv\Scripts\python.exe server\serve.py
```

```bash
# macOS / Linux
.venv/bin/python server/serve.py
```

终端 2：安装前端依赖并启动页面。

```bash
cd frontend
npm ci
npm run dev
```

打开 **http://localhost:5180**，在右上角设置里配置自己的 API。首次需等待后端加载。前端可能只监听 IPv6 的 localhost，因此优先使用此地址，不要直接换成 `127.0.0.1:5180`。5180 或 8000 被占用时先确认占用者，避免误关其他任务。

下次启动只需运行两个终端中的启动命令，不必重复 `npm ci`；依赖清单变更后才重新安装。停止时分别在两个终端按 `Ctrl+C`。`npm run build` 仅构建前端文件，不会启动后端；本仓库尚未提供新界面的双击启动或打包安装入口。

新界面尚未覆盖旧侧栏的全部设置，例如推理强度、提示缓存及刷新模型列表。需要这些完整设置时使用旧界面。Claude 皮肤的顶部高亮和深浅色切换仍待用户验收，Apple 皮肤暂停打磨；详情见[新界面说明](frontend/README.md)和[交接文档](docs/handoff-ui-migration.md)。

## 启动旧界面（Streamlit）

```powershell
# Windows，在项目根目录运行
.venv\Scripts\python.exe -m streamlit run st.py
```

```bash
# macOS / Linux
.venv/bin/python -m streamlit run st.py
```

打开 **http://localhost:8501**。Windows 也可双击 `OneKeyStart.bat`（优先共享环境）或 `OneKeyStart_uv.bat`（优先项目环境）；上面的完整路径命令能明确使用当前项目的 `.venv`。

## 怎么判断安装成功

1. **环境检查**：在项目根目录运行 `.venv\Scripts\python.exe installer.py --check`；macOS / Linux 使用 `.venv/bin/python installer.py --check`。应正常退出且无 ERROR；警告需按所用功能判断。更新依赖后若提示安装记录过期，在同一环境执行 `installer.py --yes`，再检查。该检查会核对依赖、语言资源、FFmpeg 和 TorchCodec 等，不发起付费翻译。`OneKeyStart_uv.bat --check-only` 仅检查 Python / Streamlit，不能替代此检查。
2. **新界面连接**：后端启动后，确认 `http://127.0.0.1:8000/api/health` 返回 `ok: true`；前端启动后，确认页面可打开，并且 `http://localhost:5180/api/health` 也返回 JSON。后一个地址用来核对前端到后端的代理。`warm: true` 仅表示预加载结束，加载异常可能被忽略，不代表全部处理组件可用。旧界面则检查 8501 页面。
3. **实际使用**：填写自己的服务配置后，用一段短素材验证字幕生成和下载；有官方 SRT 时同时上传并明确源语言。官方 SRT 模式跳过语音识别，因此它成功也不代表 WhisperX 已验证。API 检查和真实翻译可能收费，需先取得使用者同意；没有密钥时说明“环境 / 页面已就绪，真实翻译待验证”。

遇到 `ffmpeg` / DLL 错误，先检查共享库版本和当前终端的 PATH，再运行环境检查；下载依赖或模型失败时保留具体报错，按[网络说明](docs/download-network.md)排查。不要通过清空任务、覆盖配置或反复重装全部环境来代替定位问题。

## API 与 CC Switch

**使用 CC Switch：** 在其 Claude Code 页面启用 Local Routing，管理 Provider、真实 Key 和模型映射。在 VideoLingo 选择 CC Switch，默认入口为 `http://127.0.0.1:15721`，模型菜单显示当前实际路由 Provider 配置的模型名称，相同模型只显示一次；内部仍使用对应逻辑角色转发。切换 Provider 或修改映射后，点击“刷新模型”。无法读取配置时会提示并暂时显示逻辑角色。VideoLingo 不调用 Claude Code CLI。

推理档位为自动 / 默认、低、中、高、极高、最大。建议从自动档开始；显式档位表达请求意图，是否生效由 CC Switch 和上游决定。Prompt Cache 开关不保证上游命中或免除输出计费。

## 当前版本与验证范围

截至 2026-11-29，`custom` 已包含新前端、本地 API 桥及其文档；安装清单补齐 API 桥依赖，首页补齐全新电脑安装和两种界面的启动步骤。此说明不代表已在全新电脑上完成安装或完整视频验收。

以下为 2026-10-19 已交付的字幕与模型接入能力：

- 新增 Messages / CC Switch 接入、按模型能力显示的推理设置和中英文界面文案。
- 增加六档 CC Switch 推理选择；独立模型下拉显示当前 Provider 配置的真实模型名，内部继续使用逻辑角色映射。
- 修正 Provider 或模型映射变化后的缓存隔离；记录 usage / stop reason，对截断、拒绝、空响应等明确错误停止无意义重试。
- 纳入此前已提交的 PyAV 兼容、NLTK 数据放入虚拟环境，以及 uv 基础 Python 路径消失或含空格时的环境修复。
- 保留官方 SRT、视频风格、字幕选择和下载命名功能。

**验证边界：** 字幕与路由的既有验收记录包含隔离回归和短字幕请求，不代表新界面的完整视频或多线程长任务验收。既有 CC Switch 4.0.9 验收记录显示，Gemini Native 会省略显式推理档位，特定 GPT 模型的最大档会降为 `xhigh`；这些限制由转换链决定。

分支与后续官方同步见 [CUSTOM_UPDATE.md](CUSTOM_UPDATE.md)。本机配置和个人路由验收报告不上传。

---

<div align="center">

<img src="/docs/logo.png" alt="VideoLingo Logo" height="140">

# Connect the World, Frame by Frame

<a href="https://trendshift.io/repositories/12200" target="_blank"><img src="https://trendshift.io/api/badge/repositories/12200" alt="Huanshere%2FVideoLingo | Trendshift" style="width: 250px; height: 55px;" width="250" height="55"/></a>

[**English**](/README.md)｜[**简体中文**](/translations/README.zh.md)｜[**繁體中文**](/translations/README.zh-TW.md)｜[**日本語**](/translations/README.ja.md)｜[**Español**](/translations/README.es.md)｜[**Русский**](/translations/README.ru.md)｜[**Français**](/translations/README.fr.md)

</div>

## 🌟 Overview ([Try VL Now!](https://videolingo.io))

VideoLingo combines speech recognition, subtitle translation, segmentation and dubbing in a Streamlit interface. It produces subtitle files and optionally subtitled or dubbed videos. Translation quality depends on the source audio, language and chosen models.

Key features:
- 🎥 YouTube video download via yt-dlp

- Word-level speech recognition and alignment with WhisperX

- **📝 NLP and AI-powered subtitle segmentation**

- **📚 Custom + AI-generated terminology for coherent translation**

- Direct translation with optional reflection and natural rewriting

- Subtitle segmentation with configurable length limits

- **🗣️ Dubbing with GPT-SoVITS, Azure, OpenAI, and more**

- 🚀 One-click startup and processing in Streamlit

- 🌍 Multi-language support in Streamlit UI

- 📝 Detailed logging with progress resumption

- 🔍 Model searchbox with API auto-fetch — search and filter from your provider's full model list

- ⏯️ Task control — pause, resume, or stop processing at any step

The workflow combines transcription, translation, subtitle layout and dubbing in one project.

## 🎥 Demo

<table>
<tr>
<td width="33%">

### Dual Subtitles
---
https://github.com/user-attachments/assets/a5c3d8d1-2b29-4ba9-b0d0-25896829d951

</td>
<td width="33%">

### Cosy2 Voice Clone
---
https://github.com/user-attachments/assets/e065fe4c-3694-477f-b4d6-316917df7c0a

</td>
<td width="33%">

### GPT-SoVITS with my voice
---
https://github.com/user-attachments/assets/47d965b2-b4ab-4a0b-9d08-b49a7bf3508c

</td>
</tr>
</table>

### Language Support

**Input Language Support(more to come):**

🇺🇸 English 🤩 | 🇷🇺 Russian 😊 | 🇫🇷 French 🤩 | 🇩🇪 German 🤩 | 🇮🇹 Italian 🤩 | 🇪🇸 Spanish 🤩 | 🇯🇵 Japanese 😐 | 🇨🇳 Chinese* 😊

> *For local Chinese recognition, explicitly select Chinese to use the punctuation-enhanced Belle Whisper model.

Translation languages depend on the selected LLM; dubbing languages depend on the selected TTS method.

## Installation

Meet any problem? Chat with our free online AI agent [**here**](https://share.fastgpt.in/chat/share?shareId=066w11n3r9aq6879r4z0v9rh) to help you.

Install [Git](https://git-scm.com/downloads), [uv](https://docs.astral.sh/uv/getting-started/installation/) and [FFmpeg](https://ffmpeg.org/download.html) first. Reopen your terminal after installation and check `git --version`, `uv --version` and `ffmpeg -version`.

For NVIDIA acceleration, install a driver compatible with your GPU. The host installer selects PyTorch `cu128` when `nvidia-smi` reports CUDA >=12.8, otherwise `cu126`; without NVIDIA it selects CPU packages. This selects Python packages, not a system CUDA Toolkit. Local WhisperX GPU recognition also needs CUDA 12 cuBLAS and cuDNN 9 libraries available to the process; see [GPU prerequisites](docs/pages/docs/start.en-US.md#gpu-runtime).

> **Note:** FFmpeg is required. Please install it via package managers:
> - Windows: choose a **shared-library build** from the Windows builds linked on the [FFmpeg download page](https://ffmpeg.org/download.html), then add its `bin` directory to PATH.
> - macOS: ```brew install ffmpeg``` (via [Homebrew](https://brew.sh/))
> - Linux: ```sudo apt install ffmpeg``` (Debian/Ubuntu)

### Install with uv

uv downloads Python 3.13 and creates an isolated `.venv`. No preinstalled Python is needed for the command below. The application supports Python 3.10–3.13. Use **FFmpeg 7 shared libraries** for the pinned TorchCodec 0.7; FFmpeg 8/9 alone is not compatible. See the [verified Windows build](docs/pages/docs/start.en-US.md#ffmpeg-runtime).

1. Clone the repository

```bash
git clone --branch custom --single-branch https://github.com/yoyoyosoro/VideoLingo-Bridge.git
cd VideoLingo-Bridge
```

2. Create the environment and install dependencies

```bash
uv run --no-project --python 3.13 setup_env.py
```

3. Start the application

```bash
.venv\Scripts\streamlit run st.py        # Windows
.venv/bin/streamlit run st.py            # macOS / Linux
```

Or double-click `OneKeyStart.bat` on Windows. It prefers `~/.venvs/videolingo` when present, then the project `.venv`. Open `http://localhost:8501` and enter your API URL, key and model in the sidebar.

### Docker
For a Linux NVIDIA container deployment, install Docker, a compatible GPU driver and the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html). The image uses the same Python 3.13 setup and application dependencies, with CUDA 12.8.1/cu128 by default. See [Docker docs](/docs/pages/docs/docker.en-US.md) for the matched CUDA 12.6 alternative and persistence settings.

```bash
docker build -t videolingo .
docker run -d -p 8501:8501 --gpus all videolingo
```

## APIs
VideoLingo supports OpenAI-Like API format and various TTS interfaces:
- LLM: choose an OpenAI-compatible Chat Completions provider and model that can return the structured JSON required by the workflow. [OpenLux](https://www.openlux.ai/register?aff=wKYu) is recommended; set the API URL to `https://api.openlux.ai/v1`. Prefer GPT-6 Luna with model ID `gpt-6-luna` for best value, GPT-6 Sol with `gpt-6-sol` for better quality, or Claude Opus 5.5 with `claude-opus-5-5` for best quality. OpenLux relay rates are in the install docs. Configure the API URL, key and model in the sidebar.
- Speech recognition: run WhisperX locally or use the ElevenLabs API.
- TTS: Azure, OpenAI, Fish TTS, SiliconFlow Fish/CosyVoice2, GPT-SoVITS, Edge TTS, F5-TTS and a custom adapter in `core/tts_backend/custom_tts.py`.

For detailed installation, API configuration, and batch mode instructions, please refer to the documentation: [English](/docs/pages/docs/start.en-US.md) | [中文](/docs/pages/docs/start.zh-CN.md)

## Current Limitations

1. Background noise and language-specific alignment models affect recognition and word timestamps. Vocal separation may help. Numbers and symbols may lack reliable word timings; inspect the resulting subtitles.

2. LLM output must satisfy the workflow's JSON structure. For failures, inspect `output/gpt_log/error.json`. Existing successful response caches and completed outputs can be reused on retry; changing the model alone does not regenerate every completed stage. Do not delete all output as the first troubleshooting step.

3. Dubbing quality and timing depend on translation, the TTS service and speech rate. Speed adjustment does not guarantee natural delivery or perfect synchronization.

4. Local WhisperX uses one recognition/alignment language per segment. Mixed-language speech is not guaranteed to retain accurate text and timing in every language.

5. The dubbing workflow does not automatically assign a separate voice to each speaker.

## 📄 License

This project is licensed under the Apache 2.0 License. Special thanks to the following open source projects for their contributions:

[whisperX](https://github.com/m-bain/whisperX), [yt-dlp](https://github.com/yt-dlp/yt-dlp), [json_repair](https://github.com/mangiucugna/json_repair), [BELLE](https://github.com/LianjiaTech/BELLE)

## 📬 Contact Me

- Submit [Issues](https://github.com/Huanshere/VideoLingo/issues) or [Pull Requests](https://github.com/Huanshere/VideoLingo/pulls) on GitHub
- DM me on Twitter: [@Huanshere](https://twitter.com/Huanshere)
- Email me at: team@videolingo.io

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Huanshere/VideoLingo&type=Timeline)](https://star-history.com/#Huanshere/VideoLingo&Timeline)

---

<p align="center">If you find VideoLingo helpful, please give me a ⭐️!</p>
