# 交接：VideoLingo 新 UI（React 迁移 / Claude 皮肤打磨）

> 写给下一个窗口的自己。读完这一份就能接手，不用翻之前的对话。
> 最后更新：2026-10-23 · 对应提交 `dd63c3e`

---

## 0. 一句话现状

Streamlit 界面旁边，长出了一个 **React + Vite 的新界面**（真数据、真任务、真下载），
皮肤先照搬现有的 **Claude 皮肤**，目前在**逐处补动效和细节**；
**Apple 皮肤已经做出来但按用户要求暂停**，不继续打磨。

**注意：Claude 皮肤还有两项没有验收通过**（见 0.1），不要把它们标记成“已完成”，
也不要在汇报里说“已经解决”。用户对这两项目前的评价是“都没解决对”。

### 0.1 当前未通过的两项（优先看这里）

#### A. 卡片顶部高亮（未通过）

用户最后确认的方向是：

- **整圈 1px 边框始终保留**，颜色保持中性；只点亮**顶部直线段**，圆角不亮。
- 不能加粗；用户反复说过“高亮加粗 / 像双线”的观感很奇怪。
- **未加载视频时不要高亮**，所有卡片就是一圈完整、统一的边框。
- A 卡在**视频加载完成**后才点亮绿色；B/C 在运行、完成、暂停、失败时仍用各自颜色，
  但同样只点亮顶部 1px。
- 点亮动画要**从中间向两端展开**，并且**每次状态变化都重新播放**，不能一帧秒变。

`dd63c3e` 已经按这个方向改过：

- `frontend/src/styles/app.css`：`.vl-card` 不再按状态改整圈 `border-color`；
  `.vl-card::before` 是 1px、左右各缩进 12px 的顶部线；每个状态用不同的
  `vl-line-active / paused / done / error / running` keyframes，保证状态切换时重播。
- `frontend/src/App.tsx`：A 卡未加载时不再带 `is-active`。

**但是用户最后没有确认实际效果，且明确说“没解决对”。**
下一个窗口先让用户截图指出哪里不对（是线仍然显粗？动画没重播？未加载时还有高亮？），
不要假设已经通过。

#### B. 深浅色圆形切换（未通过）

用户的要求：

- 圆形必须从**顶栏太阳/月亮按钮的中心**开始扩散，不是屏幕顶部居中。
- **不要匀速**，要有一点速度曲线。
- 之前的问题是：中段像停顿一下，结尾底部不像圆形在扩散、像瞬间闪过去。
- 用户看过临时对比页的 400ms S 曲线版本后说“这个效果可以了，减速之后的后半段稍微改慢一点”。

`dd63c3e` 当前实现：

- `frontend/src/theme.tsx`：440ms、`cubic-bezier(.35,.2,.65,.8)`、半径 +2px；
  起点取按钮中心（实测正确）。
- `frontend/src/styles/app.css`：关闭 `::view-transition-old/new(root)` 和
  `::view-transition-group(root)` 的默认动画。

**这个 440ms 版本用户还没确认。** 如果仍嫌快，优先在 440→480ms 之间微调，
不要再回到“结尾大幅减速”的曲线（会重新出现停顿/底部闪一下）。

临时对比页（`skin-options.html` / `theme-options.html`）已删除；要复现就按上面的描述重建，
或者直接在 5180 上让用户指。

## 1. 这件事的边界（用户明确说过的话）

- **只改 UI，不动软件本体的运行逻辑**。`core/` 里的流水线一行都不要改。
- 不加功能：不做字幕在线编辑、不做任务/历史删除入口、不做多任务队列、
  不做 `custom_terms.xlsx` 在线编辑。
- 换皮肤/换主题都必须**两套互不影响**。
- 用户不是程序员（他自己说“许愿式编程”）：解释要简单，不要堆术语；
  不确定的先问，别自作主张往前冲（上一轮擅自把 Apple 皮肤做完被批评过）。
