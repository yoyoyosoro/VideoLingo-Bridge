import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { I18nProvider } from "./i18n";
import { SkinProvider } from "./skin";
import { ThemeProvider } from "./theme";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/skins/apple.css";

const host = document.getElementById("root");
if (!host) throw new Error("#root not found");

createRoot(host).render(
  <StrictMode>
    <I18nProvider>
      <ThemeProvider>
        <SkinProvider>
          <App />
        </SkinProvider>
      </ThemeProvider>
    </I18nProvider>
  </StrictMode>,
);
