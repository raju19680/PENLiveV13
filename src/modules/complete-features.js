// ============================================================
// PENLIVE - Layers, Rich Text, Recent Files
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Completes remaining features:
//   1. Layers Panel (show/hide/reorder/delete/add)
//   2. Rich Text Formatting (bold, italic, font-size, font-family)
//   3. Recent Files List (track + open recently used files)
// ============================================================

export class CompleteFeatures {
  constructor(app) {
    this.app = app;
    this.layers = [];
    this.activeLayer = 0;
    this.layerIdCounter = 0;
    this.recentFiles = this.loadRecentFiles();
    this.textFormat = {
      bold: false,
      italic: false,
      underline: false,
      fontSize: 18,
      fontFamily: 'Segoe UI',
      color: '#1a73e8',
    };
  }

  async init() {
    this.initLayers();
    this.injectRichTextToolbar();
    this.injectRecentFilesPanel();
    this.bindUI();
  }

  // ============================================================
  // 1. LAYERS PANEL
  // ============================================================

  initLayers() {
    // Create base layer
    this.layers = [{
      id: 0,
      name: 'Background',
      visible: true,
      opacity: 1.0,
      canvas: document.getElementById('board-canvas'),
    }];
  }

  addLayer(name) {
    const id = ++this.layerIdCounter;
    const layerName = name || `Layer ${id + 1}`;

    // Create a new canvas for this layer
    const canvas = document.createElement('canvas');
    const mainCanvas = document.getElementById('board-canvas');
    canvas.width = mainCanvas.width;
    canvas.height = mainCanvas.height;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'none';

    const canvasArea = document.getElementById('canvas-area');
    canvasArea?.appendChild(canvas);

    const layer = {
      id,
      name: layerName,
      visible: true,
      opacity: 1.0,
      canvas,
      ctx: canvas.getContext('2d'),
    };
    this.layers.push(layer);
    this.activeLayer = id;
    this.renderLayersPanel();
    this.app.toast.show(`Layer "${layerName}" added`, 'success');
    return layer;
  }

  deleteLayer(id) {
    if (this.layers.length <= 1) {
      this.app.toast.show('Cannot delete last layer', 'error');
      return;
    }
    const idx = this.layers.findIndex(l => l.id === id);
    if (idx >= 0) {
      this.layers[idx].canvas?.remove();
      this.layers.splice(idx, 1);
      if (this.activeLayer === id) {
        this.activeLayer = this.layers[0].id;
      }
      this.renderLayersPanel();
      this.app.toast.show('Layer deleted', 'info');
    }
  }

  toggleLayerVisibility(id) {
    const layer = this.layers.find(l => l.id === id);
    if (layer) {
      layer.visible = !layer.visible;
      layer.canvas.style.display = layer.visible ? '' : 'none';
      this.renderLayersPanel();
    }
  }

  setLayerOpacity(id, opacity) {
    const layer = this.layers.find(l => l.id === id);
    if (layer) {
      layer.opacity = opacity;
      layer.canvas.style.opacity = opacity;
    }
  }

  setActiveLayer(id) {
    this.activeLayer = id;
    this.renderLayersPanel();
    // Switch drawing context to this layer
    const layer = this.layers.find(l => l.id === id);
    if (layer && this.app.modules.drawing) {
      this.app.modules.drawing.canvas = layer.canvas;
      this.app.modules.drawing.ctx = layer.ctx;
    }
  }

  moveLayerUp(id) {
    const idx = this.layers.findIndex(l => l.id === id);
    if (idx > 0) {
      [this.layers[idx], this.layers[idx - 1]] = [this.layers[idx - 1], this.layers[idx]];
      this.renderLayersPanel();
      this.updateLayerZIndex();
    }
  }

  moveLayerDown(id) {
    const idx = this.layers.findIndex(l => l.id === id);
    if (idx < this.layers.length - 1 && idx >= 0) {
      [this.layers[idx], this.layers[idx + 1]] = [this.layers[idx + 1], this.layers[idx]];
      this.renderLayersPanel();
      this.updateLayerZIndex();
    }
  }

