import { renderToString } from "react-dom/server";
import { App } from "../src/App";
import { I18nProvider } from "../src/i18n";
import { ThemeProvider } from "../src/theme";

const html = renderToString(
  <I18nProvider>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </I18nProvider>,
);

const checks: Array<[string, boolean]> = [
  ["renders markup", html.length > 2000],
  ["topbar", html.includes("vl-topbar")],
  ["brand", html.includes("VideoLingo")],
  ["flow bar", html.includes("vl-flow")],
  ["theme toggle", html.includes("vl-theme-toggle")],
  ["three stage cards", (html.match(/id="stage-/g) ?? []).length === 3],
  ["steps list", html.includes("vl-steps")],
  ["aurora", html.includes("vl-aurora")],
];

const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
console.log(`length=${html.length}`);
if (failed.length) {
  console.error("SMOKE FAILED");
  process.exit(1);
}
console.log("SMOKE OK");
