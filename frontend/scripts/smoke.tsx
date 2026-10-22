import { renderToString } from "react-dom/server";
import { App } from "../src/App";
import { SettingsPanel } from "../src/components/SettingsPanel";
import { I18nProvider } from "../src/i18n";
import { SkinProvider } from "../src/skin";
import { ThemeProvider } from "../src/theme";
import { dubbingFields, llmFields, subtitleFields } from "../src/settings";

const html = renderToString(
  <I18nProvider>
    <ThemeProvider>
      <SkinProvider>
        <App />
      </SkinProvider>
    </ThemeProvider>
  </I18nProvider>,
);

// The drawer is closed by default, so render it separately to cover its markup.
const drawer = renderToString(
  <I18nProvider>
    <SkinProvider>
      <SettingsPanel open onClose={() => undefined} audioOnly={false} />
    </SkinProvider>
  </I18nProvider>,
);

const keysOf = (fields: Array<{ key: string }>) => fields.map((field) => field.key);

const openAi = keysOf(llmFields({ "api.protocol": "openai" }));
const ccSwitch = keysOf(llmFields({ "api.protocol": "cc_switch" }));
const subsAudio = subtitleFields({ "whisper.runtime": "local" }, true);
const subsLocal = keysOf(subtitleFields({ "whisper.runtime": "local" }, false));
const subsEleven = keysOf(subtitleFields({ "whisper.runtime": "elevenlabs" }, false));
const dubAzure = keysOf(dubbingFields({ tts_method: "azure_tts" }));
const dubSovits = dubbingFields({ tts_method: "gpt_sovits" });
const sovitsRefer = dubSovits.find((field) => field.key === "gpt_sovits.refer_mode");

const checks: Array<[string, boolean]> = [
  ["renders markup", html.length > 2000],
  ["topbar", html.includes("vl-topbar")],
  ["brand", html.includes("VideoLingo")],
  ["flow bar", html.includes("vl-flow")],
  ["theme toggle", html.includes("vl-theme-toggle")],
  ["settings button", html.includes('aria-label="设置"')],
  ["three stage cards", (html.match(/id="stage-/g) ?? []).length === 3],
  ["steps list", html.includes("vl-steps")],
  ["aurora", html.includes("vl-aurora")],

  ["drawer markup", drawer.includes("vl-drawer") && drawer.includes("vl-drawer-body")],
  ["settings sections", (drawer.match(/class="vl-set-head"/g) ?? []).length === 3],
  ["section chevrons", (drawer.match(/vl-set-chev/g) ?? []).length === 3],
  ["appearance switch", drawer.includes("vl-seg") && drawer.includes("Claude 皮肤")],
  ["apple picker hidden on claude", !html.includes("vl-walls")],

  ["llm openai fields", openAi.join(",") === "api.protocol,api.key,api.base_url,api.model,api.llm_support_json"],
  ["llm cc switch hides key", !ccSwitch.includes("api.key") && ccSwitch.includes("api.cc_switch_model")],
  ["subs runtime elevenlabs key", subsEleven.includes("whisper.elevenlabs_api_key") && !subsLocal.includes("whisper.elevenlabs_api_key")],
  ["audio-only locks burn", subsAudio[subsAudio.length - 1].key === "burn_subtitles" && subsAudio[subsAudio.length - 1].kind === "toggle" && (subsAudio[subsAudio.length - 1] as { disabled?: boolean }).disabled === true],
  ["dubbing azure fields", dubAzure.join(",") === "tts_method,azure_tts.api_key,azure_tts.voice"],
  ["sovits refer mode is numeric", Boolean(sovitsRefer && "numeric" in sovitsRefer && sovitsRefer.numeric)],
];

const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
console.log(`length=${html.length} drawer=${drawer.length}`);
if (failed.length) {
  console.error("SMOKE FAILED");
  process.exit(1);
}
console.log("SMOKE OK");
