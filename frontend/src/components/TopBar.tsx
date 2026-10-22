import { useEffect, useState } from "react";
import { useTheme } from "../theme";
import { useI18n } from "../i18n";
import { Icon } from "../icons";
import { useSkin, WALLPAPERS } from "../skin";

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" className="vl-logo-ico">
      <defs>
        <linearGradient id="vl-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--vl-c1)" />
          <stop offset="55%" stopColor="var(--vl-c2)" />
          <stop offset="100%" stopColor="var(--vl-c3)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#vl-logo)" />
      <path d="M13 10.5l9 5.5-9 5.5z" fill="var(--vl-bg)" opacity="0.92" />
    </svg>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  const light = theme === "light";
  return (
    <button
      type="button"
      className="vl-theme-toggle"
      role="switch"
      aria-checked={light}
      title={light ? t("themeToDark") : t("themeToLight")}
      onClick={(event) => toggle(event.currentTarget.getBoundingClientRect())}
    >
      <span className="vl-tt-track">
        <span className="vl-tt-ico vl-tt-moon">
          <Icon name="moon" size={14} />
        </span>
        <span className="vl-tt-ico vl-tt-sun">
          <Icon name="sun" size={14} />
        </span>
        <span className="vl-tt-knob" />
      </span>
      <span>{light ? t("themeLight") : t("themeDark")}</span>
    </button>
  );
}

export function TopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { lang, setLang, t } = useI18n();
  const { skin, wallpaper, setWallpaper } = useSkin();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`vl-topbar${stuck ? " is-stuck" : ""}`}>
      <div className="vl-brand">
        <Logo />
        <div className="vl-brand-text">
          <div className="vl-brand-name">VideoLingo</div>
          <div className="vl-brand-sub">{t("brandSub")}</div>
        </div>
      </div>
      <div className="vl-spacer" />
      {skin === "apple" ? (
        <span className="vl-walls" role="group" aria-label={t("wallpaper")}>
          {WALLPAPERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`vl-wall ${item.id}${wallpaper === item.id ? " on" : ""}`}
              title={t(item.labelKey)}
              aria-label={t(item.labelKey)}
              aria-pressed={wallpaper === item.id}
              onClick={() => setWallpaper(item.id)}
            />
          ))}
        </span>
      ) : null}
      <span className="vl-select">
        <select
          className="vl-btn"
          aria-label="Display language"
          value={lang}
          onChange={(event) => setLang(event.target.value === "en" ? "en" : "zh")}
        >
          <option value="zh">中文</option>
          <option value="en">English</option>
        </select>
      </span>
      <ThemeToggle />
      <button
        type="button"
        className="vl-btn tertiary vl-icon-btn"
        title={t("setTitle")}
        aria-label={t("setTitle")}
        onClick={onOpenSettings}
      >
        <Icon name="settings" size={16} />
      </button>
    </header>
  );
}
