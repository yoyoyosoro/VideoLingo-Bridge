# VideoLingo UI 设计方案归档与 Codex 交接说明文档
> **归档方案名称**：方案一 · Material Design 3 蓝调微阶与中性深灰底版 (v1-MD3-Harmony)  
> **归档日期**：2026-10-20  
> **归档位置**：`design-preview/archive/v1-md3-harmony/`  
> **实时独立服务**：`http://127.0.0.1:8510/` (支持本地免依赖直接打开预览)  
> **主要状态**：用户已确认此版本并要求固定留档，待后续对比其他设计风格。

---

## 一、方案核心视觉规范 (Design Tokens)

### 1. 颜色规范 (Color Palette)
本方案实现了**亮色 30% 宝蓝微调和**与**深色纯粹中性深灰底**的双主题系统，彻底解决了“单调全蓝”与“彩虹杂色”的两极问题。

#### 亮色模式 (Light Theme · 30% 科技宝蓝微阶)
* **核心品牌基底 (85%+)**：沉稳深宝蓝 `#1D4ED8` / `#2563EB`
* **画布背景**：`#F8FAFC` (Slate 50)
* **卡片底色**：`#FFFFFF`，外边框细线 `#D8E0E9`
* **三阶段微阶调**：
  * **Stage 1 (视频获取)**：深天青蓝 `#0369A1` / `#0284C7`，浅底容器 `#E0F2FE`
  * **Stage 2 (字幕翻译)**：纯正深宝蓝 `#1D4ED8` / `#2563EB`，浅底容器 `#EFF6FF`
  * **Stage 3 (配音混流)**：深海军蓝 `#1E40AF` / `#1E3A8A`，浅底容器 `#F1F5F9`

#### 深色模式 (Dark Theme · 纯中性高级深灰底 · 默认启动)
* **核心画板底色**：`#121214` (纯中性黑炭灰，0% 蓝饱和度，不偏色)
* **卡片与抽屉底色**：`#18181B` (Zinc 900)
* **次级容器 / 步骤条底色**：`#202024`
* **表单输入框 / 下拉框底色**：`#1E1E22`
* **区块细分割线 (提升至舒适对比度)**：
  * 卡片边框 / 头部划线 / 表格分隔线：`#38383E` (1px)
  * 输入框边框：`#383840` (聚焦时为 `#3B82F6` 科技高亮光环)
  * 悬浮卡片微光：`#4B4B54`
* **文字对比度**：
  * 主文字：`#F4F4F5` (Zinc 100)
  * 副文字 / 说明标签：`#A1A1AA` (Zinc 400)
* **阶段微阶点缀 (仅作 1px 细线、圆标数字与徽章 Accent，绝不大面积泼洒蓝色)**：
  * Stage 1：天青微蓝 `#38BDF8`
  * Stage 2：宝蓝高光 `#60A5FA`
  * Stage 3：淡冰蓝 `#93C5FD`

---

## 二、表单与排版核心规范 (Typography & Forms)

### 1. 表单标签统一居于框体正上方 (Top-Aligned Labels)
* **规范定义**：彻底抛弃 Material Design 传统的浮动切线标签（Outlined Floating Label），统一改为现代桌面生产力标准（Linear/Vercel/GitHub 规范）；
* **Label 样式**：`display: block; font-size: 0.8125rem; font-weight: 600; margin-bottom: 6px;`
* **输入框规范**：
  * 常规单行输入框、密码框、下拉选择器统一固定为 `44px` 高度，文字垂直居中；
  * 长文本框（Textarea）内部 padding `10px 14px`，保持等宽边距；
  * 下拉箭头由右侧绝对定位并锁定 `pointer-events: none`。

### 2. 空间与间距体系 (Spacing & Elevation)
* 全局最大容器宽度：`1280px` (居中对齐，外侧 padding `24px 20px 88px`)；
* 阶段卡片垂直间距：`24px`；
* 卡片圆角：`12px` (`--md-sys-shape-corner-medium`)；
* 按钮圆角：`9999px` (`--md-sys-shape-corner-full`)。

---

## 三、代码文件与现有工程映射表 (For Codex Implementation)

| 归档文件 / 模块 | 原软件对应源码位置 | 实现建议与功能边界 |
| :--- | :--- | :--- |
| **Top App Bar** | `st.py` (L505-L534) | 原顶部标题、多语言选择器、videolingo.io 及 GitHub Star 按钮，提取至统一 Header |
| **Settings Drawer** | `core/st_utils/sidebar_setting.py` | 全局抽屉式参数配置面板，包含 CC Switch / OpenAI 协议切换、模型映射、ASR 与 TTS 配置 |
| **Stage 1 (媒体输入)** | `core/st_utils/download_video_section.py` | YouTube 链接下载与本地拖拽上传 Segment 切换，包含官方 SRT 可选挂载卡片 |
| **Stage 2 (字幕翻译)** | `st.py` (L310-L418) | 5 步字幕流水线、字幕长度微调折叠项、双语字幕对照检查表格、ZIP 打包下载 |
| **Stage 3 (配音混流)** | `st.py` (L445-L500) | 5 步配音流水线、发音人音色卡、output_dub.mp4 视频播放与成片归档 |
| **Task Progress Panel** | `st.py` (L49-L119 `_task_control_panel`) | 统一的线性进度条、任务状态 Pill、暂停/恢复/停止按钮 |

---

## 四、使用到的静态资源清单

* `assets/logo.svg`：VideoLingo 矢量徽标
* `assets/logo.png`：VideoLingo 高清光栅位图

---

## 五、状态机及交互模拟说明 (Simulator Specification)

本预览内置一套完整的状态控制器（位于 `app.js` 的 `stateMachine`）：
1. **`initial` (初始空状态)**：媒体未载入，阶段 2 与阶段 3 折叠并半透明锁定；
2. **`media_ready` (媒体就绪)**：阶段 1 切换为带元数据的影院级视频播放窗口，阶段 2 解锁可用；
3. **`text_running` (字幕生成中)**：阶段 2 展现动态进度条（45%）、子步骤当前执行项高亮，具备暂停与停止模拟；
4. **`text_done` (字幕生成完成)**：阶段 2 呈现双语对照表格与 ZIP 下载，阶段 3 解锁可用；
5. **`dubbing_running` (配音合成中)**：阶段 3 展现配音切片生成进度（68%）与实时切片计数；
6. **`all_done` (全流程完成)**：展现最终双语配音合成成片、音频对齐数据及下载按钮；
7. **`error` (异常报错)**：展示 API 429 报错重试场景。

*注：Codex 后续落地时，各状态直接绑定 Streamlit 原有 `st.session_state` 对应变量即可，无须改变后端业务逻辑。*
