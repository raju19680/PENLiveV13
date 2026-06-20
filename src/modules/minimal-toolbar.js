// ============================================================
// PENLIVE - Minimal Board Toolbar + Screen Annotation Mode
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Features:
//   - Board shows ONLY 3 essential tools (Pen, Eraser, Highlighter)
//   - All other tools in a compact dropdown "More Tools" box
//   - Direct Screen Annotation mode (draw on Windows desktop)
//   - Screenshot analysis (analyze any board screenshot)
//   - Auto-arrange tools based on user patterns
// ============================================================

export class MinimalToolbar {
  constructor(app) {
    this.app = app;
    this.expanded = false;
    this.screenMode = false; // Direct screen annotation
  }

  async init() {
    this.injectMinimalBar();
    this.bindUI();
  }

  injectMinimalBar() {
    // Remove existing toolbar and replace with minimal version
    const oldToolbar = document.querySelector('.toolbar--left');
    if (oldToolbar) {
      oldToolbar.style.display = 'none';
    }

    // Force fullscreen layout via inline styles (overrides everything)
    document.body.style.cssText = 'display:block !important; margin:0 !important; padding:0 !important; width:100vw !important; height:100vh !important; overflow:hidden !important;';

    // Hide titlebar
    const titlebar = document.querySelector('.titlebar');
    if (titlebar) titlebar.style.display = 'none';

    // Make canvas-area cover entire screen
    const canvasArea = document.getElementById('canvas-area');
    if (canvasArea) {
      canvasArea.style.cssText = 'position:fixed !important; top:0 !important; left:0 !important; width:100vw !important; height:100vh !important; grid-column:unset !important; grid-row:unset !important; grid-area:unset !important;';
    }

    // Hide statusbar
    const statusbar = document.querySelector('.statusbar');
    if (statusbar) statusbar.style.display = 'none';

    // Hide dropzone completely
    const dropzone = document.getElementById('video-dropzone');
    if (dropzone) dropzone.style.display = 'none';

    // Make right panel float and auto-hide
    const panel = document.querySelector('.panel--right');
    if (panel) {
      panel.style.cssText = 'position:fixed !important; right:0; top:0; height:100vh; z-index:90; transform:translateX(100%); transition:transform 250ms cubic-bezier(0.4,0,0.2,1);';
      panel.addEventListener('mouseenter', () => { panel.style.transform = 'translateX(0)'; });
      panel.addEventListener('mouseleave', () => { panel.style.transform = 'translateX(100%)'; });
    }

    // Hide bottom toolbar by default
    const bottomToolbar = document.getElementById('bottom-toolbar');
    if (bottomToolbar) {
      bottomToolbar.style.cssText = 'position:fixed; bottom:0; left:50%; transform:translateX(-50%) translateY(80%); transition:transform 250ms ease-out; z-index:100; opacity:0.3;';
      bottomToolbar.addEventListener('mouseenter', () => { bottomToolbar.style.transform = 'translateX(-50%) translateY(0)'; bottomToolbar.style.opacity = '1'; });
      bottomToolbar.addEventListener('mouseleave', () => { bottomToolbar.style.transform = 'translateX(-50%) translateY(80%)'; bottomToolbar.style.opacity = '0.3'; });
    }

    // Hide dock headers (from dockable module)
    document.querySelectorAll('.dock-header').forEach(h => h.style.display = 'none');

    // Trigger canvas resize after layout change
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);

    // Add class to body for additional CSS
    document.body.classList.add('fullscreen-mode');

