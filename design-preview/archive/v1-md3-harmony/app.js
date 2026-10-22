/**
 * VideoLingo - Material Design 3 Preview Logic
 * Interactive State Engine & I18N Controller
 * Enhanced with Dynamic Multi-Color Harmony
 */

// Global State Object
const state = {
  theme: 'dark',
  lang: 'zh-CN',
  currentState: 'initial', // initial | media_ready | text_running | text_done | dubbing_running | all_done | error
  mediaTab: 'ytb',
  isPaused: false,
  isDubbingPaused: false,
  apiProtocol: 'cc_switch',
};

// I18N Dictionaries
const i18n = {
  'zh-CN': {
    qa_agent: 'AI 问答助手',
    star_github: 'Star on GitHub',
    settings_title: '参数配置',
    step1_name: '视频媒体获取',
    step1_sub: '下载或上传媒体文件',
    step2_name: '字幕智能翻译',
    step2_sub: 'WhisperX与多步意译',
    step3_name: 'AI 配音与混流',
    step3_sub: 'TTS合成与音画对齐',
    stage1_title: '阶段一：视频媒体准备',
    stage1_desc: '支持 YouTube 在线视频下载或本地音视频文件上传，支持挂载官方 SRT 原文字幕。',
    media_ready_badge: '媒体已就绪',
    tab_youtube: 'YouTube 链接下载',
    tab_local_upload: '本地音视频上传',
    input_ytb_url: '输入 YouTube 视频链接',
    helper_ytb: '支持完整链接或短链 (youtu.be)',
    opt_best: '最佳画质 (Best)',
    label_res: '目标分辨率',
    btn_download_video: '下载视频',
    dropzone_title: '拖拽音视频文件到此处，或点击浏览选择',
    dropzone_sub: '单文件最大支持 4GB · 支持 MP4, MOV, AVI, MKV, FLV, WMV, WEBM, WAV, MP3, FLAC, M4A',
    btn_browse_files: '选择本地文件',
    official_srt_title: '原文字幕（可选：官方 SRT 挂载）',
    btn_upload_srt: '上传 SRT 文件',
    official_srt_desc: '若上传官方 SRT，系统将保留原厂精确时间轴与断句，跳过 Whisper ASR 语音识别直接进入翻译阶段。',
    media_info_title: '媒体文件信息',
    meta_source: '文件来源',
    meta_duration: '视频时长',
    meta_resolution: '分辨率',
    meta_srt_mode: '原文字幕',
    btn_delete_reselect: '清除并重新选择',
    stage2_title: '阶段二：字幕生成与多步智能翻译',
    stage2_desc: 'WhisperX 词级对齐、NLP与LLM语义断句、上下文术语库提取及高质量两阶段翻译。',
    substep1_title: '1. WhisperX 词级高精转录 (ASR)',
    substep1_desc: '提取音频高信噪比音轨，执行多音标词级别对齐时间戳',
    substep2_title: '2. NLP 与 LLM 语义完整断句',
    substep2_desc: '基于 Spacy 与语言模型纠正长句、分词并保证语法语义单元完整',
    substep3_title: '3. 视频背景摘要与多步反思翻译',
    substep3_desc: '抽取专业术语表，结合视频语境上下文，多轮意译润色与反思',
    substep4_title: '4. 长字幕智能切割与音画时间戳对齐',
    substep4_desc: '依据视觉排版单行字数限制，精准拆分并平滑时间线',
    substep5_title: '5. 生成多规格 SRT 字幕与硬字幕压制',
    substep5_desc: '生成原文、译文及双语字幕；若开启烧录则合成进入视频',
    input_video_style: '视频背景说明 / 翻译风格偏好（选填）',
    helper_video_style: '例如：“关于强化学习与进化算法的学术演讲，风格专业严谨，保留专有名词例如 Novelty Search”',
    tuning_title: '字幕长度微调 (Subtitle Length Tuning)',
    split_label: 'max_split_length (粗切词数/Token)',
    split_hint: '建议 18-25。过小断句碎影响翻译，过长不利对齐。',
    length_label: 'max_length (字幕单行最大字符数)',
    length_hint: '建议 50-90。偏小画面留白清爽，偏大可容纳完整句。',
    btn_start_subtitles: '开始生成与翻译字幕',
    sub_compare_title: '双语字幕成果预览',
    sub_compare_count: '已生成 128 条时间戳对齐字幕',
    th_time: '时间戳',
    th_original: '英文原句 (WhisperX + NLP)',
    th_translated: '中文意译 (LLM 反思润色)',
    download_subs_title: '字幕文件导出与下载',
    btn_download_zip: '打包下载字幕 (ZIP)',
    btn_archive: '归档到历史 (Archive)',
    stage3_title: '阶段三：AI 配音合成与音画混流',
    stage3_desc: '依据分句精确时间戳生成高自然度语音并混流对齐。',
    stage3_locked: '需先完成字幕生成',
    dubbing_engine_hint: '可在右侧“参数配置”中切换为 SiliconFlow FishTTS 或 CosyVoice2',
    btn_change_voice: '更换音色',
    dubstep1: '1. 生成音频切片任务 (Generate audio tasks & chunks)',
    dubstep2: '2. 提取原视频参考音频 (Extract reference audio)',
    dubstep3: '3. TTS 批量音频生成与分段拼接 (Gen & merge audio chunks)',
    dubstep4: '4. 人声与背景伴奏声像平衡 (Merge full audio & normalize)',
    dubstep5: '5. 最终配音音轨合成至成片 (Mux final audio into video)',
    btn_start_dubbing: '开始 AI 智能配音',
    badge_dubbing_running: '配音生成中',
    dubbing_success_text: 'AI 配音与成片渲染完成！可在下方试听成片或下载。',
    final_info_title: '成片文件详情',
    btn_download_final: '下载成片 (output_dub.mp4)',
    btn_delete_dub: '清除配音重试',
    drawer_title: '全局参数配置中心',
    cfg_llm_title: '大模型配置 (LLM API)',
    btn_check_api: '连通性测试 (Check API)',
    cfg_sub_title: '语音识别与翻译 (ASR & Subtitles)',
    switch_demucs: 'Demucs 人声分离增强（推荐嘈杂背景）',
    switch_burn: '压制硬字幕到成片 (Burn-in Subtitles)',
    cfg_dub_title: '配音合成 (TTS Dubbing)',
    btn_save_settings: '保存当前设置',
  },
  'en': {
    qa_agent: 'AI QA Agent',
    star_github: 'Star on GitHub',
    settings_title: 'Settings',
    step1_name: 'Media Input',
    step1_sub: 'Download or Upload',
    step2_name: 'Subtitles & Trans',
    step2_sub: 'WhisperX & NLP Flow',
    step3_name: 'AI Dubbing',
    step3_sub: 'TTS & Video Mux',
    stage1_title: 'Stage 1: Media Input & Preparation',
    stage1_desc: 'Download online YouTube video or upload local media. Supports attaching official SRT.',
    media_ready_badge: 'Media Ready',
    tab_youtube: 'YouTube URL',
    tab_local_upload: 'Local File Upload',
    input_ytb_url: 'Enter YouTube video URL',
    helper_ytb: 'Supports full URL or short links (youtu.be)',
    opt_best: 'Best Quality',
    label_res: 'Target Resolution',
    btn_download_video: 'Download Video',
    dropzone_title: 'Drag & drop media files here, or click to browse',
    dropzone_sub: 'Limit 4GB per file · MP4, MOV, AVI, MKV, FLV, WMV, WEBM, WAV, MP3, FLAC, M4A',
    btn_browse_files: 'Browse Files',
    official_srt_title: 'Original Subtitles (Optional: Official SRT)',
    btn_upload_srt: 'Upload SRT',
    official_srt_desc: 'Uploading official SRT preserves source cues and skips Whisper ASR.',
    media_info_title: 'Media Information',
    meta_source: 'Source',
    meta_duration: 'Duration',
    meta_resolution: 'Resolution',
    meta_srt_mode: 'Source SRT',
    btn_delete_reselect: 'Clear and Reselect',
    stage2_title: 'Stage 2: Subtitle Generation & Translation',
    stage2_desc: 'WhisperX word-level transcription, NLP segmentation, terminology extraction and 2-step translation.',
    substep1_title: '1. WhisperX Word-level Transcription (ASR)',
    substep1_desc: 'Extract vocals and align word-level timestamps',
    substep2_title: '2. NLP & LLM Sentence Segmentation',
    substep2_desc: 'Maintain grammatical integrity with Spacy and LLM',
    substep3_title: '3. Video Context Summary & Multi-step Translation',
    substep3_desc: 'Extract terminology table, context reflection and polish',
    substep4_title: '4. Subtitle Cutting & Visual Timeline Alignment',
    substep4_desc: 'Cut lines based on character limits and smooth timestamps',
    substep5_title: '5. Multi-spec SRT Generation & Burn-in',
    substep5_desc: 'Generate original, translation, bilingual SRT and burn into video',
    input_video_style: 'Video Context / Translation Style (Optional)',
    helper_video_style: 'e.g., "Lecture on reinforcement learning and evolutionary algorithms, formal tone, keep technical terms intact"',
    tuning_title: 'Subtitle Length Tuning',
    split_label: 'max_split_length (tokens per rough cut)',
    split_hint: 'Suggested 18-25. Smaller cuts hurt translation, larger cuts hurt alignment.',
    length_label: 'max_length (max characters per line)',
    length_hint: 'Suggested 50-90. Lower for clean spacing, higher for complete sentences.',
    btn_start_subtitles: 'Start Processing Subtitles',
    sub_compare_title: 'Bilingual Subtitles Preview',
    sub_compare_count: '128 aligned cues generated',
    th_time: 'Timestamp',
    th_original: 'Original (WhisperX + NLP)',
    th_translated: 'Translation (LLM Reflected)',
    download_subs_title: 'Subtitle Files Export',
    btn_download_zip: 'Download Subtitles ZIP',
    btn_archive: 'Archive to History',
    stage3_title: 'Stage 3: AI Dubbing & Video Muxing',
    stage3_desc: 'Generate natural synthesized voice matching sentence timestamps.',
    stage3_locked: 'Complete subtitles first',
    dubbing_engine_hint: 'Configure in Settings drawer for SiliconFlow FishTTS or CosyVoice2',
    btn_change_voice: 'Change Voice',
    dubstep1: '1. Generate audio tasks & chunks',
    dubstep2: '2. Extract original reference audio',
    dubstep3: '3. TTS batch audio generation and splicing',
    dubstep4: '4. Voice & background audio normalization',
    dubstep5: '5. Mux final audio into video',
    btn_start_dubbing: 'Start AI Dubbing',
    badge_dubbing_running: 'Dubbing in Progress',
    dubbing_success_text: 'Dubbing complete! Preview final video below or download.',
    final_info_title: 'Final Video Details',
    btn_download_final: 'Download Video (output_dub.mp4)',
    btn_delete_dub: 'Delete Dubbing & Retry',
    drawer_title: 'Global Configuration Center',
    cfg_llm_title: 'LLM API Configuration',
    btn_check_api: 'Check API Validity',
    cfg_sub_title: 'ASR & Subtitles Settings',
    switch_demucs: 'Demucs Vocal Separation Enhancement',
    switch_burn: 'Burn-in Subtitles into Video',
    cfg_dub_title: 'TTS Dubbing Settings',
    btn_save_settings: 'Save Settings',
  }
};

