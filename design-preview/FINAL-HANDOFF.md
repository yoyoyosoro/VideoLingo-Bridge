# VideoLingo 前端设计交付与工程落地技术规范 (Final Handoff Specification)

> **文档定位**：本文档为 VideoLingo UI/UX 最终定稿交付说明书。供后续开发 Agent 或前端工程师据此直接实现生产环境版本（基于 React + TypeScript + Vite + FastAPI），作为前后端分离实现的权威依据。
> **定稿设计方案**：方案 4 · 苹果流光毛玻璃与动态壁纸系统（Cupertino Glassmorphism & Apple Vector Wallpapers）
> **设计版本号**：v3.1.0 · Cupertino Glass Dual-Skin Finalized
> **文档更新时间**：2026-10-22

---

## 0. 核心交付范围与皮肤架构底线

在进入具体设计细节前，必须确立以下**工程范围边界与核心架构底线**：

1. **项目皮肤范围（仅双皮肤并存）**：
   - **Claude 皮肤**：已在生产环境中实装的既有皮肤方案（保持原有结构与样式）。
   - **Apple 风格皮肤**：本次 Antigravity 设计并定稿交付的苹果流光毛玻璃与动态壁纸皮肤。
   - **已废弃内容**：早期的 10 套风格初稿属于废弃探索草案，**不在本项目交付范围内**，不得保留、扩展或引用 10 套风格切换相关代码与设计。
2. **样式隔离底线（Zero Style Leakage）**：
   - 本次仅负责 **Apple 风格皮肤** 的设计落地。
   - Apple 皮肤必须与 Claude 皮肤**完全物理隔离**，绝不允许修改、覆盖或间接影响 Claude 皮肤的 CSS 样式、组件结构、状态机、交互逻辑或主题变量。
   - 实现时必须采用独立的根命名空间隔离机制：统一使用 `[data-skin="apple"]`（或独立 CSS Module / Scoped Namespace），所有 Apple 专有样式、CSS 变量、毛玻璃特效均严格限定在命名空间内，严禁污染全局 `:root` 或原生 HTML 标签。
3. **严格保持现有软件业务功能不变**：
   - **官方 SRT 模式**：上传/输入官方 SRT 时跳过 Whisper 语音识别阶段，直接基于原时间轴执行 LLM 翻译，并可无缝进入后续 AI 配音流程。
   - **纯音频输入模式**：纯音频输入场景仅生成字幕与翻译结果，不生成压制字幕视频，也不生成视频配音（支持导出字幕及单独配音音频）。
   - **底层运行逻辑**：任务流程与任务运行机制保持现有逻辑不变。
   - **严禁功能膨胀（Scope Creep）**：
     - ❌ **不增加** 字幕行级在线编辑器；
     - ❌ **不增加** 任何删除功能（任务删除、文件删除入口均不设计）；
     - ❌ **不增加** 多任务并发队列管理器；
     - ❌ **不增加** `custom_terms.xlsx` 在线编辑器，保持现有 Excel 文件读取与使用方式。
4. **下载结果必须完整保留现有全部 7 种产物**：
   - ① 原字幕 (`src.srt`)
   - ② 翻译字幕 (`trans.srt`)
   - ③ 双语字幕 (`src_trans.srt` / `trans_src.srt`)
   - ④ 字幕压缩包 (`subtitles.zip`)
   - ⑤ 压制字幕视频 (`output_sub.mp4`，视频输入可用)
   - ⑥ AI 配音视频 (`output_dub.mp4`，视频输入可用)
   - ⑦ 单独配音音频 (`dub.wav` / `dub.mp3`，音频与视频均可用)
5. **归档功能设计规范**：
   - 仅将**翻译字幕**与**单独配音音频**持久化复制到专门的归档目录中。
   - **不额外复制视频文件**（避免磁盘空间冗余膨胀）。
   - UI 增设独立的“已归档”展示面板，可浏览历史归档记录与下载归档产物。
   - 界面**不提供任何删除按钮或删除入口**。

---

## 1. 已完成的页面和主要区域

### 1.1 页面清单
- **主流程交互工坊 (`design-preview/index.html`)**：完整呈现 Apple 皮肤下的多媒体转译处理全流程、流光毛玻璃卡片、动态壁纸、声学波形及各级交互控件。