- 每轮做完先汇报，等他确认再往下走。
- 用户明确要求：**顶部高亮和深浅色切换这两项现在都没解决对，不要标记为成功。**
  没拿到他的确认之前，只能写“已改，待验收”。

## 2. 三个服务（端口别搞混）

| 服务 | 启动方式 | 地址 | 说明 |
| --- | --- | --- | --- |
| 新前端 | `cd frontend && npm run dev` | http://localhost:5180 | strictPort；`/api` 代理到 8000 |
| 本地 API 桥 | `.venv\Scripts\python.exe server\serve.py` | http://127.0.0.1:8000 | 首次启动后台预热 `core/`；`/api/health` 的 `warm` |
| 老界面 | `streamlit run st.py`（用户自己开着的） | http://127.0.0.1:8501 | **别乱杀**，可能正在跑他的任务 |

两个开发服务的冷启动：API 首次约 100 秒（torch/whisperx），之后约 3 秒；前端 1 秒内。
调试参数：`?theme=light`、`?skin=apple`、`?wallpaper=visionos`、`?live=0`（轮询代替 SSE）。

> 2026-10-23 实测：Vite 只监听 `[::1]:5180`，请用 **http://localhost:5180**；
> 同一时刻用 `http://127.0.0.1:5180` 会连不上。用
> `netstat -ano | findstr :5180` 先确认监听地址。

## 3. 文件地图

```
frontend/
  index.html           首帧前写 data-vl-theme / data-skin / data-wallpaper，防闪
  src/
    App.tsx            663 行：三段式页面、真实状态、上传/下载/任务交互
    api.ts             后端客户端（含 SSE 订阅、上传进度）
    settings.ts        设置抽屉的字段声明（按协议/运行方式/TTS 方法动态生成）
    skin.tsx           Claude / Apple 皮肤 + 4 套壁纸的状态与持久化
    theme.tsx          深/浅色 + view-transition 圆形揭示
    i18n.ts            中英双语文案（成对，key 打错会直接显示 key）
    icons.tsx          内联 SVG 图标
    components/        TopBar · FlowBar · SettingsPanel · ui.tsx（卡片/步骤/进度/按钮）
    styles/
      tokens.css       Claude 皮肤 24 个颜色 token + color-mix 派生
      app.css          壳层与组件（含从 theme.css 搬过来的动效）
      skins/apple.css  488 行 Apple 皮肤，全部限定在 [data-skin="apple"] 下
  public/wallpapers/   4 套矢量壁纸（索诺玛/红杉/空间/蒙特利）
  scripts/smoke.tsx    SSR 冒烟测试（20 项）
  scripts/shot.py      截图助手（CDP 驱动无头 Edge，支持滚动/窄屏/hover）

server/                FastAPI 桥，不实现业务，只调 core/ 里已有的函数
  app.py serve.py state.py steps.py
  tasks_service.py api_tasks.py api_media.py api_files.py api_config.py
  smoke_api.py         接口冒烟测试（15 项）

docs/
  claude-skin-spec.md  从 Streamlit 皮肤抄出来的迁移基线（颜色/组件/行为契约）
  apple-skin-notes.md  Apple 皮肤做了什么、和设计稿差在哪、为什么
  ui-comparison.md     新旧界面逐屏对比 + 三个已定决策
design-preview/        Antigravity 的 Apple 设计稿（FINAL-HANDOFF.md 是它的规范）
core/st_utils/theme.css   ★ Claude 皮肤的真正参考实现（动效都在这里）
```

## 4. 怎么复验（每轮都跑）

```powershell
# 类型检查 + 产物构建
cd frontend; npm run build

# 前端 SSR 冒烟（20 项，含抽屉字段声明）
npx esbuild scripts/smoke.tsx --bundle --platform=node --format=cjs --outfile=scripts/smoke.cjs
node scripts/smoke.cjs                      # 期望 SMOKE OK

# 接口冒烟（15 项，会自己清理 output/）
cd ..; .venv\Scripts\python.exe server\smoke_api.py   # 期望 SMOKE OK

# 截图（真的看一眼，别只看日志）
.venv\Scripts\python.exe frontend\scripts\shot.py "http://localhost:5180/?live=0" shot.png `
  --size 1440x900 [--viewport 390x780] [--js "window.scrollTo(0,300)"] [--hover 640,320]