// Apply i18n
function applyI18n(lang) {
  state.lang = lang;
  const dict = i18n[lang] || i18n['zh-CN'];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
}

// Media Tab Switching
function switchMediaTab(tab) {
  state.mediaTab = tab;
  const ytbBtn = document.getElementById('tabYtbBtn');
  const uploadBtn = document.getElementById('tabUploadBtn');
  const ytbPanel = document.getElementById('ytbPanel');
  const uploadPanel = document.getElementById('uploadPanel');

  if (tab === 'ytb') {
    ytbBtn.classList.add('active');
    uploadBtn.classList.remove('active');
    ytbPanel.style.display = 'block';
    uploadPanel.style.display = 'none';
  } else {
    uploadBtn.classList.add('active');
    ytbBtn.classList.remove('active');
    uploadPanel.style.display = 'block';
    ytbPanel.style.display = 'none';
  }
}

// Multi-color State Machine Controller
function switchState(targetState) {
  state.currentState = targetState;

  // Update simulator pill active state
  document.querySelectorAll('.simulator-pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === `pill_${targetState}`);
  });

  // Stepper Elements (Maintains color identity: step-1, step-2, step-3)
  const step1 = document.getElementById('stepperStep1');
  const step2 = document.getElementById('stepperStep2');
  const step3 = document.getElementById('stepperStep3');

  // Stage 1 elements
  const mediaInputArea = document.getElementById('mediaInputArea');
  const mediaLoadedView = document.getElementById('mediaLoadedView');
  const mediaReadyChip = document.getElementById('mediaReadyChip');

  // Stage 2 elements
  const stage2ParamsForm = document.getElementById('stage2ParamsForm');
  const textTaskProgressPanel = document.getElementById('textTaskProgressPanel');
  const textDonePanel = document.getElementById('textDonePanel');
  const stage2StatusBadge = document.getElementById('stage2StatusBadge');

  // Stage 3 elements
  const dubbingContentArea = document.getElementById('dubbingContentArea');
  const dubbingProgressPanel = document.getElementById('dubbingProgressPanel');
  const dubbingDonePanel = document.getElementById('dubbingDonePanel');
  const dubbingLockChip = document.getElementById('dubbingLockChip');

  // Reset progress bar styling if returning from error
  const progressBar = document.getElementById('taskProgressBar');
  if (progressBar && targetState !== 'error') {
    progressBar.style.background = 'var(--stage2-color)';
  }

  // Reset Substep UI rows with their individual spectrum accent lines
  for (let i = 1; i <= 5; i++) {
    const row = document.getElementById(`substep_${i}`);
    const badge = document.getElementById(`substep${i}_badge`);
    if (row && badge) {
      row.className = `pipeline-step-row step-accent-${i}`;
      badge.textContent = state.lang === 'zh-CN' ? '待开始' : 'Pending';
      badge.className = 'md-chip';
    }
  }

  // 1. Initial State
  if (targetState === 'initial') {
    step1.className = 'step-item step-1 active';
    step2.className = 'step-item step-2';
    step3.className = 'step-item step-3';

    mediaInputArea.style.display = 'block';
    mediaLoadedView.style.display = 'none';
    mediaReadyChip.style.display = 'none';

    stage2ParamsForm.style.display = 'block';
    stage2ParamsForm.style.opacity = '0.5';
    stage2ParamsForm.style.pointerEvents = 'none';
    textTaskProgressPanel.style.display = 'none';
    textDonePanel.style.display = 'none';
    stage2StatusBadge.innerHTML = '';

    dubbingContentArea.style.opacity = '0.5';
    dubbingContentArea.style.pointerEvents = 'none';
    dubbingProgressPanel.style.display = 'none';
    dubbingDonePanel.style.display = 'none';
    dubbingLockChip.style.display = 'inline-flex';
  }

  // 2. Media Ready State (Step 1 complete, Step 2 unlocked)
  else if (targetState === 'media_ready') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 active';
    step3.className = 'step-item step-3';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'block';
    stage2ParamsForm.style.opacity = '1';
    stage2ParamsForm.style.pointerEvents = 'auto';
    textTaskProgressPanel.style.display = 'none';
    textDonePanel.style.display = 'none';
    stage2StatusBadge.innerHTML = `<span class="md-chip badge-stage2">${state.lang === 'zh-CN' ? '可开始处理' : 'Ready'}</span>`;

    dubbingContentArea.style.opacity = '0.5';
    dubbingContentArea.style.pointerEvents = 'none';
    dubbingProgressPanel.style.display = 'none';
    dubbingDonePanel.style.display = 'none';
    dubbingLockChip.style.display = 'inline-flex';
  }

  // 3. Text Processing Running (45%)
  else if (targetState === 'text_running') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 active';
    step3.className = 'step-item step-3';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'none';
    textTaskProgressPanel.style.display = 'block';
    textDonePanel.style.display = 'none';
    stage2StatusBadge.innerHTML = `<span class="task-status-badge running">${state.lang === 'zh-CN' ? '处理中 45%' : 'Running 45%'}</span>`;

    // Substep 1 done, 2 running
    document.getElementById('substep_1').className = 'pipeline-step-row step-accent-1 done';
    document.getElementById('substep1_badge').textContent = state.lang === 'zh-CN' ? '已完成' : 'Done';
    document.getElementById('substep1_badge').className = 'md-chip badge-stage1';

    document.getElementById('substep_2').className = 'pipeline-step-row step-accent-2 current';
    document.getElementById('substep2_badge').textContent = state.lang === 'zh-CN' ? '执行中' : 'Running';
    document.getElementById('substep2_badge').className = 'md-chip badge-stage2';

    dubbingContentArea.style.opacity = '0.5';
    dubbingContentArea.style.pointerEvents = 'none';
    dubbingProgressPanel.style.display = 'none';
    dubbingDonePanel.style.display = 'none';
    dubbingLockChip.style.display = 'inline-flex';
  }

  // 4. Subtitles Done (Step 2 complete, Step 3 unlocked)
  else if (targetState === 'text_done') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 completed';
    step3.className = 'step-item step-3 active';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'none';
    textTaskProgressPanel.style.display = 'none';
    textDonePanel.style.display = 'block';
    stage2StatusBadge.innerHTML = `<span class="md-chip badge-stage2" style="background-color: var(--md-sys-color-success-container); color: var(--md-sys-color-on-success-container);">${state.lang === 'zh-CN' ? '字幕已就绪' : 'Subtitles Ready'}</span>`;

    // All substeps done with spectrum colors
    for (let i = 1; i <= 5; i++) {
      const row = document.getElementById(`substep_${i}`);
      const badge = document.getElementById(`substep${i}_badge`);
      if (row && badge) {
        row.className = `pipeline-step-row step-accent-${i} done`;
        badge.textContent = state.lang === 'zh-CN' ? '已完成' : 'Done';
        badge.className = 'md-chip badge-stage2';
      }
    }

    // Unlock dubbing with warm amber accents
    dubbingContentArea.style.opacity = '1';
    dubbingContentArea.style.pointerEvents = 'auto';
    dubbingProgressPanel.style.display = 'none';
    dubbingDonePanel.style.display = 'none';
    dubbingLockChip.style.display = 'none';
  }

  // 5. Dubbing Running (68%)
  else if (targetState === 'dubbing_running') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 completed';
    step3.className = 'step-item step-3 active';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'none';
    textTaskProgressPanel.style.display = 'none';
    textDonePanel.style.display = 'block';

    dubbingContentArea.style.opacity = '1';
    dubbingContentArea.style.pointerEvents = 'auto';
    document.getElementById('startDubbingBtn').style.display = 'none';
    dubbingProgressPanel.style.display = 'block';
    dubbingDonePanel.style.display = 'none';
    dubbingLockChip.style.display = 'none';

    // Mark dubstep 1, 2 done, 3 current
    document.getElementById('dubstep_1').className = 'pipeline-step-row done';
    document.getElementById('dubstep_2').className = 'pipeline-step-row done';
    document.getElementById('dubstep_3').className = 'pipeline-step-row current';
  }

  // 6. All Complete
  else if (targetState === 'all_done') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 completed';
    step3.className = 'step-item step-3 completed';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'none';
    textTaskProgressPanel.style.display = 'none';
    textDonePanel.style.display = 'block';

    dubbingContentArea.style.opacity = '1';
    dubbingContentArea.style.pointerEvents = 'auto';
    document.getElementById('startDubbingBtn').style.display = 'none';
    dubbingProgressPanel.style.display = 'none';
    dubbingDonePanel.style.display = 'block';
    dubbingLockChip.style.display = 'none';

    for (let i = 1; i <= 5; i++) {
      const drow = document.getElementById(`dubstep_${i}`);
      if (drow) drow.className = 'pipeline-step-row done';
    }
  }

  // 7. Error State
  else if (targetState === 'error') {
    step1.className = 'step-item step-1 completed';
    step2.className = 'step-item step-2 active';
    step3.className = 'step-item step-3';

    mediaInputArea.style.display = 'none';
    mediaLoadedView.style.display = 'block';
    mediaReadyChip.style.display = 'inline-flex';

    stage2ParamsForm.style.display = 'none';
    textTaskProgressPanel.style.display = 'block';
    textDonePanel.style.display = 'none';

    // Error Pill and Text
    const pill = document.getElementById('taskStatusPill');
    pill.className = 'task-status-badge error';
    document.getElementById('taskStatusText').textContent = state.lang === 'zh-CN' ? '任务异常中断' : 'Task Error';
    document.getElementById('taskCurrentStepLabel').textContent = 'API Connection Error: 429 Too Many Requests (Rate limit reached)';
    document.getElementById('taskProgressBar').style.background = 'var(--md-sys-color-error)';
    showToast(state.lang === 'zh-CN' ? '⚠️ 模拟触发：API 请求超限或网络异常' : '⚠️ Simulated: API Rate Limit Error');
  }
}

