# 当前计划

## 目标
维护 VideoLingo Bridge 公开仓库的 `custom` 分支，补齐可交给 Agent 执行的安装与启动说明；本次不扩展产品功能。后续官方同步由用户另行发起。

## 当前实现
- 官方 SRT、视频风格、单选 SRT / 多选 ZIP、选择记忆与原始名称保留。
- 多协议 LLM 接入、CC Switch 逻辑模型与六档推理、Provider / 映射缓存隔离。
- 已提交的 PyAV、NLTK 和虚拟环境修复纳入说明。
- React 新界面和本地 API 桥已提交；两项 Claude 动效仍待用户验收，Apple 皮肤暂停。界面接续事项以 `docs/handoff-ui-migration.md` 为准。

## 验收标准与下一步
- 本地 API 与字幕针对性回归通过；暂存区无真实 Key、私人配置、模型或运行产物。
- `origin/custom` 与本地 `custom` 同步；真实配置按原始字节保留。
- 安装地址明确指向本仓库 `custom`；环境、依赖、新旧界面入口及检查边界可从 README 找到。
- 完整视频、多线程长任务及上游真实推理强度仍需独立验收；本轮不新增付费请求。