  updateLayerZIndex() {
    this.layers.forEach((layer, idx) => {
      if (layer.canvas) {
        layer.canvas.style.zIndex = idx + 1;
      }
    });
  }

  renderLayersPanel() {
    let panel = document.getElementById('layers-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'floating-panel layers-panel';
      panel.id = 'layers-panel';
      panel.innerHTML = `
        <div class="layers-panel__header">
          <h4>📑 Layers</h4>
          <button id="layers-close">×</button>
        </div>
        <div class="layers-panel__body" id="layers-list"></div>
        <div class="layers-panel__footer">
          <button class="layer-btn layer-btn--add" id="layer-add">+ Add Layer</button>
        </div>
      `;
      document.body.appendChild(panel);

      document.getElementById('layers-close')?.addEventListener('click', () => panel.style.display = 'none');
      document.getElementById('layer-add')?.addEventListener('click', () => this.addLayer());
    }

    const list = document.getElementById('layers-list');
    if (!list) return;

    list.innerHTML = this.layers.slice().reverse().map(layer => `
      <div class="layer-item ${layer.id === this.activeLayer ? 'active' : ''}" data-id="${layer.id}">
        <button class="layer-vis" data-id="${layer.id}">${layer.visible ? '👁' : '🚫'}</button>
        <span class="layer-name">${layer.name}</span>
        <div class="layer-actions">
          <button class="layer-action" data-action="up" data-id="${layer.id}">↑</button>
          <button class="layer-action" data-action="down" data-id="${layer.id}">↓</button>
          <button class="layer-action layer-action--del" data-action="delete" data-id="${layer.id}">🗑</button>
        </div>
      </div>
    `).join('');

    // Wire events
    list.querySelectorAll('.layer-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (!e.target.closest('button')) {
          this.setActiveLayer(parseInt(item.dataset.id, 10));
        }
      });
    });
    list.querySelectorAll('.layer-vis').forEach(btn => {
      btn.addEventListener('click', () => this.toggleLayerVisibility(parseInt(btn.dataset.id, 10)));
    });
    list.querySelectorAll('.layer-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id, 10);
        const action = btn.dataset.action;
        if (action === 'up') this.moveLayerUp(id);
        else if (action === 'down') this.moveLayerDown(id);
        else if (action === 'delete') this.deleteLayer(id);
      });
    });
  }

  toggleLayersPanel() {
    const panel = document.getElementById('layers-panel');
    if (!panel) {
      this.renderLayersPanel();
    } else {
      panel.style.display = panel.style.display === 'none' ? '' : 'none';
    }
  }

  // ============================================================
  // 2. RICH TEXT FORMATTING
  // ============================================================

  injectRichTextToolbar() {
    const toolbar = document.createElement('div');
    toolbar.className = 'rich-text-toolbar';
    toolbar.id = 'rich-text-toolbar';
    toolbar.hidden = true;
    toolbar.innerHTML = `
      <button class="rt-btn" data-fmt="bold" title="Bold"><b>B</b></button>
      <button class="rt-btn" data-fmt="italic" title="Italic"><i>I</i></button>
      <button class="rt-btn" data-fmt="underline" title="Underline"><u>U</u></button>
      <div class="rt-divider"></div>
      <select class="rt-select" id="rt-font-family" title="Font">
        <option value="Segoe UI">Segoe UI</option>
        <option value="Arial">Arial</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
        <option value="Georgia">Georgia</option>
        <option value="Verdana">Verdana</option>
        <option value="Comic Sans MS">Comic Sans MS</option>
      </select>
      <select class="rt-select" id="rt-font-size" title="Size">
        <option value="12">12px</option>
        <option value="14">14px</option>
        <option value="16">16px</option>
        <option value="18" selected>18px</option>
        <option value="24">24px</option>
        <option value="32">32px</option>
        <option value="48">48px</option>
        <option value="64">64px</option>
      </select>
      <div class="rt-divider"></div>
      <input type="color" class="rt-color" id="rt-color" value="#1a73e8" title="Text Color" />
      <button class="rt-btn rt-btn--close" id="rt-close" title="Close">×</button>
    `;
    document.body.appendChild(toolbar);

    // Wire formatting buttons
    toolbar.querySelectorAll('.rt-btn[data-fmt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fmt = btn.dataset.fmt;
        this.textFormat[fmt] = !this.textFormat[fmt];
        btn.classList.toggle('active', this.textFormat[fmt]);
      });
    });

    document.getElementById('rt-font-family')?.addEventListener('change', (e) => {
      this.textFormat.fontFamily = e.target.value;
    });
    document.getElementById('rt-font-size')?.addEventListener('change', (e) => {
      this.textFormat.fontSize = parseInt(e.target.value, 10);
    });
    document.getElementById('rt-color')?.addEventListener('input', (e) => {
      this.textFormat.color = e.target.value;
    });
    document.getElementById('rt-close')?.addEventListener('click', () => {
      toolbar.hidden = true;
    });
  }

  showRichTextToolbar(x, y) {
    const toolbar = document.getElementById('rich-text-toolbar');
    if (!toolbar) return;
    toolbar.hidden = false;
    toolbar.style.left = `${Math.min(x, window.innerWidth - 400)}px`;
    toolbar.style.top = `${Math.max(y - 50, 10)}px`;
  }

  drawFormattedText(ctx, text, x, y) {
    let fontStr = '';
    if (this.textFormat.italic) fontStr += 'italic ';
    if (this.textFormat.bold) fontStr += 'bold ';
    fontStr += `${this.textFormat.fontSize}px ${this.textFormat.fontFamily}`;

    ctx.font = fontStr;
    ctx.fillStyle = this.textFormat.color;
    ctx.textBaseline = 'top';

    if (this.textFormat.underline) {
      ctx.textBaseline = 'alphabetic';
      const lines = text.split('\n');
      lines.forEach((line, i) => {
        const lineY = y + i * (this.textFormat.fontSize + 4);
        ctx.fillText(line, x, lineY + this.textFormat.fontSize);
        // Underline
        const metrics = ctx.measureText(line);
        ctx.strokeStyle = this.textFormat.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, lineY + this.textFormat.fontSize + 2);
        ctx.lineTo(x + metrics.width, lineY + this.textFormat.fontSize + 2);
        ctx.stroke();
      });
    } else {
      text.split('\n').forEach((line, i) => {
        ctx.fillText(line, x, y + i * (this.textFormat.fontSize + 4));
      });
    }
  }

  // ============================================================
  // 3. RECENT FILES LIST
  // ============================================================

  loadRecentFiles() {
    try {
      return JSON.parse(localStorage.getItem('penlive-recent-files') || '[]');
    } catch (e) { return []; }
  }

  saveRecentFiles() {
    try {
      // Keep last 20 files
      if (this.recentFiles.length > 20) {
        this.recentFiles = this.recentFiles.slice(0, 20);
      }
      localStorage.setItem('penlive-recent-files', JSON.stringify(this.recentFiles));
    } catch (e) {}
  }

  addRecentFile(name, type, size, path = null) {
    // Remove duplicate
    this.recentFiles = this.recentFiles.filter(f => f.name !== name);
    // Add to top
    this.recentFiles.unshift({
      name,
      type,
      size,
      path,
      timestamp: new Date().toISOString(),
    });
    this.saveRecentFiles();
  }

  injectRecentFilesPanel() {
    const panel = document.createElement('div');
    panel.className = 'floating-panel recent-files-panel';
    panel.id = 'recent-files-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="recent-files__header">
        <h4>📂 Recent Files</h4>
        <button id="recent-close">×</button>
      </div>
      <div class="recent-files__body" id="recent-files-list"></div>
      <div class="recent-files__footer">
        <button class="recent-btn" id="recent-clear">🗑️ Clear List</button>
        <button class="recent-btn recent-btn--primary" id="recent-open">📂 Open File</button>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('recent-close')?.addEventListener('click', () => panel.hidden = true);
    document.getElementById('recent-clear')?.addEventListener('click', () => {
      this.recentFiles = [];
      this.saveRecentFiles();
      this.renderRecentFiles();
      this.app.toast.show('Recent files cleared', 'info');
    });
    document.getElementById('recent-open')?.addEventListener('click', () => {
      this.app.modules.fileviewer?.openPicker();
    });

    this.renderRecentFiles();
  }

  renderRecentFiles() {
    const list = document.getElementById('recent-files-list');
    if (!list) return;

    if (this.recentFiles.length === 0) {
      list.innerHTML = '<div class="recent-empty">No recent files</div>';
      return;
    }

    list.innerHTML = this.recentFiles.map((file, idx) => {
      const icon = this.getFileIcon(file.type);
      const sizeStr = this.formatSize(file.size);
      const timeStr = this.formatTime(file.timestamp);
      return `
        <div class="recent-item" data-idx="${idx}">
          <span class="recent-item__icon">${icon}</span>
          <div class="recent-item__info">
            <div class="recent-item__name">${file.name}</div>
            <div class="recent-item__meta">${sizeStr} · ${timeStr}</div>
          </div>
          <button class="recent-item__remove" data-idx="${idx}">×</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.recent-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('recent-item__remove')) return;
        const idx = parseInt(item.dataset.idx, 10);
        const file = this.recentFiles[idx];
        if (file && file.path) {
          this.app.modules.fileviewer?.openFile({ name: file.name, type: file.type, size: file.size });
        } else {
          this.app.toast.show('File path not available (browser mode)', 'info');
        }
      });
    });

    list.querySelectorAll('.recent-item__remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.idx, 10);
        this.recentFiles.splice(idx, 1);
        this.saveRecentFiles();
        this.renderRecentFiles();
      });
    });
  }

  toggleRecentFiles() {
    const panel = document.getElementById('recent-files-panel');
    if (panel) {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) this.renderRecentFiles();
    }
  }

  getFileIcon(type) {
    if (!type) return '📄';
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎬';
    if (type.startsWith('audio/')) return '🎵';
    if (type.includes('pdf')) return '📕';
    if (type.includes('word') || type.includes('document')) return '📘';
    if (type.includes('sheet') || type.includes('excel')) return '📗';
    if (type.includes('presentation') || type.includes('powerpoint')) return '📙';
    if (type.includes('zip') || type.includes('compressed')) return '🗜️';
    if (type.startsWith('text/')) return '📝';
    return '📄';
  }

  formatSize(bytes) {
    if (!bytes) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  formatTime(iso) {
    const date = new Date(iso);
    const now = new Date();
    const diff = now - date;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' min ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' hr ago';
    return date.toLocaleDateString();
  }

  // ============================================================
  // BIND UI - Add buttons to bottom toolbar
  // ============================================================

  bindUI() {
    const bt = document.getElementById('bottom-toolbar');
    if (bt) {
      // Layers button
      const layersBtn = document.createElement('button');
      layersBtn.className = 'btb-btn';
      layersBtn.id = 'btb-layers';
      layersBtn.title = 'Layers';
      layersBtn.innerHTML = '<span class="btb-btn__icon">📑</span><span class="btb-btn__label">Layers</span>';
      layersBtn.addEventListener('click', () => this.toggleLayersPanel());
      bt.insertBefore(layersBtn, bt.querySelector('.btb-divider'));

      // Recent files button
      const recentBtn = document.createElement('button');
      recentBtn.className = 'btb-btn';
      recentBtn.id = 'btb-recent';
      recentBtn.title = 'Recent Files';
      recentBtn.innerHTML = '<span class="btb-btn__icon">📂</span><span class="btb-btn__label">Recent</span>';
      recentBtn.addEventListener('click', () => this.toggleRecentFiles());
      bt.insertBefore(recentBtn, bt.querySelector('.btb-divider'));
    }

    // Hook into text tool to show rich text toolbar
    const originalTextHandler = this.app.modules.drawing?.startTextInput;
    if (originalTextHandler) {
      this.app.modules.drawing.startTextInput = (x, y) => {
        this.showRichTextToolbar(x, y);
        originalTextHandler.call(this.app.modules.drawing, x, y);
      };
    }

    // Hook into file viewer to track recent files
    const originalOpenFile = this.app.modules.fileviewer?.openFile;
    if (originalOpenFile) {
      this.app.modules.fileviewer.openFile = (file) => {
        this.addRecentFile(file.name, file.type, file.size);
        originalOpenFile.call(this.app.modules.fileviewer, file);
      };
    }
  }
}
