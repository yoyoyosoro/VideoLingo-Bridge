// Typed client for the local bridge (server/). Every call maps 1:1 to an endpoint.

export type TaskState = "idle" | "running" | "paused" | "stopped" | "error" | "completed";

export type StepView = {
  label: string;
  state: "wait" | "now" | "done" | "paused" | "failed" | "skipped";
};

export type TaskStatus = {
  kind: "text" | "audio";
  state: TaskState;
  active: boolean;
  finished: boolean;
  current_step: number;
  total_steps: number;
  current_label: string;
  error_msg: string;
  progress: number;
  labels: string[];
  steps: StepView[];
  mode: { official: boolean; audio_only: boolean };
};

export type MediaInfo = {
  loaded: boolean;
  type: "video" | "audio" | "none";
  path?: string;
  name?: string;
  size?: number | null;
  audio_only: boolean;
  official_srt: boolean;
  source_srt_name: string | null;
};

export type DownloadItem = {
  name: string;
  label: string;
  group: "subtitle" | "video" | "audio";
  size: number;
  mtime: number;
  url: string;
};

export type Health = { ok: boolean; warm: boolean; root: string; cwd: string; python: string };

export type ConfigValue = string | number | boolean | null | string[];

export type ConfigSecret = { set: boolean; masked: string };

export type ConfigResponse = {
  values: Record<string, ConfigValue>;
  secrets: Record<string, ConfigSecret>;
  /** Config keys the backend will accept in a PATCH. */
  writable: string[];
  config_file: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body?.detail) detail = body.detail;
    } catch {
      /* non-JSON error body */
    }
    throw new Error(detail);
  }
  return (await response.json()) as T;
}

export const api = {
  health: () => request<Health>("/api/health"),

  media: () => request<MediaInfo>("/api/media"),
  mediaFileUrl: (name?: string) => `/api/media/file${name ? `?v=${encodeURIComponent(name)}` : ""}`,
  uploadMedia: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return request<{ ok: boolean; name: string; type: string; size: number }>("/api/media/upload", {
      method: "POST",
      body,
    });
  },
  uploadMediaWithProgress: (
    file: File,
    onProgress: (percent: number) => void,
  ) =>
    new Promise<{ ok: boolean; name: string; type: string; size: number }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/media/upload");
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            reject(new Error("上传响应无法解析"));
          }
          return;
        }
        let detail = `${xhr.status} ${xhr.statusText}`;
        try {
          detail = (JSON.parse(xhr.responseText) as { detail?: string }).detail ?? detail;
        } catch {
          /* keep the status text */
        }
        reject(new Error(detail));
      };
      xhr.onerror = () => reject(new Error("上传失败，连接中断"));
      const body = new FormData();
      body.append("file", file);
      xhr.send(body);
    }),
  downloadUrl: (url: string, resolution: string) =>
    request<{ ok: boolean }>("/api/media/url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, resolution }),
    }),
  clearMedia: () => request<{ ok: boolean }>("/api/media", { method: "DELETE" }),
  uploadSourceSrt: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return request<{ ok: boolean; name: string; official: boolean }>("/api/media/source-srt", {
      method: "POST",
      body,
    });
  },
  clearSourceSrt: () => request<{ ok: boolean }>("/api/media/source-srt", { method: "DELETE" }),

  tasks: () => request<{ text: TaskStatus; audio: TaskStatus }>("/api/tasks"),
  startTask: (kind: "text" | "audio", style = "") =>
    request<TaskStatus>(`/api/tasks/${kind}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ style }),
    }),
  taskAction: (kind: "text" | "audio", action: "pause" | "resume" | "stop" | "reset") =>
    request<TaskStatus>(`/api/tasks/${kind}/${action}`, { method: "POST" }),

  downloads: () => request<{ items: DownloadItem[] }>("/api/downloads"),
  zipUrl: () => "/api/downloads/zip",
  zipSubtitles: (names: string[]) =>
    fetch("/api/downloads/zip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names }),
    }),
  archive: () => request<{ ok: boolean }>("/api/archive", { method: "POST" }),
  deleteDubbing: () => request<{ ok: boolean }>("/api/dubbing/delete", { method: "POST" }),

  config: () => request<ConfigResponse>("/api/config"),
  patchConfig: (updates: Record<string, ConfigValue>) =>
    request<{ ok: boolean; applied: Record<string, ConfigValue> }>("/api/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    }),
  /** Asks the configured model one tiny question; can take a while. */
  checkApi: () => request<{ ok: boolean; message?: string }>("/api/config/check", { method: "POST" }),
};

/** Live task progress over SSE; falls back to polling when the stream fails. */
export function subscribeTasks(
  onData: (payload: { text: TaskStatus; audio: TaskStatus }) => void,
  onError?: () => void,
): () => void {
  let closed = false;
  let source: EventSource | null = null;
  let poll: number | null = null;

  const startPolling = () => {
    if (poll !== null) return;
    poll = window.setInterval(() => {
      api
        .tasks()
        .then(onData)
        .catch(() => undefined);
    }, 1500);
  };

  try {
    source = new EventSource("/api/tasks/stream");
    source.addEventListener("tasks", (event) => {
      try {
        onData(JSON.parse((event as MessageEvent<string>).data) as { text: TaskStatus; audio: TaskStatus });
      } catch {
        /* keep the last good snapshot */
      }
    });
    source.onerror = () => {
      source?.close();
      source = null;
      if (!closed) {
        startPolling();
        onError?.();
      }
    };
  } catch {
    startPolling();
  }

  return () => {
    closed = true;
    source?.close();
    if (poll !== null) window.clearInterval(poll);
  };
}

export function formatBytes(value: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  return index === 0 ? `${Math.round(size)} ${units[index]}` : `${size.toFixed(1)} ${units[index]}`;
}
