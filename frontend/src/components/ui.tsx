import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Icon } from "../icons";
import type { StepView } from "../api";
import type { AlertKind, ChipTone } from "../types";

export function Chip({
  tone = "",
  pulse = false,
  children,
}: {
  tone?: ChipTone;
  pulse?: boolean;
  children: ReactNode;
}) {
  return <span className={`vl-chip ${tone}${pulse ? " pulse" : ""}`}>{children}</span>;
}

const ALERT_ICON: Record<AlertKind, "info" | "ok" | "warn" | "alert"> = {
  info: "info",
  success: "ok",
  warning: "warn",
  error: "alert",
};

export function Alert({ kind, title, body }: { kind: AlertKind; title: string; body?: ReactNode }) {
  return (
    <div className={`vl-alert ${kind}`}>
      <Icon name={ALERT_ICON[kind]} />
      <div>
        <b>{title}</b>
        {body ? <p>{body}</p> : null}
      </div>
    </div>
  );
}

export function CardHead({
  badge,
  title,
  desc,
  right,
}: {
  badge: "a" | "b" | "c";
  title: string;
  desc: string;
  right?: ReactNode;
}) {
  return (
    <div className="vl-card-head">
      <span className={`vl-badge ${badge}`}>{badge.toUpperCase()}</span>
      <div className="vl-head-txt">
        <div className="vl-card-title">{title}</div>
        <div className="vl-card-desc">{desc}</div>
      </div>
      {right ? <div style={{ marginLeft: "auto" }}>{right}</div> : null}
    </div>
  );
}

export function SubTitle({ children }: { children: ReactNode }) {
  return <div className="vl-sub-title">{children}</div>;
}

const DOT: Record<StepView["state"], { cls: string; node: ReactNode }> = {
  done: { cls: "done", node: <Icon name="check" size={12} /> },
  now: { cls: "now", node: <Icon name="loader" size={12} className="spin" /> },
  paused: { cls: "paused", node: <Icon name="pause" size={11} /> },
  failed: { cls: "failed", node: <Icon name="x" size={12} /> },
  wait: { cls: "", node: null },
  skipped: { cls: "skip", node: null },
};

export function StepList({ title, steps, stateText }: { title: string; steps: StepView[]; stateText: Record<StepView["state"], string> }) {
  // The step that flipped to "done" this update gets one pop + ring, the same
  // cue the Streamlit skin gives via its server-side `.just` marker.
  const prevDone = useRef<Set<string> | null>(null);
  const justTimer = useRef<number | undefined>(undefined);
  const [just, setJust] = useState<Set<string>>(new Set());

  useEffect(() => {
    const done = new Set(steps.filter((step) => step.state === "done").map((step) => step.label));
    const before = prevDone.current;
    prevDone.current = done;
    if (!before) return;
    const fresh = [...done].filter((label) => !before.has(label));
    if (fresh.length === 0) return;
    setJust(new Set(fresh));
    window.clearTimeout(justTimer.current);
    justTimer.current = window.setTimeout(() => setJust(new Set()), 800);
  }, [steps]);

  useEffect(() => () => window.clearTimeout(justTimer.current), []);

  // Wrapped in a single element so callers can drop it into a grid cell.
  return (
    <div>
      <SubTitle>{title}</SubTitle>
      <ol className="vl-steps">
        {steps.map((step, index) => {
          const dot = DOT[step.state];
          return (
            <li key={step.label} className={`${dot.cls}${just.has(step.label) ? " just" : ""}`.trim()}>
              <span className="vl-step-dot">{dot.node ?? index + 1}</span>
              <span className="vl-step-label">{step.label}</span>
              <span className="vl-step-state">{stateText[step.state]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function TaskProgress({
  pct,
  stepText,
  paused,
  headText,
}: {
  pct: number;
  stepText: string;
  paused: boolean;
  headText: string;
}) {
  // Grow from the previous value instead of jumping when the next poll lands.
  const previous = useRef(pct);
  const from = previous.current;
  useEffect(() => {
    previous.current = pct;
  }, [pct]);

  return (
    <div className={`vl-progress${paused ? " paused" : ""}`}>
      <div className="vl-progress-head">
        <Icon name={paused ? "pause" : "loader"} className={paused ? undefined : "spin"} />
        <b>{headText}</b>
        <span className="vl-ph-step">{stepText}</span>
        <span className="vl-pct">{pct}%</span>
      </div>
      <div className="vl-bar" style={{ "--p": `${pct}%` } as CSSProperties}>
        <i key={pct} style={{ "--from": `${from}%` } as CSSProperties} />
      </div>
    </div>
  );
}

export function MetaList({ rows }: { rows: Array<{ label: string; value: string; icon?: "film" | "music" }> }) {
  return (
    <div className="vl-meta">
      {rows.map((row) => (
        <div key={row.label}>
          <span>{row.label}</span>
          <b title={row.value}>
            {row.icon ? <Icon name={row.icon} size={13} /> : null}
            {row.value}
          </b>
        </div>
      ))}
    </div>
  );
}

export function Button({
  variant = "default",
  size = "md",
  icon,
  disabled,
  breathe = false,
  onClick,
  title,
  children,
}: {
  variant?: "default" | "primary" | "tertiary";
  size?: "md" | "lg";
  icon?: Parameters<typeof Icon>[0]["name"];
  disabled?: boolean;
  breathe?: boolean;
  onClick?: () => void;
  title?: string;
  children: ReactNode;
}) {
  // Click ripple, same idea as the Claude skin's Streamlit buttons.
  const ripple = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const host = event.currentTarget;
    const rect = host.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "vl-ripple";
    dot.style.left = `${event.clientX - rect.left}px`;
    dot.style.top = `${event.clientY - rect.top}px`;
    host.appendChild(dot);
    window.setTimeout(() => dot.remove(), 650);
  };

  return (
    <button
      type="button"
      className={`vl-btn ${variant === "default" ? "" : variant}${size === "lg" ? " lg" : ""}${breathe ? " breathe" : ""}`}
      disabled={disabled}
      onClick={onClick}
      onPointerDown={ripple}
      title={title}
    >
      {icon ? <Icon name={icon} size={15} /> : null}
      {children}
    </button>
  );
}

export function MediaPlayer({ src, kind }: { src: string; kind: "video" | "audio" }) {
  if (kind === "audio") {
    return <audio className="vl-audio" controls preload="metadata" src={src} />;
  }
  return <video className="vl-video" controls preload="metadata" src={src} />;
}