// User Actions Simulation
function triggerDownloadMedia() {
  showToast(state.lang === 'zh-CN' ? '⏳ 正在解析并下载 YouTube 视频...' : '⏳ Downloading YouTube video...');
  setTimeout(() => {
    switchState('media_ready');
    showToast(state.lang === 'zh-CN' ? '✅ 视频下载完成，已就绪！' : '✅ Video downloaded and ready!');
  }, 900);
}

function triggerUploadFile() {
  showToast(state.lang === 'zh-CN' ? '📁 模拟选择本地媒体文件...' : '📁 Selecting local media file...');
  setTimeout(() => {
    document.getElementById('metaSourceVal').innerText = state.lang === 'zh-CN' ? '本地上传 (Why_Greatness.mp4)' : 'Local File Upload';
    switchState('media_ready');
    showToast(state.lang === 'zh-CN' ? '✅ 本地音视频上传成功！' : '✅ Media file loaded!');
  }, 600);
}

function triggerSrtUpload() {
  showToast(state.lang === 'zh-CN' ? '📄 挂载官方 SRT 字幕文件...' : '📄 Attaching official SRT file...');
  setTimeout(() => {
    document.getElementById('metaSrtVal').innerText = 'Kenneth_Stanley_Official.srt (官方时间轴)';
    showToast(state.lang === 'zh-CN' ? '✅ 官方字幕已挂载，将跳过 Whisper ASR' : '✅ Official SRT attached, skipping ASR');
  }, 500);
}

