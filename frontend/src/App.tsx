import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { api, formatBytes, subscribeTasks, type ConfigResponse, type DownloadItem, type MediaInfo, type TaskStatus } from "./api";
import { FlowBar, type FlowItem } from "./components/FlowBar";
import { Icon } from "./icons";
import { TopBar } from "./components/TopBar";
import { SettingsPanel } from "./components/SettingsPanel";
import { asString, ttsMethodLabel } from "./settings";
import { Alert, Button, CardHead, Chip, MediaPlayer, MetaList, StepList, SubTitle, TaskProgress } from "./components/ui";
import { useI18n } from "./i18n";
import type { ChipTone } from "./types";

const RESOLUTIONS = ["360p", "1080p", "best"];


function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function App() {
  const { t } = useI18n();

  const [warm, setWarm] = useState<boolean | null>(null);
  const [apiDown, setApiDown] = useState(false);
  const [media, setMedia] = useState<MediaInfo | null>(null);
  const [tasks, setTasks] = useState<{ text: TaskStatus; audio: TaskStatus } | null>(null);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [style, setStyle] = useState("");
  const [url, setUrl] = useState("");
  const [resolution, setResolution] = useState("1080p");
  const [dragging, setDragging] = useState(false);
  const [srtDragging, setSrtDragging] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [srtPick, setSrtPick] = useState<string[] | null>(null);
  const [config, setConfig] = useState<ConfigResponse | null>(null);

  const mediaInput = useRef<HTMLInputElement>(null);
  const srtInput = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const srtDragDepth = useRef(0);

  const refresh = useCallback(async () => {
    const [mediaInfo, taskSnapshot, downloadList] = await Promise.all([api.media(), api.tasks(), api.downloads()]);
    setMedia(mediaInfo);
    setTasks(taskSnapshot);
    setDownloads(downloadList.items);
  }, []);

  // Wait for the pipeline import, then load the current state.
  useEffect(() => {
    let alive = true;
    let timer: number | undefined;

    const boot = async () => {
      try {
        const health = await api.health();
        if (!alive) return;
        setApiDown(false);
        setWarm(health.warm);
        if (!health.warm) {
          timer = window.setTimeout(boot, 1500);
          return;
        }
        await refresh();
      } catch {
        if (!alive) return;
        setApiDown(true);
        timer = window.setTimeout(boot, 3000);
      }
    };

    void boot();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [refresh]);

  // Config snapshot: the saved subtitle selection plus what stage C displays
  // (TTS method and target language used to be hard-coded mock text).
  const loadConfig = useCallback(async () => {
    try {
      const config = await api.config();
      setConfig(config);
      const saved = config.values["subtitle_download_selection"];
      if (Array.isArray(saved)) setSrtPick(saved.filter((name): name is string => typeof name === "string"));
    } catch {
      /* the drawer surfaces config errors; this snapshot is only for display */
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  // Live task state over SSE. `?live=0` switches to polling, which is also the
  // fallback path when EventSource is unavailable (and what screenshots use).
  const live = typeof window === "undefined" ? true : new URLSearchParams(window.location.search).get("live") !== "0";
  useEffect(() => {
    if (!warm) return undefined;
    if (!live) {
      const timer = window.setInterval(() => {
        api
          .tasks()
          .then(setTasks)
          .catch(() => undefined);
      }, 1500);
      return () => window.clearInterval(timer);
    }
    return subscribeTasks((payload) => setTasks(payload));
  }, [warm, live]);

  const textState = tasks?.text.state;
  const audioState = tasks?.audio.state;

  useEffect(() => {
    if (textState !== "completed" && audioState !== "completed") return;
    void api
      .downloads()
      .then((list) => setDownloads(list.items))
      .catch(() => undefined);
  }, [textState, audioState]);

  const run = useCallback(
    async (label: string, action: () => Promise<unknown>) => {
      setBusy(label);
      setError(null);
      try {
        await action();
        await refresh();
      } catch (err) {
        setError(message(err));
      } finally {
        setBusy(null);
      }
    },
    [refresh],
  );

  const downloadZip = async (names: string[]) => {
    const response = await api.zipSubtitles(names);
    if (!response.ok) throw new Error(`ZIP ${response.status}`);
    const blob = await response.blob();
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "subtitles.zip";
    anchor.click();
    URL.revokeObjectURL(href);
  };

  const uploadFile = async (file: File) => {
    setBusy("upload");
    setError(null);
    setUploadPct(0);
    try {
      await api.uploadMediaWithProgress(file, setUploadPct);
      await refresh();
    } catch (err) {
      setError(message(err));
    } finally {
      setUploadPct(null);
      setBusy(null);
    }
  };

  const uploadSrt = (file: File) => {
    if (!/\.srt$/i.test(file.name)) {
      setError(t("srtOnlyError"));
      return;
    }
    void run("srt", () => api.uploadSourceSrt(file));
  };
  const text = tasks?.text;
  const audio = tasks?.audio;

  const textDone = text?.state === "completed" || downloads.some((item) => item.name === "trans.srt");
  const audioDone = audio?.state === "completed" || downloads.some((item) => item.name === "dub.mp3");
  const official = Boolean(media?.official_srt);
  const audioOnly = Boolean(media?.audio_only);
  const loaded = Boolean(media?.loaded);
  const canDub = loaded && textDone && !audioOnly && !official;
  const subtitles = downloads.filter((item) => item.group === "subtitle");
  const otherDownloads = downloads.filter((item) => item.group !== "subtitle");

  // Which subtitle files the download button ships. Mirrors the Streamlit
  // multiselect, and persists to config.yaml (subtitle_download_selection) so
  // both UIs remember the same choice.
  const subtitleNames = subtitles.map((item) => item.name);
  const pickedNames = (srtPick ?? subtitleNames).filter((name) => subtitleNames.includes(name));
  const allPicked = subtitleNames.length > 0 && pickedNames.length === subtitleNames.length;

  const toggleSubtitlePick = (name: string) => {
    const next = pickedNames.includes(name)
      ? pickedNames.filter((item) => item !== name)
      : [...pickedNames, name];
    setSrtPick(next);
    void api.patchConfig({ subtitle_download_selection: next }).catch(() => undefined);
  };

  const toggleAllSubtitles = () => {
    const next = allPicked ? [] : subtitleNames;
    setSrtPick(next);
    void api.patchConfig({ subtitle_download_selection: next }).catch(() => undefined);
  };

  const flowItems: FlowItem[] = [
    {
      target: "stage-a",
      num: 1,
      titleKey: "media",
      state: loaded ? "done" : "current",
      sub: loaded ? (media?.name ?? "") : t("waitingMedia"),
    },
    {
      target: "stage-b",
      num: 2,
      titleKey: "subtitles",
      state: !loaded
        ? "locked"
        : textDone
          ? "done"
          : text?.state === "error"
            ? "fail"
            : text?.state === "paused" || text?.state === "stopped"
              ? "warn"
              : text?.active
                ? "running"
                : "current",
      sub: !loaded
        ? t("waitingMedia")
        : textDone
          ? t("completed")
          : text?.state === "error"
            ? t("failed")
            : text?.state === "paused"
              ? t("paused")
              : text?.active
                ? t("running")
                : t("notStarted"),
      progress: text?.progress,
    },
    {
      target: "stage-c",
      num: 3,
      titleKey: "dubbing",
      state: !canDub
        ? "locked"
        : audioDone
          ? "done"
          : audio?.state === "error"
            ? "fail"
            : audio?.state === "paused" || audio?.state === "stopped"
              ? "warn"
              : audio?.active
                ? "running"
                : "current",
      sub: !canDub
        ? audioDone
          ? t("completed")
          : audioOnly
            ? t("notForAudio")
            : official
              ? t("notInOfficial")
              : t("waiting")
        : audioDone
          ? t("completed")
          : audio?.active
            ? t("running")
            : t("notStarted"),
      progress: audio?.progress,
    },
  ];

  const jump = (target: string) => {
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tone = (status: TaskStatus | undefined, done: boolean): ChipTone => {
    if (done) return "green";
    if (status?.state === "error") return "red";
    if (status?.state === "paused" || status?.state === "stopped") return "amber";
    if (status?.active) return "blue";
    return "";
  };

  const label = (status: TaskStatus | undefined, done: boolean) => {
    if (done) return t("completed");
    if (status?.state === "error") return t("errorLabel");
    if (status?.state === "paused") return t("paused");
    if (status?.state === "stopped") return t("stopped");
    if (status?.active) return t("running");
    return t("notStarted");
  };

  const stepStates = (status: TaskStatus | undefined) => {
    const states: Record<"wait" | "now" | "done" | "paused" | "failed" | "skipped", string> = {
      wait: t("waiting"),
      now: t("now"),
      done: t("done"),
      paused: t("paused"),
      failed: t("failed"),
      skipped: "/",
    };
    void status;
    return states;
  };

  const stepText = (status: TaskStatus | undefined) =>
    status && status.current_step >= 0
      ? `(${status.current_step + 1}/${status.total_steps}) ${status.current_label}`
      : "";

  return (
    <>
      <div className="vl-aurora" />
      <div className="vl-shell">
        <div className="vl-main">
          <TopBar onOpenSettings={() => setSettingsOpen(true)} />

          {apiDown ? <Alert kind="error" title={t("apiDownTitle")} body={t("apiDownBody")} /> : null}
          {!apiDown && warm === false ? <Alert kind="info" title={t("warmTitle")} body={t("warmBody")} /> : null}
          {error ? <Alert kind="error" title={t("errorLabel")} body={<span className="mono">{error}</span>} /> : null}
          {busy ? (
            <Alert kind="info" title={t(busy === "upload" || busy === "srt" ? "uploading" : busy === "url" ? "downloading" : "starting")} />
          ) : null}

          <FlowBar items={flowItems} onJump={jump} />

          {/* Stage A — media */}
          <section className={`vl-card${loaded ? " is-done" : " is-active"}`} id="stage-a">
            <CardHead
              badge="a"
              title={t("stageA")}
              desc={loaded ? (media?.type === "video" ? t("videoLoaded") : t("audioOnlyNote")) : t("stageADesc")}
              right={<Chip tone={loaded ? "green" : ""}>{loaded ? t("loaded") : t("pending")}</Chip>}
            />

            {!loaded ? (
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  className={`vl-drop${dragging ? " drag" : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => mediaInput.current?.click()}
                  onKeyDown={(event) => event.key === "Enter" && mediaInput.current?.click()}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    dragDepth.current += 1;
                    setDragging(true);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => {
                    // dragleave also fires when crossing into a child, so only
                    // clear once the pointer has left the dropzone for real.
                    dragDepth.current = Math.max(0, dragDepth.current - 1);
                    if (dragDepth.current === 0) setDragging(false);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    dragDepth.current = 0;
                    setDragging(false);
                    const file = event.dataTransfer.files?.[0];
                    if (file) void uploadFile(file);
                  }}
                >
                  <Icon name="upload" size={20} className="vl-drop-ico" />
                  <b>{t("uploadTitle")}</b>
                  <span>{t("uploadHint")}</span>
                </div>

                {uploadPct !== null ? (
                  <div className="vl-upload">
                    <span>
                      {t("uploading")} {uploadPct}%
                    </span>
                    <div className="vl-bar" style={{ "--p": `${uploadPct}%` } as CSSProperties}>
                      <i />
                    </div>
                  </div>
                ) : null}

                <div className="vl-or">{t("or")}</div>

                <div className="vl-url-row">
                  <div className="vl-field" style={{ flex: 1 }}>
                    <label className="vl-label" htmlFor="media-url">
                      {t("urlLabel")}
                    </label>
                    <input
                      id="media-url"
                      className="vl-input short"
                      placeholder={t("urlPlaceholder")}
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                    />
                  </div>
                  <div className="vl-field" style={{ width: 118 }}>
                    <label className="vl-label" htmlFor="media-res">
                      {t("resolution")}
                    </label>
                    <span className="vl-select">
                      <select
                        id="media-res"
                        className="vl-input short"
                        value={resolution}
                        onChange={(event) => setResolution(event.target.value)}
                      >
                        {RESOLUTIONS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    icon="download"
                    disabled={!url.trim() || busy !== null}
                    onClick={() => run("url", () => api.downloadUrl(url, resolution.replace("p", "")))}
                  >
                    {t("downloadVideo")}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="vl-cols" style={{ marginTop: 14 }}>
                  <MediaPlayer kind={media?.type === "video" ? "video" : "audio"} src={api.mediaFileUrl(media?.name)} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <MetaList
                    rows={[
                      { label: t("media"), value: media?.name ?? "", icon: media?.type === "video" ? "film" : "music" },
                      { label: t("fileSize"), value: media?.size ? formatBytes(media.size) : "—" },
                      {
                        label: t("subtitles"),
                        value: official ? (media?.source_srt_name ?? t("officialLoaded")) : t("notStarted"),
                      },
                    ]}
                  />
                  <div className="vl-srt">
                    <SubTitle>{t("originalSubtitles")}</SubTitle>
                    {official ? (
                      <div className="vl-file-pill">
                        <span className="ico"><Icon name="check" size={16} /></span>
                        <div className="txt">
                          <b>{t("srtSelected")}{media?.source_srt_name ?? ""}</b>
                          <span>{t("srtSelectedBody")}</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`vl-drop vl-drop-srt${srtDragging ? " drag" : ""}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => srtInput.current?.click()}
                          onKeyDown={(event) => event.key === "Enter" && srtInput.current?.click()}
                          onDragEnter={(event) => {
                            event.preventDefault();
                            srtDragDepth.current += 1;
                            setSrtDragging(true);
                          }}
                          onDragOver={(event) => {
                            event.preventDefault();
                            setSrtDragging(true);
                          }}
                          onDragLeave={() => {
                            srtDragDepth.current = Math.max(0, srtDragDepth.current - 1);
                            if (srtDragDepth.current === 0) setSrtDragging(false);
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            srtDragDepth.current = 0;
                            setSrtDragging(false);
                            const file = event.dataTransfer.files?.[0];
                            if (file) uploadSrt(file);
                          }}
                        >
                          <Icon name="subtitles" size={18} className="vl-drop-ico" />
                          <span className="vl-drop-txt">
                            <b>{t("srtDrop")}</b>
                            <span>{t("srtDropHint")}</span>
                          </span>
                          <span className="vl-btn">{t("browseFiles")}</span>
                        </div>
                        <span className="vl-hint">{t("srtNotUploaded")}</span>
                      </>
                    )}
                    <div className="vl-row">
                      {official ? (
                        <Button icon="x" onClick={() => run("srt", () => api.clearSourceSrt())}>
                          {t("removeSrt")}
                        </Button>
                      ) : null}
                      <Button icon="trash" onClick={() => run("clear", () => api.clearMedia())}>
                        {t("deleteMedia")}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Stage B — subtitles */}
          <section
            className={`vl-card${
              textDone
                ? " is-done"
                : text?.state === "error"
                  ? " is-error"
                  : text?.state === "paused" || text?.state === "stopped"
                    ? " is-paused"
                    : text?.active
                      ? " is-running is-active"
                      : ""
            }`}
            id="stage-b"
          >
            <CardHead
              badge="b"
              title={t("stageB")}
              desc={t("stageBDesc")}
              right={
                <Chip tone={tone(text, textDone)} pulse={Boolean(text?.active)}>
                  {label(text, textDone)}
                </Chip>
              }
            />
            <div className="vl-cols" style={{ marginTop: 14 }}>
              <StepList title={t("steps")} steps={text?.steps ?? []} stateText={stepStates(text)} />

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {textDone ? (
                  <>
                    {downloads.some((item) => item.name === "output_sub.mp4") ? (
                      <MediaPlayer kind="video" src="/api/downloads/output_sub.mp4" />
                    ) : null}
                    <Alert kind="success" title={t("completed")} body={t("downloadsTitle")} />

                    <div className="vl-field">
                      <SubTitle>{t("subtitleFiles")}</SubTitle>
                      <div className="vl-pills">
                        {subtitles.map((item) => {
                          const on = pickedNames.includes(item.name);
                          return (
                            <button
                              key={item.name}
                              type="button"
                              className={`vl-pill${on ? " on" : ""}`}
                              aria-pressed={on}
                              onClick={() => toggleSubtitlePick(item.name)}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="vl-row">
                        {pickedNames.length === 1 ? (
                          <a
                            className="vl-btn primary"
                            href={`/api/downloads/${encodeURIComponent(pickedNames[0])}`}
                            download={pickedNames[0]}
                          >
                            <Icon name="download" size={15} />
                            {t("downloadSubtitle")}
                          </a>
                        ) : (
                          <Button
                            variant="primary"
                            icon="download"
                            disabled={pickedNames.length === 0 || busy !== null}
                            onClick={() => run("zip", () => downloadZip(pickedNames))}
                          >
                            {t("zipSelected")}
                            {pickedNames.length ? ` (${pickedNames.length})` : ""}
                          </Button>
                        )}
                        {subtitles.length > 1 ? (
                          <button type="button" className="vl-btn tertiary" onClick={toggleAllSubtitles}>
                            {allPicked ? t("pickNone") : t("pickAll")}
                          </button>
                        ) : null}
                      </div>
                      {pickedNames.length === 0 ? <Alert kind="warning" title={t("pickEmpty")} /> : null}
                    </div>

                    {otherDownloads.length ? (
                      <div className="vl-downloads">
                        {otherDownloads.map((item) => (
                          <a key={item.name} className="vl-btn" href={item.url} download={item.name}>
                            {item.label}
                          </a>
                        ))}
                      </div>
                    ) : null}

                    <div className="vl-foot" style={{ marginTop: 0 }}>
                      <Button icon="archive" onClick={() => run("archive", () => api.archive())}>
                        {t("archive")}
                      </Button>
                    </div>
                  </>
                ) : text?.active ? (
                  <>
                    <TaskProgress
                      pct={text.progress}
                      stepText={stepText(text)}
                      paused={text.state === "paused"}
                      headText={text.state === "paused" ? t("paused") : t("runningHead")}
                    />
                    <div className="vl-row">
                      <Button
                        variant="primary"
                        icon={text.state === "paused" ? "play" : "pause"}
                        onClick={() =>
                          run("task", () => api.taskAction("text", text.state === "paused" ? "resume" : "pause"))
                        }
                      >
                        {text.state === "paused" ? t("resume") : t("pause")}
                      </Button>
                      <Button icon="stop" onClick={() => run("task", () => api.taskAction("text", "stop"))}>
                        {t("stop")}
                      </Button>
                    </div>
                  </>
                ) : text?.state === "error" || text?.state === "stopped" ? (
                  <>
                    <Alert
                      kind="error"
                      title={t("errorLabel")}
                      body={<span className="mono">{text.error_msg || text.current_label}</span>}
                    />
                    <div className="vl-row">
                      <Button icon="play" onClick={() => run("task", () => api.taskAction("text", "reset"))}>
                        {t("okLabel")}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="vl-field vl-field-flush">
                      <label className="vl-sub-title" htmlFor="video-style">
                        {t("voice")}
                      </label>
                      <textarea
                        id="video-style"
                        className="vl-input"
                        rows={5}
                        placeholder={t("styleHint")}
                        value={style}
                        onChange={(event) => setStyle(event.target.value)}
                      />
                    </div>
                    <div className="vl-foot" style={{ marginTop: 0 }}>
                      <Button
                        variant="primary"
                        icon="play"
                        breathe
                        disabled={!loaded || busy !== null}
                        onClick={() => run("start", () => api.startTask("text", style))}
                      >
                        {t("startSubs")}
                      </Button>
                      <span className="muted" style={{ fontSize: 12 }}>
                        {loaded ? `${text?.total_steps ?? 0} ${t("steps")}` : t("readyHint")}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Stage C — dubbing */}
          <section
            className={`vl-card${
              audioDone
                ? " is-done"
                : audio?.state === "error"
                  ? " is-error"
                  : audio?.state === "paused" || audio?.state === "stopped"
                    ? " is-paused"
                    : audio?.active
                      ? " is-running is-active"
                      : ""
            }`}
            id="stage-c"
            style={{ opacity: canDub || audioDone ? 1 : 0.62 }}
          >
            <CardHead
              badge="c"
              title={t("stageC")}
              desc={t("stageCDesc")}
              right={
                <Chip tone={tone(audio, audioDone)}>
                  {audioDone ? t("completed") : canDub ? label(audio, false) : t("locked")}
                </Chip>
              }
            />
            <div className="vl-cols" style={{ marginTop: 14 }}>
              <StepList title={t("steps")} steps={audio?.steps ?? []} stateText={stepStates(audio)} />
              <div className="vl-col-settings" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <MetaList
                  rows={[
                    { label: t("tts"), value: ttsMethodLabel(asString(config?.values["tts_method"], "azure_tts"), t) },
                    { label: t("target"), value: asString(config?.values["target_language"]) || "—" },
                  ]}
                />
                {audioDone ? (
                  <>
                    {downloads.some((item) => item.name === "output_dub.mp4") ? (
                      <MediaPlayer kind="video" src="/api/downloads/output_dub.mp4" />
                    ) : null}
                    <Alert kind="success" title={t("completed")} body={t("downloadsTitle")} />
                  </>
                ) : !canDub ? (
                  <div className="vl-locked">
                    <Icon name="lock" />
                    <span>{audioOnly ? t("notForAudio") : official ? t("notInOfficial") : t("waitingMedia")}</span>
                  </div>
                ) : audio?.active ? (
                  <>
                    <TaskProgress
                      pct={audio.progress}
                      stepText={stepText(audio)}
                      paused={audio.state === "paused"}
                      headText={audio.state === "paused" ? t("paused") : t("runningHead")}
                    />
                    <div className="vl-row">
                      <Button
                        variant="primary"
                        icon={audio.state === "paused" ? "play" : "pause"}
                        onClick={() =>
                          run("task", () => api.taskAction("audio", audio.state === "paused" ? "resume" : "pause"))
                        }
                      >
                        {audio.state === "paused" ? t("resume") : t("pause")}
                      </Button>
                      <Button icon="stop" onClick={() => run("task", () => api.taskAction("audio", "stop"))}>
                        {t("stop")}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="vl-foot" style={{ marginTop: 0 }}>
                    <Button variant="primary" icon="play" breathe onClick={() => run("start", () => api.startTask("audio"))}>
                      {t("startAudio")}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </section>

          <input
            ref={mediaInput}
            type="file"
            accept="video/*,audio/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadFile(file);
              event.target.value = "";
            }}
          />
          <input
            ref={srtInput}
            type="file"
            accept=".srt"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) uploadSrt(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          void loadConfig();
        }}
        audioOnly={Boolean(media?.audio_only)}
      />
    </>
  );
}