### 1.2 主页面主要功能区域
1. **顶部控制栏与全局导航 (`.md-top-app-bar`)**：
   - **品牌区域**：VideoLingo 矢量 Logo、产品名称与当前版本号标签（`v3.1.0 · Cupertino Glass`）。
   - **双皮肤切换开关 (`#skinSwitch`)**：提供 Claude 实装皮肤与 Apple 流光皮肤的即时无损切换通道。
   - **苹果官方动态壁纸切换器 (`#appleWallpaperToolbar`)**：提供 4 款纯矢量 4K 壁纸药丸（索诺玛 Sonoma、红杉 Sequoia、空间 VisionOS、蒙特利 Monterey）。
   - **外观模式切换器 (`#themeToggleBtn`)**：一键切换“深色黑曜毛玻璃 (Dark Glass)”与“晶莹透光毛玻璃 (Light Frost)”，支持快捷键 `T`。
   - **辅助控制胶囊**：动效开关（3D 视差微倾斜、苹果敲击音效、全流程演示巡礼）、语言切换器（中/英）、参数配置抽屉入口。
2. **空间全景流光横幅 (`.glass-showcase-intro`)**：
   - Apple 空间计算美学 Hero 展区，展示流光视觉、壁纸折射与快速引导入口。
3. **流水线三阶段平滑阻尼步进器 (`.pipeline-stepper`)**：
   - **Stage 1（媒体获取）**：天青微光高亮指示器。
   - **Stage 2（智能翻译）**：宝蓝微光高亮指示器。
   - **Stage 3（配音混流）**：丁香紫微光高亮指示器。
   - 具备物理弹簧缓动（`cubic-bezier(0.2, 0, 0, 1)`），鼠标悬浮平滑下压，杜绝突兀冲击感。
4. **第一阶段：媒体获取卡片 (`#stage1Card`)**：
   - 分段控制器（Segmented Switch）：网络链接获取 vs 本地文件拖拽上传。
   - 网络链接输入框（带自动清除与粘贴图标）。
   - 拖拽上传区域（`.media-dropzone`）：支持音视频文件拖放。
   - 官方 SRT 独立子面板：上传已有 SRT 字幕文件，系统自动标记跳过 Whisper 阶段。
5. **第二阶段：字幕翻译卡片 (`#stage2Card`)**：
   - 流水线实时分步指示灯：音频分段提取 → Whisper 识别（官方 SRT 跳过） → 语义意译 → 专有名词对齐。
   - 双语字幕只读预览表格（`.subtitle-table-container`）：时间戳胶囊徽章、原文与译文清晰对照、专有名词高亮呈现（纯只读审阅，不提供在线编辑）。
6. **第三阶段：配音混流卡片 (`#stage3Card`)**：
   - TTS 声音选择下拉菜单（列出常用音色及原声保留比例滑块）。
   - 成片播放器容器（`.video-container`）：集成视频播放组件及背部氛围光晕（Ambilight）。针对纯音频模式显示静态音频频谱海报。
   - 24 频段声学波形可视化组件（`.audio-equalizer-container`）：实时跳动柱、分贝电平指示与能量响应条。
   - **7 大产物下载区 (`#downloadGrid`)**：原字幕、翻译字幕、双语字幕、字幕 ZIP、压制字幕视频、AI 配音视频、单独配音音频。
7. **“已归档”界面面板 (`#archiveSection`)**：
   - 专用的归档产物陈列卡片，展示已归档的翻译字幕与配音音频。
   - 列表包含：任务标题、归档时间、文件格式大小、直接下载链接。
   - 遵守无视频复制、无删除入口规范。
8. **参数配置滑出抽屉 (`#settingsDrawer`)**：
   - 大模型 API 配置（Base URL、API Key、Model Name、测试延迟按钮）。
   - Whisper 语音识别参数（模型规格、计算精度）。
   - TTS 引擎配置与语速微调。
   - 字幕样式配置（字体大小、行高、描边粗细）。
   - `custom_terms.xlsx` 术语表状态指引（展示文件路径与格式说明，不设在线编辑）。

---

## 2. 每个页面支持的模拟交互

