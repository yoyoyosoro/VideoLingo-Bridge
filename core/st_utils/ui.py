# ------------
# HTML building blocks for the themed UI (rendered with st.html).
# All styling lives in theme.css; these helpers only emit markup.
# ------------
import html
from pathlib import Path

import streamlit as st
def t(key):
    from translations.translations import translate
    return translate(key)

THEME_DIR = Path(__file__).parent

ICONS = {
    "check": '<polyline points="20 6 9 17 4 12"/>',
    "x": '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    "loader": '<path d="M21 12a9 9 0 1 1-6.22-8.56"/>',
    "pause": '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    "lock": '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "info": '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    "ok": '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    "alert": '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    "warn": '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    "film": '<rect x="2" y="2" width="20" height="20" rx="2.2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
    "music": '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    "moon": '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    "star": '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
}


def esc(value):
    return html.escape(str(value), quote=True)


def icon(name, cls=""):
    # st.html strips inline <svg>; icons are CSS masks generated in _icon_css().
    return f'<span class="vl-i vl-i-{name} {cls}" aria-hidden="true"></span>'


LOGO_LAYERS = {
    "tri": '<path d="M8.6 4.3c-1.4-.8-3.1.2-3.1 1.8v19.8c0 1.6 1.7 2.6 3.1 1.8l17.2-9.9c1.4-.8 1.4-2.8 0-3.6z"/>',
    "bub": '<path d="M12.2 10.2h6.3a3.3 3.3 0 0 1 3.3 3.3v1.6a3.3 3.3 0 0 1-3.3 3.3h-3.6l-3.2 2.6v-2.8a3.3 3.3 0 0 1-2.8-3.1v-1.6a3.3 3.3 0 0 1 3.3-3.3z"/>',
    "dot": '<circle cx="12.9" cy="14.3" r="1"/><circle cx="15.7" cy="14.3" r="1"/><circle cx="18.5" cy="14.3" r="1"/>',
}


def _svg_url(body, view_box, stroked):
    from urllib.parse import quote
    paint = (
        "fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'"
        if stroked else "fill='black'"
    )
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{view_box}' {paint}>{body.replace(chr(34), chr(39))}</svg>"
    return f'url("data:image/svg+xml,{quote(svg, safe="")}")'


def _icon_css():
    rules = [
        ".vl-i{display:inline-block;flex:none;width:16px;height:16px;background:currentColor;"
        "-webkit-mask:var(--vl-mask) center/contain no-repeat;mask:var(--vl-mask) center/contain no-repeat;}"
    ]
    rules += [f".vl-i-{name}{{--vl-mask:{_svg_url(body, '0 0 24 24', True)};}}" for name, body in ICONS.items()]
    rules += [
        f".vl-logo .{name}{{position:absolute;inset:0;-webkit-mask:{_svg_url(body, '0 0 32 32', False)} center/contain no-repeat;"
        f"mask:{_svg_url(body, '0 0 32 32', False)} center/contain no-repeat;}}"
        for name, body in LOGO_LAYERS.items()
    ]
    return "".join(rules)


def inject_theme():
    # st.html sanitizes away a leading <style>; markdown keeps raw style blocks intact.
    css = (THEME_DIR / "theme.css").read_text(encoding="utf-8")
    st.markdown("<style>" + css + _icon_css() + "</style>", unsafe_allow_html=True)


def theme_toggle_html():
    script = (THEME_DIR / "theme.js").read_text(encoding="utf-8")
    labels = {
        "dark": t("Dark"),
        "light": t("Light"),
        "toLight": t("Switch to light theme"),
        "toDark": t("Switch to dark theme"),
    }
    data = " ".join(f'data-{k.lower()}="{esc(v)}"' for k, v in labels.items())
    return (
        f'<button type="button" class="vl-theme-toggle" role="switch" {data}>'
        '<span class="vl-tt-track">'
        f'<span class="vl-tt-ico vl-tt-moon">{icon("moon")}</span>'
        f'<span class="vl-tt-ico vl-tt-sun">{icon("sun")}</span>'
        '<span class="vl-tt-knob"></span></span>'
        f'<span class="vl-tt-label">{esc(t("Dark"))}</span></button>'
        f"<script>{script}</script>"
    )


