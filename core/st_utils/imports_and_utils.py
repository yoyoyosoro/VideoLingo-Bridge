import os
import streamlit as st
from core.st_utils.download_video_section import download_video_section
from core.subtitle_zip import build_subtitle_download
from core._1_ytdlp import get_input_download_name
from core.st_utils.sidebar_setting import page_setting
from core.st_utils.ui import (
    alert, anchor, brand_html, card_head, celebrate_marker, esc, flow_bar, info_line, inject_theme,
    meta_list, progress_html, runner_chip, sidebar_head, steps_list, sub_title, theme_toggle_html,
)
from translations.translations import translate as t

def download_subtitle_zip_button(text: str, selected_files):
    try:
        data, filename, mime = build_subtitle_download("output", selected_files, get_input_download_name())
    except (ValueError, FileNotFoundError) as exc:
        st.error(str(exc))
        return False

    return st.download_button(
        label=text,
        data=data,
        file_name=filename,
        mime=mime,
        type="primary",
        icon=":material/download:",
    )

# st.markdown
_GIVE_STAR_BUTTON_TEMPLATE = """
<a class="vl-star" href="https://github.com/Huanshere/VideoLingo" target="_blank">
    <span class="vl-i vl-i-star" aria-hidden="true"></span>
    <span>__STAR_LABEL__</span>
</a>
"""


def give_star_button():
    return _GIVE_STAR_BUTTON_TEMPLATE.replace("__STAR_LABEL__", t("Star on GitHub 🌟").replace("🌟", "").strip())