| 交互项 | 触发方式 | 前端反馈与动效行为 |
| :--- | :--- | :--- |
| **双皮肤切换** | 点击顶部皮肤切换器（Claude / Apple） | 切换根容器 `data-skin="apple"` 属性，Apple 皮肤与 Claude 皮肤互不干扰无缝切换 |
| **外观明暗切换** | 按键盘 `T` 或点击日夜切换按钮 | 在深色黑曜毛玻璃 (`dark`) 与高透晶体毛玻璃 (`light`) 之间平滑渐变（过渡时间 350ms） |
| **Apple 官方壁纸切换** | 点击壁纸药丸（索诺玛/红杉/空间/蒙特利） | 全屏背景以 500ms 交叉淡入淡出（Cross-fade）切换对应 4K 矢量背景图，自动保存偏好 |
| **三阶段步进器切换** | 点击步骤 1、2、3 | 步骤状态灯与进度线流光点亮，主工作区平滑滚动聚焦至对应阶段卡片 |
| **卡片 3D 微阻尼悬浮** | 鼠标移入卡片或步骤条 | 带有 `0.28s cubic-bezier(0.2, 0, 0, 1)` 弹簧阻尼的微倾斜与光斑流动，拒绝瞬间下砸 |
| **官方 SRT 输入响应** | 勾选或上传官方 SRT 文件 | 界面提示“已检测到官方时间轴，将自动跳过 Whisper 识别阶段”，第二阶段第一步标记为已跳过 |
| **纯音频输入响应** | 上传 `.mp3` / `.wav` 音频文件 | 播放器切换为音频声波波形卡片，第三阶段视频相关导出按钮置灰并提示“纯音频仅支持导出字幕与配音” |
| **成片与声波律动** | 点击“播放预览”或“开启声波” | 24 根均衡器柱随正弦波算法律动，视频播放器背部 Ambilight 光晕呼吸闪烁 |
| **7 大产物下载触发** | 点击任一下载按钮 | 触发对应产物下载反馈 Toast，显示文件大小及保存状态 |
| **归档视图切换** | 点击“已归档”标签 | 平滑展开历史归档卡片，展示已沉淀的字幕及音频条目，无任何删除按钮 |
| **抽屉展开与退出** | 点击“参数配置”或按 `Escape` 键 | 抽屉以 300ms 物理弹性从右侧滑入，页面背景施加高斯模糊与暗色遮罩 |
| **API 连通性测试** | 抽屉内点击“测试连接” | 按钮呈现加载光环，800ms 后浮现底部成功 Toast 并反馈响应延迟（如 `312ms`） |
| **苹果原生敲击音效** | 点击任意主要按钮或选项卡 | Web Audio API 实时生成高频清脆玻璃敲击声（可随时在顶部控制栏静音） |

---

## 3. 每个页面需要覆盖的状态矩阵

正式版本中，每个阶段卡片均须覆盖以下 7 种标准状态：

```mermaid
stateDiagram-v2
    [*] --> 默认状态(Idle)
    默认状态(Idle) --> 输入状态(Inputting): 用户输入URL或拖入文件
    输入状态(Inputting) --> 处理中(Processing): 点击开始执行
    处理中(Processing) --> 暂停(Paused): 点击暂停按钮
    暂停(Paused) --> 处理中(Processing): 点击恢复继续
    处理中(Processing) --> 完成(Completed): 后端流水线全部成功
    处理中(Processing) --> 失败(Error): 发生异常/API超时
    完成(Completed) --> 归档中: 用户点击归档当前任务
    归档中 --> 完成(Completed): 归档完成(字幕+音频)
    失败(Error) --> 输入状态(Inputting): 修改配置并重试
```

