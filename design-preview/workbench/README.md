# VideoLingo 界面预览 · workbench

独立高保真预览，仅使用模拟数据，不调用正式代码，不启动真实任务。

- 打开：直接双击 `index.html`，或运行 `.venv\Scripts\python.exe -m http.server 8511 --directory design-preview` 后访问 http://127.0.0.1:8511/workbench/
- 主题：顶栏右侧开关；默认深色；用户主动切换后写入 `localStorage["videolingo-theme"]`
- 配色方案（第二轮，预览用）：底部「配色方案」栏或键盘 `1`–`4`，也可用 `?palette=indigo|teal|dusk|classic`
  - A 靛夜 `indigo`、B 青屿 `teal`、C 暮霞 `dusk`、原版 `classic`
- 右下角「预览状态」面板仅用于跳转各种状态，不属于软件界面

文件：`index.html`（结构）、`styles.css`（基础组件 + 原版配色）、`palettes.css`（三套候选配色，各含深浅）、`motion.css`（动效）、`app.js`（模拟交互）。
