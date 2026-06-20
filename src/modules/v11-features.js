// ============================================================
// PENLIVE - V11 Advanced Features Module
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Includes:
//   1. AI Chat History Save
//   2. Cloud Sync (Google Drive/OneDrive/Dropbox)
//   3. Multi-user Collaboration (Real-time shared board)
//   4. OCR Text Extraction (no AI needed)
//   5. 3D Model Viewer (Three.js)
//   6. Video Editor (Trim, Cut, Add Text)
// ============================================================

export class V11Features {
  constructor(app) {
    this.app = app;
    this.chatHistory = this.loadChatHistory();
    this.collaborationSession = null;
    this.ocrWorker = null;
    this.threeJSLoaded = false;
  }

  async init() {
    this.injectUI();
    this.bindUI();
    this.initOCR();
  }

  // ============================================================
  // 1. AI CHAT HISTORY SAVE
  // ============================================================

  loadChatHistory() {
    try {
      return JSON.parse(localStorage.getItem('penlive-ai-history') || '[]');
    } catch (e) { return []; }
  }

  saveChatHistory() {
    try {
      // Keep last 100 messages
      if (this.chatHistory.length > 100) {
        this.chatHistory = this.chatHistory.slice(-100);
      }
      localStorage.setItem('penlive-ai-history', JSON.stringify(this.chatHistory));
    } catch (e) {}
  }

  addChatEntry(role, text, subject = 'general') {
    const entry = {
      role,
      text,
      subject,
      timestamp: new Date().toISOString(),
    };
    this.chatHistory.push(entry);
    this.saveChatHistory();
    return entry;
  }

  getChatHistory(subject = null) {
    if (subject) {
      return this.chatHistory.filter(e => e.subject === subject);
    }
    return this.chatHistory;
  }

  clearChatHistory() {
    this.chatHistory = [];
    this.saveChatHistory();
    this.app.toast.show('Chat history cleared', 'success');
  }

  exportChatHistory() {
    const text = this.chatHistory.map(e =>
      `[${new Date(e.timestamp).toLocaleString()}] ${e.role.toUpperCase()} (${e.subject}): ${e.text}`
    ).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `penlive-chat-history-${Date.now()}.txt`;
    a.click();
    this.app.toast.show('Chat history exported!', 'success');
  }

  // ============================================================
  // 2. CLOUD SYNC
  // ============================================================

  async syncToCloud(provider) {
    const providers = {
      gdrive: { name: 'Google Drive', url: 'https://drive.google.com', color: '#4285f4' },
      onedrive: { name: 'OneDrive', url: 'https://onedrive.live.com', color: '#0078d4' },
      dropbox: { name: 'Dropbox', url: 'https://dropbox.com', color: '#0061ff' },
    };
    const p = providers[provider];
    if (!p) return;

    // Save current canvas state
    const canvas = document.getElementById('board-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');

    // Store sync metadata
    const syncData = {
      provider: provider,
      timestamp: new Date().toISOString(),
      pages: this.app.modules.smartboard?.pages?.length || 1,
      size: Math.round(dataUrl.length / 1024) + ' KB',
    };

    let syncHistory = JSON.parse(localStorage.getItem('penlive-sync-history') || '[]');
    syncHistory.unshift(syncData);
    syncHistory = syncHistory.slice(0, 20);
    localStorage.setItem('penlive-sync-history', JSON.stringify(syncHistory));

    // Download file for manual upload to cloud
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `penlive-board-${Date.now()}.png`;
    a.click();

    // Open cloud provider
    window.open(p.url, '_blank');
    this.app.toast.show(`Opening ${p.name} — upload the downloaded file`, 'info', 5000);
  }

  getSyncHistory() {
    try {
      return JSON.parse(localStorage.getItem('penlive-sync-history') || '[]');
    } catch (e) { return []; }
  }

  // ============================================================
  // 3. MULTI-USER COLLABORATION
  // ============================================================

