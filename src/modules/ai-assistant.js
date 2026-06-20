// ============================================================
// PENLIVE - Universal AI Smart Assistant
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Supports ANY AI provider via custom API URL + Key:
//   - OpenAI (GPT-4)
//   - Google Gemini
//   - Anthropic Claude
//   - Mistral AI
//   - Groq
//   - Local LLMs (Ollama, LM Studio)
//   - Any OpenAI-compatible API
// ============================================================

export class AIAssistant {
  constructor(app) {
    this.app = app;
    this.config = this.loadConfig();
    this.chatHistory = [];
    this.isOpen = false;
  }

  async init() {
    this.injectUI();
    this.bindUI();
  }

  // ============================================================
  // UNIVERSAL CONFIG — Any AI provider
  // ============================================================

  loadConfig() {
    const def = {
      provider: 'gemini',
      apiKey: '',
      apiUrl: '',
      modelName: '',
      // Preset providers
      presets: {
        'gemini': {
          name: 'Google Gemini (Free)',
          url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
          model: 'gemini-2.0-flash',
          format: 'gemini',
          keyParam: 'key', // API key passed as URL param
          helpUrl: 'https://aistudio.google.com/apikey',
          helpText: '1. Go to Google AI Studio\n2. Sign in with Google\n3. Click "Create API Key"\n4. Copy key',
        },
        'openai': {
          name: 'OpenAI GPT-4 (Paid)',
          url: 'https://api.openai.com/v1/chat/completions',
          model: 'gpt-4o-mini',
          format: 'openai',
          keyParam: 'header',
          helpUrl: 'https://platform.openai.com/api-keys',
          helpText: '1. Go to OpenAI Platform\n2. Create account + add billing\n3. Click "Create new secret key"\n4. Copy key',
        },
        'claude': {
          name: 'Anthropic Claude (Paid)',
          url: 'https://api.anthropic.com/v1/messages',
          model: 'claude-3-5-sonnet-20241022',
          format: 'claude',
          keyParam: 'header',
          helpUrl: 'https://console.anthropic.com/',
          helpText: '1. Go to Anthropic Console\n2. Create account\n3. Add API key\n4. Copy key',
        },
        'mistral': {
          name: 'Mistral AI (Free tier)',
          url: 'https://api.mistral.ai/v1/chat/completions',
          model: 'mistral-small-latest',
          format: 'openai',
          keyParam: 'header',
          helpUrl: 'https://console.mistral.ai/',
          helpText: '1. Go to Mistral Console\n2. Sign up (free tier available)\n3. Create API key\n4. Copy key',
        },
        'groq': {
          name: 'Groq (Free, very fast)',
          url: 'https://api.groq.com/openai/v1/chat/completions',
          model: 'llama-3.3-70b-versatile',
          format: 'openai',
          keyParam: 'header',
          helpUrl: 'https://console.groq.com/keys',
          helpText: '1. Go to Groq Console\n2. Sign up (free)\n3. Create API key\n4. Copy key',
        },
        'ollama': {
          name: 'Ollama (Local, Free, Offline)',
          url: 'http://localhost:11434/v1/chat/completions',
          model: 'llama3.2',
          format: 'openai',
          keyParam: 'none',
          helpUrl: 'https://ollama.ai',
          helpText: '1. Download Ollama from ollama.ai\n2. Install and run: ollama run llama3.2\n3. No API key needed!',
        },
        'custom': {
          name: 'Custom API (Any provider)',
          url: '',
          model: '',
          format: 'openai',
          keyParam: 'header',
          helpUrl: '',
          helpText: 'Enter your API URL, model name, and key manually.\nWorks with any OpenAI-compatible API.',
        },
      },
    };
    try {
      const saved = localStorage.getItem('penlive-ai-config');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...def, ...parsed, presets: def.presets };
      }
    } catch (e) {}
    return def;
  }

  saveConfig() {
    try {
      localStorage.setItem('penlive-ai-config', JSON.stringify({
        provider: this.config.provider,
        apiKey: this.config.apiKey,
        apiUrl: this.config.apiUrl,
        modelName: this.config.modelName,
      }));
    } catch (e) {}
  }

  hasApiKey() {
    return this.config.apiKey && this.config.apiKey.length > 5;
  }

  getCurrentPreset() {
    return this.config.presets[this.config.provider] || this.config.presets.custom;
  }

  getApiUrl() {
    const preset = this.getCurrentPreset();
    if (this.config.provider === 'custom') {
      return this.config.apiUrl || preset.url;
    }
    return preset.url;
  }

  getModelName() {
    const preset = this.getCurrentPreset();
    return this.config.modelName || preset.model;
  }

  // ============================================================
  // UNIVERSAL AI CALL — works with any provider
  // ============================================================

  async callAI(prompt, systemContext = '') {
    if (!this.hasApiKey() && this.config.provider !== 'ollama') {
      this.app.toast.show('Please set your AI API key first', 'error');
      this.openSettings();
      return null;
    }

    const preset = this.getCurrentPreset();
    const url = this.getApiUrl();
    const model = this.getModelName();

    try {
      let response;
      const headers = { 'Content-Type': 'application/json' };

      // Add API key to headers or URL
      let finalUrl = url;
      if (preset.keyParam === 'header' && this.config.apiKey) {
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        // Claude needs different header
        if (this.config.provider === 'claude') {
          headers['x-api-key'] = this.config.apiKey;
          headers['anthropic-version'] = '2023-06-01';
        }
      } else if (preset.keyParam === 'key' && this.config.apiKey) {
        finalUrl = `${url}?key=${this.config.apiKey}`;
      }

      // Build request body based on format
      let body;
      if (preset.format === 'gemini') {
        body = JSON.stringify({
          contents: [{
            parts: [{ text: systemContext ? `${systemContext}\n\n${prompt}` : prompt }],
          }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1000 },
        });
      } else if (preset.format === 'claude') {
        body = JSON.stringify({
          model: model,
          max_tokens: 1000,
          messages: [{ role: 'user', content: systemContext ? `${systemContext}\n\n${prompt}` : prompt }],
        });
      } else {
        // OpenAI-compatible format (OpenAI, Mistral, Groq, Ollama, custom)
        body = JSON.stringify({
          model: model,
          messages: [
            { role: 'system', content: systemContext || 'You are a helpful teaching assistant.' },
            { role: 'user', content: prompt },
          ],
          max_tokens: 1000,
          temperature: 0.7,
        });
      }

      response = await fetch(finalUrl, { method: 'POST', headers, body });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API ${response.status}: ${errText.slice(0, 200)}`);
      }

      const data = await response.json();
      return this.parseResponse(data, preset.format);

    } catch (err) {
      console.error('[PENLIVE AI] Error:', err);
      this.app.toast.show('AI Error: ' + err.message, 'error', 5000);
      return null;
    }
  }

  parseResponse(data, format) {
    try {
      if (format === 'gemini') {
        return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
      } else if (format === 'claude') {
        return data.content?.[0]?.text || 'No response';
      } else {
        return data.choices?.[0]?.message?.content || 'No response';
      }
    } catch (e) {
      return 'Could not parse AI response';
    }
  }

  // ============================================================
  // VISION AI (Screen capture → AI)
  // ============================================================

  async callVisionAI(base64Image, prompt) {
    const preset = this.getCurrentPreset();
    const url = this.getApiUrl();
    const model = this.getModelName();
    const headers = { 'Content-Type': 'application/json' };

    let finalUrl = url;
    if (preset.keyParam === 'header' && this.config.apiKey) {
      headers['Authorization'] = `Bearer ${this.config.apiKey}`;
    } else if (preset.keyParam === 'key' && this.config.apiKey) {
      finalUrl = `${url}?key=${this.config.apiKey}`;
    }

    let body;
    if (preset.format === 'gemini') {
      body = JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/png', data: base64Image } },
          ],
        }],
      });
    } else {
      // OpenAI-compatible vision
      body = JSON.stringify({
        model: model,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${base64Image}` } },
          ],
        }],
        max_tokens: 1000,
      });
    }

    const response = await fetch(finalUrl, { method: 'POST', headers, body });
    if (!response.ok) throw new Error(`API ${response.status}`);
    const data = await response.json();
    return this.parseResponse(data, preset.format);
  }

  async answerMCQFromScreen() {
    if (!this.hasApiKey() && this.config.provider !== 'ollama') {
      this.openSettings();
      return;
    }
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
      const base64 = canvas.toDataURL('image/png').split(',')[1];
      this.app.toast.show('AI analyzing screen...', 'info');
      const answer = await this.callVisionAI(base64,
        'Find any MCQ on screen and give the correct answer with explanation. If no MCQ, describe what you see educationally.');
      if (answer) this.showAIResponse('MCQ Answer', answer);
    } catch (err) {
      this.app.toast.show('Screen capture cancelled', 'info');
    }
  }

  async convertBoardToNotes() {
    const canvas = document.getElementById('board-canvas');
    if (!canvas) return;
    const base64 = canvas.toDataURL('image/png').split(',')[1];
    this.app.toast.show('Converting board to notes...', 'info');
    const notes = await this.callVisionAI(base64,
      'Convert all handwritten content into well-organized printed notes with headings, bullet points, and proper formatting. Output as markdown.');
    if (notes) this.showAIResponse('Printed Notes from Board', notes);
  }

  async generate3DModelPrompt() {
    const subject = prompt('What 3D model? (e.g., "DNA helix", "Water molecule"):');
    if (!subject) return;
    this.app.toast.show('AI generating...', 'info');
    const response = await this.callAI(
      `Generate a detailed description and Three.js code for a 3D model of: ${subject}.`,
      'You are a 3D modeling expert.'
    );
    if (response) this.showAIResponse(`3D Model: ${subject}`, response);
  }

  async askSubjectHelp(subject, question) {
    const contexts = {
      math: 'You are a math teacher. Solve step by step with clear working:',
      physics: 'You are a physics teacher. Explain with formulas:',
      chemistry: 'You are a chemistry teacher. Explain with molecular structures:',
      biology: 'You are a biology teacher. Explain with biological terms:',
      cs: 'You are a CS teacher. Explain with code examples:',
      general: 'You are a helpful educational assistant:',
    };
    return await this.callAI(question, contexts[subject] || contexts.general);
  }

  // ============================================================
  // UI INJECTION
  // ============================================================

  injectUI() {
    if (document.getElementById('ai-assistant-panel')) return;

    const panel = document.createElement('div');
    panel.className = 'ai-assistant-panel';
    panel.id = 'ai-assistant-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="ai-panel__header">
        <div class="ai-panel__title"><span>🤖</span> AI Assistant</div>
        <div class="ai-panel__actions">
          <button id="ai-settings-btn" title="API Settings">⚙️</button>
          <button id="ai-close-btn">×</button>
        </div>
      </div>
      <div class="ai-panel__body">
        <div class="ai-provider-badge" id="ai-provider-badge">
          ${this.hasApiKey() ? '✅ Connected: ' + this.getCurrentPreset().name : '⚠️ Not configured'}
        </div>
        <div class="ai-quick-actions">
          <button class="ai-action-btn" id="ai-mcq-btn"><span>📝</span><span>Answer MCQ from Screen</span></button>
          <button class="ai-action-btn" id="ai-notes-btn"><span>📋</span><span>Board → Printed Notes</span></button>
          <button class="ai-action-btn" id="ai-3d-btn"><span>🔬</span><span>Generate 3D Model</span></button>
          <button class="ai-action-btn" id="ai-ppt-btn"><span>📊</span><span>Generate Presentation</span></button>
        </div>
        <div class="ai-subject-selector">
          <label>Subject:</label>
          <select id="ai-subject-select">
            <option value="general">General</option>
            <option value="math">Mathematics</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
            <option value="biology">Biology</option>
            <option value="cs">Computer Science</option>
          </select>
        </div>
        <div class="ai-chat">
          <div class="ai-chat__messages" id="ai-chat-messages">
            <div class="ai-chat__welcome">
              <div style="font-size:36px">🤖</div>
              <h3>PENLIVE Universal AI</h3>
              <p>Works with: Gemini, OpenAI, Claude, Mistral, Groq, Ollama (local)</p>
              <p style="margin-top:8px;font-size:11px;color:#856404">⚠️ Click ⚙️ to set API key</p>
            </div>
          </div>
          <div class="ai-chat__input-area">
            <input type="text" id="ai-chat-input" placeholder="Ask AI anything..." />
            <button id="ai-chat-send">Send</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    // Universal settings modal
    const modal = document.createElement('div');
    modal.className = 'ai-settings-modal';
    modal.id = 'ai-settings-modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="ai-settings-modal__backdrop"></div>
      <div class="ai-settings-modal__dialog">
        <h2>🤖 Universal AI Settings</h2>
        <p class="ai-settings-modal__desc">Works with ANY AI provider. Choose one below.</p>
        <div class="ai-settings-modal__field">
          <label>AI Provider:</label>
          <select id="ai-provider-select">
            <option value="gemini">Google Gemini (FREE - Recommended)</option>
            <option value="groq">Groq (FREE - Very Fast)</option>
            <option value="mistral">Mistral AI (Free tier)</option>
            <option value="openai">OpenAI GPT-4 (Paid)</option>
            <option value="claude">Anthropic Claude (Paid)</option>
            <option value="ollama">Ollama (Local - Free - Offline)</option>
            <option value="custom">Custom API (Any provider)</option>
          </select>
        </div>
        <div class="ai-settings-modal__field" id="custom-url-field" style="display:none">
          <label>API URL:</label>
          <input type="text" id="ai-url-input" placeholder="https://api.example.com/v1/chat/completions" />
        </div>
        <div class="ai-settings-modal__field" id="custom-model-field" style="display:none">
          <label>Model Name:</label>
          <input type="text" id="ai-model-input" placeholder="gpt-4, llama3.2, etc." />
        </div>
        <div class="ai-settings-modal__field" id="key-field">
          <label>API Key:</label>
          <input type="password" id="ai-key-input" placeholder="Paste your API key..." />
        </div>
        <div class="ai-settings-modal__help" id="ai-help-text"></div>
        <div class="ai-settings-modal__actions">
          <button id="ai-key-save" class="ai-settings-modal__btn ai-settings-modal__btn--primary">Save</button>
          <button id="ai-key-cancel" class="ai-settings-modal__btn">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Response modal
    const respModal = document.createElement('div');
    respModal.className = 'ai-response-modal';
    respModal.id = 'ai-response-modal';
    respModal.hidden = true;
    respModal.innerHTML = `
      <div class="ai-response-modal__backdrop"></div>
      <div class="ai-response-modal__dialog">
        <div class="ai-response-modal__header">
          <h2 id="ai-response-title">AI Response</h2>
          <button id="ai-response-close">×</button>
        </div>
        <div class="ai-response-modal__body" id="ai-response-body"></div>
        <div class="ai-response-modal__footer">
          <button id="ai-response-copy" class="ai-response-modal__btn">Copy</button>
          <button id="ai-response-save" class="ai-response-modal__btn">Save File</button>
          <button id="ai-response-insert" class="ai-response-modal__btn ai-response-modal__btn--primary">Insert to Board</button>
        </div>
      </div>
    `;
    document.body.appendChild(respModal);
  }

  bindUI() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        this.toggle();
      }
    });

    document.getElementById('ai-close-btn')?.addEventListener('click', () => this.toggle(false));
    document.getElementById('ai-settings-btn')?.addEventListener('click', () => this.openSettings());

    // Settings
    document.getElementById('ai-provider-select')?.addEventListener('change', (e) => {
      this.config.provider = e.target.value;
      this.updateSettingsUI();
    });
    document.getElementById('ai-key-save')?.addEventListener('click', () => {
      this.config.apiKey = document.getElementById('ai-key-input').value.trim();
      if (this.config.provider === 'custom') {
        this.config.apiUrl = document.getElementById('ai-url-input').value.trim();
        this.config.modelName = document.getElementById('ai-model-input').value.trim();
      }
      this.saveConfig();
      this.updateBadge();
      document.getElementById('ai-settings-modal').hidden = true;
      this.app.toast.show('AI settings saved!', 'success');
    });
    document.getElementById('ai-key-cancel')?.addEventListener('click', () => {
      document.getElementById('ai-settings-modal').hidden = true;
    });

    // Quick actions
    document.getElementById('ai-mcq-btn')?.addEventListener('click', () => this.answerMCQFromScreen());
    document.getElementById('ai-notes-btn')?.addEventListener('click', () => this.convertBoardToNotes());
    document.getElementById('ai-3d-btn')?.addEventListener('click', () => this.generate3DModelPrompt());
    document.getElementById('ai-ppt-btn')?.addEventListener('click', () => this.generatePresentation());

    // Chat
    const sendMsg = async () => {
      const text = document.getElementById('ai-chat-input').value.trim();
      if (!text) return;
      if (!this.hasApiKey() && this.config.provider !== 'ollama') {
        this.openSettings();
        return;
      }
      document.getElementById('ai-chat-input').value = '';
      this.addChatMessage('user', text);
      const subject = document.getElementById('ai-subject-select').value;
      const response = await this.askSubjectHelp(subject, text);
      if (response) this.addChatMessage('ai', response);
    };
    document.getElementById('ai-chat-send')?.addEventListener('click', sendMsg);
    document.getElementById('ai-chat-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMsg();
    });

    // Response modal buttons
    document.getElementById('ai-response-close')?.addEventListener('click', () => {
      document.getElementById('ai-response-modal').hidden = true;
    });
    document.getElementById('ai-response-copy')?.addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById('ai-response-body').innerText);
      this.app.toast.show('Copied!', 'success');
    });
    document.getElementById('ai-response-save')?.addEventListener('click', () => {
      const blob = new Blob([document.getElementById('ai-response-body').innerText], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `penlive-ai-${Date.now()}.txt`;
      a.click();
    });
    document.getElementById('ai-response-insert')?.addEventListener('click', () => {
      const text = document.getElementById('ai-response-body').innerText;
      const d = this.app.modules.drawing;
      if (d) {
        const c = document.getElementById('board-canvas');
        const r = c.getBoundingClientRect();
        d.ctx.font = '16px Segoe UI';
        d.ctx.fillStyle = d.color;
        d.ctx.textBaseline = 'top';
        text.split('\n').forEach((line, i) => d.ctx.fillText(line, 50, 50 + i * 22));
        d.saveState();
      }
      document.getElementById('ai-response-modal').hidden = true;
      this.app.toast.show('Inserted to board!', 'success');
    });

    // Bottom toolbar button
    const aiBtn = document.createElement('button');
    aiBtn.className = 'btb-btn';
    aiBtn.id = 'btb-ai';
    aiBtn.title = 'AI Assistant (Ctrl+Shift+A)';
    aiBtn.innerHTML = '<span class="btb-btn__icon">🤖</span><span class="btb-btn__label">AI</span>';
    aiBtn.addEventListener('click', () => this.toggle());
    const bt = document.getElementById('bottom-toolbar');
    bt?.insertBefore(aiBtn, bt.querySelector('.btb-divider'));
  }

  updateSettingsUI() {
    const preset = this.getCurrentPreset();
    const providerSelect = document.getElementById('ai-provider-select');
    if (providerSelect) providerSelect.value = this.config.provider;

    const customUrlField = document.getElementById('custom-url-field');
    const customModelField = document.getElementById('custom-model-field');
    const keyField = document.getElementById('key-field');
    const helpText = document.getElementById('ai-help-text');

    if (this.config.provider === 'custom') {
      customUrlField.style.display = '';
      customModelField.style.display = '';
    } else {
      customUrlField.style.display = 'none';
      customModelField.style.display = 'none';
    }

    if (this.config.provider === 'ollama') {
      keyField.style.display = 'none';
    } else {
      keyField.style.display = '';
    }

    if (preset.helpText) {
      const helpHtml = preset.helpText.split('\n').map(line => `<p>${line}</p>`).join('');
      const link = preset.helpUrl ? `<p>🔗 <a href="${preset.helpUrl}" target="_blank">${preset.helpUrl}</a></p>` : '';
      helpText.innerHTML = helpHtml + link;
    }

    if (this.config.apiKey) {
      document.getElementById('ai-key-input').value = this.config.apiKey;
    }
    if (this.config.apiUrl) {
      document.getElementById('ai-url-input').value = this.config.apiUrl;
    }
    if (this.config.modelName) {
      document.getElementById('ai-model-input').value = this.config.modelName;
    }
  }

  updateBadge() {
    const badge = document.getElementById('ai-provider-badge');
    if (badge) {
      badge.textContent = this.hasApiKey() || this.config.provider === 'ollama'
        ? `✅ Connected: ${this.getCurrentPreset().name}`
        : '⚠️ Not configured — click ⚙️';
    }
  }

  toggle(force) {
    const p = document.getElementById('ai-assistant-panel');
    if (!p) return;
    this.isOpen = force !== undefined ? force : !this.isOpen;
    p.hidden = !this.isOpen;
    this.updateBadge();
  }

  openSettings() {
    document.getElementById('ai-settings-modal').hidden = false;
    this.updateSettingsUI();
  }

  addChatMessage(role, text) {
    const msgs = document.getElementById('ai-chat-messages');
    if (!msgs) return;
    msgs.querySelector('.ai-chat__welcome')?.remove();
    const msg = document.createElement('div');
    msg.className = `ai-chat__message ai-chat__message--${role}`;
    msg.innerHTML = `<div class="ai-chat__message-avatar">${role === 'user' ? '👤' : '🤖'}</div><div class="ai-chat__message-text">${this.escape(text)}</div>`;
    msgs.appendChild(msg);
    msgs.scrollTop = msgs.scrollHeight;
  }

  showAIResponse(title, body) {
    document.getElementById('ai-response-title').textContent = title;
    document.getElementById('ai-response-body').innerHTML = this.escape(body).replace(/\n/g, '<br>');
    document.getElementById('ai-response-modal').hidden = false;
  }

  escape(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  // ============================================================
  // PRESENTATION GENERATOR
  // ============================================================

  async generatePresentation() {
    const topic = prompt('Enter presentation topic:', 'Introduction to Photosynthesis');
    if (!topic) return;
    const slides = parseInt(prompt('Number of slides?', '5'), 10) || 5;
    this.app.toast.show(`AI generating ${slides} slides...`, 'info');
    const response = await this.callAI(
      `Create a ${slides}-slide HTML presentation about: ${topic}.
      Output ONLY valid HTML code with inline CSS.
      Each slide must be a <div class="slide"> with:
      - <h1> or <h2> for title
      - <ul> or <p> for content
      - Inline style with: background gradient, large fonts, centered text, padding 60px, min-height 400px
      - Different background color for each slide
      Use this exact format:
      <div class="slide" style="background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;padding:60px;min-height:400px">
        <h1>Slide Title</h1>
        <ul><li>Point 1</li><li>Point 2</li></ul>
      </div>
      Do NOT include <html>, <head>, or <body> tags. Just the slide divs.`,
      'You are a presentation generator. Output only HTML.'
    );
    if (response) {
      const html = this.extractHTML(response);
      this.app.modules.presentation?.loadSlides(html);
      this.app.modules.presentation?.toggle(true);
      this.app.toast.show('Presentation ready! 📊', 'success');
    }
  }

  extractHTML(text) {
    // Extract HTML from AI response
    const match = text.match(/<div class="slide"[\s\S]*<\/div>/i);
    if (match) return match[0];
    // Try to find all slide divs
    const slides = text.match(/<div[\s\S]*?<\/div>/gi);
    if (slides) return slides.join('\n');
    return text;
  }
}