function startTextProcessing() {
  showToast(state.lang === 'zh-CN' ? '🚀 启动字幕识别与翻译管线...' : '🚀 Starting subtitle pipeline...');
  switchState('text_running');
}

function toggleTaskPause() {
  state.isPaused = !state.isPaused;
  const pill = document.getElementById('taskStatusPill');
  const label = document.getElementById('taskPauseBtnLabel');
  if (state.isPaused) {
    pill.className = 'task-status-badge paused';
    document.getElementById('taskStatusText').textContent = state.lang === 'zh-CN' ? '任务已暂停' : 'Paused';
    label.textContent = state.lang === 'zh-CN' ? '恢复执行' : 'Resume';
    showToast(state.lang === 'zh-CN' ? '⏸️ 任务已挂起' : '⏸️ Task paused');
  } else {
    pill.className = 'task-status-badge running';
    document.getElementById('taskStatusText').textContent = state.lang === 'zh-CN' ? '正在执行任务' : 'Running';
    label.textContent = state.lang === 'zh-CN' ? '暂停' : 'Pause';
    showToast(state.lang === 'zh-CN' ? '▶️ 任务恢复执行' : '▶️ Task resumed');
  }
}

function stopTask() {
  showToast(state.lang === 'zh-CN' ? '⏹️ 任务已停止' : '⏹️ Task stopped');
  switchState('media_ready');
}