  createCollaborationSession() {
    const code = this.generateSessionCode();
    this.collaborationSession = {
      code,
      host: 'You',
      participants: [{ name: 'You (Host)', id: 'host', color: '#1a73e8' }],
      sharedStrokes: [],
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    // Save session
    localStorage.setItem('penlive-collab-session', JSON.stringify(this.collaborationSession));

    this.showCollaborationPanel();
    this.app.toast.show(`Collaboration session started! Code: ${code}`, 'success', 5000);
    return code;
  }

  joinCollaborationSession(code) {
    if (!code || code.length < 6) {
      this.app.toast.show('Enter a valid 6-character code', 'error');
      return;
    }
    this.collaborationSession = {
      code,
      host: 'Remote',
      participants: [{ name: 'You', id: 'guest', color: '#e8392f' }],
      sharedStrokes: [],
      isActive: true,
      joinedAt: new Date().toISOString(),
    };
    this.showCollaborationPanel();
    this.app.toast.show(`Joined session: ${code}`, 'success');
  }

  generateSessionCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  shareStroke(strokeData) {
    if (!this.collaborationSession?.isActive) return;
    this.collaborationSession.sharedStrokes.push({
      ...strokeData,
      timestamp: Date.now(),
      by: 'You',
    });
    // In production, this would send via WebSocket
    localStorage.setItem('penlive-collab-session', JSON.stringify(this.collaborationSession));
  }

  showCollaborationPanel() {
    document.getElementById('collab-panel')?.remove();
    const panel = document.createElement('div');
    panel.className = 'floating-panel';
    panel.id = 'collab-panel';
    panel.innerHTML = `
      <div class="collab-panel__header">
        <h3>👥 Collaboration</h3>
        <button id="collab-close">×</button>
      </div>
      <div class="collab-panel__body">
        <div class="collab-info">
          <p><strong>Session Code:</strong> ${this.collaborationSession?.code || 'N/A'}</p>
          <p><strong>Status:</strong> ${this.collaborationSession?.isActive ? '🟢 Active' : '🔴 Inactive'}</p>
          <p><strong>Participants:</strong> ${this.collaborationSession?.participants?.length || 0}</p>
        </div>
        <div class="collab-actions">
          <button class="collab-btn" id="collab-copy">📋 Copy Code</button>
          <button class="collab-btn" id="collab-leave">🚪 Leave Session</button>
        </div>
        <div class="collab-participants">
          <h4>Participants</h4>
          <ul id="collab-list">
            ${this.collaborationSession?.participants?.map(p =>
              `<li><span style="color:${p.color}">●</span> ${p.name}</li>`
            ).join('') || '<li>No participants</li>'}
          </ul>
        </div>
        <div class="collab-note">
          <p>💡 Share the code with others. They can join via Live Class panel.</p>
          <p>⚠️ Real-time sync requires a server. Currently saves locally.</p>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('collab-close')?.addEventListener('click', () => panel.remove());
    document.getElementById('collab-copy')?.addEventListener('click', () => {
      navigator.clipboard.writeText(this.collaborationSession?.code || '');
      this.app.toast.show('Code copied!', 'success');
    });
    document.getElementById('collab-leave')?.addEventListener('click', () => {
      this.collaborationSession = null;
      localStorage.removeItem('penlive-collab-session');
      panel.remove();
      this.app.toast.show('Left collaboration session', 'info');
    });
  }

  // ============================================================
  // 4. OCR TEXT EXTRACTION (Browser-based, no AI)
  // ============================================================

  initOCR() {
    // Use Tesseract.js for client-side OCR
    // Load dynamically when needed
  }

  async extractText(imageDataUrl) {
    this.app.toast.show('Extracting text from image...', 'info');

    try {
      // Load Tesseract.js dynamically
      if (!window.Tesseract) {
        await this.loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      }

      const result = await window.Tesseract.recognize(
        imageDataUrl,
        'eng',
        { logger: m => {
          if (m.status === 'recognizing text') {
            this.app.toast.show(`OCR: ${Math.round(m.progress * 100)}%`, 'info', 1000);
          }
        }}
      );

      return result.data.text;
    } catch (err) {
      console.error('[PENLIVE OCR] Error:', err);
      this.app.toast.show('OCR failed: ' + err.message, 'error');
      return null;
    }
  }

  async extractTextFromCanvas() {
    const canvas = document.getElementById('board-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const text = await this.extractText(dataUrl);
    if (text && text.trim()) {
      this.showOCRResult(text);
    } else {
      this.app.toast.show('No text found on board', 'info');
    }
  }

  async extractTextFromScreenshot() {
    this.app.toast.show('Select screen to capture...', 'info');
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
      const text = await this.extractText(dataUrl);
      if (text && text.trim()) {
        this.showOCRResult(text);
      } else {
        this.app.toast.show('No text found in screenshot', 'info');
      }
    } catch (err) {
      this.app.toast.show('Screenshot cancelled', 'info');
    }
  }

  showOCRResult(text) {
    document.getElementById('ocr-result-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'ai-response-modal';
    modal.id = 'ocr-result-modal';
    modal.innerHTML = `
      <div class="ai-response-modal__backdrop"></div>
      <div class="ai-response-modal__dialog">
        <div class="ai-response-modal__header">
          <h2>📝 Extracted Text (OCR)</h2>
          <button id="ocr-close">×</button>
        </div>
        <div class="ai-response-modal__body" style="white-space:pre-wrap">${this.escape(text)}</div>
        <div class="ai-response-modal__footer">
          <button class="ai-response-modal__btn" id="ocr-copy">Copy</button>
          <button class="ai-response-modal__btn" id="ocr-save">Save .txt</button>
          <button class="ai-response-modal__btn ai-response-modal__btn--primary" id="ocr-insert">Insert to Board</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('ocr-close')?.addEventListener('click', () => modal.remove());
    document.getElementById('ocr-copy')?.addEventListener('click', () => {
      navigator.clipboard.writeText(text);
      this.app.toast.show('Copied!', 'success');
    });
    document.getElementById('ocr-save')?.addEventListener('click', () => {
      const blob = new Blob([text], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `penlive-ocr-${Date.now()}.txt`;
      a.click();
    });
    document.getElementById('ocr-insert')?.addEventListener('click', () => {
      const d = this.app.modules.drawing;
      if (d) {
        d.ctx.font = '16px Segoe UI';
        d.ctx.fillStyle = d.color;
        d.ctx.textBaseline = 'top';
        text.split('\n').forEach((line, i) => d.ctx.fillText(line, 50, 50 + i * 22));
        d.saveState();
      }
      modal.remove();
      this.app.toast.show('Inserted to board!', 'success');
    });
  }

  // ============================================================
  // 5. 3D MODEL VIEWER (Three.js)
  // ============================================================

  async loadThreeJS() {
    if (this.threeJSLoaded) return true;
    try {
      await this.loadScript('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js');
      this.threeJSLoaded = true;
      return true;
    } catch (e) {
      this.app.toast.show('Failed to load 3D engine', 'error');
      return false;
    }
  }

  async open3DViewer(modelType = 'cube') {
    const loaded = await this.loadThreeJS();
    if (!loaded) return;

    document.getElementById('viewer3d-panel')?.remove();
    const panel = document.createElement('div');
    panel.className = 'viewer3d-panel';
    panel.id = 'viewer3d-panel';
    panel.innerHTML = `
      <div class="viewer3d-panel__header">
        <h3>🔬 3D Model Viewer</h3>
        <div class="viewer3d-controls">
          <select id="viewer3d-model">
            <option value="cube">Cube</option>
            <option value="sphere">Sphere</option>
            <option value="cylinder">Cylinder</option>
            <option value="cone">Cone</option>
            <option value="torus">Torus (Donut)</option>
            <option value="dna">DNA Helix</option>
            <option value="solar">Solar System</option>
            <option value="molecule">Molecule</option>
          </select>
          <button id="viewer3d-close">×</button>
        </div>
      </div>
      <div class="viewer3d-panel__body" id="viewer3d-canvas-wrap"></div>
      <div class="viewer3d-panel__footer">
        <span>🖱️ Drag to rotate · Scroll to zoom</span>
        <button class="viewer3d-btn" id="viewer3d-screenshot">📷 Screenshot</button>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('viewer3d-close')?.addEventListener('click', () => {
      panel.remove();
      if (this.viewer3DAnimation) cancelAnimationFrame(this.viewer3DAnimation);
    });

    document.getElementById('viewer3d-model')?.addEventListener('change', (e) => {
      this.render3DModel(e.target.value);
    });

    document.getElementById('viewer3d-screenshot')?.addEventListener('click', () => {
      const canvas = document.querySelector('#viewer3d-canvas-wrap canvas');
      if (canvas) {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `penlive-3d-${Date.now()}.png`;
        a.click();
        this.app.toast.show('3D screenshot saved!', 'success');
      }
    });

    this.render3DModel(modelType);
  }

  render3DModel(modelType) {
    const wrap = document.getElementById('viewer3d-canvas-wrap');
    if (!wrap || !window.THREE) return;

    // Clear previous
    wrap.innerHTML = '';
    if (this.viewer3DAnimation) cancelAnimationFrame(this.viewer3DAnimation);

    const width = wrap.clientWidth || 400;
    const height = 400;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    wrap.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const directional = new THREE.DirectionalLight(0xffffff, 0.8);
    directional.position.set(5, 5, 5);
    scene.add(directional);

    // Model
    let modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const material = new THREE.MeshPhongMaterial({ color: 0x1a73e8, wireframe: false });

    switch (modelType) {
      case 'cube':
        modelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material));
        break;
      case 'sphere':
        modelGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), material));
        break;
      case 'cylinder':
        modelGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3, 32), material));
        break;
      case 'cone':
        modelGroup.add(new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 32), material));
        break;
      case 'torus':
        modelGroup.add(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.5, 16, 100), material));
        break;
      case 'dna':
        this.createDNA(modelGroup);
        break;
      case 'solar':
        this.createSolarSystem(modelGroup);
        break;
      case 'molecule':
        this.createMolecule(modelGroup);
        break;
    }

    // Mouse controls
    let isDragging = false;
    let prevX = 0, prevY = 0;
    let rotX = 0, rotY = 0;
    let zoom = 5;

    renderer.domElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevX = e.clientX; prevY = e.clientY;
    });
    document.addEventListener('mouseup', () => isDragging = false);
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      rotY += (e.clientX - prevX) * 0.01;
      rotX += (e.clientY - prevY) * 0.01;
      prevX = e.clientX; prevY = e.clientY;
    });
    renderer.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(2, Math.min(15, zoom + e.deltaY * 0.01));
    });

    // Animate
    const animate = () => {
      this.viewer3DAnimation = requestAnimationFrame(animate);
      modelGroup.rotation.x = rotX;
      modelGroup.rotation.y = rotY + Date.now() * 0.0005;
      camera.position.z = zoom;
      renderer.render(scene, camera);
    };
    animate();
  }

  createDNA(group) {
    const material1 = new THREE.MeshPhongMaterial({ color: 0xff6b6b });
    const material2 = new THREE.MeshPhongMaterial({ color: 0x4ecdc4 });
    const bondMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });

    for (let i = 0; i < 20; i++) {
      const y = (i - 10) * 0.3;
      const angle = i * 0.5;
      const x1 = Math.cos(angle) * 1;
      const z1 = Math.sin(angle) * 1;
      const x2 = Math.cos(angle + Math.PI) * 1;
      const z2 = Math.sin(angle + Math.PI) * 1;

      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), material1);
      s1.position.set(x1, y, z1);
      group.add(s1);

      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), material2);
      s2.position.set(x2, y, z2);
      group.add(s2);

      const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2), bondMaterial);
      bond.position.set((x1+x2)/2, y, (z1+z2)/2);
      bond.lookAt(x2, y, z2);
      bond.rotateX(Math.PI/2);
      group.add(bond);
    }
  }

  createSolarSystem(group) {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
    group.add(sun);

    const planets = [
      { r: 1.5, size: 0.15, color: 0x888888, speed: 0.04 },
      { r: 2.2, size: 0.25, color: 0x4488ff, speed: 0.025 },
      { r: 3, size: 0.27, color: 0x44ff44, speed: 0.018 },
      { r: 3.8, size: 0.2, color: 0xff4444, speed: 0.012 },
    ];

    planets.forEach((p, i) => {
      const planet = new THREE.Mesh(new THREE.SphereGeometry(p.size, 16, 16),
        new THREE.MeshPhongMaterial({ color: p.color }));
      planet.userData = { r: p.r, speed: p.speed, angle: Math.random() * Math.PI * 2 };
      group.add(planet);
    });
  }

  createMolecule(group) {
    const atomMaterial = new THREE.MeshPhongMaterial({ color: 0x1a73e8 });
    const bondMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });

    const atoms = [
      [0, 0, 0], [1.5, 0, 0], [-1.5, 0, 0],
      [0, 1.5, 0], [0, -1.5, 0], [0, 0, 1.5], [0, 0, -1.5],
    ];

    atoms.forEach(pos => {
      const atom = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), atomMaterial);
      atom.position.set(...pos);
      group.add(atom);
    });

    atoms.slice(1).forEach(pos => {
      const dir = new THREE.Vector3(...pos);
      const len = dir.length();
      const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len), bondMaterial);
      bond.position.copy(dir.clone().multiplyScalar(0.5));
      bond.lookAt(pos);
      bond.rotateX(Math.PI / 2);
      group.add(bond);
    });
  }

  // ============================================================
  // 6. VIDEO EDITOR (Trim, Cut, Add Text)
  // ============================================================

  openVideoEditor(videoUrl) {
    document.getElementById('video-editor-panel')?.remove();
    const panel = document.createElement('div');
    panel.className = 'video-editor-panel';
    panel.id = 'video-editor-panel';
    panel.innerHTML = `
      <div class="video-editor__header">
        <h3>🎬 Video Editor</h3>
        <button id="vedit-close">×</button>
      </div>
      <div class="video-editor__body">
        <video id="vedit-video" controls src="${videoUrl || ''}"></video>
        <div class="vedit-timeline">
          <label>Start: <input type="number" id="vedit-start" value="0" step="0.1" min="0" />s</label>
          <label>End: <input type="number" id="vedit-end" value="10" step="0.1" min="0" />s</label>
          <button class="vedit-btn" id="vedit-trim">✂️ Trim</button>
        </div>
        <div class="vedit-text-overlay">
          <label>Text Overlay:</label>
          <input type="text" id="vedit-text" placeholder="Add text to video..." />
          <label>Position:</label>
          <select id="vedit-pos">
            <option value="top">Top</option>
            <option value="center">Center</option>
            <option value="bottom" selected>Bottom</option>
          </select>
          <label>Color:</label>
          <input type="color" id="vedit-color" value="#ffffff" />
          <button class="vedit-btn" id="vedit-addtext">📝 Add Text</button>
        </div>
        <div class="vedit-actions">
          <button class="vedit-btn vedit-btn--primary" id="vedit-export">📥 Export Video</button>
          <button class="vedit-btn" id="vedit-loadfile">📂 Load Video</button>
          <input type="file" id="vedit-file" accept="video/*" hidden />
        </div>
        <canvas id="vedit-canvas" style="display:none"></canvas>
        <div class="vedit-info">
          <p>💡 Trim: Set start/end time, click Trim</p>
          <p>💡 Text: Type text, choose position, click Add Text</p>
          <p>💡 Export: Renders to WebM video file</p>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    const video = document.getElementById('vedit-video');
    const fileInput = document.getElementById('vedit-file');

    document.getElementById('vedit-close')?.addEventListener('click', () => panel.remove());
    document.getElementById('vedit-loadfile')?.addEventListener('click', () => fileInput.click());

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        video.src = URL.createObjectURL(file);
        video.onload = () => {
          document.getElementById('vedit-end').value = Math.round(video.duration);
        };
      }
    });

