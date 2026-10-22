import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type Theme = "dark" | "light";

const STORAGE_KEY = "videolingo-theme";

type Ctx = { theme: Theme; toggle: (origin?: DOMRect) => void };

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

const ThemeContext = createContext<Ctx | null>(null);

function readTheme(): Theme {
  // Preview/QA hook: ?theme=light lets a reviewer open the light skin directly.
  // Integration should drop this in favour of the stored preference only.
  try {
    const forced = new URLSearchParams(window.location.search).get("theme");
    if (forced === "light" || forced === "dark") return forced;
  } catch {
    /* no window (SSR) */
  }
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-vl-theme", theme);
  }, [theme]);

  // Keep a second tab in sync with the choice made here.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setTheme(readTheme());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback(
    (origin?: DOMRect) => {
      const next: Theme = theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode: the in-memory choice still applies */
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const doc = document as ViewTransitionDoc;
      if (!doc.startViewTransition || reduce || !origin) {
        setTheme(next);
        return;
      }

      const x = origin.left + origin.width / 2;
      const y = origin.top + origin.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const vt = doc.startViewTransition(() => setTheme(next));
      vt.ready
        .then(() => {
          const opts: KeyframeAnimationOptions = {
            duration: 650,
            easing: "cubic-bezier(.22,1,.36,1)",
          };
          (opts as KeyframeAnimationOptions & { pseudoElement: string }).pseudoElement =
            "::view-transition-new(root)";
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            opts,
          );
        })
        .catch(() => {
          /* older browsers: plain switch already applied */
        });
    },
    [theme],
  );

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Ctx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