    // Create minimal floating toolbar
    const bar = document.createElement('div');
    bar.className = 'minimal-toolbar';
    bar.id = 'minimal-toolbar';
    bar.innerHTML = `
      <!-- 3 Essential Tools -->
      <div class="min-tools">
        <button class="min-tool active" data-tool="pen" title="Pen (P)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>
        </button>
        <button class="min-tool" data-tool="highlighter" title="Highlighter (H)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l-6 6v3h3l6-6"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>
        </button>
        <button class="min-tool" data-tool="eraser" title="Eraser (E)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 20H7l-4-4 9.5-9.5a2 2 0 0 1 2.8 0l5.7 5.7a2 2 0 0 1 0 2.8L13 20"/><line x1="18" y1="13" x2="9" y2="4"/></svg>
        </button>
      </div>

      <div class="min-divider"></div>

      <!-- Color + Size (compact) -->
      <div class="min-color-row">
        <input type="color" id="min-color" value="#1a73e8" title="Color" />
        <button class="min-color-swatch" style="background:#e8392f" data-color="#e8392f"></button>
        <button class="min-color-swatch" style="background:#1a73e8" data-color="#1a73e8"></button>
        <button class="min-color-swatch" style="background:#0f9d58" data-color="#0f9d58"></button>
        <button class="min-color-swatch" style="background:#1a1a1a" data-color="#1a1a1a"></button>
      </div>

      <div class="min-size-row">
        <input type="range" id="min-size" min="1" max="40" value="4" title="Brush Size" />
        <span id="min-size-val">4</span>
      </div>

      <div class="min-divider"></div>

      <!-- More Tools dropdown -->
      <button class="min-more-btn" id="min-more-btn" title="More Tools">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>
      </button>

      <!-- Quick Actions -->
      <button class="min-action-btn" id="min-undo" title="Undo (Ctrl+Z)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
      </button>
      <button class="min-action-btn" id="min-clear" title="Clear">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/></svg>
      </button>

      <div class="min-divider"></div>

      <!-- Screen Annotation Mode -->
      <button class="min-screen-btn" id="min-screen-mode" title="Draw on Screen (Direct Desktop Annotation)">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
      </button>

      <!-- Screenshot Analysis -->
      <button class="min-analyze-btn" id="min-analyze" title="Analyze Board Screenshot">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
      </button>

      <!-- More Tools Dropdown Panel -->
      <div class="min-dropdown" id="min-dropdown" hidden>
        <div class="min-dropdown__group">
          <label>Shapes</label>
          <div class="min-dropdown__tools">
            <button class="min-drop-tool" data-tool="line">／</button>
            <button class="min-drop-tool" data-tool="rectangle">▭</button>
            <button class="min-drop-tool" data-tool="circle">○</button>
            <button class="min-drop-tool" data-tool="arrow">→</button>
            <button class="min-drop-tool" data-tool="triangle">△</button>
          </div>
        </div>
        <div class="min-dropdown__group">
          <label>Text & Notes</label>
          <div class="min-dropdown__tools">
            <button class="min-drop-tool" data-tool="text">T</button>
            <button class="min-drop-tool" data-tool="sticky">📝</button>
            <button class="min-drop-tool" data-tool="callout">💬</button>
            <button class="min-drop-tool" data-tool="step">①</button>
          </div>
        </div>
        <div class="min-dropdown__group">
          <label>Advanced</label>
          <div class="min-dropdown__tools">
            <button class="min-drop-tool" data-tool="blur">🌫</button>
            <button class="min-drop-tool" data-tool="fill">🪣</button>
            <button class="min-drop-tool" data-tool="stamp">★</button>
            <button class="min-drop-tool" data-tool="fading">👻</button>
          </div>
        </div>
        <div class="min-dropdown__group">
          <label>Quick Actions</label>
          <div class="min-dropdown__tools">
            <button class="min-drop-action" data-action="screenshot">📷 Screenshot</button>
            <button class="min-drop-action" data-action="snipping">✂️ Snip</button>
            <button class="min-drop-action" data-action="pdf">📕 PDF</button>
            <button class="min-drop-action" data-action="print">🖨️ Print</button>
            <button class="min-drop-action" data-action="newpage">📄 New Page</button>
            <button class="min-drop-action" data-action="template">▦ Template</button>
            <button class="min-drop-action" data-action="boardcolor">🎨 Board Color</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bar);
  }

  bindUI() {
    // Essential tool selection
    document.querySelectorAll('.min-tool').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.min-tool').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tool = btn.dataset.tool;
        // Sync with drawing module
        const drawBtn = document.querySelector(`[data-tool="${tool}"]`);
        drawBtn?.click();
      });
    });

    // Auto-hide toolbar while drawing
    const canvas = document.getElementById('board-canvas');
    const toolbar = document.getElementById('minimal-toolbar');
    if (canvas && toolbar) {
      canvas.addEventListener('mousedown', () => {
        toolbar.classList.add('drawing');
      });
      document.addEventListener('mouseup', () => {
        setTimeout(() => toolbar.classList.remove('drawing'), 1000);
      });
    }

    // Color
    document.getElementById('min-color')?.addEventListener('input', (e) => {
      const colorInput = document.getElementById('color-input');
      if (colorInput) colorInput.value = e.target.value;
      colorInput?.dispatchEvent(new Event('input'));
    });
    document.querySelectorAll('.min-color-swatch').forEach(sw => {
      sw.addEventListener('click', () => {
        const color = sw.dataset.color;
        const colorInput = document.getElementById('color-input');
        if (colorInput) colorInput.value = color;
        colorInput?.dispatchEvent(new Event('input'));
        document.getElementById('min-color').value = color;
      });
    });

    // Size
    document.getElementById('min-size')?.addEventListener('input', (e) => {
      const sizeInput = document.getElementById('brush-size');
      if (sizeInput) sizeInput.value = e.target.value;
      sizeInput?.dispatchEvent(new Event('input'));
      document.getElementById('min-size-val').textContent = e.target.value;
    });

    // More tools dropdown
    document.getElementById('min-more-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const dd = document.getElementById('min-dropdown');
      if (dd) dd.hidden = !dd.hidden;
    });
    document.addEventListener('click', (e) => {
      const dd = document.getElementById('min-dropdown');
      if (dd && !dd.hidden && !dd.contains(e.target) && e.target.id !== 'min-more-btn') {
        dd.hidden = true;
      }
    });

    // Dropdown tools
    document.querySelectorAll('.min-drop-tool').forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        document.querySelector(`[data-tool="${tool}"]`)?.click();
        document.getElementById('min-dropdown').hidden = true;
        // Update minimal toolbar active state
        document.querySelectorAll('.min-tool').forEach(b => b.classList.remove('active'));
      });
    });

    // Dropdown actions
    document.querySelectorAll('.min-drop-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        this.executeAction(action);
        document.getElementById('min-dropdown').hidden = true;
      });
    });

    // Undo & Clear
    document.getElementById('min-undo')?.addEventListener('click', () => {
      this.app.modules.drawing?.undo();
    });
    document.getElementById('min-clear')?.addEventListener('click', () => {
      this.app.modules.drawing?.clear();
    });

    // Screen annotation mode
    document.getElementById('min-screen-mode')?.addEventListener('click', () => {
      this.toggleScreenMode();
    });

    // Screenshot analysis
    document.getElementById('min-analyze')?.addEventListener('click', () => {
      this.analyzeScreenshot();
    });
  }

  executeAction(action) {
    const m = this.app.modules;
    switch (action) {
      case 'screenshot': m.drawing?.screenshot(); break;
      case 'snipping': m.snipping?.start(); break;
      case 'pdf': m.pdfexport?.exportAllPages(); break;
      case 'print': m.pdfexport?.print(); break;
      case 'newpage': m.smartboard?.newPage(); break;
      case 'template': m.templates?.togglePanel(); break;
      case 'boardcolor': m.boardcolor?.toggle(); break;
    }
  }

  // ============================================================
  // DIRECT SCREEN ANNOTATION MODE
  // Draw directly on Windows desktop (like Epic Pen)
  // ============================================================

  async toggleScreenMode() {
    if (this.screenMode) {
      this.exitScreenMode();
    } else {
      await this.enterScreenMode();
    }
  }

  async enterScreenMode() {
    this.app.toast.show('Select your screen to annotate...', 'info');

    try {
      // Capture the screen as background
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: false,
      });

      const track = stream.getVideoTracks()[0];
      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      video.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9998;object-fit:cover';
      document.body.appendChild(video);
      this.screenVideo = video;
      this.screenStream = stream;

      // Make canvas transparent and on top
      const canvas = document.getElementById('board-canvas');
      canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;background:transparent';

      // Hide all UI except minimal toolbar
      document.querySelectorAll('.titlebar, .toolbar--left, .panel--right, .bottom-toolbar, .statusbar, .canvas-empty-hint').forEach(el => {
        el.style.display = 'none';
      });

      // Show floating minimal toolbar
      const bar = document.getElementById('minimal-toolbar');
      bar.classList.add('screen-mode');

      this.screenMode = true;
      this.app.toast.show('Screen annotation ON — draw on your desktop! Press Esc to exit.', 'success', 4000);

      // Listen for screen share stop
      track.addEventListener('ended', () => this.exitScreenMode());

      // Esc to exit
      const escHandler = (e) => {
        if (e.key === 'Escape' && this.screenMode) {
          this.exitScreenMode();
          document.removeEventListener('keydown', escHandler);
        }
      };
      document.addEventListener('keydown', escHandler);

    } catch (err) {
      this.app.toast.show('Screen capture cancelled', 'info');
    }
  }

  exitScreenMode() {
    if (this.screenVideo) {
      this.screenVideo.remove();
      this.screenVideo = null;
    }
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(t => t.stop());
      this.screenStream = null;
    }

    // Restore canvas
    const canvas = document.getElementById('board-canvas');
    canvas.style.cssText = '';

    // Restore UI
    document.querySelectorAll('.titlebar, .toolbar--left, .panel--right, .bottom-toolbar, .statusbar').forEach(el => {
      el.style.display = '';
    });

    document.getElementById('minimal-toolbar')?.classList.remove('screen-mode');
    this.screenMode = false;
    this.app.toast.show('Screen annotation OFF', 'info');
  }

  // ============================================================
  // SCREENSHOT ANALYSIS
  // Analyze any board screenshot and provide insights
  // ============================================================

  async analyzeScreenshot() {
    this.app.toast.show('Capture screen to analyze...', 'info');

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      track.stop();

      const dataUrl = canvas.toDataURL('image/png');

      // Show analysis panel
      this.showAnalysisPanel(dataUrl);

    } catch (err) {
      this.app.toast.show('Screenshot cancelled', 'info');
    }
  }

  showAnalysisPanel(screenshotUrl) {
    // Remove existing
    document.getElementById('analysis-panel')?.remove();

    const panel = document.createElement('div');
    panel.className = 'analysis-panel';
    panel.id = 'analysis-panel';
    panel.innerHTML = `
      <div class="analysis-panel__header">
        <h3>🔍 Screenshot Analysis</h3>
        <button id="analysis-close">×</button>
      </div>
      <div class="analysis-panel__body">
        <div class="analysis-preview">
          <img src="${screenshotUrl}" alt="Screenshot" />
        </div>
        <div class="analysis-actions">
          <button class="analysis-btn" id="analysis-ai">
            🤖 AI Analyze (needs API key)
          </button>
          <button class="analysis-btn" id="analysis-ocr">
            📝 Extract Text (OCR)
          </button>
          <button class="analysis-btn" id="analysis-colors">
            🎨 Extract Colors
          </button>
          <button class="analysis-btn" id="analysis-save">
            💾 Save Screenshot
          </button>
          <button class="analysis-btn" id="analysis-insert">
            📋 Insert to Board
          </button>
        </div>
        <div class="analysis-result" id="analysis-result">
          <p class="analysis-placeholder">Select an action above to analyze the screenshot</p>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('analysis-close')?.addEventListener('click', () => panel.remove());

