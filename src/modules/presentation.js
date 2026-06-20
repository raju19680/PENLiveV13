// ============================================================
// PENLIVE - Presentation / PPT Player Module
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// HTML/CSS/JavaScript presentation player:
//   - Create slides with HTML
//   - Style with CSS
//   - Add interactivity with JS
//   - Next/Previous/Fullscreen/Play controls
//   - AI-generated presentations
//   - Custom slide editor
// ============================================================

export class Presentation {
  constructor(app) {
    this.app = app;
    this.slides = [];
    this.currentSlide = 0;
    this.isPlaying = false;
    this.playInterval = null;
    this.playSpeed = 5000; // 5 seconds per slide
    this.isOpen = false;
    this.isFullscreen = false;
    this.editorMode = false;
  }

  async init() {
    this.injectUI();
    this.bindUI();
    this.loadDemoSlides();
  }

  // ============================================================
  // DEMO SLIDES (default presentation)
  // ============================================================

  loadDemoSlides() {
    this.slides = [
      {
        html: `<div style="background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;padding:80px;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
          <h1 style="font-size:48px;margin-bottom:20px">Welcome to PENLIVE</h1>
          <p style="font-size:24px;opacity:0.9">Professional Presentation Player</p>
          <p style="font-size:16px;margin-top:30px;opacity:0.7">by Er. Raju Kumawat</p>
        </div>`
      },
      {
        html: `<div style="background:linear-gradient(135deg,#f093fb,#f5576c);color:#fff;padding:80px;min-height:100%">
          <h1 style="font-size:42px;margin-bottom:30px">📊 Features</h1>
          <ul style="font-size:22px;line-height:2">
            <li>HTML/CSS/JS slides — fully customizable</li>
            <li>AI-generated presentations</li>
            <li>Fullscreen mode</li>
            <li>Auto-play with timer</li>
            <li>Inline code editor</li>
          </ul>
        </div>`
      },
      {
        html: `<div style="background:linear-gradient(135deg,#4facfe,#00f2fe);color:#fff;padding:80px;min-height:100%">
          <h1 style="font-size:42px;margin-bottom:30px">🎮 Controls</h1>
          <ul style="font-size:22px;line-height:2">
            <li>← → Arrow keys to navigate</li>
            <li>Space or F for fullscreen</li>
            <li>▶ button for auto-play</li>
            <li>✏️ button to edit slides</li>
            <li>+ button to add new slide</li>
          </ul>
        </div>`
      },
      {
        html: `<div style="background:linear-gradient(135deg,#43e97b,#38f9d7);color:#fff;padding:80px;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
          <h1 style="font-size:48px;margin-bottom:20px">Thank You!</h1>
          <p style="font-size:24px;opacity:0.9">© 2026 Er. Raju Kumawat</p>
          <p style="font-size:16px;margin-top:20px;opacity:0.7">PENLIVE — Professional Edition</p>
        </div>`
      },
    ];
  }

  // ============================================================
  // UI INJECTION
  // ============================================================

