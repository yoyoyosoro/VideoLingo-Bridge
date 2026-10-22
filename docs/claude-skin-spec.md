# Claude 皮肤迁移基线（Claude Skin → React + FastAPI）

> 用途：这是把**已实装的 Claude 皮肤**从 Streamlit 迁到新架构时的唯一事实来源。
> 记录时间：2026-10-22。事实来自当前工作区代码（`custom` 分支 + 未提交改动），不是设计意图。
> 边界：本文档只描述现状，不改任何行为；Apple 皮肤（`design-preview/`）以 `FINAL-HANDOFF.md` 为准，两者互不影响。

## 0. 一句话结论

Claude 皮肤 = **一套完整的设计 token（可 1:1 迁移）** + **一层自绘 HTML 组件（可 1:1 迁移）** + **一层针对 Streamlit 生成 DOM 的样式覆盖（不能照搬，必须按组件重写）**。

统计（`core/st_utils/theme.css`，704 行 / 48 KB）：

| 分类 | 规模 | 迁移方式 |
| --- | --- | --- |
| 设计 token（`:root` + `html[data-vl-theme="light"]`） | 约 40 个 `--vl-*` 变量 | 直接迁成 `tokens.css` / TS 常量 |
| `.vl-*` 自绘组件规则 | 151 行 | 迁成组件级 CSS（CSS Module 或 scoped） |
| `[data-testid="st*"]` 覆盖 | 135 行 | **删除**，改为新组件的样式 |
| `.st-key-vl_*` 容器定向 | 44 行 | **删除**，改为组件 props / layout |

## 1. 现状文件

| 文件 | 行数 | 职责 |
| --- | --- | --- |
| `core/st_utils/theme.css` | 704 | 全部样式；token 定义 + Streamlit 覆盖 + `.vl-*` 组件 |
| `core/st_utils/theme.js` | 143 | 主题运行时：localStorage、圆形揭示切换、涟漪、拖拽高亮、彩带、流程条平滑滚动 |
| `core/st_utils/ui.py` | 280 | 自绘 HTML 片段（卡片头、chip、alert、步骤列表、进度、流程条、图标 mask） |
| `st.py` | 736 | 页面编排：顶栏、信息行、三段卡片（媒体 / 字幕 / 配音）、任务控制 |
| `core/st_utils/download_video_section.py` | 308 | 第一段：URL 下载、本地上传、官方 SRT 上传、媒体元信息 |
| `core/st_utils/sidebar_setting.py` | 约 450 | 侧栏三组设置：LLM / 字幕 / 配音，全部直接读写 `config.yaml` |
| `core/st_utils/task_runner.py` | 176 | 后台线程任务：state / current_step / progress / pause / resume / stop |

## 2. 设计 token

字体：`"Inter", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`
等宽：`"Cascadia Mono", "JetBrains Mono", Consolas, monospace`（`.vl-mono`，12.5px）
缓动：`--vl-ease-out: cubic-bezier(.22,1,.36,1)`、`--vl-ease-spring: cubic-bezier(.34,1.56,.64,1)`

### 2.1 颜色（深色为默认）