```

`shot.py` 拍完会按临时 profile 杀掉整棵 Edge 进程树（以前漏杀攒了 329 个）。

## 5. 已经做完并验过

- Claude 皮肤整体（token、深浅色、顶栏卡片、三段卡片、步骤、进度、下载、播放器）。
  **注意：圆形揭示和卡片顶部高亮这两项的最终手感仍未验收，见 0.1。**
- 真实链路：上传/链接下载 → 开始字幕 → SSE 进度 → 暂停/继续/停止 → 下载/ZIP/归档；
  官方 SRT 上传与移除；纯音频、官方 SRT 的配音锁定。
- 官方 SRT **拖拽上传**（虚线区、浏览文件、拖入高亮、非 .srt 拒绝）与上传后的绿色文件卡片；
  B/C 两列内容顶部对齐。用户已确认“2、3、4 可以”（提交 `9de6b74`）。
- 设置抽屉（滑杆图标）：LLM / 字幕 / 配音三组**可折叠分组**，读写 `config.yaml`；
  密钥只回显“已设置 + 打码”，永不回传明文；纯音频时“压制字幕”自动禁用。
- 字幕多选下载（pills，选一个下 SRT、多个打包 ZIP、选择写回 config）。
- “检查 API 是否可用”（真发一句请求，实测 CC Switch 3 秒返回可用）。
- 从 `theme.css` 搬过来的动效：分组表头 hover 高亮 + 图标歪头 + 箭头 180° 弹性旋转、
  展开高度动画；pills 悬停/按下/✓ 弹入；主按钮辉光 + 图标放大 + 水波纹；
  logo 歪头；上传区图标悬浮/拖入浮动；提示条滑入。
- 动效第二轮（对照 `theme.css` 补的）：状态 chip 的圆点 + 弹入 + 呼吸圆环；
  流程条运行态（数字实心、外圈旋转环、底部进度线、状态文字变色）与完成弹入；
  步骤行的扫光、完成光环、失败抖动、暂停底色；进度条渐变 + 流动斜纹；
  运行中卡片顶部扫光；开始按钮呼吸；拖拽高亮改成计数式（进出子元素不再闪）。
  同时删掉没人用的 `.vl-demo` / `.vl-tab` / `.vl-drawer-tabs`。
  **其中“卡片顶部高亮”的最终形态仍未通过，见 0.1 A。**
- 内容列宽 1040 → 1200。
- 界面语言切换会同时写 `localStorage` 和 `config.yaml` 的 `display_language`。
- Apple 皮肤（4 套壁纸、玻璃、深浅两套）——**已实现，暂停打磨**。

最近提交（从新到旧）：`dd63c3e` 顶部高亮 + 切换收尾（**待验收**） ·
`9de6b74` 列对齐 + SRT 拖拽 + 切换第一版 · `298495a` 交接文档 ·
`d161d08` 运行态与微动效 · `a7675c2` 交接文档 ·
`b0b26fa` 动效补齐 · `ca7a0bd` Apple 顶栏吸顶加厚 ·
`ee6b21f` 逐屏对比 · `0cd6cb8` 配音卡显示真实 TTS · `3fca4b2` Apple 皮肤 ·
`2deeedd` 多选下载 + 检查 API · `7614578` 截图工具清理 · `f0b3b61` 设置抽屉 ·
`2628abf` 自定义下拉箭头 · `fd3f6c0` 顶栏改成卡片 · `69c5862` 播放器与上传进度。

回滚点：`git reset --hard checkpoint-pre-react-migration`（React 迁移开始之前）。

## 6. 明确还没做

> **当前主线不是下面这些，而是 0.1 的两项**（顶部高亮、深浅色切换）。
> 没拿到用户确认前，不要推进下面的功能缺口，也不要把 0.1 标记成完成。

1. **Apple 皮肤暂停**（用户明确说等 Claude 定稿）。开关在抽屉最下面“外观皮肤”，
   别主动改它，也别在汇报里主推它。
2. 设计稿里 Apple 的 Hero 横幅、双语字幕表格、24 段声波、已归档面板、敲击音效 —— 都没做，
   前三项属于新增功能，和“只改 UI”的约定冲突（`docs/apple-skin-notes.md` 有解释）。
3. 设置抽屉比 Streamlit 侧栏少的几项：
   - 推理强度（`api.reasoning_effort_*` / `cc_switch_reasoning`）与提示缓存 `api.prompt_cache`
   - “刷新模型 / 获取模型列表”（CC Switch 映射、`/v1/models` 拉取）
   - `fish_tts.character` 现在是文本框，Streamlit 是从 `character_id_dict` 里下拉
4. 些微清理：`app.css` 的 `.vl-demo`、`.vl-tab`、`.vl-drawer-tabs` 已删；
   `i18n.ts` 里 `zipAll` 等几个 key 可能也空了（未确认，别为删 key 专门改代码）。
5. **最终怎么交付给普通用户**（两个服务怎么一起启动/打包）还没讨论过。

## 7. 已知坑（踩过的，别再踩）

1. **Vite 开发缓存会串版本**：连续快速改同一个文件（“临时文件+改名”的写法），
   第二次可能拿到上一版编译结果，表现是“代码改了页面没变”。
   → 重启 `npm run dev`。README 里已写。
2. **API 的媒体/任务状态在内存里**：重启 `serve.py` 之后界面回到空状态，这是设计如此。
3. **Windows 控制台编码**：流水线日志里有 emoji，cp936 会抛
   `'gbk' codec can't encode character '\U0001f3ac'` 把任务打死。
   已在 `server/serve.py` 把 stdout/stderr 重设为 UTF-8。
