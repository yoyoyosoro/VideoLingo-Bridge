import { useCallback, useEffect, useRef, useState } from "react";
import { api, type ConfigResponse, type ConfigValue } from "../api";
import { useI18n } from "../i18n";
import { Icon } from "../icons";
import { useSkin, SKINS, WALLPAPERS } from "../skin";
import { asBool, asString, dubbingFields, llmFields, subtitleFields, type SettingsField, type SettingsTab } from "../settings";

type SaveState = "saving" | "saved" | "failed";

/** Same rule the backend uses, so the hint looks identical after saving. */
function maskClient(value: string): string {
  if (!value) return "";
  return value.length > 12 ? `${value.slice(0, 6)}…${value.slice(-4)}` : "•".repeat(value.length);
}

const TABS: Array<{ id: SettingsTab; labelKey: string; icon: "spark" | "subtitles" | "mic"; tone: "a" | "b" | "c" }> = [
  { id: "llm", labelKey: "setTabLlm", icon: "spark", tone: "a" },
  { id: "subs", labelKey: "setTabSubs", icon: "subtitles", tone: "b" },
  { id: "dub", labelKey: "setTabDub", icon: "mic", tone: "c" },
];

export function SettingsPanel({
  open,
  onClose,
  audioOnly,
}: {
  open: boolean;
  onClose: () => void;
  audioOnly: boolean;
}) {
  const { t } = useI18n();
  const { skin, setSkin, wallpaper, setWallpaper } = useSkin();
  const [config, setConfig] = useState<ConfigResponse | null>(null);
  const [draft, setDraft] = useState<Record<string, ConfigValue>>({});
  // Three collapsible sections instead of tabs, so the header can show the same
  // hover lift + rotating chevron the Streamlit sidebar has.
  const [openSections, setOpenSections] = useState<Record<SettingsTab, boolean>>({
    llm: true,
    subs: true,
    dub: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Record<string, SaveState>>({});
  const [reloading, setReloading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ ok: boolean; message?: string } | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);

  const load = useCallback(async () => {
    try {
      const next = await api.config();
      setConfig(next);
      setDraft({ ...next.values });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    // Focus the panel itself, not the close button: a focus ring on "×" reads as an
    // error state. Escape still closes from anywhere.
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const flash = useCallback((key: string, state: SaveState) => {
    setStatus((prev) => ({ ...prev, [key]: state }));
    if (state === "saved") {
      const id = window.setTimeout(() => {
        setStatus((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }, 1800);
      timers.current.push(id);
    }
  }, []);

  const commit = useCallback(
    async (key: string, value: ConfigValue) => {
      flash(key, "saving");
      try {
        await api.patchConfig({ [key]: value });
        flash(key, "saved");
        setError(null);
      } catch (err) {
        flash(key, "failed");
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [flash],
  );

  /** toggles / selects apply immediately, like the Streamlit sidebar */
  const applyNow = useCallback(
    (key: string, value: ConfigValue) => {
      setDraft((prev) => ({ ...prev, [key]: value }));
      void commit(key, value);
    },
    [commit],
  );

  /** text fields keep a draft until blur, so we do not write on every keypress */
  const applyText = useCallback(
    (key: string, value: string) => {
      const loaded = config?.values[key];
      if (asString(loaded) === value) return;
      void commit(key, value);
    },
    [commit, config],
  );

  const saveSecret = useCallback(
    async (key: string, value: string) => {
      if (!value) return;
      flash(key, "saving");
      try {
        await api.patchConfig({ [key]: value });
        flash(key, "saved");
        setDraft((prev) => ({ ...prev, [key]: "" }));
        setConfig((prev) =>
          prev ? { ...prev, secrets: { ...prev.secrets, [key]: { set: true, masked: maskClient(value) } } } : prev,
        );
        setError(null);
      } catch (err) {
        flash(key, "failed");
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [flash],
  );

  const clearSecret = useCallback(
    async (key: string) => {
      flash(key, "saving");
      try {
        await api.patchConfig({ [key]: "" });
        setConfig((prev) => (prev ? { ...prev, secrets: { ...prev.secrets, [key]: { set: false, masked: "" } } } : prev));
        flash(key, "saved");
      } catch (err) {
        flash(key, "failed");
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [flash],
  );

  const fieldsFor = (id: SettingsTab): SettingsField[] => {
    if (id === "llm") return llmFields(draft);
    if (id === "subs") return subtitleFields(draft, audioOnly);
    return dubbingFields(draft);
  };

  if (!open) return null;

  const stateLabel = (key: string) => {
    const state = status[key];
    if (state === "saving") return <span className="vl-set-state">{t("setSaving")}</span>;
    if (state === "saved") return <span className="vl-set-state ok">{t("setSaved")}</span>;
    if (state === "failed") return <span className="vl-set-state bad">{t("setFailed")}</span>;
    return null;
  };

  const renderField = (field: SettingsField) => {
    const id = `set-${field.key}`;
    const hint = field.hintKey ? <div className="vl-set-hint">{t(field.hintKey)}</div> : null;

    if (field.kind === "toggle") {
      const on = asBool(draft[field.key]);
      return (
        <div className="vl-set-field" key={field.key}>
          <div className="vl-set-top">
            <label className="vl-set-label" htmlFor={id}>
              {t(field.labelKey)}
            </label>
            <button
              id={id}
              type="button"
              role="switch"
              aria-checked={on}
              disabled={field.disabled}
              className={`vl-switch${on ? " on" : ""}`}
              onClick={() => applyNow(field.key, !on)}
            >
              <span className="vl-switch-knob" />
            </button>
            {stateLabel(field.key)}
          </div>
          {hint}
        </div>
      );
    }

    if (field.kind === "select") {
      const value = asString(draft[field.key]);
      return (
        <div className="vl-set-field" key={field.key}>
          <div className="vl-set-top">
            <label className="vl-set-label" htmlFor={id}>
              {t(field.labelKey)}
            </label>
            {stateLabel(field.key)}
          </div>
          <span className="vl-select">
            <select
              id={id}
              className="vl-input short"
              value={value}
              onChange={(event) =>
                applyNow(field.key, field.numeric ? Number(event.target.value) : event.target.value)
              }
            >
              {field.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.labelKey ? t(option.labelKey) : option.label}
                </option>
              ))}
            </select>
          </span>
          {hint}
        </div>
      );
    }

    if (field.kind === "secret") {
      const secret = config?.secrets[field.key];
      const isSet = Boolean(secret?.set);
      return (
        <div className="vl-set-field" key={field.key}>
          <div className="vl-set-top">
            <label className="vl-set-label" htmlFor={id}>
              {t(field.labelKey)}
            </label>
            <span className={`vl-set-badge${isSet ? " on" : ""}`}>{isSet ? t("setSecretSet") : t("setSecretUnset")}</span>
            {isSet ? (
              <button type="button" className="vl-set-link" onClick={() => void clearSecret(field.key)}>
                {t("setClear")}
              </button>
            ) : null}
            {stateLabel(field.key)}
          </div>
          <input
            id={id}
            type="password"
            autoComplete="off"
            spellCheck={false}
            className="vl-input short"
            value={asString(draft[field.key])}
            placeholder={isSet && secret?.masked ? secret.masked : field.placeholder}
            onChange={(event) => setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))}
            onBlur={(event) => void saveSecret(field.key, event.target.value.trim())}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          {hint}
        </div>
      );
    }

    return (
      <div className="vl-set-field" key={field.key}>
        <div className="vl-set-top">
          <label className="vl-set-label" htmlFor={id}>
            {t(field.labelKey)}
          </label>
          {stateLabel(field.key)}
        </div>
        <input
          id={id}
          type="text"
          spellCheck={false}
          className="vl-input short"
          placeholder={field.placeholder}
          value={asString(draft[field.key])}
          onChange={(event) => setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))}
          onBlur={(event) => applyText(field.key, event.target.value.trim())}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        {hint}
      </div>
    );
  };

  return (
    <>
      <div className="vl-drawer-backdrop" onClick={onClose} />
      <aside className="vl-drawer" role="dialog" aria-modal="true" aria-label={t("setTitle")} ref={panelRef} tabIndex={-1}>
        <div className="vl-drawer-head">
          <Icon name="settings" size={17} />
          <div className="vl-drawer-title">{t("setTitle")}</div>
          <button
            type="button"
            className="vl-btn tertiary vl-icon-btn"
            title={t("setClose")}
            aria-label={t("setClose")}
            onClick={onClose}
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="vl-drawer-body">
          {error ? (
            <div className="vl-alert error">
              <Icon name="alert" />
              <div>
                <b>{t("setErrorTitle")}</b>
                <p className="mono">{error}</p>
              </div>
            </div>
          ) : null}

          {TABS.map((section) => {
            const expanded = openSections[section.id];
            return (
              <section className="vl-set-section" key={section.id}>
                <button
                  type="button"
                  className="vl-set-head"
                  aria-expanded={expanded}
                  onClick={() => setOpenSections((prev) => ({ ...prev, [section.id]: !prev[section.id] }))}
                >
                  <span className={`vl-set-ico ${section.tone}`}>
                    <Icon name={section.icon} size={15} />
                  </span>
                  <span className="vl-set-name">{t(section.labelKey)}</span>
                  <span className="vl-set-chev">
                    <Icon name="chevron" size={15} />
                  </span>
                </button>
                <div className="vl-set-body" data-open={expanded}>
                  <div className="vl-set-inner">
                    {!config ? (
                      section.id === "llm" ? <div className="vl-set-hint">{t("setLoading")}</div> : null
                    ) : (
                      <>
                        {fieldsFor(section.id).map(renderField)}
                        {section.id === "llm" ? (
                          <div className="vl-set-field">
                            <div className="vl-set-top">
                              <span className="vl-set-label">{t("setCheckApi")}</span>
                              {checkResult ? (
                                <span className={`vl-set-state ${checkResult.ok ? "ok" : "bad"}`}>
                                  {checkResult.ok ? t("setCheckOk") : t("setCheckFail")}
                                </span>
                              ) : null}
                            </div>
                            <div className="vl-row">
                              <button
                                type="button"
                                className="vl-btn"
                                disabled={checking}
                                onClick={async () => {
                                  setChecking(true);
                                  setCheckResult(null);
                                  try {
                                    setCheckResult(await api.checkApi());
                                  } catch (err) {
                                    setCheckResult({
                                      ok: false,
                                      message: err instanceof Error ? err.message : String(err),
                                    });
                                  } finally {
                                    setChecking(false);
                                  }
                                }}
                              >
                                {checking ? t("setChecking") : t("setCheckRun")}
                              </button>
                            </div>
                            <div className="vl-set-hint">
                              {checkResult && checkResult.message ? (
                                <span className="mono">{checkResult.message}</span>
                              ) : (
                                t("setCheckApiHint")
                              )}
                            </div>
                          </div>
                        ) : null}
                        <div className="vl-set-hint">{t("setFooter")}</div>
                      </>
                    )}
                  </div>
                </div>
              </section>
            );
          })}


          <section className="vl-set-section">
            <div className="vl-set-head is-static">
              <span className="vl-set-ico neutral">
                <Icon name="settings" size={15} />
              </span>
              <span className="vl-set-name">{t("appearance")}</span>
            </div>
            <div className="vl-set-body" data-open="true">
              <div className="vl-set-inner">
                <div className="vl-set-field">
                  <div className="vl-seg" role="group" aria-label={t("appearance")}>
                    {SKINS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={skin === item.id ? "on" : ""}
                        aria-pressed={skin === item.id}
                        onClick={() => setSkin(item.id)}
                      >
                        {t(item.labelKey)}
                      </button>
                    ))}
                  </div>
                  <div className="vl-set-hint">{t("appearanceHint")}</div>
                </div>
                {skin === "apple" ? (
                  <div className="vl-set-field">
                    <div className="vl-set-top">
                      <span className="vl-set-label">{t("wallpaper")}</span>
                    </div>
                    <div className="vl-pills">
                      {WALLPAPERS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`vl-pill${wallpaper === item.id ? " on" : ""}`}
                          aria-pressed={wallpaper === item.id}
                          onClick={() => setWallpaper(item.id)}
                        >
                          {t(item.labelKey)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </div>


        <div className="vl-drawer-foot">
          <span className="mono">{config?.config_file ?? "config.yaml"}</span>
          <button
            type="button"
            className="vl-btn"
            style={{ height: 30, marginLeft: "auto", fontSize: 12.5 }}
            disabled={reloading}
            onClick={async () => {
              setReloading(true);
              await load();
              setReloading(false);
            }}
          >
            {reloading ? t("setSaving") : t("setReload")}
          </button>
        </div>
      </aside>
    </>
  );
}
