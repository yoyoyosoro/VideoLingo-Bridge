// Declarative description of the settings drawer.
//
// The panel renders whatever these builders return, so adding a config key means
// adding a field here (plus a label in i18n.ts and an entry in the backend
// WRITE_KEYS whitelist). Each builder sees the current values, because which
// fields exist depends on the protocol / runtime / TTS method being used.

import type { ConfigValue } from "./api";

export type SettingsTab = "llm" | "subs" | "dub";

export type FieldOption = {
  value: string;
  /** i18n key for the label… */
  labelKey?: string;
  /** …or a literal label for things we do not translate (model names). */
  label?: string;
};

type Base = { key: string; labelKey: string; hintKey?: string };

export type SettingsField =
  | (Base & { kind: "select"; options: FieldOption[]; numeric?: boolean })
  | (Base & { kind: "text"; placeholder?: string; numeric?: boolean })
  | (Base & { kind: "secret"; placeholder?: string })
  | (Base & { kind: "toggle"; disabled?: boolean });

export function asString(value: ConfigValue | undefined, fallback = ""): string {
  if (value === null || value === undefined) return fallback;
  return typeof value === "string" ? value : String(value);
}

export function asBool(value: ConfigValue | undefined, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === null || value === undefined) return fallback;
  return value === "true" || value === 1;
}

const LANGUAGES: FieldOption[] = [
  { value: "auto", labelKey: "setLangAuto" },
  { value: "en", label: "English" },
  { value: "zh", label: "简体中文" },
  { value: "es", label: "Español" },
  { value: "ru", label: "Русский" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "it", label: "Italiano" },
  { value: "ja", label: "日本語" },
];

const WHISPER_MODELS: FieldOption[] = [
  { value: "large-v3", label: "large-v3" },
  { value: "large-v3-turbo", label: "large-v3-turbo" },
];

const CC_ROLES: FieldOption[] = [
  { value: "opus", label: "opus" },
  { value: "sonnet", label: "sonnet" },
  { value: "haiku", label: "haiku" },
];

const TTS_METHODS: FieldOption[] = [
  { value: "azure_tts", label: "Azure TTS" },
  { value: "openai_tts", label: "OpenAI TTS" },
  { value: "fish_tts", label: "Fish TTS" },
  { value: "sf_fish_tts", labelKey: "setTtsSfFish" },
  { value: "edge_tts", label: "Edge TTS" },
  { value: "gpt_sovits", label: "GPT-SoVITS" },
  { value: "custom_tts", labelKey: "setTtsCustom" },
  { value: "sf_cosyvoice2", labelKey: "setTtsCosy" },
  { value: "f5tts", label: "F5-TTS" },
];

/** Human label for a TTS method (the dubbing card shows this). */
export function ttsMethodLabel(value: string, translate: (key: string) => string): string {
  const option = TTS_METHODS.find((item) => item.value === value);
  if (!option) return value || "—";
  return option.labelKey ? translate(option.labelKey) : (option.label ?? option.value);
}

/** Keep the configured value selectable even when it is not in our static list. */
function withCurrent(options: FieldOption[], current: string): FieldOption[] {
  if (!current || options.some((option) => option.value === current)) return options;
  return [{ value: current, label: current }, ...options];
}

export function llmFields(values: Record<string, ConfigValue>): SettingsField[] {
  const protocol = asString(values["api.protocol"], "openai");
  const fields: SettingsField[] = [
    {
      kind: "select",
      key: "api.protocol",
      labelKey: "setProtocol",
      options: [
        { value: "openai", labelKey: "setProtocolOpenai" },
        { value: "anthropic", labelKey: "setProtocolClaude" },
        { value: "cc_switch", labelKey: "setProtocolCc" },
      ],
    },
  ];

  if (protocol === "cc_switch") {
    fields.push({
      kind: "text",
      key: "api.cc_switch_url",
      labelKey: "setCcSwitchUrl",
      placeholder: "http://127.0.0.1:15721",
      hintKey: "setCcSwitchHint",
    });
    fields.push({
      kind: "select",
      key: "api.cc_switch_model",
      labelKey: "setModel",
      hintKey: "setCcSwitchModelHint",
      options: withCurrent(CC_ROLES, asString(values["api.cc_switch_model"])),
    });
    return fields;
  }

  fields.push({ kind: "secret", key: "api.key", labelKey: "setApiKey", hintKey: "setApiKeyHint", placeholder: "sk-…" });
  fields.push({
    kind: "text",
    key: "api.base_url",
    labelKey: "setBaseUrl",
    hintKey: protocol === "anthropic" ? "setBaseUrlHintClaude" : "setBaseUrlHint",
    placeholder: protocol === "anthropic" ? "https://api.anthropic.com" : "https://api.openai.com/v1",
  });
  fields.push({ kind: "text", key: "api.model", labelKey: "setModel", hintKey: "setModelHint", placeholder: "gpt-4o-mini" });
  if (protocol === "openai") {
    fields.push({ kind: "toggle", key: "api.llm_support_json", labelKey: "setJsonMode", hintKey: "setJsonModeHint" });
  }
  return fields;
}