4. **纯音频是 5 步**（没有“合并到视频”），别按 6 步写断言。
5. **`burn_subtitles: false` 时**第 5 步显示 `/`（跳过），并且仍会生成一个 0 秒的
   `output_sub.mp4` 占位文件 —— 用户说先保留，别“顺手修”。
6. `output/` 是生成目录：测试造的假视频/假字幕要自己删干净（`output/` 整个删掉即可）。
7. `config.yaml` 里有用户自己的改动（`prompt_cache: false`、`subtitle_download_selection`），
   **一直没提交**，也不要帮他提交或还原。
8. **临时对比页不要放在系统 Temp 再用内置 browser_open 看**：内置浏览器只允许打开
   工作区内的文件，会对工作区外的 `file://` 路径报 “outside the workspace”，
   随后 final-answer readiness 会一直提示“写了但没看”。要用就放
   `frontend/dist/_preview/`（已被 git 忽略），看完删掉；或者直接用 `shot.py` 截图。
9. **不要把未验收的东西写成“已完成”**：用户会直接检查。当前 0.1 的两项只能写“已改，待验收”。

## 8. 下一个窗口建议的起手式

1. 先确认两个服务还在跑（5180 / 8000），不在就按第 2 节启动。
2. 跑第 4 节的三个自测，确认基线是绿的。
3. **先读 0.1，再问用户**：“顶部高亮现在具体哪里不对？是线粗、圆角、还是点亮动画没重播？”
   “深浅色切换 440ms 还嫌快吗？底部还会闪吗？” 让他截图指，别自己猜着改。
   —— 这是当前主线，别自己找活干；没确认前不要标记成功。
4. 如果要接着补功能，优先第 6 节第 3 条（设置抽屉缺的几项），因为那是“和 Streamlit 对齐”
   的缺口，不是新功能。
5. 改任何动效之前，**先去 `core/st_utils/theme.css` 里找参考实现**（`transition`、
   `@keyframes`、hover 规则），照着搬，别自己发明。