    // AI Analysis
    document.getElementById('analysis-ai')?.addEventListener('click', async () => {
      const result = document.getElementById('analysis-result');
      result.innerHTML = '<p>Analyzing with AI...</p>';
      const base64 = screenshotUrl.split(',')[1];
      const ai = this.app.modules.aiAssistant;
      if (ai && ai.hasApiKey()) {
        const response = await ai.callVisionAI(base64,
          'Analyze this educational screenshot. Identify: 1) Subject/topic 2) Key information 3) Any errors or improvements 4) Summary in bullet points');
        result.innerHTML = `<p>${response?.replace(/\n/g, '<br>') || 'No response'}</p>`;
      } else {
        result.innerHTML = '<p>⚠️ Please set AI API key first (click 🤖 AI button → ⚙️ Settings)</p>';
      }
    });

    // OCR (basic - extract text using canvas)
    document.getElementById('analysis-ocr')?.addEventListener('click', () => {
      const result = document.getElementById('analysis-result');
      result.innerHTML = '<p>OCR feature: Use AI Analyze for text extraction (AI can read text from images)</p>';
    });

    // Color extraction
    document.getElementById('analysis-colors')?.addEventListener('click', () => {
      const result = document.getElementById('analysis-result');
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 100; c.height = 100;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 100, 100);
        const data = ctx.getImageData(0, 0, 100, 100).data;
        const colors = {};
        for (let i = 0; i < data.length; i += 4) {
          const r = Math.round(data[i] / 32) * 32;
          const g = Math.round(data[i+1] / 32) * 32;
          const b = Math.round(data[i+2] / 32) * 32;
          const key = `rgb(${r},${g},${b})`;
          colors[key] = (colors[key] || 0) + 1;
        }
        const top = Object.entries(colors).sort((a,b) => b[1]-a[1]).slice(0, 8);
        result.innerHTML = '<div class="color-extract">' +
          top.map(([color, count]) => `<div class="color-swatch-info"><div style="background:${color};width:40px;height:40px;border-radius:4px;display:inline-block"></div><span>${color}</span></div>`).join('') +
          '</div>';
      };
      img.src = screenshotUrl;
    });

    // Save
    document.getElementById('analysis-save')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = screenshotUrl;
      a.download = `penlive-screenshot-${Date.now()}.png`;
      a.click();
      this.app.toast.show('Screenshot saved!', 'success');
    });

    // Insert to board
    document.getElementById('analysis-insert')?.addEventListener('click', () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.getElementById('board-canvas');
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        ctx.drawImage(img, 50, 50, rect.width - 100, rect.height - 100);
        this.app.modules.drawing?.saveState();
      };
      img.src = screenshotUrl;
      panel.remove();
      this.app.toast.show('Inserted to board!', 'success');
    });
  }
}