| Token | 深色 | 浅色 | 用途 |
| --- | --- | --- | --- |
| `--vl-bg` | `#170f1f` | `#fdf7f5` | 页面底色 |
| `--vl-sidebar` | `#1c1327` | `#ffffff` | 侧栏 |
| `--vl-surface` | `#22182f` | `#ffffff` | 卡片 |
| `--vl-surface-2` | `#2a1f39` | `#fcf6f4` | 次级面 / 进度块 / 上传区 |
| `--vl-surface-3` | `#372946` | `#f5e9e6` | 三级面 / hover |
| `--vl-border` | `#342640` | `#f0e1dd` | 常规描边 |
| `--vl-border-strong` | `#473652` | `#e1cac4` | hover / 强调描边 |
| `--vl-text` | `#f8eff9` | `#2a1720` | 主文字 |
| `--vl-text-2` | `#cbb9d1` | `#5f4652` | 次文字 |
| `--vl-text-3` | `#96829d` | `#8f7680` | 弱文字 / 说明 |
| `--vl-primary` | `#ff7a59` | `#cc4420` | 主操作 |
| `--vl-primary-hover` | `#ff9273` | `#b53a19` | 主操作 hover |
| `--vl-primary-text` | `#2b0f07` | `#ffffff` | 主按钮文字 |
| `--vl-link` | `#ffa488` | `#b53a19` | 链接 |
| `--vl-accent` | `#f472b6` | `#db2777` | 强调 / 极光 |
| `--vl-accent-2` | `#a78bfa` | `#7c3aed` | 强调 / 极光 |
| `--vl-c1` | `#ff8a6b` | `#cc4420` | A 段（媒体）徽标色 |
| `--vl-c2` | `#f472b6` | `#db2777` | B 段（字幕）徽标色 |
| `--vl-c3` | `#a78bfa` | `#7c3aed` | C 段（配音）徽标色 |
| `--vl-success` | `#4ade80` | `#15803d` | 完成 |
| `--vl-warning` | `#fcd34d` | `#b45309` | 暂停 / 停止 |
| `--vl-danger` | `#ff5c7a` | `#dc2626` | 失败 |
| `--vl-player-bg` | `#0c0710` | —（继承深色） | 播放器底 |
| `--vl-menu-bg` | `#2a1f39` | `#ffffff` | 下拉菜单 |
| `--vl-tooltip-bg` | `#f8eff9` | `#2a1720` | 提示浮层底（反色） |
| `--vl-tooltip-text` | `#1c1327` | `#ffffff` | 提示浮层文字 |

### 2.2 派生 token（`color-mix` 计算，不要硬编码）

| Token | 深色 | 浅色 |
| --- | --- | --- |
| `--vl-soft` | `17%` | `10%` |
| `--vl-primary-soft` | primary × soft | primary × 10% |
| `--vl-primary-line` | primary 48% | 同左（复用深色定义） |
| `--vl-success-soft` / `-line` | 13% / 40% | 9% / 40% |
| `--vl-warning-soft` / `-line` | 13% / 40% | 10% / 40% |
| `--vl-danger-soft` / `-line` | 12% / 42% | 8% / 42% |
| `--vl-glow` | primary 42% | primary 28% |
| `--vl-focus` | `0 0 0 3px` primary 32% | `0 0 0 3px` primary 22% |
| `--vl-aurora` | `1` | `.7`（极光透明度倍数） |

### 2.3 形状与阴影

- 圆角：卡片/面板 `10px`，容器 `12px`，菜单/toast `10px`，chip `12px`（高 24），主按钮 `17px`（高 34），主题开关轨道 `14px`（48×24），上传区 `10px` + `1.5px dashed var(--vl-border-strong)`。
- `--vl-shadow`: 深色 `0 1px 2px rgba(0,0,0,.25), 0 8px 24px -12px rgba(0,0,0,.45)`；浅色 `0 1px 2px rgba(40,20,30,.04), 0 6px 20px -10px rgba(204,68,32,.22)`。
- `--vl-shadow-pop`: 深色 `0 16px 40px rgba(0,0,0,.45), 0 0 0 1px var(--vl-border-strong)`；浅色 `0 14px 36px rgba(40,20,30,.14), 0 0 0 1px var(--vl-border)`。
- 主内容容器：`max-width: 1040px`，`padding: .75rem 2rem 6rem`。
- 极光背景：两块 `position: fixed` 径向渐变（primary 22% / accent 14% / accent-2 14%），`blur(20/30px)`，24s / 30s `vl-drift` 交替动画，随 `--vl-aurora` 控制强度。

## 3. 自绘组件（来自 `ui.py`，可 1:1 迁移）

