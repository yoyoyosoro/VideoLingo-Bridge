"""Step lists, mirroring st.py without importing Streamlit.

Labels come from translations so the API returns the same strings the UI shows.
Every callable imports its pipeline module on first use to keep startup light.
"""

from __future__ import annotations

import importlib
import os
from typing import Callable

Step = tuple[str, Callable[[], None]]


def _touch(path: str) -> None:
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as handle:
        handle.write("")


def _call(module: str, func: str, *args, **kwargs) -> Callable[[], None]:
    def run() -> None:
        target = importlib.import_module(f"core.{module}")
        getattr(target, func)(*args, **kwargs)

    return run


def _sequence(*fns: Callable[[], None]) -> Callable[[], None]:
    def run() -> None:
        for fn in fns:
            fn()

    return run


def text_steps(style: str, audio_only: bool = False) -> tuple[list[Step], bool]:
    """Return (steps, official_mode).

    Mirrors st.py._get_text_steps: audio-only input has no video to merge into, so
    that step is not part of the pipeline (five steps instead of six).
    """
    from core.subtitle_input import (
        combined_source_text,
        has_official_source,
        load_source_srt,
        save_structured_cues,
        translate_and_write_official_subtitles,
    )
    from core.utils.models import _TEXT_DONE_MARKER
    from translations.translations import translate as t

    if has_official_source():
        cues = tuple(load_source_srt())
        source_content = combined_source_text(cues)

        def summarize() -> None:
            save_structured_cues(cues)
            _call("_4_1_summarize", "get_summary", source_content=source_content, video_style=style)()

        def translate() -> None:
            translate_and_write_official_subtitles(cues, video_style=style)

        return (
            [
                (t("Summarize official subtitles and extract terminology"), summarize),
                (t("Translate official subtitles and generate SRT files"), translate),
                (t("Finalize subtitle outputs"), lambda: _touch(_TEXT_DONE_MARKER)),
            ],
            True,
        )

    steps: list[Step] = [
        (t("WhisperX word-level transcription"), _call("_2_asr", "transcribe")),
        (
            t("Sentence segmentation using NLP and LLM"),
            _sequence(
                _call("_3_1_split_nlp", "split_by_spacy"),
                _call("_3_2_split_meaning", "split_sentences_by_meaning"),
            ),
        ),
        (
            t("Summarization and multi-step translation"),
            _sequence(
                _call("_4_1_summarize", "get_summary", video_style=style),
                _call("_4_2_translate", "translate_all", video_style=style),
            ),
        ),
        (
            t("Cutting and aligning long subtitles"),
            _sequence(
                _call("_5_split_sub", "split_for_sub_main"),
                _call("_6_gen_sub", "align_timestamp_main"),
            ),
        ),
    ]
    if not audio_only:
        steps.append(
            (t("Merging subtitles into the video"), _call("_7_sub_into_vid", "merge_subtitles_to_video"))
        )
    steps.append((t("Finalize subtitle outputs"), lambda: _touch(_TEXT_DONE_MARKER)))
    return steps, False


def audio_steps() -> list[Step]:
    from core.utils.models import _AUDIO_DONE_MARKER
    from translations.translations import translate as t

    return [
        (
            t("Generate audio tasks and chunks"),
            _sequence(
                _call("_8_1_audio_task", "gen_audio_task_main"),
                _call("_8_2_dub_chunks", "gen_dub_chunks"),
            ),
        ),
        (t("Extract reference audio"), _call("_9_refer_audio", "extract_refer_audio_main")),
        (t("Generate and merge audio files"), _call("_10_gen_audio", "gen_audio")),
        (t("Merge full audio"), _call("_11_merge_audio", "merge_full_audio")),
        (t("Merge final audio into video"), _call("_12_dub_to_vid", "merge_video_audio")),
        (t("Finalize dubbing outputs"), lambda: _touch(_AUDIO_DONE_MARKER)),
    ]
