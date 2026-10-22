import { useI18n } from "../i18n";
import { Icon } from "../icons";
import type { FlowState } from "../types";
import type { CSSProperties } from "react";

export type FlowItem = {
  target: string;
  num: number;
  titleKey: string;
  state: FlowState;
  sub: string;
  /** 0–100; only drawn while the stage is running. */
  progress?: number;
};

const MARK: Record<FlowState, "check" | "lock" | null> = {
  done: "check",
  locked: "lock",
  running: null,
  warn: null,
  fail: null,
  current: null,
};

const STATE_CLASS: Record<FlowState, string> = {
  done: "done",
  running: "running",
  warn: "warn",
  fail: "fail",
  current: "current",
  locked: "locked",
};

export function FlowBar({ items, onJump }: { items: FlowItem[]; onJump: (target: string) => void }) {
  const { t } = useI18n();
  return (
    <nav className="vl-flow">
      {items.map((item) => {
        const mark = MARK[item.state];
        return (
          <button
            key={item.target}
            type="button"
            className={`vl-flow-item ${STATE_CLASS[item.state]}`}
            style={item.state === "running" ? ({ "--p": `${item.progress ?? 0}%` } as CSSProperties) : undefined}
            onClick={() => item.state !== "locked" && onJump(item.target)}
            aria-disabled={item.state === "locked"}
          >
            <span className="vl-flow-num">
              {mark ? <Icon name={mark} size={13} /> : item.num}
            </span>
            <span className="vl-flow-txt">
              <b>{t(item.titleKey)}</b>
              <span>{item.sub}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
