import { createContext, createElement, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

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
  stageADesc: ["已载入视频文件", "Loaded video file"],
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

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode */
    }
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