export function subtitleFields(values: Record<string, ConfigValue>, audioOnly: boolean): SettingsField[] {
  const runtime = asString(values["whisper.runtime"], "local");
  const fields: SettingsField[] = [
    {
      kind: "select",
      key: "whisper.language",
      labelKey: "setRecogLang",
      hintKey: "setRecogLangHint",
      options: LANGUAGES,
    },
    {
      kind: "select",
      key: "whisper.model",
      labelKey: "setWhisperModel",
      hintKey: "setWhisperModelHint",
      options: withCurrent(WHISPER_MODELS, asString(values["whisper.model"])),
    },
    {
      kind: "select",
      key: "whisper.runtime",
      labelKey: "setRuntime",
      hintKey: "setRuntimeHint",
      options: [
        { value: "local", labelKey: "setRuntimeLocal" },
        { value: "elevenlabs", label: "ElevenLabs" },
      ],
    },
  ];
  if (runtime === "elevenlabs") {
    fields.push({ kind: "secret", key: "whisper.elevenlabs_api_key", labelKey: "setElevenKey", placeholder: "sk_…" });
  }
  fields.push({
    kind: "text",
    key: "target_language",
    labelKey: "setTargetLang",
    hintKey: "setTargetLangHint",
    placeholder: "简体中文",
  });
  fields.push({ kind: "toggle", key: "demucs", labelKey: "setDemucs", hintKey: "setDemucsHint" });
  fields.push(
    audioOnly
      ? { kind: "toggle", key: "burn_subtitles", labelKey: "setBurn", hintKey: "setBurnAudioHint", disabled: true }
      : { kind: "toggle", key: "burn_subtitles", labelKey: "setBurn", hintKey: "setBurnHint" },
  );
  return fields;
}

export function dubbingFields(values: Record<string, ConfigValue>): SettingsField[] {
  const method = asString(values["tts_method"], "azure_tts");
  const fields: SettingsField[] = [
    {
      kind: "select",
      key: "tts_method",
      labelKey: "setTtsMethod",
      options: withCurrent(TTS_METHODS, method),
    },
  ];

  const apiKey = (key: string): SettingsField => ({
    kind: "secret",
    key,
    labelKey: "setTtsKey",
    hintKey: "setTtsKeyHint",
    placeholder: "sk-…",
  });
  const voice = (key: string, labelKey = "setVoice"): SettingsField => ({
    kind: "text",
    key,
    labelKey,
  });

  switch (method) {
    case "sf_fish_tts": {
      const mode = asString(values["sf_fish_tts.mode"], "preset");
      fields.push(apiKey("sf_fish_tts.api_key"));
      fields.push({
        kind: "select",
        key: "sf_fish_tts.mode",
        labelKey: "setMode",
        options: [
          { value: "preset", labelKey: "setModePreset" },
          { value: "custom", labelKey: "setModeRefer" },
          { value: "dynamic", labelKey: "setModeDynamic" },
        ],
      });
      if (mode === "preset") fields.push(voice("sf_fish_tts.voice"));
      break;
    }
    case "openai_tts":
      fields.push(apiKey("openai_tts.api_key"));
      fields.push(voice("openai_tts.voice"));
      break;
    case "azure_tts":
      fields.push(apiKey("azure_tts.api_key"));
      fields.push(voice("azure_tts.voice"));
      break;
    case "fish_tts":
      fields.push(apiKey("fish_tts.api_key"));
      fields.push({ kind: "text", key: "fish_tts.character", labelKey: "setCharacter" });
      break;
    case "sf_cosyvoice2":
      fields.push(apiKey("sf_cosyvoice2.api_key"));
      break;
    case "edge_tts":
      fields.push(voice("edge_tts.voice"));
      break;
    case "gpt_sovits":
      fields.push({ kind: "text", key: "gpt_sovits.character", labelKey: "setSovitsCharacter" });
      fields.push({
        kind: "select",
        key: "gpt_sovits.refer_mode",
        labelKey: "setReferMode",
        numeric: true,
        options: [
          { value: "1", labelKey: "setReferMode1" },
          { value: "2", labelKey: "setReferMode2" },
          { value: "3", labelKey: "setReferMode3" },
        ],
      });
      break;
    case "f5tts":
      fields.push(apiKey("f5tts.302_api"));
      break;
    default:
      break;
  }
  return fields;
}
