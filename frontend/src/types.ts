export type TaskState = "idle" | "running" | "paused" | "stopped" | "error" | "completed";
export type FlowState = "done" | "running" | "warn" | "fail" | "current" | "locked";
export type ChipTone = "" | "green" | "amber" | "red" | "blue";
export type AlertKind = "info" | "success" | "warning" | "error";

export type StepView = {
  label: string;
  state: "wait" | "now" | "done" | "paused" | "failed";
};
