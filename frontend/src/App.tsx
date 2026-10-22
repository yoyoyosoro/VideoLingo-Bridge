import { useEffect, useMemo, useState } from "react";
import { FlowBar, type FlowItem } from "./components/FlowBar";
import { TopBar } from "./components/TopBar";
import { Alert, Button, CardHead, Chip, MetaList, StepList, TaskProgress } from "./components/ui";
import { useI18n } from "./i18n";
import type { StepView, TaskState } from "./types";

const STEP_LABELS: Record<"zh" | "en", string[]> = {
  zh: [
    "WhisperX 词级转写",
    "NLP 与 LLM 句子切分",
    "摘要与多步翻译",
    "长句切分与时间轴对齐",
    "将字幕压制进视频",
    "生成字幕文件",
  ],
  en: [
    "WhisperX word-level transcription",
    "Sentence segmentation using NLP and LLM",
    "Summarization and multi-step translation",
    "Cutting and aligning long subtitles",
    "Merging subtitles into the video",
    "Generate subtitle files",
  ],
};

const DEMO_STATES: TaskState[] = ["idle", "running", "paused", "completed", "error"];

const DOWNLOADS = [
  { key: "original", icon: "download" as const },
  { key: "translation", icon: "download" as const },
  { key: "both", icon: "download" as const },
  { key: "bothRev", icon: "download" as const },
  { key: "zip", icon: "download" as const },
  { key: "burned", icon: "film" as const },
  { key: "dubbed", icon: "film" as const },
  { key: "dubAudio", icon: "music" as const },
];

function initialDemo(): TaskState {
  if (typeof window === "undefined") return "idle";
  const value = new URLSearchParams(window.location.search).get("demo");
  const allowed: TaskState[] = ["idle", "running", "paused", "completed", "error"];
  return allowed.includes(value as TaskState) ? (value as TaskState) : "idle";
}