| 状态 | 表现特征 | 界面视觉元素说明 |
| :--- | :--- | :--- |
| **1. 默认状态 (Idle)** | 干净通透，明确引导 | 输入框为空，拖拽区呈现呼吸微光与提示图标，第二、三阶段卡片保持灰度就绪态 |
| **2. 输入状态 (Inputting)** | 聚焦发光，即时校验 | 输入框边框呈现天青微光（`#0A84FF`），文件拖入时触发 `.drag-over` 边框缩放，解析媒体元数据 |
| **3. 处理中 (Processing)** | 跑马灯微光，进度可视 | 对应阶段卡片激活流光外边框（`borderBeamPulse`），进度条平滑滚动，输出流式日志 |
| **4. 暂停 (Paused)** | 琥珀告警，状态保留 | 进度指示保持当前百分比，卡片高亮切换为琥珀金（`#FF9F0A`），提供“继续 / 终止”按钮 |
| **5. 完成 (Completed)** | 翡翠绿光，解锁 7 大产物 | 步骤打上 Check 标识（`#34C759`），成片播放器就绪，7 大下载按钮与“归档产物”按钮全面解锁 |
| **6. 失败 (Error)** | 柔和红光，错误可回溯 | 卡片泛出警示红光（`#FF453A`），弹层展示报错根因（如 API Key 失效、网络断开），提供“一键重试”与“复制日志” |
| **7. 空状态 (Empty)** | 优雅占位，清晰指引 | 字幕表格与归档面板在无数据时展示浅色占位图标与“暂无数据”说明文案 |

---

## 4. 演示内容与现有 VideoLingo 真实功能映射表

严格保持既有软件功能逻辑，仅做 UI 视觉升级与映射对接：

| 演示界面模块 | Demo 当前实现方式 | 现有 VideoLingo 真实功能映射（保持原状） | 特殊业务约束说明 |
| :--- | :--- | :--- | :--- |
| **视频获取选择** | 分段按钮切换 DOM | `st.py` 内部单选（URL 下载 vs 本地上传 vs 官方字幕） | 功能逻辑与参数保持完全一致 |
| **官方 SRT 处理** | SRT 上传面板与开关 | `core/subtitle_input.py` | **必须跳过 Whisper 识别**，直接使用原时间轴调用 LLM 翻译，可继续后续配音 |
| **纯音频输入** | 支持 `.mp3` / `.wav` 上传 | `core/asr_backend/` | **仅生成字幕与翻译**，不可压制视频，不可生成视频配音，仅支持单独配音音频 |
| **双语字幕查看** | 只读展示 5 行字幕表格 | 读取 `output/` 中的 `.srt` 文件并表格渲染 | **纯只读展示**，不增加在线编辑器或时间轴微调功能 |
| **7 大产物下载** | 7 个独立下载胶囊按钮 | 映射 `output/` 目录中的真实文件 | **必须完整提供 7 项产物**（原字幕/翻译字幕/双语字幕/ZIP/双语视频/配音视频/配音音频） |
| **产物归档功能** | 专用的“已归档”卡片视图 | 将翻译字幕与配音音频复制到 `archive/` 专属目录 | **仅归档字幕与音频，绝不复制视频**；**严禁设计任何删除入口** |
| **术语映射表** | 抽屉内展示术语状态卡片 | 根目录 `custom_terms.xlsx` 读取与匹配 | **保持 Excel 文件读取方式**，不增加在线编辑功能 |
| **任务执行机制** | 线性分步任务执行 | `core/st_utils/` 中的顺序任务调用链 | **单任务执行，不增加多任务队列** |

---

## 5. 主题系统与样式隔离规范

### 5.1 严格的命名空间隔离（Namespace Scoping）

为了确保 Apple 皮肤与 Claude 实装皮肤互不干扰，所有样式、CSS 变量、字体设置必须封装在 `[data-skin="apple"]` 选择器下：

