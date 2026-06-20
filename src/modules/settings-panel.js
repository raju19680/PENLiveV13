// ============================================================
// PENLIVE - Comprehensive Settings Panel
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Full settings with rich toggles:
//   - Theme: Light/Dark/Auto + 6 accent colors + custom
//   - Board: background, grid, opacity, smooth ink
//   - Drawing: pressure, smoothing, snap, fading
//   - Recording: quality, format, countdown, watermark
//   - Audio: noise suppress, echo cancel, AGC, ducking
//   - UI: density, animations, toolbar position, language
//   - AI: provider, model, temperature, history
//   - Privacy: clear data, export settings, import settings
// ============================================================

export class SettingsPanel {
  constructor(app) {
    this.app = app;
    this.settings = this.loadSettings();
  }

  async init() {
    this.injectUI();
    this.bindUI();
    this.applyAllSettings();
  }

  loadSettings() {
    const defaults = {
      // Theme
      theme: 'light',
      accentColor: '#1a73e8',
      // Board
      boardBg: '#ffffff',
      showGrid: false,
      gridSize: 20,
      boardOpacity: 1.0,
      // Drawing
      inkSmoothing: true,
      pressureSensitivity: true,
      snapToGrid: false,
      fadingInk: false,
      autoShapeRecognition: true,
      defaultBrushSize: 4,
      defaultOpacity: 100,
      // Recording
      recQuality: '1080p',
      recFormat: 'webm',
      recCountdown: true,
      recWatermark: false,
      recCaptureCursor: true,
      recMouseFx: true,
      recAutoStop: 'off',
      // Audio
      audioNoiseSuppress: true,
      audioEchoCancel: true,
      audioAGC: true,
      audioDucking: false,
      audioPushToTalk: false,
      // UI
      uiDensity: 'comfortable',
      uiAnimations: true,
      toolbarPosition: 'left',
      language: 'en',
      autoHideToolbar: true,
      showEmptyHint: true,
      // AI
      aiProvider: 'gemini',
      aiTemperature: 0.7,
      aiSaveHistory: true,
      // Privacy
      autoSave: true,
      autoSaveInterval: 30,
    };
    try {
      const saved = localStorage.getItem('penlive-settings');
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch (e) {}
    return defaults;
  }

  saveSettings() {
    try {
      localStorage.setItem('penlive-settings', JSON.stringify(this.settings));
    } catch (e) {}
  }

  // ============================================================
  // UI INJECTION
  // ============================================================

  injectUI() {
    if (document.getElementById('settings-panel-v12')) return;

    const panel = document.createElement('div');
    panel.className = 'settings-panel-v12';
    panel.id = 'settings-panel-v12';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="settings-v12__backdrop"></div>
      <div class="settings-v12__dialog">
        <div class="settings-v12__header">
          <h2>⚙️ Settings</h2>
          <button id="settings-v12-close">×</button>
        </div>
        <div class="settings-v12__body">
          <!-- Tab Navigation -->
          <div class="settings-v12__tabs">
            <button class="settings-tab active" data-tab="appearance">🎨 Appearance</button>
            <button class="settings-tab" data-tab="board">📋 Board</button>
            <button class="settings-tab" data-tab="drawing">✏️ Drawing</button>
            <button class="settings-tab" data-tab="recording">🎬 Recording</button>
            <button class="settings-tab" data-tab="audio">🎙️ Audio</button>
            <button class="settings-tab" data-tab="ui">🖥️ Interface</button>
            <button class="settings-tab" data-tab="ai">🤖 AI</button>
            <button class="settings-tab" data-tab="privacy">🔒 Privacy</button>
          </div>

          <!-- Tab Content -->
          <div class="settings-v12__content">

            <!-- APPEARANCE -->
            <div class="settings-tab-content active" data-tab="appearance">
              <div class="setting-group">
                <label class="setting-label">Theme</label>
                <div class="setting-theme-options">
                  <button class="theme-option ${this.settings.theme === 'light' ? 'active' : ''}" data-theme="light">
                    <span class="theme-preview theme-preview--light">☀️</span>
                    <span>Light</span>
                  </button>
                  <button class="theme-option ${this.settings.theme === 'dark' ? 'active' : ''}" data-theme="dark">
                    <span class="theme-preview theme-preview--dark">🌙</span>
                    <span>Dark</span>
                  </button>
                  <button class="theme-option ${this.settings.theme === 'auto' ? 'active' : ''}" data-theme="auto">
                    <span class="theme-preview theme-preview--auto">🌓</span>
                    <span>Auto</span>
                  </button>
                </div>
              </div>

              <div class="setting-group">
                <label class="setting-label">Accent Color</label>
                <div class="setting-accent-row">
                  <button class="accent-option" style="background:#1a73e8" data-accent="#1a73e8"></button>
                  <button class="accent-option" style="background:#0f9d58" data-accent="#0f9d58"></button>
                  <button class="accent-option" style="background:#e8392f" data-accent="#e8392f"></button>
                  <button class="accent-option" style="background:#9c27b0" data-accent="#9c27b0"></button>
                  <button class="accent-option" style="background:#ff6f00" data-accent="#ff6f00"></button>
                  <button class="accent-option" style="background:#00bcd4" data-accent="#00bcd4"></button>
                  <input type="color" id="setting-custom-accent" value="${this.settings.accentColor}" title="Custom color" />
                </div>
              </div>

              <div class="setting-group">
                <label class="setting-label">UI Density</label>
                <select id="setting-density" class="setting-select">
                  <option value="compact" ${this.settings.uiDensity === 'compact' ? 'selected' : ''}>Compact (more space)</option>
                  <option value="comfortable" ${this.settings.uiDensity === 'comfortable' ? 'selected' : ''}>Comfortable (default)</option>
                  <option value="spacious" ${this.settings.uiDensity === 'spacious' ? 'selected' : ''}>Spacious (large touch)</option>
                </select>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-animations" ${this.settings.uiAnimations ? 'checked' : ''} />
                  <span>✨ Enable animations & transitions</span>
                </label>
              </div>
            </div>

            <!-- BOARD -->
            <div class="settings-tab-content" data-tab="board" hidden>
              <div class="setting-group">
                <label class="setting-label">Board Background</label>
                <div class="setting-color-row">
                  <input type="color" id="setting-board-bg" value="${this.settings.boardBg}" />
                  <button class="board-preset" style="background:#ffffff" data-bg="#ffffff"></button>
                  <button class="board-preset" style="background:#fff9c4" data-bg="#fff9c4"></button>
                  <button class="board-preset" style="background:#c8e6c9" data-bg="#c8e6c9"></button>
                  <button class="board-preset" style="background:#1a1a1a" data-bg="#1a1a1a"></button>
                  <button class="board-preset" style="background:#1a2818" data-bg="#1a2818"></button>
                </div>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-grid" ${this.settings.showGrid ? 'checked' : ''} />
                  <span>▦ Show grid lines on board</span>
                </label>
              </div>

              <div class="setting-group">
                <label class="setting-label">Grid Size: <span id="grid-size-val">${this.settings.gridSize}px</span></label>
                <input type="range" id="setting-grid-size" min="10" max="50" value="${this.settings.gridSize}" />
              </div>

              <div class="setting-group">
                <label class="setting-label">Board Opacity: <span id="board-opacity-val">${Math.round(this.settings.boardOpacity * 100)}%</span></label>
                <input type="range" id="setting-board-opacity" min="50" max="100" value="${this.settings.boardOpacity * 100}" />
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-empty-hint" ${this.settings.showEmptyHint ? 'checked' : ''} />
                  <span>💡 Show "Start drawing" hint on empty board</span>
                </label>
              </div>
            </div>

            <!-- DRAWING -->
            <div class="settings-tab-content" data-tab="drawing" hidden>
              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-smoothing" ${this.settings.inkSmoothing ? 'checked' : ''} />
                  <span>〰️ Ink smoothing (Bezier curves)</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-pressure" ${this.settings.pressureSensitivity ? 'checked' : ''} />
                  <span>🖊️ Pressure sensitivity (stylus/tablet)</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-snap" ${this.settings.snapToGrid ? 'checked' : ''} />
                  <span>🧲 Snap to grid</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-fading" ${this.settings.fadingInk ? 'checked' : ''} />
                  <span>👻 Fading ink (auto-disappear after 5s)</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-shape-rec" ${this.settings.autoShapeRecognition ? 'checked' : ''} />
                  <span>🔄 Auto shape recognition (draw rough → clean shape)</span>
                </label>
              </div>

              <div class="setting-group">
                <label class="setting-label">Default Brush Size: <span id="brush-size-val">${this.settings.defaultBrushSize}px</span></label>
                <input type="range" id="setting-brush-size" min="1" max="40" value="${this.settings.defaultBrushSize}" />
              </div>

              <div class="setting-group">
                <label class="setting-label">Default Opacity: <span id="opacity-val">${this.settings.defaultOpacity}%</span></label>
                <input type="range" id="setting-opacity" min="10" max="100" value="${this.settings.defaultOpacity}" />
              </div>
            </div>

            <!-- RECORDING -->
            <div class="settings-tab-content" data-tab="recording" hidden>
              <div class="setting-group">
                <label class="setting-label">Default Quality</label>
                <select id="setting-rec-quality" class="setting-select">
                  <option value="720p" ${this.settings.recQuality === '720p' ? 'selected' : ''}>720p (2.5 Mbps — low data)</option>
                  <option value="1080p" ${this.settings.recQuality === '1080p' ? 'selected' : ''}>1080p (5 Mbps — recommended)</option>
                  <option value="1440p" ${this.settings.recQuality === '1440p' ? 'selected' : ''}>1440p (8 Mbps — high quality)</option>
                  <option value="4k" ${this.settings.recQuality === '4k' ? 'selected' : ''}>4K (15 Mbps — maximum)</option>
                </select>
              </div>

              <div class="setting-group">
                <label class="setting-label">Output Format</label>
                <select id="setting-rec-format" class="setting-select">
                  <option value="webm" ${this.settings.recFormat === 'webm' ? 'selected' : ''}>WebM (recommended)</option>
                  <option value="mp4" ${this.settings.recFormat === 'mp4' ? 'selected' : ''}>MP4 (H.264)</option>
                </select>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-countdown" ${this.settings.recCountdown ? 'checked' : ''} />
                  <span>🔢 3-2-1 countdown before recording</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-watermark" ${this.settings.recWatermark ? 'checked' : ''} />
                  <span>💧 Add PENLIVE watermark</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-cursor" ${this.settings.recCaptureCursor ? 'checked' : ''} />
                  <span>🖱️ Capture mouse cursor</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-mouse-fx" ${this.settings.recMouseFx ? 'checked' : ''} />
                  <span>💥 Mouse click effects in recording</span>
                </label>
              </div>

              <div class="setting-group">
                <label class="setting-label">Auto-stop</label>
                <select id="setting-auto-stop" class="setting-select">
                  <option value="off" ${this.settings.recAutoStop === 'off' ? 'selected' : ''}>Off (manual stop)</option>
                  <option value="5" ${this.settings.recAutoStop === '5' ? 'selected' : ''}>After 5 minutes</option>
                  <option value="10" ${this.settings.recAutoStop === '10' ? 'selected' : ''}>After 10 minutes</option>
                  <option value="30" ${this.settings.recAutoStop === '30' ? 'selected' : ''}>After 30 minutes</option>
                  <option value="60" ${this.settings.recAutoStop === '60' ? 'selected' : ''}>After 1 hour</option>
                </select>
              </div>
            </div>

            <!-- AUDIO -->
            <div class="settings-tab-content" data-tab="audio" hidden>
              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-noise" ${this.settings.audioNoiseSuppress ? 'checked' : ''} />
                  <span>🤫 Noise suppression</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-echo" ${this.settings.audioEchoCancel ? 'checked' : ''} />
                  <span>🔊 Echo cancellation</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-agc" ${this.settings.audioAGC ? 'checked' : ''} />
                  <span>📈 Auto gain control</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-ducking" ${this.settings.audioDucking ? 'checked' : ''} />
                  <span>🎵 Audio ducking (lower music when speaking)</span>
                </label>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-ptt" ${this.settings.audioPushToTalk ? 'checked' : ''} />
                  <span>🎙️ Push-to-talk (hold Space to speak)</span>
                </label>
              </div>
            </div>

            <!-- INTERFACE -->
            <div class="settings-tab-content" data-tab="ui" hidden>
              <div class="setting-group">
                <label class="setting-label">Toolbar Position</label>
                <select id="setting-toolbar-pos" class="setting-select">
                  <option value="left" ${this.settings.toolbarPosition === 'left' ? 'selected' : ''}>Left side</option>
                  <option value="right" ${this.settings.toolbarPosition === 'right' ? 'selected' : ''}>Right side</option>
                  <option value="top" ${this.settings.toolbarPosition === 'top' ? 'selected' : ''}>Top</option>
                  <option value="bottom" ${this.settings.toolbarPosition === 'bottom' ? 'selected' : ''}>Bottom</option>
                </select>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-autohide" ${this.settings.autoHideToolbar ? 'checked' : ''} />
                  <span>👻 Auto-hide toolbar while drawing</span>
                </label>
              </div>

              <div class="setting-group">
                <label class="setting-label">Language / भाषा</label>
                <select id="setting-language" class="setting-select">
                  <option value="en" ${this.settings.language === 'en' ? 'selected' : ''}>English</option>
                  <option value="hi" ${this.settings.language === 'hi' ? 'selected' : ''}>हिंदी (Hindi)</option>
                </select>
              </div>
            </div>

            <!-- AI -->
            <div class="settings-tab-content" data-tab="ai" hidden>
              <div class="setting-group">
                <label class="setting-label">AI Provider</label>
                <select id="setting-ai-provider" class="setting-select">
                  <option value="gemini" ${this.settings.aiProvider === 'gemini' ? 'selected' : ''}>Google Gemini (Free)</option>
                  <option value="groq" ${this.settings.aiProvider === 'groq' ? 'selected' : ''}>Groq (Free, Fast)</option>
                  <option value="mistral" ${this.settings.aiProvider === 'mistral' ? 'selected' : ''}>Mistral AI (Free tier)</option>
                  <option value="openai" ${this.settings.aiProvider === 'openai' ? 'selected' : ''}>OpenAI GPT-4 (Paid)</option>
                  <option value="claude" ${this.settings.aiProvider === 'claude' ? 'selected' : ''}>Anthropic Claude (Paid)</option>
                  <option value="ollama" ${this.settings.aiProvider === 'ollama' ? 'selected' : ''}>Ollama (Local, Offline)</option>
                </select>
              </div>

              <div class="setting-group">
                <label class="setting-label">AI Creativity: <span id="ai-temp-val">${this.settings.aiTemperature}</span></label>
                <input type="range" id="setting-ai-temp" min="0" max="10" value="${this.settings.aiTemperature * 10}" />
                <div class="setting-hint">0 = precise/factual · 10 = creative/varied</div>
              </div>

              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-ai-history" ${this.settings.aiSaveHistory ? 'checked' : ''} />
                  <span>💾 Save AI chat history</span>
                </label>
              </div>

              <button class="setting-action-btn" id="setting-ai-key-btn">🔑 Set API Key</button>
              <button class="setting-action-btn" id="setting-ai-clear-history">🗑️ Clear Chat History</button>
            </div>

            <!-- PRIVACY -->
            <div class="settings-tab-content" data-tab="privacy" hidden>
              <div class="setting-toggle">
                <label>
                  <input type="checkbox" id="setting-autosave" ${this.settings.autoSave ? 'checked' : ''} />
                  <span>💾 Auto-save canvas every <span id="autosave-interval-val">${this.settings.autoSaveInterval}s</span></span>
                </label>
              </div>

              <div class="setting-group">
                <label class="setting-label">Auto-save Interval: <span id="interval-val">${this.settings.autoSaveInterval}s</span></label>
                <input type="range" id="setting-autosave-interval" min="10" max="120" value="${this.settings.autoSaveInterval}" />
              </div>

              <div class="setting-divider"></div>

              <div class="setting-actions-grid">
                <button class="setting-action-btn" id="setting-export">📤 Export Settings</button>
                <button class="setting-action-btn" id="setting-import">📥 Import Settings</button>
                <button class="setting-action-btn" id="setting-clear-cache">🗑️ Clear Cache</button>
                <button class="setting-action-btn setting-action-btn--danger" id="setting-reset">⚠️ Reset All Settings</button>
                <button class="setting-action-btn setting-action-btn--danger" id="setting-clear-data">💀 Clear All Data</button>
              </div>

              <div class="setting-info">
                <p><strong>App Version:</strong> PENLIVE v1.0.0 (V12)</p>
                <p><strong>Author:</strong> Er. Raju Kumawat</p>
                <p><strong>Copyright:</strong> © 2026 Er. Raju Kumawat</p>
              </div>
            </div>

          </div>
        </div>
        <div class="settings-v12__footer">
          <button class="setting-footer-btn setting-footer-btn--primary" id="settings-save">✓ Save & Apply</button>
          <button class="setting-footer-btn" id="settings-cancel">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    // Add settings button to bottom toolbar
    const settingsBtn = document.createElement('button');
    settingsBtn.className = 'btb-btn';
    settingsBtn.id = 'btb-settings';
    settingsBtn.title = 'Settings';
    settingsBtn.innerHTML = '<span class="btb-btn__icon">⚙️</span><span class="btb-btn__label">Settings</span>';
    settingsBtn.addEventListener('click', () => this.toggle());
    const bt = document.getElementById('bottom-toolbar');
    if (bt) bt.appendChild(settingsBtn);
  }

  bindUI() {
    // Close
    document.getElementById('settings-v12-close')?.addEventListener('click', () => this.toggle(false));
    document.getElementById('settings-cancel')?.addEventListener('click', () => this.toggle(false));
    document.querySelector('.settings-v12__backdrop')?.addEventListener('click', () => this.toggle(false));

    // Tab switching
    document.querySelectorAll('.settings-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.settings-tab-content').forEach(c => c.hidden = true);
        tab.classList.add('active');
        document.querySelector(`.settings-tab-content[data-tab="${tab.dataset.tab}"]`).hidden = false;
      });
    });

    // Theme
    document.querySelectorAll('.theme-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        this.settings.theme = opt.dataset.theme;
      });
    });

    // Accent color
    document.querySelectorAll('.accent-option').forEach(opt => {
      opt.addEventListener('click', () => {
        this.settings.accentColor = opt.dataset.accent;
        document.getElementById('setting-custom-accent').value = opt.dataset.accent;
      });
    });
    document.getElementById('setting-custom-accent')?.addEventListener('input', (e) => {
      this.settings.accentColor = e.target.value;
    });

    // Board
    document.getElementById('setting-board-bg')?.addEventListener('input', (e) => {
      this.settings.boardBg = e.target.value;
    });
    document.querySelectorAll('.board-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        this.settings.boardBg = btn.dataset.bg;
        document.getElementById('setting-board-bg').value = btn.dataset.bg;
      });
    });
    document.getElementById('setting-grid')?.addEventListener('change', (e) => {
      this.settings.showGrid = e.target.checked;
    });
    document.getElementById('setting-grid-size')?.addEventListener('input', (e) => {
      this.settings.gridSize = parseInt(e.target.value, 10);
      document.getElementById('grid-size-val').textContent = e.target.value + 'px';
    });
    document.getElementById('setting-board-opacity')?.addEventListener('input', (e) => {
      this.settings.boardOpacity = parseInt(e.target.value, 10) / 100;
      document.getElementById('board-opacity-val').textContent = e.target.value + '%';
    });
    document.getElementById('setting-empty-hint')?.addEventListener('change', (e) => {
      this.settings.showEmptyHint = e.target.checked;
    });

    // Drawing
    document.getElementById('setting-smoothing')?.addEventListener('change', (e) => {
      this.settings.inkSmoothing = e.target.checked;
    });
    document.getElementById('setting-pressure')?.addEventListener('change', (e) => {
      this.settings.pressureSensitivity = e.target.checked;
    });
    document.getElementById('setting-snap')?.addEventListener('change', (e) => {
      this.settings.snapToGrid = e.target.checked;
    });
    document.getElementById('setting-fading')?.addEventListener('change', (e) => {
      this.settings.fadingInk = e.target.checked;
    });
    document.getElementById('setting-shape-rec')?.addEventListener('change', (e) => {
      this.settings.autoShapeRecognition = e.target.checked;
    });
    document.getElementById('setting-brush-size')?.addEventListener('input', (e) => {
      this.settings.defaultBrushSize = parseInt(e.target.value, 10);
      document.getElementById('brush-size-val').textContent = e.target.value + 'px';
    });
    document.getElementById('setting-opacity')?.addEventListener('input', (e) => {
      this.settings.defaultOpacity = parseInt(e.target.value, 10);
      document.getElementById('opacity-val').textContent = e.target.value + '%';
    });

    // Recording
    document.getElementById('setting-rec-quality')?.addEventListener('change', (e) => {
      this.settings.recQuality = e.target.value;
    });
    document.getElementById('setting-rec-format')?.addEventListener('change', (e) => {
      this.settings.recFormat = e.target.value;
    });
    document.getElementById('setting-countdown')?.addEventListener('change', (e) => {
      this.settings.recCountdown = e.target.checked;
    });
    document.getElementById('setting-watermark')?.addEventListener('change', (e) => {
      this.settings.recWatermark = e.target.checked;
    });
    document.getElementById('setting-cursor')?.addEventListener('change', (e) => {
      this.settings.recCaptureCursor = e.target.checked;
    });
    document.getElementById('setting-mouse-fx')?.addEventListener('change', (e) => {
      this.settings.recMouseFx = e.target.checked;
    });
    document.getElementById('setting-auto-stop')?.addEventListener('change', (e) => {
      this.settings.recAutoStop = e.target.value;
    });

    // Audio
    document.getElementById('setting-noise')?.addEventListener('change', (e) => {
      this.settings.audioNoiseSuppress = e.target.checked;
    });
    document.getElementById('setting-echo')?.addEventListener('change', (e) => {
      this.settings.audioEchoCancel = e.target.checked;
    });
    document.getElementById('setting-agc')?.addEventListener('change', (e) => {
      this.settings.audioAGC = e.target.checked;
    });
    document.getElementById('setting-ducking')?.addEventListener('change', (e) => {
      this.settings.audioDucking = e.target.checked;
    });
    document.getElementById('setting-ptt')?.addEventListener('change', (e) => {
      this.settings.audioPushToTalk = e.target.checked;
    });

    // UI
    document.getElementById('setting-density')?.addEventListener('change', (e) => {
      this.settings.uiDensity = e.target.value;
    });
    document.getElementById('setting-animations')?.addEventListener('change', (e) => {
      this.settings.uiAnimations = e.target.checked;
    });
    document.getElementById('setting-toolbar-pos')?.addEventListener('change', (e) => {
      this.settings.toolbarPosition = e.target.value;
    });
    document.getElementById('setting-autohide')?.addEventListener('change', (e) => {
      this.settings.autoHideToolbar = e.target.checked;
    });
    document.getElementById('setting-language')?.addEventListener('change', (e) => {
      this.settings.language = e.target.value;
    });

    // AI
    document.getElementById('setting-ai-provider')?.addEventListener('change', (e) => {
      this.settings.aiProvider = e.target.value;
    });
    document.getElementById('setting-ai-temp')?.addEventListener('input', (e) => {
      this.settings.aiTemperature = parseInt(e.target.value, 10) / 10;
      document.getElementById('ai-temp-val').textContent = this.settings.aiTemperature;
    });
    document.getElementById('setting-ai-history')?.addEventListener('change', (e) => {
      this.settings.aiSaveHistory = e.target.checked;
    });
    document.getElementById('setting-ai-key-btn')?.addEventListener('click', () => {
      this.toggle(false);
      this.app.modules.aiAssistant?.openSettings();
    });
    document.getElementById('setting-ai-clear-history')?.addEventListener('click', () => {
      if (confirm('Clear all AI chat history?')) {
        localStorage.removeItem('penlive-ai-history');
        this.app.toast.show('Chat history cleared', 'success');
      }
    });

    // Privacy
    document.getElementById('setting-autosave')?.addEventListener('change', (e) => {
      this.settings.autoSave = e.target.checked;
    });
    document.getElementById('setting-autosave-interval')?.addEventListener('input', (e) => {
      this.settings.autoSaveInterval = parseInt(e.target.value, 10);
      document.getElementById('interval-val').textContent = e.target.value + 's';
    });
    document.getElementById('setting-export')?.addEventListener('click', () => this.exportSettings());
    document.getElementById('setting-import')?.addEventListener('click', () => this.importSettings());
    document.getElementById('setting-clear-cache')?.addEventListener('click', () => {
      if (confirm('Clear cache? This won\'t delete your settings or recordings.')) {
        caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
        this.app.toast.show('Cache cleared', 'success');
      }
    });
    document.getElementById('setting-reset')?.addEventListener('click', () => {
      if (confirm('Reset all settings to default?')) {
        localStorage.removeItem('penlive-settings');
        this.settings = this.loadSettings();
        this.applyAllSettings();
        this.app.toast.show('Settings reset', 'success');
      }
    });
    document.getElementById('setting-clear-data')?.addEventListener('click', () => {
      if (confirm('⚠️ Delete ALL data including settings, history, and recordings? This cannot be undone!')) {
        localStorage.clear();
        this.app.toast.show('All data cleared. Please restart app.', 'warning', 5000);
        setTimeout(() => location.reload(), 2000);
      }
    });

    // Save & Apply
    document.getElementById('settings-save')?.addEventListener('click', () => {
      this.saveSettings();
      this.applyAllSettings();
      this.toggle(false);
      this.app.toast.show('Settings saved & applied!', 'success');
    });
  }

  // ============================================================
  // APPLY SETTINGS
  // ============================================================

  applyAllSettings() {
    // Theme
    const effectiveTheme = this.settings.theme === 'auto'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : this.settings.theme;

    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(`theme-${effectiveTheme}`);

    // Accent color
    document.documentElement.style.setProperty('--color-primary', this.settings.accentColor);
    document.documentElement.style.setProperty('--color-primary-hover', this.darkenColor(this.settings.accentColor, 15));
    document.documentElement.style.setProperty('--color-primary-light', this.lightenColor(this.settings.accentColor, 85));

    // Board background
    const canvas = document.getElementById('board-canvas');
    if (canvas) {
      canvas.style.background = this.settings.boardBg;
      if (this.settings.showGrid) {
        canvas.style.backgroundImage = `
          linear-gradient(rgba(180,195,215,0.3) 1px, transparent 1px),
          linear-gradient(90deg, rgba(180,195,215,0.3) 1px, transparent 1px)
        `;
        canvas.style.backgroundSize = `${this.settings.gridSize}px ${this.settings.gridSize}px`;
      } else {
        canvas.style.backgroundImage = 'none';
      }
      canvas.style.opacity = this.settings.boardOpacity;
    }

    // Empty hint
    const hint = document.getElementById('canvas-empty-hint');
    if (hint) hint.style.display = this.settings.showEmptyHint ? '' : 'none';

    // UI Density
    document.body.classList.remove('density-compact', 'density-comfortable', 'density-spacious');
    document.body.classList.add(`density-${this.settings.uiDensity}`);

    // Animations
    if (!this.settings.uiAnimations) {
      document.body.style.setProperty('--transition-fast', '0ms');
      document.body.style.setProperty('--transition-base', '0ms');
    }

    // Default brush size & opacity
    const sizeInput = document.getElementById('brush-size');
    const opacityInput = document.getElementById('brush-opacity');
    if (sizeInput) {
      sizeInput.value = this.settings.defaultBrushSize;
      sizeInput.dispatchEvent(new Event('input'));
    }
    if (opacityInput) {
      opacityInput.value = this.settings.defaultOpacity;
      opacityInput.dispatchEvent(new Event('input'));
    }

    // Language
    if (this.app.modules.i18n) {
      this.app.modules.i18n.lang = this.settings.language;
      this.app.modules.i18n.apply();
    }

    // Auto-save
    if (this.settings.autoSave && this.app.modules.autosave) {
      this.app.modules.autosave.intervalMs = this.settings.autoSaveInterval * 1000;
      this.app.modules.autosave.startTimer();
    }

    // Advanced drawing settings
    if (this.app.modules.advancedDrawing) {
      this.app.modules.advancedDrawing.smoothingEnabled = this.settings.inkSmoothing;
      this.app.modules.advancedDrawing.pressureEnabled = this.settings.pressureSensitivity;
      this.app.modules.advancedDrawing.inkToShapeEnabled = this.settings.autoShapeRecognition;
      this.app.modules.advancedDrawing.fadingEnabled = this.settings.fadingInk;
    }

    // Recording settings
    if (this.app.modules.recording) {
      this.app.modules.recording.quality = this.settings.recQuality;
      this.app.modules.recording.format = this.settings.recFormat;
    }

    // Audio settings
    const ns = document.getElementById('mic-noise-suppress');
    const ec = document.getElementById('mic-echo-cancel');
    const agc = document.getElementById('mic-agc');
    const dk = document.getElementById('mic-ducking');
    if (ns) ns.checked = this.settings.audioNoiseSuppress;
    if (ec) ec.checked = this.settings.audioEchoCancel;
    if (agc) agc.checked = this.settings.audioAGC;
    if (dk) dk.checked = this.settings.audioDucking;
  }

  // ============================================================
  // EXPORT / IMPORT SETTINGS
  // ============================================================

  exportSettings() {
    const blob = new Blob([JSON.stringify(this.settings, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `penlive-settings-${Date.now()}.json`;
    a.click();
    this.app.toast.show('Settings exported!', 'success');
  }

  importSettings() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          this.settings = { ...this.settings, ...data };
          this.saveSettings();
          this.applyAllSettings();
          this.app.toast.show('Settings imported!', 'success');
          setTimeout(() => location.reload(), 1000);
        } catch (err) {
          this.app.toast.show('Invalid settings file', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  // ============================================================
  // TOGGLE
  // ============================================================

  toggle(force) {
    const panel = document.getElementById('settings-panel-v12');
    if (!panel) return;
    panel.hidden = force !== undefined ? force : !panel.hidden;
  }

  // ============================================================
  // COLOR UTILITIES
  // ============================================================

  darkenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, (num >> 16) - Math.round(255 * percent / 100));
    const g = Math.max(0, ((num >> 8) & 0xff) - Math.round(255 * percent / 100));
    const b = Math.max(0, (num & 0xff) - Math.round(255 * percent / 100));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }

  lightenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + Math.round(255 * percent / 100));
    const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * percent / 100));
    const b = Math.min(255, (num & 0xff) + Math.round(255 * percent / 100));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
}