| 组件 | 生成的标记要点 | React 形态建议 |
| --- | --- | --- |
| `brand_html()` | `.vl-brand` > `.vl-logo`（三层 mask：tri / bub / dot）+ 名称 + 副标题 | `<Brand/>` |
| `theme_toggle_html()` | `button.vl-theme-toggle[role=switch]` + 轨道（月亮/太阳/滑块）+ 文案；带 `data-dark/light/tolight/todark` 本地化标签 | `<ThemeToggle/>`，逻辑进 hook |
| `card_head(letter,title,desc,chip)` | `.vl-card-head` + `.vl-badge.vl-c-{a,b,c}` + 标题/描述 + chip | `<CardHead tone="a|b|c" .../>` |
| `chip(state,text)` | `.vl-chip[data-state]`，色调映射：running=blue pulse、paused/stopped=amber、error/failed=red、done/loaded=green | `<Chip state/>` |
| `alert(kind,title,body)` | `.vl-alert.{success|error|warning|info}`，图标 ok/alert/warn/info | `<Alert kind/>` |
| `steps_list(kind,labels,runner)` | `.vl-steps` > `li.{done|now|paused|failed}`，序号点变 check / spinner / x，含"just"增量动画标记 | `<StepList current={i} state/>` |
| `progress_html(kind,runner,step_text)` | `.vl-progress`（暂停态加 `.paused`）+ `.vl-bar[--from,--p]` + 百分比，`--from/--to` 驱动数字滚动 | `<TaskProgress from to paused/>` |
| `flow_bar(items)` | `nav.vl-flow` > `a.vl-flow-item.{done|running|warn|fail|current|locked}`，含 `--p` 进度与 `data-target` 锚点 | `<FlowBar items/>` |
| `meta_list(rows)` | `.vl-meta` 两列表格（标签 / 值 + 可选图标） | `<MetaList rows/>` |
| `sub_title` / `divider` | `.vl-sub-title`（可带 `.opt`）、`.vl-or` | `<SubTitle/>` / `<Divider/>` |
| `anchor` / `celebrate_marker` | `.vl-anchor[id]`、`.vl-burst[data-burst]` | 改用 ref + 一次性事件，无需标记元素 |
| `icon(name)` | `.vl-i.vl-i-{name}`，**用 CSS mask 而非内联 SVG**（Streamlit 会剥掉 svg） | React 里可直接写 SVG 组件，mask 方案不再必要 |

图标集（16 个）：check、x、loader、pause、lock、info、ok、alert、warn、film、music、sun、moon、star。

## 4. Streamlit 控件 → React 组件（必须重写，不能沿用 CSS）

`theme.css` 里 135 行 `[data-testid="st*"]` 与 44 行 `.st-key-*` 全部指向 Streamlit 生成的 DOM，迁移时**整段丢弃**，按下表用新组件承接同等的视觉规格：

