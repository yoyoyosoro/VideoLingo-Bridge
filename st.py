import os, sys, time


def _configure_utf8_console():
    """Allow Rich and task threads to print Unicode on Windows."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


_configure_utf8_console()

import streamlit as st
from core.st_utils.imports_and_utils import *
from core.st_utils.task_runner import TaskRunner
from core import *
from core.subtitle_input import (
    clear_task_input_state,
    combined_source_text,
    has_official_source,
    load_source_srt,
    save_structured_cues,
    translate_and_write_official_subtitles,
)
from translations.translations import DISPLAY_LANGUAGES, init_display_language, set_display_language
from core.utils.models import _TEXT_DONE_MARKER, _AUDIO_DONE_MARKER
from core.utils.config_utils import load_key, update_key

# SET PATH
current_dir = os.path.dirname(os.path.abspath(__file__))
os.environ["PATH"] += os.pathsep + current_dir
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

st.set_page_config(page_title="VideoLingo", page_icon="docs/logo.svg")

SUB_VIDEO = "output/output_sub.mp4"
DUB_VIDEO = "output/output_dub.mp4"
SUBTITLE_DOWNLOAD_LABELS = {
    "src.srt": "Original",
    "trans.srt": "Translation",
    "src_trans.srt": "Original + Translation",
    "trans_src.srt": "Translation + Original",
}

# ─── Pipeline status (shared by the flow bar and the stage cards) ───


TTS_METHOD_LABELS = {
    "azure_tts": "Azure TTS",
    "openai_tts": "OpenAI TTS",
    "fish_tts": "Fish TTS",
    "sf_fish_tts": "SiliconFlow Fish TTS",
    "edge_tts": "Edge TTS",
    "gpt_sovits": "GPT-SoVITS",
    "custom_tts": "Custom TTS",
    "sf_cosyvoice2": "SiliconFlow CosyVoice2",
    "f5tts": "F5-TTS",
}


def _media_status():
    from core._1_ytdlp import find_media_file
    try:
        _, media_type = find_media_file()
        return media_type
    except ValueError as e:
        return "none" if "No media file found" in str(e) else "error"
    except Exception:
        return "none"


def _is_text_done(audio_only):
    return os.path.exists(_TEXT_DONE_MARKER) or (
        os.path.exists("output/trans.srt")
        and os.path.exists("output/src.srt")
        and (audio_only or os.path.exists(SUB_VIDEO))
    )


def _is_audio_done(audio_only):
    return os.path.exists(_AUDIO_DONE_MARKER) or (
        os.path.exists("output/dub.mp3")
        and (audio_only or os.path.exists(DUB_VIDEO))
    )


def _text_step_labels(official_mode, audio_only):
    """Labels must match the steps built by _get_text_steps exactly.

    Audio-only input has no video to merge into, so that step is not part of the
    pipeline at all: the listing is five steps, and the SRT files are produced by
    the cutting/aligning step.
    """
    if official_mode:
        return [
            t("Summarize official subtitles and extract terminology"),
            t("Translate official subtitles and generate SRT files"),
            t("Finalize subtitle outputs"),
        ]
    labels = [
        t("WhisperX word-level transcription"),
        t("Sentence segmentation using NLP and LLM"),
        t("Summarization and multi-step translation"),
        t("Cutting and aligning long subtitles"),
    ]
    if not audio_only:
        labels.append(t("Merging subtitles into the video"))
    labels.append(t("Finalize subtitle outputs"))
    return labels


def _audio_step_labels():
    return [
        t("Generate audio tasks and chunks"),
        t("Extract reference audio"),
        t("Generate and merge audio files"),
        t("Merge full audio"),
        t("Merge final audio into video"),
        t("Finalize dubbing outputs"),
    ]


def _flow_runner_item(target, num, title, runner, done):
    if done or runner.state == "completed":
        return (target, num, title, "done", t("Completed"), None)
    total = runner.total_steps or 1
    n = max(runner.current_step + 1, 0)
    pct = int(round(n / total * 100))
    progress = f"{n}/{total}"
    if runner.state == "running":
        return (target, num, title, "running", t("Processing {n}").replace("{n}", progress), pct)
    if runner.state == "paused":
        return (target, num, title, "warn", t("Paused") + " " + progress, None)
    if runner.state == "stopped":
        return (target, num, title, "warn", t("Stopped"), None)
    if runner.state == "error":
        return (target, num, title, "fail", t("Error, needs attention"), None)
    return (target, num, title, "current", t("Not started"), None)


def _flow_view():
    from core._1_ytdlp import is_audio_only_input
    text_runner = TaskRunner.get(st.session_state, "_text_runner")
    audio_runner = TaskRunner.get(st.session_state, "_audio_runner")
    media = _media_status()
    has_media = media in ("video", "audio")
    audio_only = has_media and is_audio_only_input()
    official = has_media and has_official_source()

    a_title, b_title, c_title = t("Media"), t("Subtitles"), t("Dubbing")
    if media == "video":
        a = ("vl-stage-a", 1, a_title, "done", t("Video loaded"), None)
    elif media == "audio":
        a = ("vl-stage-a", 1, a_title, "done", t("Audio loaded"), None)
    elif media == "error":
        a = ("vl-stage-a", 1, a_title, "fail", t("Detection failed"), None)
    else:
        a = ("vl-stage-a", 1, a_title, "current", t("Waiting for media"), None)

    text_done = has_media and _is_text_done(audio_only) and not text_runner.is_active
    if has_media:
        b = _flow_runner_item("vl-stage-b", 2, b_title, text_runner, text_done)
    else:
        b = ("vl-stage-b", 2, b_title, "locked", t("Waiting for media"), None)

    if has_media and audio_only:
        c = ("vl-stage-c", 3, c_title, "locked", t("Not available for audio-only input"), None)
    elif has_media and official:
        c = ("vl-stage-c", 3, c_title, "locked", t("Not available in official SRT mode"), None)
    elif not text_done:
        c = ("vl-stage-c", 3, c_title, "locked", t("Waiting for subtitles"), None)
    else:
        audio_done = _is_audio_done(audio_only) and not audio_runner.is_active
        c = _flow_runner_item("vl-stage-c", 3, c_title, audio_runner, audio_done)
    st.html(flow_bar([a, b, c]))


def _render_flow():
    text_runner = TaskRunner.get(st.session_state, "_text_runner")
    audio_runner = TaskRunner.get(st.session_state, "_audio_runner")
    if text_runner.is_active or audio_runner.is_active:
        st.fragment(run_every=1)(_flow_view)()
    else:
        _flow_view()


# ─── Task control UI (rendered inside the stage fragment, refreshed every 1s) ───


def _step_text(runner):
    return (
        f"({runner.current_step + 1}/{runner.total_steps}) {runner.current_label}"
        if runner.current_step >= 0
        else ""
    )


def _task_control_panel(runner_key: str, kind: str):
    """Renders progress bar + pause/stop buttons, or the stopped / error notice."""
    runner = TaskRunner.get(st.session_state, runner_key)

    if runner.state == "idle":
        return

    step_text = _step_text(runner)

    if runner.is_active:
        st.html(progress_html(kind, runner, step_text))

        # Control buttons
        col1, col2 = st.columns(2)
        with col1:
            if runner.state == "paused":
                if st.button(
                    t("Resume"),
                    key=f"{runner_key}_resume",
                    use_container_width=True,
                    icon=":material/play_arrow:",
                ):
                    runner.resume()
                    st.rerun()
            else:
                if st.button(
                    t("Pause"),
                    key=f"{runner_key}_pause",
                    use_container_width=True,
                    icon=":material/pause:",
                ):
                    runner.pause()
                    st.rerun()
        with col2:
            if st.button(
                t("Stop"),
                key=f"{runner_key}_stop",
                use_container_width=True,
                icon=":material/stop:",
            ):
                runner.stop()
                st.rerun()

    elif runner.state == "stopped":
        st.html(alert("warning", t("Task stopped"), esc(step_text)))
        if st.button(t("OK"), key=f"{runner_key}_ack_stop"):
            runner.reset()
            st.rerun(scope="app")

    elif runner.state == "error":
        st.html(alert(
            "error",
            f"{t('Task error')}: {step_text}",
            f'<span class="vl-mono">{esc(runner.error_msg)}</span>',
        ))
        if st.button(t("OK"), key=f"{runner_key}_ack_error"):
            runner.reset()
            st.rerun(scope="app")


def _finish_completed_runner(runner, kind):
    """A finished runner shows its results immediately, with a one-time celebration."""
    if runner.state == "completed":
        runner.reset()
        st.session_state[f"_vl_celebrate_{kind}"] = f"{kind}-{time.time():.0f}"
        st.rerun(scope="app")


def _success_banner(kind, title, body_html):
    burst = st.session_state.pop(f"_vl_celebrate_{kind}", None)
    st.html(alert("success", title, body_html) + (celebrate_marker(burst) if burst else ""))


# ─── Text processing ───


def _touch(path):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write("")


def _clear_path(path):
    if os.path.exists(path):
        try:
            os.remove(path)
        except OSError:
            pass


def _get_text_steps(official_cues=None, video_style="", audio_only=False):
    """Return the subtitle processing steps as (label, callable) list.

    Labels come from _text_step_labels so the listing and the executed steps can
    never drift apart. Audio-only input skips the video merge entirely instead of
    running a step that returns immediately.
    """
    if official_cues is not None:
        frozen_cues = tuple(official_cues)
        source_content = combined_source_text(frozen_cues)
        return [
            (
                t("Summarize official subtitles and extract terminology"),
                lambda: (
                    save_structured_cues(frozen_cues),
                    _4_1_summarize.get_summary(
                        source_content=source_content,
                        video_style=video_style,
                    ),
                ),
            ),
            (
                t("Translate official subtitles and generate SRT files"),
                lambda: translate_and_write_official_subtitles(
                    frozen_cues,
                    video_style=video_style,
                ),
            ),
            (
                t("Finalize subtitle outputs"),
                lambda: _touch(_TEXT_DONE_MARKER),
            ),
        ]

    funcs = [
        _2_asr.transcribe,
        lambda: (
            _3_1_split_nlp.split_by_spacy(),
            _3_2_split_meaning.split_sentences_by_meaning(),
        ),
        lambda: (
            _4_1_summarize.get_summary(video_style=video_style),
            _4_2_translate.translate_all(video_style=video_style),
        ),
        lambda: (
            _5_split_sub.split_for_sub_main(),
            _6_gen_sub.align_timestamp_main(),
        ),
    ]
    if not audio_only:
        funcs.append(_7_sub_into_vid.merge_subtitles_to_video)
    funcs.append(lambda: _touch(_TEXT_DONE_MARKER))

    return list(zip(_text_step_labels(False, audio_only), funcs))


def _render_subtitle_download_controls():
    filenames = list(SUBTITLE_DOWNLOAD_LABELS)
    try:
        saved_selection = load_key("subtitle_download_selection")
    except KeyError:
        saved_selection = filenames
        update_key("subtitle_download_selection", saved_selection, create=True)

    st.html(sub_title(t("Subtitle files to download")))
    selected_files = st.pills(
        t("Subtitle files to download"),
        options=filenames,
        selection_mode="multi",
        default=[name for name in saved_selection if name in filenames],
        format_func=lambda filename: t(SUBTITLE_DOWNLOAD_LABELS[filename]),
        key="_subtitle_zip_selection",
        label_visibility="collapsed",
    )
    selected_files = list(selected_files or [])
    if selected_files != saved_selection:
        update_key("subtitle_download_selection", selected_files)
    if not selected_files:
        st.warning(t("Select at least one subtitle type."))
        st.button(
            t("Download subtitle ZIP"),
            key="_disabled_subtitle_zip_download",
            disabled=True,
            type="primary",
            icon=":material/download:",
        )
        return

    download_subtitle_zip_button(
        text=t("Download subtitle SRT" if len(selected_files) == 1 else "Download subtitle ZIP"),
        selected_files=selected_files,
    )
    count_hint = (
        t("Single SRT file") if len(selected_files) == 1
        else t("ZIP with {n} SRT files").replace("{n}", str(len(selected_files)))
    )
    st.caption(count_hint + " · " + t("File names follow the original media name; your selection is remembered."))


def _archive_current_task():
    cleanup()
    clear_task_input_state(st.session_state)


def _subtitle_length_controls():
    """Render inline controls for the two subtitle-length tunables.

    Both values live in config.yaml and are read by:
      - max_split_length    → core/_3_2_split_meaning.py (first pass NLP cut)
      - subtitle.max_length → core/_5_split_sub.py       (final subtitle line)
    """
    DEFAULT_MAX_SPLIT_LENGTH = 20
    DEFAULT_MAX_LENGTH = 75
    MAX_LENGTH_KEY = "subtitle.max_length"

    with st.expander(t("Subtitle length tuning"), expanded=False, icon=":material/tune:"):
        st.caption(
            t(
                "These two values control how subtitles are cut. "
                "Smaller = more, shorter lines. Larger = fewer, longer lines."
            )
        )

        new_max_split = st.number_input(
            t("max_split_length (rough cut, words/tokens per chunk)"),
            min_value=8,
            max_value=60,
            value=int(load_key("max_split_length")),
            step=1,
            help=t(
                "Suggested: 18-25. Below 18 cuts too finely and hurts translation; "
                "above 25 makes downstream subtitle splitting hard to align."
            ),
            key="cfg_max_split_length",
            width=220,
        )
        new_max_length = st.number_input(
            t("max_length (max characters per subtitle line)"),
            min_value=20,
            max_value=200,
            value=int(load_key(MAX_LENGTH_KEY)),
            step=1,
            help=t(
                "Suggested: 50-90. Lower if a subtitle line looks crowded on screen; "
                "raise if lines are split too aggressively."
            ),
            key="cfg_max_length",
            width=220,
        )

        changed = False
        if new_max_split != load_key("max_split_length"):
            update_key("max_split_length", int(new_max_split))
            changed = True
        if new_max_length != load_key(MAX_LENGTH_KEY):
            update_key(MAX_LENGTH_KEY, int(new_max_length))
            changed = True

        if st.button(
            t("Restore defaults ({split}/{length})")
            .replace("{split}", str(DEFAULT_MAX_SPLIT_LENGTH))
            .replace("{length}", str(DEFAULT_MAX_LENGTH)),
            key="restore_subtitle_length_defaults",
        ):
            update_key("max_split_length", DEFAULT_MAX_SPLIT_LENGTH)
            update_key(MAX_LENGTH_KEY, DEFAULT_MAX_LENGTH)
            st.rerun()

        if changed:
            st.rerun()


def text_processing_section():
    runner = TaskRunner.get(st.session_state, "_text_runner")
    st.html(anchor("vl-stage-b"))
    if runner.is_active or runner.is_done:
        # Live view: steps, progress and controls refresh every second.
        st.fragment(run_every=1)(_text_stage)()
        return False
    return _text_stage()


def _text_stage():
    runner = TaskRunner.get(st.session_state, "_text_runner")
    _finish_completed_runner(runner, "text")
    from core._1_ytdlp import is_audio_only_input
    audio_only = is_audio_only_input()
    official_mode = has_official_source()
    text_done = _is_text_done(audio_only)
    labels = _text_step_labels(official_mode, audio_only)
    # Burning subtitles into the video is step 5 (index 4). With burn-in off the
    # step still runs but does nothing, so show it as skipped instead of waiting.
    try:
        burn_subtitles = bool(load_key("burn_subtitles"))
    except (KeyError, TypeError):
        burn_subtitles = False
    skipped_steps = (
        {4} if (not official_mode and not audio_only and not burn_subtitles) else set()
    )

    with st.container(border=True, key="vl_stage_b"):
        desc = (
            t("Official SRT mode: preserve source cues and skip Whisper / ASR.")
            if official_mode
            else t("Transcribe, segment, translate and generate subtitle files")
        )
        st.html(card_head(
            "b", t("Translate and Generate Subtitles"), desc,
            runner_chip(runner, text_done and runner.state == "idle"),
        ))

        if not text_done:
            steps_col, input_col = st.columns(2, gap="medium")
            with steps_col:
                st.html(steps_list("text", labels, runner, skipped_steps))
            with input_col:
                video_style = st.text_area(
                    t("Video context / translation style (optional)"),
                    key="_video_style_input",
                    height=120,
                    disabled=runner.state != "idle",
                    help=t(
                        "Describe the video background, terminology, tone, and preferred translation style."
                    ),
                )
                if runner.state == "idle" and not official_mode:
                    _subtitle_length_controls()
            source_srt_error = st.session_state.get("_source_srt_error")
            if source_srt_error:
                st.error(t("Invalid SRT: {error}").replace("{error}", source_srt_error))

            if runner.is_active or runner.is_done:
                _task_control_panel("_text_runner", "text")
            else:
                with st.container(horizontal=True, vertical_alignment="center", key="vl_foot_text"):
                    start_clicked = st.button(
                        t("Start Processing Subtitles"),
                        key="text_processing_button",
                        disabled=bool(source_srt_error),
                        type="primary",
                        icon=":material/play_arrow:",
                    )
                    steps_hint = (
                        t("{n} steps · speech recognition skipped") if official_mode
                        else t("{n} steps · duration depends on media length and model")
                    )
                    st.caption(steps_hint.replace("{n}", str(len(labels))))
                if start_clicked:
                    style_snapshot = str(video_style or "").strip()
                    st.session_state["_video_style_snapshot"] = style_snapshot
                    _clear_path(_TEXT_DONE_MARKER)
                    if official_mode:
                        try:
                            official_cues = tuple(load_source_srt())
                        except (OSError, ValueError) as exc:
                            st.session_state["_source_srt_error"] = str(exc)
                            st.error(
                                t("Invalid SRT: {error}").replace("{error}", str(exc))
                            )
                            return None
                        source_language = load_key("whisper.language")
                        if source_language == "auto":
                            st.error(
                                t(
                                    "Official SRT mode requires an explicit Recog Lang because ASR is skipped."
                                )
                            )
                            return None
                        update_key("whisper.detected_language", source_language)
                        steps = _get_text_steps(
                            official_cues=official_cues,
                            video_style=style_snapshot,
                            audio_only=audio_only,
                        )
                    else:
                        steps = _get_text_steps(video_style=style_snapshot, audio_only=audio_only)
                    runner.start(steps)
                    st.rerun()
        else:
            show_video = not audio_only and load_key("burn_subtitles") and os.path.exists(SUB_VIDEO)
            if audio_only:
                note = t("Audio-only input produces subtitle files only; no video is generated.")
            elif show_video:
                note = t("Below is the video with burned-in subtitles.")
            else:
                note = t("Burn-in subtitles is off; only subtitle files were generated.")
            _success_banner("text", t("Subtitles generated"), esc(note))
            if show_video:
                video_col, download_col = st.columns([1.35, 1], gap="medium")
                with video_col:
                    st.video(SUB_VIDEO)
                with download_col:
                    _render_subtitle_download_controls()
            else:
                _render_subtitle_download_controls()

            with st.container(horizontal=True, vertical_alignment="center", key="vl_foot_text_done"):
                st.button(
                    t("Archive to 'history'"),
                    key="cleanup_in_text_processing",
                    on_click=_archive_current_task,
                    icon=":material/archive:",
                )
                st.caption(t("Clears the current task and moves outputs to the history folder"))
            return True


# ─── Audio processing ───


def _get_audio_steps():
    """Return the audio/dubbing processing steps as (label, callable) list."""
    steps = [
        (
            t("Generate audio tasks and chunks"),
            lambda: (
                _8_1_audio_task.gen_audio_task_main(),
                _8_2_dub_chunks.gen_dub_chunks(),
            ),
        ),
        (t("Extract reference audio"), _9_refer_audio.extract_refer_audio_main),
        (t("Generate and merge audio files"), _10_gen_audio.gen_audio),
        (t("Merge full audio"), _11_merge_audio.merge_full_audio),
        (t("Merge final audio into video"), _12_dub_to_vid.merge_video_audio),
        (
            t("Finalize dubbing outputs"),
            lambda: _touch(_AUDIO_DONE_MARKER),
        ),
    ]
    return steps


def audio_processing_section():
    runner = TaskRunner.get(st.session_state, "_audio_runner")
    st.html(anchor("vl-stage-c"))
    if runner.is_active or runner.is_done:
        st.fragment(run_every=1)(_audio_stage)()
    else:
        _audio_stage()


def _audio_stage():
    from core._1_ytdlp import is_audio_only_input
    audio_only = is_audio_only_input()
    runner = TaskRunner.get(st.session_state, "_audio_runner")
    _finish_completed_runner(runner, "audio")
    audio_done = _is_audio_done(audio_only)
    labels = _audio_step_labels()

    with st.container(border=True, key="vl_stage_c"):
        st.html(card_head(
            "c", t("Dubbing"), t("Generate dubbed audio and merge it into the video"),
            runner_chip(runner, audio_done and runner.state == "idle"),
        ))
        if not audio_done:
            steps_col, info_col = st.columns(2, gap="medium")
            with steps_col:
                st.html(steps_list("audio", labels, runner))
            with info_col:
                tts = load_key("tts_method")
                st.html(
                    sub_title(t("Current dubbing settings"))
                    + meta_list([
                        (t("TTS"), t(TTS_METHOD_LABELS.get(tts, tts)), ""),
                        (t("Target"), load_key("target_language"), ""),
                    ])
                )
                st.caption(t("Change dubbing options in the sidebar under Dubbing Settings."))
            if runner.is_active or runner.is_done:
                _task_control_panel("_audio_runner", "audio")
            else:
                with st.container(horizontal=True, vertical_alignment="center", key="vl_foot_audio"):
                    start_clicked = st.button(
                        t("Start Audio Processing"), key="audio_processing_button",
                        type="primary", icon=":material/play_arrow:",
                    )
                    st.caption(t("{n} steps").replace("{n}", str(len(labels))))
                if start_clicked:
                    _clear_path(_AUDIO_DONE_MARKER)
                    steps = _get_audio_steps()
                    runner.start(steps)
                    st.rerun()
        else:
            _success_banner(
                "audio",
                t("Audio processing complete"),
                esc(t("You can check the audio files in the output folder.")),
            )
            if not audio_only and load_key("burn_subtitles") and os.path.exists(DUB_VIDEO):
                video_col, info_col = st.columns([1.35, 1], gap="medium")
                with video_col:
                    st.video(DUB_VIDEO)
                with info_col:
                    st.html(meta_list([
                        (t("Video"), os.path.basename(DUB_VIDEO), "film"),
                        (t("Audio"), "dub.mp3", "music"),
                    ]))
            with st.container(horizontal=True, vertical_alignment="center", key="vl_foot_audio_done"):
                if st.button(t("Delete dubbing files"), key="delete_dubbing_files", icon=":material/delete:"):
                    _clear_path(_AUDIO_DONE_MARKER)
                    delete_dubbing_files()
                    st.rerun()
                st.button(
                    t("Archive to 'history'"),
                    key="cleanup_in_audio_processing",
                    on_click=_archive_current_task,
                    icon=":material/archive:",
                )


# ─── Main ───


def _render_topbar():
    with st.container(horizontal=True, vertical_alignment="center", key="vl_topbar"):
        st.html(brand_html(), width="stretch")
        language_values = list(DISPLAY_LANGUAGES.values())
        current_language = init_display_language()
        selected_language = st.selectbox(
            t("Display Language 🌐"),
            options=list(DISPLAY_LANGUAGES.keys()),
            index=language_values.index(current_language) if current_language in language_values else 0,
            format_func=lambda name: name.split(" ", 1)[-1],
            key="display_language_selector",
            label_visibility="collapsed",
            width=150,
        )
        st.html(theme_toggle_html(), width="content", unsafe_allow_javascript=True)
    new_language = DISPLAY_LANGUAGES[selected_language]
    if new_language != current_language:
        set_display_language(new_language)
        st.rerun()


def main():
    init_display_language()
    st.set_option("client.toolbarMode", "viewer")
    inject_theme()
    _render_topbar()

    welcome_text = t(
        'Hello, welcome to VideoLingo. If you encounter any issues, feel free to get instant answers with our Free QA Agent <a href="https://share.fastgpt.in/chat/share?shareId=066w11n3r9aq6879r4z0v9rh" target="_blank">here</a>! You can also try out our SaaS website at <a href="https://videolingo.io" target="_blank">videolingo.io</a> for free!'
    )
    st.html(info_line(welcome_text))
    # add settings
    with st.sidebar:
        st.html(sidebar_head())
        page_setting()
        st.html(give_star_button())
    _render_flow()
    if download_video_section():
        text_done = text_processing_section()
        from core._1_ytdlp import is_audio_only_input
        if text_done and not is_audio_only_input() and not has_official_source():
            audio_processing_section()


if __name__ == "__main__":
    main()