function startDubbingTask() {
  showToast(state.lang === 'zh-CN' ? '🎙️ 启动 AI 配音与音画混流...' : '🎙️ Starting AI dubbing...');
  switchState('dubbing_running');
}

function toggleDubbingPause() {
  state.isDubbingPaused = !state.isDubbingPaused;
  showToast(state.isDubbingPaused ? '⏸️ 配音任务已暂停' : '▶️ 配音任务恢复执行');
}

function stopDubbingTask() {
  showToast(state.lang === 'zh-CN' ? '⏹️ 配音已停止' : '⏹️ Dubbing stopped');
  switchState('text_done');
}

function deleteDubbingFiles() {
  showToast(state.lang === 'zh-CN' ? '🗑️ 已删除当前配音，可重新选择引擎' : '🗑️ Dubbing files cleared');
  switchState('text_done');
}

function archiveTask() {
  showToast(state.lang === 'zh-CN' ? '📦 任务成果已归档到 history/ 目录' : '📦 Task archived to history/');
  setTimeout(() => {
    switchState('initial');
  }, 1000);
}

function simulateDownloadSubtitles() {
  showToast(state.lang === 'zh-CN' ? '📥 已打包生成 videolingo_subtitles.zip 并下载' : '📥 Downloaded videolingo_subtitles.zip');
}