| Streamlit 控件 | 现覆盖的视觉要点 | React 承接 |
| --- | --- | --- |
| `st.text_input` / `st.number_input` | `stTextInputRootElement` 等：surface-2 底、1px 边框、focus 时 `--vl-focus` 环 | `<TextField/>` `<NumberField/>` |
| `st.text_area` | 同上 + 120px 高 | `<TextArea/>` |
| `st.selectbox` | `[role=group]` 圆角 10、hover 变 border-strong、下拉 `stSelectboxVirtualDropdown` 用 menu-bg + shadow-pop | `<Select/>`（自绘菜单） |
| `st.checkbox` | 自定义方块，选中用 primary 填充、勾选色为主按钮文字色 | `<Checkbox/>` |
| `st.button`（primary/secondary/tertiary） | 高 34 / 圆角 17 / 主按钮带高光扫过 `::after` / active `scale(.97)` / disabled 0.45 | `<Button variant/>` |
| `st.download_button` | 高 44、字号 15/600 | `<Button variant="download"/>` |
| `st.file_uploader` | `stFileUploaderDropzone` 虚线框、图标上浮、拖拽 `data-vl-drag` 动画、文件名行 | `<Dropzone/>`（原生 drag/drop） |
| `st.expander` | surface 底 + 10 圆角 + summary hover 变 surface-2；侧栏三组图标各自配色 | `<Accordion/>` |
| `st.video` / `st.audio` | 10px 圆角 + player-bg；浅色下 `color-scheme: light` | `<MediaPlayer/>` |
| `st.pills`（字幕下载多选） | 高 34、圆角 17、选中态 primary-soft | `<ChipGroup multiple/>` |
| `st.toast` / `st.spinner` / `st.alert` | toast 用 surface + shadow-pop；spinner 用 surface-3 轨道 + primary 头 | `<Toast/>` `<Spinner/>` `<Alert/>` |
| `st.sidebar` | 侧栏底色 / 右边框 / 头部高度 2.5rem / 内容 padding-top 0 | `<Sidebar/>` 布局 |
| `st.fragment(run_every=1)` | 每 1 秒刷新流程条与任务面板 | WebSocket / SSE 推送 |

截图级细节（`stMain::before/after` 极光、`stHeader` 透明、`stMainBlockContainer` 1040px、隐藏 `stDecoration`）属于"壳层"，在新前端里由 `<AppShell/>` 直接实现，无需覆盖。

## 5. 行为契约（`theme.js` + `task_runner.py`）

### 5.1 主题

- 存储键：`localStorage["videolingo-theme"]`，取值仅 `"light" | "dark"`。
- **默认深色**：没有记录或读取失败（隐私模式）时一律 `dark`。
- 主题挂在 `<html data-vl-theme="dark|light">`，CSS token 由该属性切换。
- 切换动画：`document.startViewTransition` + 从按钮位置扩散的 `clipPath: circle()`，650ms `cubic-bezier(.22,1,.36,1)`；`prefers-reduced-motion: reduce` 时跳过。
- 多标签页同步：监听 `storage` 事件。
- 切换不得触碰业务状态（输入内容、滚动位置、任务状态）。

### 5.2 交互增强（可选但已存在）

- 按钮按下涟漪 `.vl-ripple`（650ms 后移除）。
- 文件拖入高亮 `data-vl-drag`（计数式 dragenter/dragleave，防抖）。
- 阶段完成彩带：服务端渲染一次性的 `.vl-burst[data-burst]` 标记 → 70 个粒子，颜色取 `--vl-primary/accent/accent-2/success/warning`，1.3s 清除；用 `sessionStorage["vl-bursts"]` 去重。新架构里改为后端在完成事件里带 `celebrate_id`。
- 流程条点击平滑滚动到对应卡片；`locked` 项不响应。

### 5.3 任务

- 状态机：`idle → running → (paused ⇄ running) → completed | stopped | error`。
- `progress = (current_step + 1) / total_steps`，**不是真实百分比**。前端展示必须沿用"第 n / N 步"的语义，不能假装细粒度进度。
- `pause()` 立即置 `paused` 并阻塞；暂停在下一次 `check_cancel()` 生效（长循环内生效）。
- `stop()` 只置标志，**在步骤边界**退出；已完成的步骤不回滚。
- `error` 携带 `error_msg`（`str(exception)`）与 `current_label`。
- 每个 stage 的步骤列表是**服务端定义**的（`_text_step_labels` / `_get_text_steps`）：官方 SRT 模式 3 步、普通模式 6 步、音频 6 步；步骤文案随语言与输入模式变化，必须由 API 下发，不能写死在前端。

### 5.4 两段任务与互斥条件

- 字幕段（B）与配音段（C）是两个独立 runner，各自有"完成标记文件"（`_TEXT_DONE_MARKER` / `_AUDIO_DONE_MARKER`）。
- C 段的可用性：`纯音频 → locked`、`官方 SRT 模式 → locked`、`字幕未完成 → locked`（`st.py` 158–166 行）。这是现有产品逻辑，迁移时必须原样保留。