def brand_html():
    return (
        '<div class="vl-brand">'
        '<span class="vl-logo" aria-hidden="true"><i class="tri"></i><i class="bub"></i><i class="dot"></i></span>'
        f'<div><div class="vl-brand-name">VideoLingo</div><div class="vl-brand-sub">{esc(t("Video translation · Subtitles · AI dubbing"))}</div></div>'
        "</div>"
    )


def info_line(inner_html):
    return f'<p class="vl-welcome">{icon("info")}<span>{inner_html}</span></p>'


def sidebar_head():
    return (
        f'<div class="vl-side-head"><div class="vl-side-title">{esc(t("Processing settings"))}</div>'
        f'<div class="vl-side-sub">{esc(t("Changes are saved to the local config automatically"))}</div></div>'
    )


# ------------
# Cards, chips, alerts
# ------------

CHIP_TONES = {
    "idle": "", "pending": "", "running": "blue pulse", "paused": "amber", "stopped": "amber",
    "error": "red", "done": "green", "loaded": "green", "failed": "red",
}


def chip(state, text):
    return f'<span class="vl-chip {CHIP_TONES.get(state, "")}" data-state="{esc(state)}">{esc(text)}</span>'


def card_head(letter, title, desc, chip_html=""):
    return (
        f'<div class="vl-card-head"><span class="vl-badge vl-c-{esc(letter)}">{esc(letter.upper())}</span>'
        f'<div class="vl-head-txt"><div class="vl-card-title">{esc(title)}</div>'
        f'<div class="vl-card-desc">{esc(desc)}</div></div>{chip_html}</div>'
    )


def runner_chip(runner, done):
    if done:
        return chip("done", t("Completed"))
    state = runner.state
    labels = {
        "running": t("Running"), "paused": t("Paused"), "stopped": t("Stopped"),
        "error": t("Error"), "completed": t("Completed"),
    }
    if state in labels:
        return chip("done" if state == "completed" else state, labels[state])
    return chip("idle", t("Not started"))


def alert(kind, title, body="", extra_attrs=""):
    icons = {"success": "ok", "error": "alert", "warning": "warn", "info": "info"}
    body_html = f"<p>{body}</p>" if body else ""
    return (
        f'<div class="vl-alert {kind}" {extra_attrs}>{icon(icons[kind])}'
        f'<div class="vl-alert-body"><b>{esc(title)}</b>{body_html}</div></div>'
    )


def sub_title(text, optional=""):
    opt = f' <span class="opt">{esc(optional)}</span>' if optional else ""
    return f'<div class="vl-sub-title">{esc(text)}{opt}</div>'


def meta_list(rows):
    items = "".join(
        f'<div><span>{esc(label)}</span><b title="{esc(value)}">{icon(ico) if ico else ""}{esc(value)}</b></div>'
        for label, value, ico in rows
    )
    return f'<div class="vl-meta">{items}</div>'


def divider(text):
    return f'<div class="vl-or">{esc(text)}</div>'


def human_size(num_bytes):
    size = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB"):
        if size < 1024 or unit == "GB":
            return f"{size:.0f} {unit}" if unit == "B" else f"{size:.1f} {unit}"
        size /= 1024


# ------------
# Live step list + progress (re-rendered by fragments every second)
# ------------

def _track_progress(kind, runner):
    """Remember the last step/percentage so changes animate from the previous value."""
    key = f"_vl_progress_{kind}"
    prev = st.session_state.get(key, {"step": -1, "pct": 0})
    pct = int(round(runner.progress * 100))
    if runner.current_step < prev["step"]:
        prev = {"step": -1, "pct": 0}
    if runner.current_step != prev["step"]:
        st.session_state[key] = {"step": runner.current_step, "pct": pct, "from_step": prev["step"], "from_pct": prev["pct"]}
    return st.session_state.get(key, prev)