```css
/* ============================================================
   Apple Cupertino Glass Skin - Strictly Scoped
   ============================================================ */

/* 仅在激活 apple 皮肤时生效，杜绝污染全局或 Claude 皮肤 */
[data-skin="apple"] {
  /* 品牌色系 */
  --apple-primary: #0A84FF;
  --apple-primary-hover: #0071E3;
  --apple-secondary: #5E5CE6;
  --apple-accent: #38BDF8;

  /* 阶段指示色 */
  --apple-stage1: #0284C7;  /* 媒体获取：深天青 */
  --apple-stage2: #0066CC;  /* 字幕翻译：宝蓝 */
  --apple-stage3: #4F46E5;  /* 配音混流：丁香靛紫 */

  /* 状态反馈色 */
  --apple-success: #34C759;
  --apple-warning: #FF9F0A;
  --apple-error: #FF453A;

  /* 空间圆角标准 */
  --apple-radius-sm: 8px;
  --apple-radius-md: 12px;
  --apple-radius-lg: 20px;
  --apple-radius-full: 9999px;

  /* 核心物理弹簧阻尼 (严禁擅自修改此曲线与时间) */
  --apple-spring-ease: cubic-bezier(0.2, 0, 0, 1);
  --apple-motion-duration: 0.28s;

  /* 40px 高透毛玻璃滤镜标准 */
  --apple-glass-blur: blur(40px) saturate(190%) brightness(105%);
}

/* 深色黑曜毛玻璃外观 (Dark Glass) */
[data-skin="apple"][data-theme="dark"] {
  --apple-glass-bg: rgba(14, 18, 34, 0.68);
  --apple-glass-border: rgba(255, 255, 255, 0.16);
  --apple-text-primary: #FFFFFF;
  --apple-text-secondary: rgba(255, 255, 255, 0.70);
  --apple-text-tertiary: rgba(255, 255, 255, 0.45);
  --apple-shadow-card: 0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.25);
}

/* 晶莹透光毛玻璃外观 (Light Frost) */
[data-skin="apple"][data-theme="light"] {
  --apple-glass-bg: rgba(255, 255, 255, 0.42);
  --apple-glass-border: rgba(255, 255, 255, 0.65);
  --apple-text-primary: #0F172A;
  --apple-text-secondary: rgba(15, 23, 42, 0.75);
  --apple-text-tertiary: rgba(15, 23, 42, 0.50);
  --apple-shadow-card: 0 16px 45px rgba(10, 20, 45, 0.18), inset 0 1px 2px rgba(255, 255, 255, 0.80);
}
```

### 5.2 4 款 Apple 矢量壁纸规范
- **禁止使用平涂纯白或纯灰色底色**。Apple 皮肤的美学核心在于高透毛玻璃卡片折射背景壁纸色彩。
- 系统提供 4 款纯矢量 SVG 动态壁纸：
  1. `wallpaper-sonoma.svg`（索诺玛暮光，默认推荐）
  2. `wallpaper-sequoia.svg`（红杉晨光）
  3. `wallpaper-visionos.svg`（空间深邃晶体）
  4. `wallpaper-monterey.svg`（蒙特利抽象流光）
- 壁纸切换机制：通过 `data-wallpaper="sonoma" | "sequoia" | "visionos" | "monterey"` 属性切换背景层，并持久化到本地存储。

---

## 6. 组件清单及其交互行为规范

1. **按钮 (Buttons)**：
   - `.apple-btn-filled`：主要动作按钮，渐变蓝充盈，按下呈现 `scale(0.98)` 微弹簧反馈。
   - `.apple-btn-tonal`：次级半透晶体按钮，背景 `rgba(10, 132, 255, 0.16)`，带背景模糊。
   - `.wp-pill`：壁纸切换药丸，选定时浮起白色倒角胶囊，伴随玻璃敲击音效。
   - `.apple-btn-archive`：归档专用按钮，触发字幕与音频归档操作。
2. **输入框 (Text Inputs)**：
   - 高透毛玻璃内凹槽设计，聚焦时扩散 3px 天青色光晕（`#0A84FF`），无毛刺抖动。
3. **下拉选择器 (Selects)**：
   - 隐藏原生系统粗糙箭头，内置定制扁平矢量三角，展开毛玻璃浮层面板。
4. **文件上传区 (Media Dropzone)**：
   - 外框带有微阻尼天青虚线，文件悬停拖入时触发放大微动效与蓝光响应。
5. **流水线步骤条 (Pipeline Stepper)**：
   - 必须保持 `transition: transform 0.28s cubic-bezier(0.2, 0, 0, 1)` 与 `transform-style: preserve-3d`。
   - 鼠标悬浮移入时轻柔下压 2px，倾角限制在 ±1.0° 内，杜绝猛烈击坠感。
6. **毛玻璃卡片 (`.apple-glass-card`)**：
   - 双层物理质感（外阴影 + 内侧微发光描边），光标移动时在表面反射随动光斑（Spotlight Glare）。
7. **成片播放器与光晕 (`.video-container`)**：
   - 标准 16:9 比例，背后带有动态环境光（Ambilight）向外漫射。
   - 纯音频模式下自动切换为频谱可视化展示区。