## 6. 页面结构（`st.py`）

```
Topbar（.vl_topbar，sticky）: Brand | 显示语言 selectbox | 主题开关
InfoLine（.vl-welcome，info 图标 + 富文本欢迎语）
FlowBar（三段：媒体 / 字幕 / 配音，带锁与进度）
Stage A 媒体卡片   : URL下载 | 分辨率 | 本地上传 | 官方 SRT 上传 | 媒体元信息 | 删除重选
Stage B 字幕卡片   : 步骤列表 | 风格输入(120px) | 字幕长度微调(折叠) | 开始 | 进度+暂停/停止 | 完成后：视频/下载多选(pills)/归档
Stage C 配音卡片   : 步骤列表 | 当前配音设置(TTS/Target) | 开始 | 进度+暂停/停止 | 完成后：视频 + 元信息 + 删除配音文件/归档
Sidebar            : 处理设置（LLM / 字幕 / 配音 三组折叠）+ 星标按钮
```

下载产物（现有 7 类，`SUBTITLE_DOWNLOAD_LABELS` + 视频）：`src.srt`、`trans.srt`、`src_trans.srt`、`trans_src.srt`、字幕 ZIP、`output_sub.mp4`、`output_dub.mp4`、`dub.mp3`。

## 7. 不能机械迁移的部分

1. **`data-testid` 覆盖**（135 行）：新前端没有这些钩子，照搬会全部失效。
2. **`.st-key-*` 定位**（44 行）：依赖 Streamlit 的 key 生成规则，同理失效。
3. **`st.html` 的样式注入顺序**：`inject_theme()` 用 `st.markdown("<style>...")` 绕开 `st.html` 的清理，前端不需要这个 workaround。
4. **`st.fragment(run_every=1)` 轮询**：改为 WS/SSE 推送，否则进度延迟语义会变。
5. **CSS mask 图标**：只是为了绕过 Streamlit 剥 SVG，新前端直接写 SVG 组件。
6. **`_inject_file_uploader_i18n()`**：用 `::before/::after` 伪造上传区文案，新前端直接渲染真实文案。

## 8. 对齐验收清单（迁移后逐条过）

- [ ] 默认深色；无 localStorage 时也是深色；刷新后保持用户选择。
- [ ] 切换主题后，输入框内容、滚动位置、任务进度不变。
- [ ] 深浅两套的 24 个颜色 token 与本文档表一致（含派生 `color-mix` 结果）。
- [ ] 主内容 1040px 居中、底部 6rem 留白、顶部 3.25rem 透明头部。
- [ ] 极光背景存在，`--vl-aurora` 随主题变化。
- [ ] 卡片头徽标 A/B/C 分别用 `--vl-c1/c2/c3`。
- [ ] 步骤列表五种状态（done / now / paused / failed / wait）视觉正确，done 有 check、now 有旋转 loader。
- [ ] 进度条从上一个百分比平滑过渡，显示 `(n/N) 当前步骤`。
- [ ] 暂停时进度块整体转琥珀色，按钮从"暂停"变"继续"。
- [ ] 流程条 locked 项不可点击；点击其它项平滑滚动。
- [ ] 上传区拖拽悬停有高亮与边框变化。
- [ ] 官方 SRT 模式：步骤文案 3 步、C 段锁定、提示"跳过 Whisper"。
- [ ] 纯音频：A 段显示音频播放器、C 段锁定、B 段完成后无视频。
- [ ] 下载：单选=直接 SRT，多选=ZIP，空选禁用并提示；文件名沿用原媒体名；选择被记住。
- [ ] 归档：仅复制翻译字幕与配音音频到 history，界面无删除入口。
- [ ] 中英文切换覆盖所有新增组件文案。
