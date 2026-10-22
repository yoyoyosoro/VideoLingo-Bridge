// Skin switch: "claude" is the original theme, "apple" is the Cupertino glass
// skin. The Apple styles live in styles/skins/apple.css and are scoped to
// [data-skin="apple"], so the Claude skin is untouched by their existence.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Skin = "claude" | "apple";
export type Wallpaper = "sonoma" | "sequoia" | "visionos" | "monterey";

export const SKINS: Array<{ id: Skin; labelKey: string }> = [
  { id: "claude", labelKey: "skinClaude" },
  { id: "apple", labelKey: "skinApple" },
];

export const WALLPAPERS: Array<{ id: Wallpaper; labelKey: string }> = [
  { id: "sonoma", labelKey: "wallSonoma" },
  { id: "sequoia", labelKey: "wallSequoia" },
  { id: "visionos", labelKey: "wallVisionos" },
  { id: "monterey", labelKey: "wallMonterey" },
];

const SKIN_KEY = "videolingo-skin";
const WALLPAPER_KEY = "videolingo-wallpaper";

type Ctx = {
  skin: Skin;
  setSkin: (skin: Skin) => void;
  wallpaper: Wallpaper;
  setWallpaper: (wallpaper: Wallpaper) => void;
};

const SkinContext = createContext<Ctx | null>(null);

/** `?skin=apple` opens the Apple skin directly, without touching the saved choice. */
export function readSkin(): Skin {
  try {
    const forced = new URLSearchParams(window.location.search).get("skin");
    if (forced === "apple" || forced === "claude") return forced;
  } catch {
    /* no window (SSR) */
  }
  try {
    return localStorage.getItem(SKIN_KEY) === "apple" ? "apple" : "claude";
  } catch {
    return "claude";
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the in-memory choice still applies */
  }
}

function readWallpaper(): Wallpaper {
  try {
    const forced = new URLSearchParams(window.location.search).get("wallpaper");
    if (forced && WALLPAPERS.some((item) => item.id === forced)) return forced as Wallpaper;
  } catch {
    /* no window (SSR) */
  }
  try {
    const saved = localStorage.getItem(WALLPAPER_KEY);
    if (saved && WALLPAPERS.some((item) => item.id === saved)) return saved as Wallpaper;
  } catch {
    /* private mode */
  }
  return "sonoma";
}

export function SkinProvider({ children }: { children: ReactNode }) {
  const [skin, setSkinState] = useState<Skin>(readSkin);
  const [wallpaper, setWallpaperState] = useState<Wallpaper>(readWallpaper);

  useEffect(() => {
    document.documentElement.setAttribute("data-skin", skin);
  }, [skin]);

  useEffect(() => {
    document.documentElement.setAttribute("data-wallpaper", wallpaper);
  }, [wallpaper]);

  // Keep a second tab in sync with the choice made here.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SKIN_KEY) setSkinState(readSkin());
      if (event.key === WALLPAPER_KEY) setWallpaperState(readWallpaper());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setSkin = useCallback((next: Skin) => {
    store(SKIN_KEY, next);
    setSkinState(next);
  }, []);

  const setWallpaper = useCallback((next: Wallpaper) => {
    store(WALLPAPER_KEY, next);
    setWallpaperState(next);
  }, []);

  const value = useMemo(
    () => ({ skin, setSkin, wallpaper, setWallpaper }),
    [skin, setSkin, wallpaper, setWallpaper],
  );
  return <SkinContext.Provider value={value}>{children}</SkinContext.Provider>;
}

export function useSkin(): Ctx {
  const ctx = useContext(SkinContext);
  if (!ctx) throw new Error("useSkin must be used inside SkinProvider");
  return ctx;
}