8. **声学波形均衡器 (`.audio-equalizer-container`)**：
   - 独立布局于详情卡片底部，包含 24 根跳动柱与分贝数实时指示。
9. **7 项产物下载矩阵 (`.download-grid`)**：
   - 网格化陈列 7 款下载项，每个按钮均标明格式后缀与产物类型。
   - 纯音频模式下，自动禁用第 5 项（压制视频）与第 6 项（配音视频），并标注“纯音频不可用”。
10. **“已归档”界面卡片 (`.archive-container`)**：
    - 展示归档记录列表（仅包含翻译字幕与配音音频）。
    - 每一项提供时间、文件名、格式、下载按钮。**绝不渲染删除按钮**。
11. **参数配置抽屉 (`.settings-drawer`)**：
    - 具备独立 `z-index: 100`，支持点击背景遮罩或按 `Escape` 键弹性滑出退出。

---

## 7. 资源、图标与文件物理路径清单

| 资源类别 | 相对仓库路径 | 物理绝对路径（开发环境） | 用途说明 |
| :--- | :--- | :--- | :--- |
| **主工坊演示原型** | `design-preview/index.html` | `d:/VideoLingo-dev/design-preview/index.html` | Apple 皮肤主交互原型（包含所有卡片、组件与动效） |
| **基础布局样式** | `design-preview/styles.css` | `d:/VideoLingo-dev/design-preview/styles.css` | 基础栅格、排版、全局层叠规范 |
| **Apple 毛玻璃样式** | `design-preview/styles-themes.css` | `d:/VideoLingo-dev/design-preview/styles-themes.css` | Apple 皮肤核心毛玻璃、壁纸折射、动效与光斑 |
| **交互控制脚本** | `design-preview/app.js` | `d:/VideoLingo-dev/design-preview/app.js` | 状态机模拟、Web Audio 音效、壁纸切换与阻尼计算 |
| **官方矢量 Logo** | `design-preview/assets/logo.svg` | `d:/VideoLingo-dev/design-preview/assets/logo.svg` | VideoLingo 高清矢量品牌标识 |
| **索诺玛壁纸** | `design-preview/assets/wallpaper-sonoma.svg` | `d:/VideoLingo-dev/design-preview/assets/wallpaper-sonoma.svg` | 默认 4K 矢量 Apple 暮光壁纸 |
| **红杉壁纸** | `design-preview/assets/wallpaper-sequoia.svg` | `d:/VideoLingo-dev/design-preview/assets/wallpaper-sequoia.svg` | Sequoia 晨光纯矢量壁纸 |
| **空间壁纸** | `design-preview/assets/wallpaper-visionos.svg` | `d:/VideoLingo-dev/design-preview/assets/wallpaper-visionos.svg` | visionOS 空间流光纯矢量壁纸 |
| **蒙特利壁纸** | `design-preview/assets/wallpaper-monterey.svg` | `d:/VideoLingo-dev/design-preview/assets/wallpaper-monterey.svg` | Monterey 丝带抽象纯矢量壁纸 |

---

## 8. 如何启动和查看 HTML 演示

演示环境通过 Python 轻量服务提供，支持跨浏览器无损预览：

- **服务端口**：`8510`
- **命令行启动**（若服务未运行）：
  ```powershell
  python -m http.server 8510 --directory design-preview
  ```
- **访问入口**：
  - Apple 皮肤主交互原型：`http://localhost:8510/index.html`
- **调试建议**：修改 CSS / JS 后，浏览器使用 `Ctrl + F5` 强制刷新，以绕过浏览器本地资源缓存。

---

## 9. 响应式布局与主要断点

```mermaid
graph TD
    A["屏幕宽度 (Viewport Width)"] --> B{>= 1200px?}
    B -->|是| C["双栏桌面工作台 (左输入流/右成片流, 步骤条全宽居中)"]
    B -->|否| D{>= 768px?}
    D -->|是| E["单栏平板适配 (主卡片纵向顺延, 保留壁纸边缘外衬)"]
    D -->|否| F["移动端紧凑模式 (步骤条紧凑圆环, 抽屉全屏展开)"]
```