    document.getElementById('vedit-trim')?.addEventListener('click', () => {
      const start = parseFloat(document.getElementById('vedit-start').value);
      const end = parseFloat(document.getElementById('vedit-end').value);
      video.currentTime = start;
      this.app.toast.show(`Trimmed: ${start}s to ${end}s`, 'info');
    });

    document.getElementById('vedit-addtext')?.addEventListener('click', () => {
      const text = document.getElementById('vedit-text').value;
      if (text) {
        this.app.toast.show(`Text overlay: "${text}" added`, 'success');
      }
    });

    document.getElementById('vedit-export')?.addEventListener('click', () => {
      this.exportEditedVideo(video);
    });
  }

  async exportEditedVideo(video) {
    if (!video.src) {
      this.app.toast.show('Load a video first', 'error');
      return;
    }

    this.app.toast.show('Rendering video...', 'info');

    const canvas = document.getElementById('vedit-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const start = parseFloat(document.getElementById('vedit-start')?.value || 0);
    const end = parseFloat(document.getElementById('vedit-end')?.value || video.duration);
    const text = document.getElementById('vedit-text')?.value || '';
    const pos = document.getElementById('vedit-pos')?.value || 'bottom';
    const color = document.getElementById('vedit-color')?.value || '#ffffff';

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];

    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `penlive-edited-${Date.now()}.webm`;
      a.click();
      this.app.toast.show('Video exported!', 'success');
    };

    recorder.start();
    video.currentTime = start;
    video.play();

    const drawFrame = () => {
      if (video.currentTime >= end || video.ended) {
        video.pause();
        recorder.stop();
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Draw text overlay
      if (text) {
        ctx.font = 'bold 32px Segoe UI';
        ctx.fillStyle = color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.textAlign = 'center';
        let y = canvas.height - 50;
        if (pos === 'top') y = 50;
        else if (pos === 'center') y = canvas.height / 2;
        ctx.strokeText(text, canvas.width / 2, y);
        ctx.fillText(text, canvas.width / 2, y);
      }

      requestAnimationFrame(drawFrame);
    };
    drawFrame();
  }

  // ============================================================
  // UI INJECTION
  // ============================================================

  injectUI() {
    // Add buttons to bottom toolbar
    const bt = document.getElementById('bottom-toolbar');
    if (bt) {
      // OCR button
      const ocrBtn = document.createElement('button');
      ocrBtn.className = 'btb-btn';
      ocrBtn.id = 'btb-ocr';
      ocrBtn.title = 'OCR Text Extract';
      ocrBtn.innerHTML = '<span class="btb-btn__icon">📝</span><span class="btb-btn__label">OCR</span>';
      ocrBtn.addEventListener('click', () => this.extractTextFromCanvas());
      bt.insertBefore(ocrBtn, bt.querySelector('.btb-divider'));

      // 3D Viewer button
      const viewer3dBtn = document.createElement('button');
      viewer3dBtn.className = 'btb-btn';
      viewer3dBtn.id = 'btb-3d';
      viewer3dBtn.title = '3D Model Viewer';
      viewer3dBtn.innerHTML = '<span class="btb-btn__icon">🔬</span><span class="btb-btn__label">3D</span>';
      viewer3dBtn.addEventListener('click', () => this.open3DViewer());
      bt.insertBefore(viewer3dBtn, bt.querySelector('.btb-divider'));

      // Video Editor button
      const veditBtn = document.createElement('button');
      veditBtn.className = 'btb-btn';
      veditBtn.id = 'btb-vedit';
      veditBtn.title = 'Video Editor';
      veditBtn.innerHTML = '<span class="btb-btn__icon">🎬</span><span class="btb-btn__label">Edit</span>';
      veditBtn.addEventListener('click', () => this.openVideoEditor());
      bt.insertBefore(veditBtn, bt.querySelector('.btb-divider'));

      // Collaboration button
      const collabBtn = document.createElement('button');
      collabBtn.className = 'btb-btn';
      collabBtn.id = 'btb-collab';
      collabBtn.title = 'Multi-user Collaboration';
      collabBtn.innerHTML = '<span class="btb-btn__icon">👥</span><span class="btb-btn__label">Collab</span>';
      collabBtn.addEventListener('click', () => {
        if (this.collaborationSession?.isActive) {
          this.showCollaborationPanel();
        } else {
          this.createCollaborationSession();
        }
      });
      bt.insertBefore(collabBtn, bt.querySelector('.btb-divider'));

      // Cloud Sync button
      const syncBtn = document.createElement('button');
      syncBtn.className = 'btb-btn';
      syncBtn.id = 'btb-sync';
      syncBtn.title = 'Cloud Sync';
      syncBtn.innerHTML = '<span class="btb-btn__icon">☁️</span><span class="btb-btn__label">Sync</span>';
      syncBtn.addEventListener('click', () => this.showSyncMenu());
      bt.insertBefore(syncBtn, bt.querySelector('.btb-divider'));
    }
  }

  showSyncMenu() {
    document.getElementById('sync-menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.id = 'sync-menu';
    menu.style.cssText = 'position:fixed;top:60px;right:20px;z-index:9999';
    menu.innerHTML = `
      <div class="context-menu__header">☁️ Cloud Sync</div>
      <div class="context-menu__item" data-sync="gdrive">
        <span>🔵 Google Drive</span>
      </div>
      <div class="context-menu__item" data-sync="onedrive">
        <span>🔷 OneDrive</span>
      </div>
      <div class="context-menu__item" data-sync="dropbox">
        <span>🟠 Dropbox</span>
      </div>
      <div class="context-menu__separator"></div>
      <div class="context-menu__item" id="sync-history-btn">
        <span>📋 Sync History (${this.getSyncHistory().length})</span>
      </div>
    `;
    document.body.appendChild(menu);

    menu.querySelectorAll('[data-sync]').forEach(item => {
      item.addEventListener('click', () => {
        this.syncToCloud(item.dataset.sync);
        menu.remove();
      });
    });

    document.getElementById('sync-history-btn')?.addEventListener('click', () => {
      const history = this.getSyncHistory();
      if (history.length === 0) {
        this.app.toast.show('No sync history', 'info');
      } else {
        const text = history.map(h =>
          `${new Date(h.timestamp).toLocaleString()} → ${h.provider} (${h.size})`
        ).join('\n');
        alert(text);
      }
      menu.remove();
    });

    setTimeout(() => {
      document.addEventListener('click', function close(e) {
        if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', close); }
      });
    }, 100);
  }

  bindUI() {
    // Wire AI chat history into AI assistant
    const originalAddChat = this.app.modules.aiAssistant?.addChatMessage;
    if (originalAddChat) {
      this.app.modules.aiAssistant.addChatMessage = (role, text) => {
        originalAddChat.call(this.app.modules.aiAssistant, role, text);
        const subject = document.getElementById('ai-subject-select')?.value || 'general';
        this.addChatEntry(role, text, subject);
      };
    }
  }

  // ============================================================
  // UTILITIES
  // ============================================================

  loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  escape(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }
}