  injectUI() {
    if (document.getElementById('presentation-overlay')) return;

    const overlay = document.createElement('div');
    overlay.className = 'presentation-overlay';
    overlay.id = 'presentation-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="presentation-stage" id="presentation-stage">
        <!-- Slides render here -->
      </div>

      <!-- Controls bar -->
      <div class="presentation-controls">
        <button class="pres-btn" id="pres-prev" title="Previous (←)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div class="pres-slide-counter">
          <span id="pres-current">1</span> / <span id="pres-total">4</span>
        </div>
        <button class="pres-btn" id="pres-next" title="Next (→)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <div class="pres-divider"></div>
        <button class="pres-btn" id="pres-play" title="Auto-play">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </button>
        <button class="pres-btn" id="pres-fullscreen" title="Fullscreen (F)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        </button>
        <div class="pres-divider"></div>
        <button class="pres-btn" id="pres-edit" title="Edit Slides">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="pres-btn" id="pres-add" title="Add Slide">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <button class="pres-btn" id="pres-delete" title="Delete Slide">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
        <div class="pres-divider"></div>
        <button class="pres-btn" id="pres-export" title="Export HTML">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>
        <button class="pres-btn pres-btn--close" id="pres-close" title="Exit (Esc)">×</button>
      </div>

      <!-- Slide thumbnails -->
      <div class="presentation-thumbnails" id="pres-thumbnails"></div>

      <!-- Editor panel -->
      <div class="presentation-editor" id="pres-editor" hidden>
        <div class="pres-editor__header">
          <h3>✏️ Slide Editor</h3>
          <button id="pres-editor-close">×</button>
        </div>
        <div class="pres-editor__body">
          <label>Slide HTML (with inline CSS):</label>
          <textarea id="pres-editor-code" rows="20" placeholder='<div style="background:#1a73e8;color:#fff;padding:60px;min-height:100%">\n  <h1>My Slide Title</h1>\n  <p>Content here...</p>\n</div>'></textarea>
          <div class="pres-editor__actions">
            <button id="pres-editor-apply" class="pres-editor__btn pres-editor__btn--primary">Apply</button>
            <button id="pres-editor-preview" class="pres-editor__btn">Preview</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  bindUI() {
    // Bottom toolbar button
    const btn = document.createElement('button');
    btn.className = 'btb-btn';
    btn.id = 'btb-presentation';
    btn.title = 'Presentation (Ctrl+Shift+P)';
    btn.innerHTML = '<span class="btb-btn__icon">📊</span><span class="btb-btn__label">PPT</span>';
    btn.addEventListener('click', () => this.toggle());
    const bt = document.getElementById('bottom-toolbar');
    bt?.insertBefore(btn, bt.querySelector('.btb-divider'));

    // Navigation
    document.getElementById('pres-prev')?.addEventListener('click', () => this.prev());
    document.getElementById('pres-next')?.addEventListener('click', () => this.next());
    document.getElementById('pres-play')?.addEventListener('click', () => this.togglePlay());
    document.getElementById('pres-fullscreen')?.addEventListener('click', () => this.toggleFullscreen());
    document.getElementById('pres-edit')?.addEventListener('click', () => this.toggleEditor());
    document.getElementById('pres-add')?.addEventListener('click', () => this.addSlide());
    document.getElementById('pres-delete')?.addEventListener('click', () => this.deleteSlide());
    document.getElementById('pres-export')?.addEventListener('click', () => this.exportHTML());
    document.getElementById('pres-close')?.addEventListener('click', () => this.toggle(false));

    // Editor
    document.getElementById('pres-editor-close')?.addEventListener('click', () => this.toggleEditor(false));
    document.getElementById('pres-editor-apply')?.addEventListener('click', () => this.applyEditorCode());
    document.getElementById('pres-editor-preview')?.addEventListener('click', () => this.previewEditorCode());

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); this.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); this.prev(); }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); this.toggleFullscreen(); }
      else if (e.key === 'Escape') {
        if (this.isFullscreen) this.toggleFullscreen(false);
        else this.toggle(false);
      }
    });

    // Click on stage to advance
    document.getElementById('presentation-stage')?.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON' && !e.target.closest('.pres-btn')) {
        this.next();
      }
    });
  }

  // ============================================================
  // SLIDE NAVIGATION
  // ============================================================

  renderSlide() {
    const stage = document.getElementById('presentation-stage');
    if (!stage) return;
    const slide = this.slides[this.currentSlide];
    if (slide) {
      stage.innerHTML = slide.html;
      stage.style.animation = 'none';
      stage.offsetHeight; // trigger reflow
      stage.style.animation = 'slideIn 300ms ease-out';
    }
    document.getElementById('pres-current').textContent = this.currentSlide + 1;
    document.getElementById('pres-total').textContent = this.slides.length;
    this.renderThumbnails();
  }

  next() {
    if (this.currentSlide < this.slides.length - 1) {
      this.currentSlide++;
      this.renderSlide();
    } else if (this.isPlaying) {
      this.stopPlay();
      this.currentSlide = 0;
      this.renderSlide();
    }
  }

  prev() {
    if (this.currentSlide > 0) {
      this.currentSlide--;
      this.renderSlide();
    }
  }

  goTo(index) {
    if (index >= 0 && index < this.slides.length) {
      this.currentSlide = index;
      this.renderSlide();
    }
  }

  // ============================================================
  // AUTO-PLAY
  // ============================================================

  togglePlay() {
    if (this.isPlaying) this.stopPlay();
    else this.startPlay();
  }

  startPlay() {
    this.isPlaying = true;
    const btn = document.getElementById('pres-play');
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    this.playInterval = setInterval(() => this.next(), this.playSpeed);
    this.app.toast.show('Auto-play started', 'info', 1500);
  }

  stopPlay() {
    this.isPlaying = false;
    const btn = document.getElementById('pres-play');
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
    if (this.playInterval) clearInterval(this.playInterval);
  }

  // ============================================================
  // FULLSCREEN
  // ============================================================

  toggleFullscreen(force) {
    const overlay = document.getElementById('presentation-overlay');
    if (!overlay) return;
    this.isFullscreen = force !== undefined ? force : !this.isFullscreen;
    overlay.classList.toggle('fullscreen', this.isFullscreen);
    document.querySelector('.presentation-thumbnails').style.display = this.isFullscreen ? 'none' : '';
    document.querySelector('.presentation-controls').classList.toggle('auto-hide', this.isFullscreen);
  }

  // ============================================================
  // SLIDE MANAGEMENT
  // ============================================================

  addSlide() {
    const html = `<div style="background:#1a73e8;color:#fff;padding:80px;min-height:100%;display:flex;flex-direction:column;justify-content:center">
      <h1 style="font-size:42px">New Slide ${this.slides.length + 1}</h1>
      <p style="font-size:22px;margin-top:20px;opacity:0.8">Click ✏️ to edit this slide</p>
    </div>`;
    this.slides.push({ html });
    this.currentSlide = this.slides.length - 1;
    this.renderSlide();
    this.app.toast.show('Slide added!', 'success', 1500);
  }

  deleteSlide() {
    if (this.slides.length <= 1) {
      this.app.toast.show('Cannot delete last slide', 'error');
      return;
    }
    this.slides.splice(this.currentSlide, 1);
    if (this.currentSlide >= this.slides.length) {
      this.currentSlide = this.slides.length - 1;
    }
    this.renderSlide();
    this.app.toast.show('Slide deleted', 'info');
  }

  loadSlides(html) {
    // Parse HTML string into individual slides
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const slideDivs = doc.querySelectorAll('.slide, div[style*="background"]');

    if (slideDivs.length > 0) {
      this.slides = Array.from(slideDivs).map(d => ({ html: d.outerHTML }));
    } else {
      // Single slide
      this.slides = [{ html: html }];
    }
    this.currentSlide = 0;
    this.renderSlide();
  }

  // ============================================================
  // EDITOR
  // ============================================================

  toggleEditor(force) {
    const editor = document.getElementById('pres-editor');
    if (!editor) return;
    this.editorMode = force !== undefined ? force : !this.editorMode;
    editor.hidden = !this.editorMode;
    if (this.editorMode) {
      const slide = this.slides[this.currentSlide];
      document.getElementById('pres-editor-code').value = slide?.html || '';
    }
  }

  applyEditorCode() {
    const code = document.getElementById('pres-editor-code').value.trim();
    if (!code) return;
    this.slides[this.currentSlide] = { html: code };
    this.renderSlide();
    this.app.toast.show('Slide updated!', 'success');
  }

  previewEditorCode() {
    const code = document.getElementById('pres-editor-code').value.trim();
    if (!code) return;
    const stage = document.getElementById('presentation-stage');
    if (stage) stage.innerHTML = code;
  }

  // ============================================================
  // THUMBNAILS
  // ============================================================

  renderThumbnails() {
    const container = document.getElementById('pres-thumbnails');
    if (!container) return;
    container.innerHTML = this.slides.map((slide, i) => `
      <div class="pres-thumb ${i === this.currentSlide ? 'active' : ''}" data-idx="${i}">
        <div class="pres-thumb__number">${i + 1}</div>
        <div class="pres-thumb__preview">${slide.html}</div>
      </div>
    `).join('');
    container.querySelectorAll('.pres-thumb').forEach(thumb => {
      thumb.addEventListener('click', () => this.goTo(parseInt(thumb.dataset.idx, 10)));
    });
  }

  // ============================================================
  // EXPORT
  // ============================================================

  exportHTML() {
    const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>PENLIVE Presentation</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { overflow: hidden; }
    .slide { width: 100vw; height: 100vh; display: none; }
    .slide.active { display: flex; }
    .nav { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; z-index: 100; }
    .nav button { padding: 10px 20px; font-size: 18px; border: none; border-radius: 8px; cursor: pointer; background: rgba(0,0,0,0.6); color: #fff; }
    .counter { color: #fff; padding: 10px 20px; background: rgba(0,0,0,0.6); border-radius: 8px; }
  </style>
</head>
<body>
  ${this.slides.map(s => `<div class="slide">${s.html}</div>`).join('\n')}
  <div class="nav">
    <button onclick="prev()">←</button>
    <span class="counter"><span id="cur">1</span> / ${this.slides.length}</span>
    <button onclick="next()">→</button>
  </div>
  <script>
    let cur = 0;
    const slides = document.querySelectorAll('.slide');
    function show(i) {
      slides.forEach(s => s.classList.remove('active'));
      slides[i].classList.add('active');
      document.getElementById('cur').textContent = i + 1;
    }
    function next() { if (cur < slides.length - 1) { cur++; show(cur); } }
    function prev() { if (cur > 0) { cur--; show(cur); } }
    show(0);
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    });
  </script>
</body>
</html>`;

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `penlive-presentation-${Date.now()}.html`;
    a.click();
    this.app.toast.show('Presentation exported!', 'success');
  }

  // ============================================================
  // TOGGLE
  // ============================================================

  toggle(force) {
    const overlay = document.getElementById('presentation-overlay');
    if (!overlay) return;
    this.isOpen = force !== undefined ? force : !this.isOpen;
    overlay.hidden = !this.isOpen;
    if (this.isOpen) {
      this.renderSlide();
    } else {
      this.stopPlay();
      this.toggleFullscreen(false);
      this.toggleEditor(false);
    }
  }
}