export function App() {
  const { lang, t } = useI18n();
  const [demo, setDemo] = useState<TaskState>(initialDemo);
  const [step, setStep] = useState(2);

  // Simulated progress: one step every 1.1s while "running".
  useEffect(() => {
    if (demo !== "running") return;
    const id = window.setInterval(() => {
      setStep((current) => {
        if (current >= STEP_LABELS.zh.length - 1) {
          window.clearInterval(id);
          setDemo("completed");
          return current;
        }
        return current + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [demo]);

  const chooseDemo = (next: TaskState) => {
    setStep(0);
    setDemo(next);
  };

  const labels = STEP_LABELS[lang];
  const steps: StepView[] = useMemo(
    () =>
      labels.map((label, index) => {
        if (demo === "idle") return { label, state: "wait" as const };
        if (demo === "completed") return { label, state: "done" as const };
        if (demo === "error") {
          if (index < step) return { label, state: "done" as const };
          if (index === step) return { label, state: "failed" as const };
          return { label, state: "wait" as const };
        }
        if (index < step) return { label, state: "done" as const };
        if (index === step) return { label, state: (demo === "paused" ? "paused" : "now") as StepView["state"] };
        return { label, state: "wait" as const };
      }),
    [demo, labels, step],
  );

  const bDone = demo === "completed";
  const bRunning = demo === "running" || demo === "paused";
  const pct = bDone ? 100 : Math.round(((step + 1) / labels.length) * 100);
  const stepText = demo === "idle" ? "" : `(${Math.min(step + 1, labels.length)}/${labels.length}) ${labels[step]}`;

  const stateText: Record<StepView["state"], string> = {
    wait: t("waiting"),
    now: t("now"),
    done: t("done"),
    paused: t("paused"),
    failed: t("failed"),
  };

  const flowItems: FlowItem[] = [
    { target: "stage-a", num: 1, titleKey: "media", state: "done", sub: t("videoLoaded") },
    {
      target: "stage-b",
      num: 2,
      titleKey: "subtitles",
      state: bDone ? "done" : demo === "error" ? "fail" : demo === "paused" ? "warn" : bRunning ? "running" : "current",
      sub: bDone
        ? t("completed")
        : demo === "error"
          ? t("failed")
          : demo === "paused"
            ? `${t("paused")} (${step + 1}/${labels.length})`
            : bRunning
              ? t("running")
              : t("notStarted"),
    },
    {
      target: "stage-c",
      num: 3,
      titleKey: "dubbing",
      state: bDone ? "current" : "locked",
      sub: bDone ? t("notStarted") : t("waiting"),
    },
  ];

  const jump = (target: string) => {
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div className="vl-aurora" />
      <div className="vl-shell">
        <div className="vl-main">
          <TopBar />

          <Alert kind="info" title={t("welcome")} />

          <div className="vl-demo">
            <span>{t("demo")}</span>
            {DEMO_STATES.map((state) => (
              <button
                key={state}
                type="button"
                className="vl-chip"
                aria-pressed={demo === state}
                onClick={() => chooseDemo(state)}
              >
                {t(state === "error" ? "errorLabel" : state)}
              </button>
            ))}
            <span style={{ marginLeft: "auto" }}>{t("mockNote")}</span>
          </div>

          <FlowBar items={flowItems} onJump={jump} />

          {/* Stage A — media */}
          <section className="vl-card is-done" id="stage-a">
            <CardHead
              badge="a"
              title={t("stageA")}
              desc={t("stageADesc")}
              right={<Chip tone="green">{t("loaded")}</Chip>}
            />
            <div className="vl-cols" style={{ marginTop: 14 }}>
              <div className="vl-media">
                <span>16:9</span>
                <span className="mono">demo.mp4</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <MetaList
                  rows={[
                    { label: t("media"), value: "demo.mp4", icon: "film" },
                    { label: t("target"), value: "简体中文" },
                    { label: t("tts"), value: "Azure TTS" },
                  ]}
                />
                <div className="vl-row">
                  <Button icon="trash">{t("reselect")}</Button>
                </div>
              </div>
            </div>
          </section>

          {/* Stage B — subtitles */}
          <section
            className={`vl-card${
              bDone ? " is-done" : demo === "error" ? " is-error" : demo === "paused" ? " is-paused" : bRunning ? " is-active" : ""
            }`}
            id="stage-b"
          >
            <CardHead
              badge="b"
              title={t("stageB")}
              desc={t("stageBDesc")}
              right={
                <Chip
                  tone={bDone ? "green" : demo === "error" ? "red" : demo === "paused" ? "amber" : bRunning ? "blue" : ""}
                  pulse={bRunning && demo !== "paused"}
                >
                  {bDone
                    ? t("completed")
                    : demo === "error"
                      ? t("errorLabel")
                      : demo === "paused"
                        ? t("paused")
                        : bRunning
                          ? t("running")
                          : t("notStarted")}
                </Chip>
              }
            />
            <div className="vl-cols" style={{ marginTop: 14 }}>
              <StepList title={t("steps")} steps={steps} stateText={stateText} />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {bRunning ? (
                  <>
                    <TaskProgress
                      pct={pct}
                      stepText={stepText}
                      paused={demo === "paused"}
                      headText={demo === "paused" ? t("paused") : t("runningHead")}
                    />
                    <div className="vl-row">
                      <Button variant="primary" icon={demo === "paused" ? "play" : "pause"}>
                        {demo === "paused" ? t("resume") : t("pause")}
                      </Button>
                      <Button icon="stop">{t("stop")}</Button>
                    </div>
                  </>
                ) : demo === "error" ? (
                  <Alert kind="error" title={t("errorLabel")} body={<span className="mono">429 rate limited · retry later</span>} />
                ) : bDone ? (
                  <>
                    <Alert kind="success" title={t("completed")} body={t("subtitleFiles")} />
                    <div className="vl-downloads">
                      {DOWNLOADS.map((item) => (
                        <Button key={item.key} icon={item.icon}>
                          {t(item.key)}
                        </Button>
                      ))}
                    </div>
                    <div className="vl-foot">
                      <Button icon="archive">{t("archive")}</Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="vl-field">
                      <label className="vl-label" htmlFor="video-style">
                        {t("voice")}
                      </label>
                      <textarea
                        id="video-style"
                        className="vl-input"
                        rows={5}
                        placeholder={t("styleHint")}
                        defaultValue=""
                      />
                    </div>
                    <div className="vl-foot" style={{ marginTop: 0 }}>
                      <Button variant="primary" icon="play" onClick={() => chooseDemo("running")}>
                        {t("startSubs")}
                      </Button>
                      <span className="muted" style={{ fontSize: 12 }}>
                        6 {t("steps")}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Stage C — dubbing */}
          <section className="vl-card" id="stage-c" style={{ opacity: bDone ? 1 : 0.62 }}>
            <CardHead
              badge="c"
              title={t("stageC")}
              desc={t("stageCDesc")}
              right={<Chip>{bDone ? t("notStarted") : t("locked")}</Chip>}
            />
            <div className="vl-cols" style={{ marginTop: 14 }}>
              <div className="vl-media" style={{ aspectRatio: "auto", padding: 22 }}>
                <span>{t("currentDubbing")}</span>
                <span className="mono">azure_tts · zh-CN-YunfengNeural</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <MetaList
                  rows={[
                    { label: t("tts"), value: "Azure TTS" },
                    { label: t("target"), value: "简体中文" },
                  ]}
                />
                <div className="vl-foot" style={{ marginTop: 0 }}>
                  <Button variant="primary" icon="play" disabled={!bDone}>
                    {t("startAudio")}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
