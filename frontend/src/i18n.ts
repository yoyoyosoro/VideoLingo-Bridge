import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";

type Lang = "zh" | "en";

const STORAGE_KEY = "videolingo-lang";

// [zh-CN, en]
const DICT: Record<string, [string, string]> = {
  brandSub: ["视频翻译 · 字幕 · AI 配音", "Video translation · Subtitles · AI dubbing"],

  themeDark: ["深色", "Dark"],
  themeLight: ["浅色", "Light"],
  themeToLight: ["切换到浅色主题", "Switch to light theme"],
  themeToDark: ["切换到深色主题", "Switch to dark theme"],

  media: ["媒体", "Media"],
  subtitles: ["字幕", "Subtitles"],
  dubbing: ["配音", "Dubbing"],

  welcome: [
    "这是 Claude 皮肤的 React 预览：布局、颜色、间距与现有 Streamlit 界面一致，数据为模拟值。",
    "React preview of the Claude skin: layout, colours and spacing match the current Streamlit UI; data is mocked.",
  ],

  stageA: ["下载或上传视频", "Download or Upload Video"],
  stageADesc: ["粘贴视频链接下载，或上传本地媒体文件", "Paste a video link to download, or upload a local media file"],
  stageB: ["翻译并生成字幕", "Translate and Generate Subtitles"],
  stageBDesc: ["转写、断句、翻译并生成字幕文件", "Transcribe, segment, translate and generate subtitle files"],
  stageC: ["配音", "Dubbing"],
  stageCDesc: ["生成配音音频并合入视频", "Generate dubbed audio and merge it into the video"],

  loaded: ["已载入", "Loaded"],
  pending: ["待处理", "Pending"],
  notStarted: ["未开始", "Not started"],
  running: ["处理中", "Running"],
  paused: ["已暂停", "Paused"],
  stopped: ["已停止", "Stopped"],
  done: ["已完成", "Done"],
  now: ["进行中", "In progress"],
  waiting: ["等待", "Waiting"],
  failed: ["失败", "Failed"],
  completed: ["已完成", "Completed"],
  errorLabel: ["错误", "Error"],
  locked: ["未解锁", "Locked"],
  waitingMedia: ["等待媒体", "Waiting for media"],

  steps: ["处理步骤", "Processing steps"],
  startSubs: ["开始处理字幕", "Start Processing Subtitles"],
  startAudio: ["开始配音处理", "Start Audio Processing"],
  pause: ["暂停", "Pause"],
  resume: ["继续", "Resume"],
  stop: ["停止", "Stop"],
  archive: ["归档到 history", "Archive to 'history'"],
  runningHead: ["处理中…", "Running..."],

  subtitleFiles: ["需要下载的字幕文件", "Subtitle files to download"],
  downloadSubtitle: ["下载字幕 SRT", "Download subtitle SRT"],
  zipSelected: ["下载选中的字幕 ZIP", "Download selected subtitles (ZIP)"],
  pickAll: ["全选", "Select all"],
  pickNone: ["全不选", "Select none"],
  pickEmpty: ["至少选一种字幕文件", "Select at least one subtitle file"],
  original: ["原字幕", "Original"],
  translation: ["翻译字幕", "Translation"],
  both: ["原文 + 译文", "Original + Translation"],
  bothRev: ["译文 + 原文", "Translation + Original"],
  zip: ["字幕 ZIP", "Subtitle ZIP"],
  burned: ["压制字幕视频", "Burned-in video"],
  dubbed: ["AI 配音视频", "Dubbed video"],
  dubAudio: ["配音音频", "Dubbing audio"],

  voice: ["视频背景 / 翻译风格（可选）", "Video context / translation style (optional)"],
  styleHint: [
    "描述视频背景、术语、语气和期望的翻译风格。",
    "Describe the video background, terminology, tone, and preferred translation style.",
  ],
  reselect: ["删除并重新选择", "Delete and Reselect"],

  demo: ["演示状态", "Demo state"],
  idle: ["默认", "Idle"],
  mockNote: ["界面数据为模拟值，未连接真实任务", "Mock data only, no real task is running"],
  videoLoaded: ["视频已载入", "Video loaded"],
  audioOnlyNote: ["纯音频输入只生成字幕文件，不生成视频", "Audio-only input produces subtitle files only"],
  currentDubbing: ["当前配音设置", "Current dubbing settings"],
  tts: ["TTS", "TTS"],
  target: ["目标", "Target"],

  warmTitle: ["本地服务正在预热", "Local service is warming up"],
  warmBody: [
    "首次启动要加载处理引擎，通常需要几十秒。",
    "The processing engine loads on first start; this usually takes a few tens of seconds.",
  ],
  apiDownTitle: ["连接不上本地服务", "Cannot reach the local service"],
  apiDownBody: [
    "请在项目目录运行 .venv\\Scripts\\python.exe server\\serve.py，然后刷新本页。",
    "Run .venv\\Scripts\\python.exe server\\serve.py in the project folder, then refresh this page.",
  ],
  uploadTitle: ["把视频或音频拖到这里", "Drop a video or audio file here"],
  uploadHint: [
    "或点击选择文件 · MP4 / MOV / MKV / WAV / MP3",
    "or click to browse · MP4 / MOV / MKV / WAV / MP3",
  ],
  or: ["或", "or"],
  urlLabel: ["视频链接", "Video link"],
  urlPlaceholder: ["https://www.youtube.com/watch?v=...", "https://www.youtube.com/watch?v=..."],
  resolution: ["分辨率", "Resolution"],
  downloadVideo: ["下载视频", "Download Video"],
  uploading: ["正在上传…", "Uploading..."],
  downloading: ["正在下载视频…", "Downloading video..."],
  starting: ["正在启动…", "Starting..."],
  officialSrt: ["上传官方 SRT", "Upload official SRT"],
  officialLoaded: ["已使用官方字幕", "Official subtitles in use"],
  removeSrt: ["移除官方字幕", "Remove official subtitles"],
  originalSubtitles: ["原始字幕（可选）", "Original subtitles (optional)"],
  srtDrop: ["将 SRT 文件拖到这里", "Drop an SRT file here"],
  srtDropHint: ["或点击选择 · 仅支持 .srt", "or click to browse · .srt only"],
  browseFiles: ["浏览文件", "Browse files"],
  srtSelected: ["已选择字幕：", "Selected subtitle: "],
  srtSelectedBody: [
    "已上传官方字幕：使用官方时间轴并跳过 Whisper / ASR。",
    "Subtitle uploaded: use official timestamps and skip Whisper / ASR.",
  ],
  srtNotUploaded: [
    "未上传字幕：使用现有 Whisper / ASR 流程。",
    "No subtitle uploaded: use the existing Whisper / ASR flow.",
  ],
  srtOnlyError: ["仅支持 .srt 文件", "Only .srt files are supported"],
  deleteMedia: ["删除并重新选择", "Delete and reselect"],
  fileSize: ["大小", "Size"],
  typeLabel: ["类型", "Type"],
  zipAll: ["字幕 ZIP", "Subtitle ZIP"],
  downloadsTitle: ["可下载文件", "Available files"],
  noFiles: ["还没有生成文件", "No files generated yet"],
  audioOnlyLocked: ["纯音频输入不生成视频，也不进入配音", "Audio-only input has no video and no dubbing"],
  officialLocked: ["官方 SRT 模式不进入配音", "Official SRT mode skips dubbing"],
  readyHint: ["载入媒体后即可开始", "Load media to begin"],
  okLabel: ["确定", "OK"],
  notForAudio: ["纯音频不适用", "Not for audio-only"],
  notInOfficial: ["官方 SRT 不适用", "Not in official SRT mode"],

  setTitle: ["设置", "Settings"],
  setClose: ["关闭", "Close"],
  setReload: ["重新读取", "Reload"],
  setLoading: ["读取配置中…", "Loading settings..."],
  setFooter: [
    "这些值都写在 config.yaml 里，和 Streamlit 侧栏是同一份配置。",
    "These values live in config.yaml and are shared with the Streamlit sidebar.",
  ],
  setErrorTitle: ["保存失败", "Could not save"],
  setSaving: ["保存中…", "Saving..."],
  setSaved: ["已保存", "Saved"],
  setFailed: ["保存失败", "Failed"],
  setClear: ["清除", "Clear"],
  setSecretSet: ["已设置", "Set"],
  setSecretUnset: ["未设置", "Not set"],
  setTabLlm: ["LLM", "LLM"],
  setTabSubs: ["字幕", "Subtitles"],
  setTabDub: ["配音", "Dubbing"],

  setProtocol: ["连接方式", "API connection"],
  setProtocolOpenai: ["OpenAI 兼容接口", "OpenAI-compatible"],
  setProtocolClaude: ["Claude Messages API", "Claude Messages API"],
  setProtocolCc: ["CC Switch · Claude Code", "CC Switch · Claude Code"],
  setCcSwitchUrl: ["CC Switch 本地地址", "CC Switch local URL"],
  setCcSwitchHint: [
    "在 CC Switch 的 Claude Code 页面选好供应商和 Key，并启动本地路由；模型和 Key 都由 CC Switch 管。",
    "Pick the provider and key on CC Switch's Claude Code page and start local routing; CC Switch owns the model and key.",
  ],
  setCcSwitchModelHint: [
    "CC Switch 把这个逻辑模型名映射到当前供应商的实际模型。",
    "CC Switch maps this logical model onto the active provider's real model.",
  ],
  setApiKey: ["API Key", "API Key"],
  setApiKeyHint: [
    "留空表示不改动；输入新 Key 后离开输入框即保存。",
    "Leave empty to keep the current key; a new key saves when you leave the field.",
  ],
  setBaseUrl: ["Base URL", "Base URL"],
  setBaseUrlHint: [
    "OpenAI 兼容接口，会自动补 /v1/chat/completions。",
    "OpenAI-compatible; /v1/chat/completions is appended automatically.",
  ],
  setBaseUrlHintClaude: [
    "Claude 原生接口，会自动补 /v1/messages。",
    "Native Claude API; /v1/messages is appended automatically.",
  ],
  setModel: ["模型", "Model"],
  setModelHint: [
    "填供应商文档里的模型名，例如 gpt-4o-mini、claude-sonnet-4。",
    "Use the model name from your provider, e.g. gpt-4o-mini or claude-sonnet-4.",
  ],
  setJsonMode: ["模型支持 JSON 模式", "Model supports JSON mode"],
  setJsonModeHint: [
    "只对支持 JSON 输出的模型打开，能少一次解析失败重试。",
    "Turn on only for models with JSON output; it avoids a parse-failure retry.",
  ],

  setRecogLang: ["识别语言", "Recognition language"],
  setRecogLangHint: [
    "选“自动检测”由 Whisper 判断；已知语言时指定会更准。",
    "Auto lets Whisper decide; naming the language is more accurate.",
  ],
  setLangAuto: ["自动检测", "Auto-detect"],
  setWhisperModel: ["Whisper 模型", "Whisper model"],
  setWhisperModelHint: [
    "large-v3 最准但最慢；turbo 快一些，适合先试跑。",
    "large-v3 is the most accurate but slowest; turbo is faster for a first pass.",
  ],
  setRuntime: ["WhisperX 运行方式", "WhisperX runtime"],
  setRuntimeHint: ["本地运行需要 8GB 以上显存。", "The local runtime needs 8GB+ of VRAM."],
  setRuntimeLocal: ["本地（需要显存）", "Local (needs VRAM)"],
  setElevenKey: ["ElevenLabs API Key", "ElevenLabs API key"],
  setTargetLang: ["目标语言", "Target language"],
  setTargetLangHint: [
    "用自然语言写就行，比如“简体中文”“English with slang”。",
    "Natural language works, e.g. “简体中文” or “English with slang”.",
  ],
  setDemucs: ["人声分离增强", "Vocal separation"],
  setDemucsHint: ["背景音乐大的视频建议打开，代价是更慢。", "Recommended for music-heavy audio; costs extra time."],
  setBurn: ["压制字幕进视频", "Burn subtitles into video"],
  setBurnHint: ["打开会多输出一个带硬字幕的视频文件。", "Produces an extra video with hardcoded subtitles."],
  setBurnAudioHint: ["纯音频输入只生成字幕文件，不生成视频。", "Audio-only input produces subtitle files only."],

  setTtsMethod: ["TTS 方法", "TTS method"],
  setTtsSfFish: ["SiliconFlow Fish TTS", "SiliconFlow Fish TTS"],
  setTtsCustom: ["自定义 TTS", "Custom TTS"],
  setTtsCosy: ["SiliconFlow CosyVoice2", "SiliconFlow CosyVoice2"],
  setTtsKey: ["API Key", "API Key"],
  setTtsKeyHint: [
    "多数 TTS 通过 302.ai 转发，填 302.ai 的 Key。",
    "Most TTS methods go through 302.ai; use your 302.ai key.",
  ],
  setVoice: ["音色", "Voice"],
  setCharacter: ["角色", "Character"],
  setSovitsCharacter: ["SoVITS 角色", "SoVITS character"],
  setMode: ["模式", "Mode"],
  setModePreset: ["预置音色", "Preset voice"],
  setModeRefer: ["参考音频（稳定）", "Reference audio (stable)"],
  setModeDynamic: ["参考音频（动态）", "Reference audio (dynamic)"],
  setReferMode: ["参考音频模式", "Reference audio mode"],
  setReferMode1: ["模式 1：只用自带的参考音频", "Mode 1: provided reference only"],
  setReferMode2: ["模式 2：用视频里的第一段音频", "Mode 2: first audio from the video"],
  setReferMode3: ["模式 3：用视频里每段音频", "Mode 3: each audio from the video"],

  setCheckApi: ["检查 API 是否可用", "Test the API"],
  setCheckApiHint: [
    "会真的向模型发一句测试请求，可能花掉一点额度、等几秒。",
    "Sends one tiny request to the model; costs a few tokens and takes a moment.",
  ],
  setCheckOk: ["可以正常调用", "Works"],
  setCheckRun: ["开始检查", "Test now"],
  setCheckFail: ["调用失败", "Failed"],
  setChecking: ["检查中…", "Testing..."],

  appearance: ["外观皮肤", "Skin"],
  appearanceHint: [
    "Claude 是原来那套；Apple 是流光毛玻璃 + 动态壁纸，两套样式完全隔离。",
    "Claude is the original look; Apple is glassmorphism over vector wallpapers. The two never share styles.",
  ],
  skinClaude: ["Claude 皮肤", "Claude"],
  skinApple: ["Apple 流光", "Apple glass"],
  wallpaper: ["壁纸", "Wallpaper"],
  wallSonoma: ["索诺玛", "Sonoma"],
  wallSequoia: ["红杉", "Sequoia"],
  wallVisionos: ["空间", "VisionOS"],
  wallMonterey: ["蒙特利", "Monterey"],
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };

const I18nContext = createContext<Ctx | null>(null);

function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);

  // First visit: adopt whatever config.yaml says, so both UIs start the same.
  useEffect(() => {
    let stored = false;
    try {
      stored = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      /* private mode */
    }
    if (stored) return;
    api
      .config()
      .then((config) => {
        const value = config.values["display_language"];
        if (typeof value === "string" && value.toLowerCase().startsWith("en")) setLangState("en");
      })
      .catch(() => undefined);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode */
    }
    // Keep config.yaml in step (the Streamlit sidebar writes this same key), so
    // the choice survives a reload in either UI.
    void api.patchConfig({ display_language: next === "en" ? "en" : "zh-CN" }).catch(() => undefined);
  }, []);

  const t = useCallback(
    (key: string) => {
      const entry = DICT[key];
      if (!entry) return key;
      return lang === "en" ? entry[1] : entry[0];
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return createElement(I18nContext.Provider, { value }, children);
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