- **宽屏桌面端（>= 1440px）**：工作台最大宽度设定为 `1400px` 居中，四周保留壁纸折射与动态光斑呼吸边距。
- **标准桌面端（1024px ~ 1439px）**：双栏栅格系统，Stage 1 与 Stage 3 左右对齐，动态自适应高度。
- **平板端（768px ~ 1023px）**：双栏弹性退化为单栏垂直流水排版，右侧成片详情平滑下移。
- **移动端（< 768px）**：抽屉宽度自动扩展至 `100vw`，适度精简高斯模糊半径以保障移动端渲染帧率。

---

## 10. 未来接入 React + TypeScript + Vite 时的组件拆分规范

在后续实施 React 重构时，必须严格遵守**皮肤解耦与命名空间独立**原则：

```
src/
├── assets/                          # 静态资源 (4 款 SVG 壁纸 + logo.svg)
├── styles/
│   ├── base.css                     # 极简全局重置
│   ├── skins/
│   │   ├── claude.css               # Claude 皮肤专属样式 (完全保持原貌)
│   │   └── apple.css                # Apple 皮肤专属样式 (完全限定在 [data-skin="apple"])
│   └── tokens/
│       └── apple-tokens.css         # Apple 设计令牌
├── contexts/
│   ├── SkinContext.tsx              # 皮肤状态机 ('claude' | 'apple')，注入根容器属性
│   └── ThemeContext.tsx             # 明暗外观与壁纸选定
├── components/
│   └── skins/
│       └── apple/                   # Apple 风格全套专属组件
│           ├── layout/
│           │   ├── AppleHeader.tsx           # 顶部导航 (含皮肤切换、壁纸切换)
│           │   ├── AppleWallpaper.tsx        # 4K 矢量背景层
│           │   └── AppleSettingsDrawer.tsx   # 配置抽屉
│           ├── pipeline/
│           │   ├── ApplePipelineStepper.tsx  # 阻尼物理步进条
│           │   ├── Stage1MediaCard.tsx       # 媒体获取卡片 (含网络/本地/官方SRT)
│           │   ├── Stage2TranslateCard.tsx   # 字幕翻译卡片 (只读双语表格)
│           │   └── Stage3DubbingCard.tsx     # 配音与混流卡片
│           ├── media/
│           │   ├── AppleVideoPlayer.tsx      # 带 Ambilight 光晕的播放器
│           │   └── AppleEqualizer.tsx        # 24 频段声波柱
│           ├── download/
│           │   └── DownloadMatrix.tsx        # 7 大产物下载区域 (支持纯音频模式禁用)
│           └── archive/
│               └── ArchivedPanel.tsx         # “已归档”列表面板 (只读下载，无删除入口)
└── App.tsx                          # 根据 SkinContext 动态挂载
```

---

## 11. 未来接入 FastAPI 时需要的 API、任务状态与 WebSocket 数据

### 11.1 RESTful API 契约
1. **配置接口**：
   - `GET /api/v1/config`：读取 `config.yaml` 现行配置。
   - `POST /api/v1/config`：保存用户修改的 API Key 及模型参数。
   - `POST /api/v1/config/test-llm`：测试大语言模型延迟与连通性。
2. **任务生命周期接口**：
   - `POST /api/v1/task/create`：提交输入参数，包含：
     - `media_type`: `'video'` | `'audio'`
     - `source_type`: `'url'` | `'file'` | `'official_srt'`
     - `file_path` / `url`: 视频/音频/SRT 路径
   - `POST /api/v1/task/{task_id}/start`：触发任务执行。
   - `POST /api/v1/task/{task_id}/pause` 与 `resume`：暂停 / 恢复任务。
3. **数据查看与下载接口**：
   - `GET /api/v1/task/{task_id}/subtitles`：获取翻译字幕只读数据用于表格渲染。
   - `GET /api/v1/task/{task_id}/download/{file_type}`：提供 7 款产物下载流：
     - `file_type` 取值：`src_srt` | `trans_srt` | `bilingual_srt` | `subtitles_zip` | `sub_video` | `dub_video` | `dub_audio`
4. **归档管理接口**：
   - `GET /api/v1/archive`：获取已归档列表（返回条目：任务标题、归档时间、字幕路径、音频路径、文件体积）。
   - `POST /api/v1/archive/{task_id}`：执行归档动作，**仅将翻译字幕与配音音频复制到 `archive/` 目录，不复制视频**。
   - **严禁设计 `DELETE /api/v1/archive` 或任何任务删除 API**。

