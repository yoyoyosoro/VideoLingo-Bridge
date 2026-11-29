# VideoLingo 前端（迁移中）

React + TypeScript + Vite 的新前端，通过 `server/` 的本地 API 调用现有处理流程。
Streamlit 旧界面仍然可用，两者共用同一套处理流程、配置和输出文件。

## 安装前准备

先按[根目录 README](../README.md)安装 Git、uv、FFmpeg 7 共享库及项目 Python 环境。
`setup_env.py` 也会安装后端需要的 FastAPI、Uvicorn、python-multipart 和 Pydantic，
不需要另外寻找后端依赖清单。已有环境在项目根目录运行
`.venv\Scripts\python.exe installer.py --yes` 同步依赖。

前端另需 Node.js 和 npm。推荐 Node.js 24；最低版本范围为 `^20.19.0 || >=22.12.0`，
与 Vite 7 一致。先检查 `node --version` 和 `npm --version`。

## 运行（两个终端）

```powershell
# 终端 1：后端桥（项目根目录）
.venv\Scripts\python.exe server\serve.py      # http://127.0.0.1:8000

# 终端 2：前端
cd frontend
npm ci                                         # 首次安装或依赖更新后执行
npm run dev                                    # http://localhost:5180
```

macOS / Linux 的后端命令为 `.venv/bin/python server/serve.py`，在项目根目录运行。
两个终端都要保持打开，停止时分别按 `Ctrl+C`。下次使用直接执行两个启动命令。
新旧界面共用配置和输出目录，不要同时处理任务。

Vite 可能只监听 IPv6 的 localhost，优先打开 **http://localhost:5180**。
后端 `http://127.0.0.1:8000/api/health` 和经前端代理的
`http://localhost:5180/api/health` 都应返回 `ok: true`。`warm: true` 不是完整处理验收；
还需按根目录 README 完成环境检查，并在使用者同意后验证一段真实素材。

`npm run build` 做类型检查并产出 `dist/`，不会启动 Python 后端。尚无新界面的
双击启动或打包安装入口；现有 BAT 文件仍启动 Streamlit 旧界面。

## 调试参数

| 参数 | 作用 |
| --- | --- |
| `?theme=light` / `?theme=dark` | 直接以指定主题打开，绕过 localStorage |
| `?live=0` | 用 1.5 秒轮询代替 SSE（浏览器不支持 EventSource 时也会自动降级） |

## 已实现（对应 `docs/claude-skin-spec.md`）

- Claude 皮肤：24 个颜色 token + `color-mix` 派生 token，深色默认，`html[data-vl-theme]` 切换。
- 主题持久化：`localStorage["videolingo-theme"]`，无记录时深色；多标签同步；view-transition 圆形揭示。
- 壳层：极光背景、1040px 主容器、顶部卡片栏（吸顶、与下方模块同宽同圆角，滚动时浮起）。
- 真实链路：上传媒体 / 链接下载 → 开始字幕 → SSE 进度 → 暂停/继续/停止 → 下载 / 打包 ZIP / 归档；官方 SRT 上传与移除；纯音频与官方 SRT 的配音锁定。
- 播放器：源视频/音频、压制成片、配音成片都可直接播放（支持拖动进度条）。
- 上传显示百分比进度；服务预热提示、接口错误提示、中英文切换。
- 设置抽屉（右上角滑杆图标）：LLM / 字幕 / 配音三组，直接读写 `config.yaml`。
  - 选了 CC Switch 就隐去 API Key，换成 CC Switch 地址和逻辑模型；选了 ElevenLabs 才出现它的 Key。
  - 下拉、开关改了立刻保存；文本框离开输入框才保存（免得每敲一个字都写盘）。
  - 密钥只回传“已设置 + 打码后的样子”，浏览器永远拿不到明文；输入框留空表示不改动，另有“清除”。
- 字幕多选下载：四个字幕文件用 pills 多选，选一个直接下 SRT，多个打包 ZIP，选择写回
  `config.yaml` 的 `subtitle_download_selection`（和 Streamlit 侧栏共用）。
- “检查 API 是否可用”：真的向模型发一句测试请求，返回可用/失败原因。
- Apple 皮肤（Cupertino Glass）：`[data-skin="apple"]` 完全隔离，4 套矢量壁纸、玻璃卡片、
  苹果色板与弹簧曲线；抽屉里切换皮肤和壁纸，`?skin=apple` 可直接打开。
  细节与和设计稿的差异见 `docs/apple-skin-notes.md`。

## 还没做

- Claude 皮肤的卡片顶部高亮和深浅色圆形切换仍待用户验收，不标记为已解决。
- 设置抽屉尚未覆盖旧侧栏全部选项，包括推理强度、提示缓存和刷新模型列表。
  需要完整设置时使用旧界面；具体状态见[交接文档](../docs/handoff-ui-migration.md)。

- 与现有 Streamlit 界面逐屏像素对比。
- 设计稿里的 Hero 横幅、双语字幕只读表格、声波均衡器、已归档面板、敲击音效（前三项属于
  新增功能，按“只改 UI”的约定没有做，见 `docs/apple-skin-notes.md`）。

## 目录

```
src/
  main.tsx            入口，挂载 Provider 与样式
  App.tsx             三段式页面、真实状态与交互
  api.ts              后端接口客户端 + SSE 订阅
  settings.ts         设置抽屉的字段声明（按协议/运行方式/TTS 方法动态生成）
  skin.tsx            皮肤（Claude / Apple）与壁纸状态、持久化
  theme.tsx           主题上下文（深色默认、持久化、揭示动画）
  i18n.ts             中英文文案
  icons.tsx           图标（直接 SVG）
  types.ts            共享视图类型
  components/         TopBar、FlowBar、SettingsPanel、ui.tsx（卡片/步骤/进度/按钮等）
  styles/             tokens.css（设计 token）、app.css（壳层与组件样式）、skins/apple.css
public/wallpapers/    Apple 皮肤的 4 套矢量壁纸
scripts/smoke.tsx     SSR 冒烟测试（esbuild 打包成 cjs 后 node 运行）
scripts/shot.py       截图助手（CDP 驱动无头 Edge，可滚动/窄屏仿真）
```

## 截图

`msedge --screenshot` 只能拍首屏，拍不到滚动后的吸顶态、窄屏布局。`scripts/shot.py`
直接驱动无头 Edge，所以能先滚动再拍：

```powershell
# 宽屏首屏
.venv\Scripts\python.exe frontend\scripts\shot.py "http://127.0.0.1:5180/?live=0" shot.png --size 1920x900
# 滚动 300px 后的吸顶态
... --js "window.scrollTo(0,300)"
# 窄屏（无头窗口最窄约 500px，必须用视口仿真）
... --viewport 390x800 --size 1280x900
```

依赖 venv 里已有的 `websockets`，不额外安装浏览器。

`--hover 640,320` 会先移动真实鼠标再截图，用来核对 hover 动效（合成的 MouseEvent
不会触发 CSS `:hover`）。

## 改完看不到变化？

Vite 的开发缓存按文件时间戳命中。用会"写临时文件再改名"的方式保存时（一些编辑器和
脚本会这样），同一秒内连续改两次，第二次可能拿到上一版的编译结果，表现为"代码明明改了，
页面还是旧的"。重启 `npm run dev` 即可；重启后如果仍然不对，先确认文件确实写进了磁盘。
