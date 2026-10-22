# VideoLingo 前端（迁移中）

这是 React + TypeScript + Vite 的新前端骨架，用来逐步替换 Streamlit 界面。
当前阶段：**只做 UI 骨架与 Claude 皮肤的视觉对齐，业务数据全部为模拟值**，不连接任何真实任务。

## 运行

```bash
cd frontend
npm install
npm run dev      # http://127.0.0.1:5180
npm run build    # tsc 类型检查 + 产出 dist/
```

Streamlit 仍占 8501，两者互不影响；`/api` 已代理到 `127.0.0.1:8000`（后端尚未实现）。

## 预览参数（仅用于审阅，集成时应删除）

| 参数 | 作用 |
| --- | --- |
| `?theme=light` / `?theme=dark` | 直接以指定主题打开，绕过 localStorage |
| `?demo=running` / `paused` / `completed` / `error` | 直接展示对应任务状态 |

正常交互仍以「点击主题按钮 / 演示状态 chips」为准。

## 已迁移（对照 `docs/claude-skin-spec.md`）

- 24 个颜色 token + `color-mix` 派生 token，深色为默认，`html[data-vl-theme]` 切换。
- 主题持久化：`localStorage["videolingo-theme"]`，无记录时深色；多标签同步；view-transition 圆形揭示（`prefers-reduced-motion` 时降级）。
- 壳层：极光背景、1040px 主容器、透明吸顶栏、`--vl-aurora` 随主题变化。
- 组件：Brand / ThemeToggle / FlowBar / CardHead / Chip / Alert / StepList / TaskProgress / MetaList / Button。
- 五态：未开始、处理中（步骤推进 + 进度条）、已暂停（琥珀）、已完成（8 个下载项 + 归档）、失败（红色 + 错误信息）。
- 中英文切换（仅覆盖本页用到的文案）。

## 还没做

- FastAPI 后端与真实任务（上传、任务控制、进度推送、下载、归档）。
- Streamlit 控件对应的输入类组件：TextField / Select / Checkbox / Dropzone / Accordion / MediaPlayer。
- 侧栏三组设置（LLM / 字幕 / 配音）与 `config.yaml` 的读写。
- 官方 SRT 模式与纯音频模式的独立状态（等产品行为确认，见 spec 第 5.4 节）。
- 与现有界面逐屏像素对比。

## 目录

```
src/
  main.tsx            入口，挂载 Provider 与样式
  App.tsx             三段式页面与演示状态机
  theme.tsx           主题上下文（深色默认、持久化、揭示动画）
  i18n.ts             中英文文案
  icons.tsx           图标（直接 SVG，不再用 CSS mask）
  types.ts            状态与视图类型
  components/         TopBar、FlowBar、ui.tsx（卡片/步骤/进度/按钮等）
  styles/             tokens.css（设计 token）、app.css（壳层与组件样式）
scripts/smoke.tsx     SSR 冒烟测试（esbuild 打包成 cjs 后 node 运行）
```