### 11.2 WebSocket 实时流通道 (`/ws/task/{task_id}`)
前端建立持久化 WebSocket 连接，实时监听流水线推送：
```json
{
  "type": "progress_update",
  "data": {
    "stage": 2,
    "step_name": "LLM 语义多步意译中",
    "percentage": 62,
    "is_official_srt": false,
    "media_type": "video",
    "log_chunk": "Translating chunk 8/12 with terminology alignment...",
    "subtitles_preview": [
      { "id": 1, "start": "00:00:01", "end": "00:00:04", "src": "Hello everyone", "trans": "大家好" }
    ]
  }
}
```

---

## 12. 当前尚未实现、但正式版本必须补齐的功能

正式工程化重构时，开发团队需补齐以下真实对接链路（**不属于新增业务功能，属于工程实现闭环**）：

1. **真实文件二进制上传管道**：支持音视频大文件的高性能分块读取与上传进度同步。
2. **FastAPI 与 WebSocket 真实通信链路**：使用真实长连接替换演示中的 JS 模拟定时器。
3. **归档功能真实文件落盘**：后端实现将翻译字幕与配音音频沉淀至独立 `archive/` 目录的归档逻辑，前端“已归档”面板对接真实数据。
4. **7 项产物文件的真实下载直链生成**：对接后端真实文件流生成与打包导出。
5. **分支模式的前端自适应禁用逻辑**：
   - 官方 SRT 模式：第二阶段自动标识跳过 Whisper 识别步骤。
   - 纯音频模式：第三阶段自动禁用视频压制相关下载项，播放器切换为声波波形卡片。

> ⚠️ **严正确认不开发清单（Strict Out-of-Scope）**：
> - ❌ 不开发在线字幕文本/时间戳编辑器；
> - ❌ 不开发任何删除功能（任务删除、历史删除、产物删除入口均不提供）；
> - ❌ 不开发多任务并发队列；
> - ❌ 不开发 `custom_terms.xlsx` 在线编辑器。

---

## 13. 当前设计中已确认的底线决策与不可擅自篡改的部分

1. **【严格保持双皮肤物理隔离】**：
   - 必须使用 `[data-skin="apple"]` 进行样式封装。
   - 绝不允许修改或污染 Claude 实装皮肤的样式与逻辑。
2. **【严禁回归平涂纯白或纯灰底色】**：
   - Apple 皮肤的美学基石在于全屏动态矢量壁纸与高透毛玻璃卡片的折射融合，严禁使用 `#FFFFFF` 等不透明实色涂抹主背景。
3. **【严守 40px 高透毛玻璃材质参数】**：
   - 深色黑曜模式使用 `rgba(14, 18, 34, 0.68)`，晶莹透光模式使用 `rgba(255, 255, 255, 0.42)`。
   - 严禁将卡片改为 100% 不透明纯色。
4. **【严守步骤条与卡片的微动效阻尼一致性】**：
   - `.pipeline-stepper` 与 `.apple-glass-card` 必须严格保持物理弹簧阻尼：`transition: transform 0.28s cubic-bezier(0.2, 0, 0, 1)`。
   - 严禁移除此过渡，以杜绝光标悬浮时的突兀下砸与卡顿。
5. **【保留 4 套矢量壁纸体系】**：
   - 索诺玛（Sonoma）、红杉（Sequoia）、空间（VisionOS）、蒙特利（Monterey）4 款纯矢量 SVG 壁纸必须完整保留并在生产版中交付。
6. **【保留完整 7 项产物下载体系】**：
   - 原字幕、翻译字幕、双语字幕、字幕 ZIP、压制字幕视频、AI 配音视频、单独配音音频必须全部提供，严禁缩减。
7. **【严格遵守归档规范】**：
   - 归档仅保存翻译字幕与音频，绝不复制视频，界面提供“已归档”面板，且绝不提供删除入口。

---
*规范文档已修订完毕。后续开发 Agent 可依据此规范开展 Apple 皮肤的 React + TypeScript + FastAPI 独立工程化落地。*