function simulateDownloadFinalVideo() {
  showToast(state.lang === 'zh-CN' ? '📥 开始下载最终配音成片 output_dub.mp4' : '📥 Downloading output_dub.mp4');
}

// Settings Drawer
function openSettingsDrawer() {
  document.getElementById('drawerBackdrop').classList.add('open');
  document.getElementById('settingsDrawer').classList.add('open');
}

function closeSettingsDrawer() {
  document.getElementById('drawerBackdrop').classList.remove('open');
  document.getElementById('settingsDrawer').classList.remove('open');
}

function openDrawerTab(section) {
  openSettingsDrawer();
  if (section === 'dubbing') {
    const el = document.getElementById('drawerDubbingSection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}

function handleProtocolChange(protocol) {
  state.apiProtocol = protocol;
  const ccPanel = document.getElementById('cfgCcSwitchPanel');
  const stdPanel = document.getElementById('cfgStandardApiPanel');

  if (protocol === 'cc_switch') {
    ccPanel.style.display = 'block';
    stdPanel.style.display = 'none';
  } else {
    ccPanel.style.display = 'none';
    stdPanel.style.display = 'block';
  }
}

function simulateCheckApi() {
  showToast(state.lang === 'zh-CN' ? '📡 正在测试 API 连通性...' : '📡 Testing API connection...');
  setTimeout(() => {
    showToast(state.lang === 'zh-CN' ? '✅ API 连接有效！响应延迟 312ms' : '✅ API Key is valid! Latency: 312ms');
  }, 800);
}

function saveSettings() {
  closeSettingsDrawer();
  showToast(state.lang === 'zh-CN' ? '💾 参数配置已保存' : '💾 Settings saved');
}

// Theme Toggle
function toggleTheme() {
  const nextTheme = state.theme === 'light' ? 'dark' : 'light';
  state.theme = nextTheme;
  document.documentElement.setAttribute('data-theme', nextTheme);
  const icon = document.getElementById('themeIconSun');
  const btn = document.getElementById('themeToggleBtn');
  if (icon) {
    if (nextTheme === 'dark') {
      icon.innerHTML = '<path d="M12.3 2a10 10 0 0 0-.19 14 9.92 9.92 0 0 0 7.9 4 9.59 9.59 0 0 0 1.9-.19A10 10 0 0 1 12.3 2z"/>';
      if (btn) btn.title = '切换为亮色模式';
    } else {
      icon.innerHTML = '<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>';
      if (btn) btn.title = '切换为暗色模式';
    }
  }
  showToast(nextTheme === 'dark' ? '🌙 已切换为暗色模式 (Dark Theme)' : '☀️ 已切换为亮色模式 (Light Theme)');
}

// Snackbar Toast Helper
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('appSnackbar');
  const text = document.getElementById('snackbarText');
  text.textContent = msg;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle Button
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // Settings Drawer Toggle
  const openBtn = document.getElementById('openSettingsBtn');
  if (openBtn) openBtn.addEventListener('click', openSettingsDrawer);

  // Language Selector
  const langSel = document.getElementById('langSelector');
  if (langSel) {
    langSel.addEventListener('change', (e) => {
      applyI18n(e.target.value);
    });
  }

  // Initialize Default State
  switchState('initial');
});