def steps_list(kind, labels, runner, skipped=()):
    """Render the step list.

    ``skipped`` holds 0-based indexes of steps that are part of the pipeline but
    do nothing for the current settings (e.g. burning subtitles is off). They
    keep their row and show "/" instead of a waiting/progress state.
    """
    track = _track_progress(kind, runner) if runner.current_step >= 0 else {}
    just_from = track.get("from_step", -1)
    states = {
        "done": t("Done"), "now": t("In progress"), "paused": t("Paused"),
        "failed": t("Failed"), "stopped": t("Stopped"), "wait": t("Waiting"),
    }
    items = []
    for i, label in enumerate(labels):
        if i in skipped:
            items.append(
                f'<li class="skip"><span class="vl-step-dot">{i + 1}</span>'
                f'<span class="vl-step-label">{esc(label)}</span><span class="vl-step-state">/</span></li>'
            )
            continue
        cls, state, dot = "", "", str(i + 1)
        step = runner.current_step
        if step > i:
            cls, state, dot = "done", states["done"], icon("check")
            if just_from <= i:
                cls += " just"
        elif step == i and runner.state == "running":
            cls, state, dot = "now", states["now"], icon("loader", "spin")
        elif step == i and runner.state == "paused":
            cls, state = "paused", states["paused"]
        elif step == i and runner.state == "error":
            cls, state, dot = "failed", states["failed"], icon("x")
        elif step == i and runner.state == "stopped":
            cls, state = "paused", states["stopped"]
        elif step >= 0:
            state = states["wait"]
        items.append(
            f'<li class="{cls}"><span class="vl-step-dot">{dot}</span>'
            f'<span class="vl-step-label">{esc(label)}</span><span class="vl-step-state">{esc(state)}</span></li>'
        )
    return sub_title(t("Processing steps")) + f'<ol class="vl-steps">{"".join(items)}</ol>'


def progress_html(kind, runner, step_text):
    track = _track_progress(kind, runner)
    pct = int(round(runner.progress * 100))
    start = track.get("from_pct", pct) if track.get("step") == runner.current_step else pct
    paused = runner.state == "paused"
    head_icon = icon("pause") if paused else icon("loader", "spin")
    head_text = t("Paused") if paused else t("Running...")
    return (
        f'<div class="vl-progress{" paused" if paused else ""}">'
        f'<div class="vl-progress-head"><span class="vl-ph-ico">{head_icon}</span><b>{esc(head_text)}</b>'
        f'<span class="vl-ph-step">{esc(step_text)}</span>'
        f'<span class="vl-pct" style="--from:{start};--to:{pct}"></span></div>'
        f'<div class="vl-bar" style="--from:{start}%;--p:{pct}%"><i></i></div></div>'
    )


# ------------
# Flow overview (media -> subtitles -> dubbing)
# ------------

def flow_bar(items):
    """items: list of (target, num, title, state, sub, pct_or_None)."""
    out = []
    for target, num, title, state, sub, pct in items:
        if state == "done":
            mark = icon("check")
        elif state == "locked":
            mark = icon("lock")
        else:
            mark = str(num)
        style = f' style="--p:{pct}%"' if pct is not None else ""
        out.append(
            f'<a class="vl-flow-item {state}" href="#{target}" data-target="{target}"{style}>'
            f'<span class="vl-flow-num">{mark}</span><span class="vl-flow-txt"><b>{esc(title)}</b>'
            f"<span>{esc(sub)}</span></span></a>"
        )
    return f'<nav class="vl-flow">{"".join(out)}</nav>'


def anchor(target):
    return f'<span class="vl-anchor" id="{esc(target)}"></span>'


def celebrate_marker(burst_id):
    return f'<span class="vl-burst" data-burst="{esc(burst_id)}"></span>'
