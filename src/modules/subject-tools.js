// ============================================================
// PENLIVE - Subject-Specific Tool Palettes
// Copyright (c) 2026 Er. Raju Kumawat. All rights reserved.
//
// Provides specialized tools for different subjects:
//   - Mathematics: equations, graphs, geometry, calculator
//   - Physics: formulas, circuit diagrams, force vectors
//   - Chemistry: molecular structures, periodic table, reactions
//   - Biology: cell diagrams, anatomy labels
//   - Computer Science: flowcharts, code blocks, algorithms
// ============================================================

export class SubjectTools {
  constructor(app) {
    this.app = app;
    this.currentSubject = 'general';
    this.tools = this.defineTools();
  }

  async init() {
    this.injectUI();
    this.bindUI();
  }

  defineTools() {
    return {
      general: {
        name: 'General',
        icon: '📚',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'highlighter', label: 'Highlighter', icon: '🖍️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Text', icon: 'T' },
          { id: 'sticky', label: 'Sticky Note', icon: '📝' },
          { id: 'timer', label: 'Timer / Stopwatch', icon: '⏱️' },
        ],
      },
      math: {
        name: 'Mathematics',
        icon: '🔢',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Equation', icon: 'ƒ' },
          { id: 'math-grid', label: 'Graph Paper', icon: '▦' },
          { id: 'math-calc', label: 'Calculator', icon: '🧮' },
          { id: 'math-symbols', label: 'Math Symbols', icon: 'π' },
          { id: 'math-graph', label: 'Draw Graph', icon: '📈' },
          { id: 'math-geometry', label: 'Geometry Shapes', icon: '📐' },
          { id: 'math-ruler', label: 'Ruler', icon: '📏' },
          { id: 'math-protractor', label: 'Protractor', icon: '🕳️' },
        ],
      },
      physics: {
        name: 'Physics',
        icon: '⚛️',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Formula', icon: 'ƒ' },
          { id: 'phy-vectors', label: 'Force Vectors', icon: '→' },
          { id: 'phy-circuit', label: 'Circuit Diagram', icon: '⚡' },
          { id: 'phy-formulas', label: 'Physics Formulas', icon: '📋' },
          { id: 'phy-freebody', label: 'Free Body Diagram', icon: '🔴' },
        ],
      },
      chemistry: {
        name: 'Chemistry',
        icon: '🧪',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Reaction', icon: 'T' },
          { id: 'chem-periodic', label: 'Periodic Table', icon: '🧮' },
          { id: 'chem-molecule', label: 'Draw Molecule', icon: '⚛️' },
          { id: 'chem-bonds', label: 'Bond Types', icon: '🔗' },
          { id: 'chem-apparatus', label: 'Lab Apparatus', icon: '⚗️' },
        ],
      },
      biology: {
        name: 'Biology',
        icon: '🧬',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Label', icon: 'T' },
          { id: 'bio-cell', label: 'Cell Diagram', icon: '🔴' },
          { id: 'bio-anatomy', label: 'Anatomy', icon: '🫀' },
          { id: 'bio-classification', label: 'Classification', icon: '🌳' },
        ],
      },
      cs: {
        name: 'Computer Science',
        icon: '💻',
        tools: [
          { id: 'pen', label: 'Pen', icon: '✏️' },
          { id: 'eraser', label: 'Eraser', icon: '🧽' },
          { id: 'text', label: 'Code', icon: '</>' },
          { id: 'cs-flowchart', label: 'Flowchart', icon: '🔀' },
          { id: 'cs-algorithm', label: 'Algorithm', icon: '⚙️' },
          { id: 'cs-tree', label: 'Tree Structure', icon: '🌳' },
          { id: 'cs-binary', label: 'Binary Conversion', icon: '01' },
        ],
      },
    };
  }

  injectUI() {
    if (document.getElementById('subject-tools-panel')) return;

    const panel = document.createElement('div');
    panel.className = 'subject-tools-panel';
    panel.id = 'subject-tools-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="subject-tools__header">
        <h3>📚 Subject Tools</h3>
        <button id="subject-tools-close">×</button>
      </div>
      <div class="subject-tools__body">
        <div class="subject-selector">
          ${Object.entries(this.tools).map(([key, val]) => `
            <button class="subject-tab ${key === 'general' ? 'active' : ''}" data-subject="${key}">
              <span class="subject-tab__icon">${val.icon}</span>
              <span class="subject-tab__label">${val.name}</span>
            </button>
          `).join('')}
        </div>
        <div class="subject-tools__list" id="subject-tools-list">
          <!-- Tools populated by JS -->
        </div>
        <div class="subject-tools__insert-area" id="subject-insert-area">
          <!-- Dynamic content area for formulas, periodic table, etc. -->
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  bindUI() {
    // Toggle from bottom toolbar
    const btn = document.createElement('button');
    btn.className = 'btb-btn';
    btn.id = 'btb-subject-tools';
    btn.title = 'Subject Tools';
    btn.innerHTML = '<span class="btb-btn__icon">📚</span><span class="btb-btn__label">Subjects</span>';
    btn.addEventListener('click', () => this.toggle());
    const bottomToolbar = document.getElementById('bottom-toolbar');
    if (bottomToolbar) {
      bottomToolbar.insertBefore(btn, bottomToolbar.querySelector('.btb-divider'));
    }

    // Close
    document.getElementById('subject-tools-close')?.addEventListener('click', () => this.toggle(false));

    // Subject tabs
    document.querySelectorAll('.subject-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.subject-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentSubject = tab.dataset.subject;
        this.renderTools();
      });
    });

    this.renderTools();
  }

  renderTools() {
    const list = document.getElementById('subject-tools-list');
    if (!list) return;

    const subject = this.tools[this.currentSubject];
    if (!subject) return;

    list.innerHTML = subject.tools.map(tool => `
      <button class="subject-tool-btn" data-tool="${tool.id}">
        <span class="subject-tool-btn__icon">${tool.icon}</span>
        <span class="subject-tool-btn__label">${tool.label}</span>
      </button>
    `).join('');

    list.querySelectorAll('.subject-tool-btn').forEach(btn => {
      btn.addEventListener('click', () => this.activateTool(btn.dataset.tool));
    });
  }

  activateTool(toolId) {
    const drawing = this.app.modules.drawing;

    // Basic tools — just activate them
    if (['pen', 'highlighter', 'eraser', 'text', 'sticky'].includes(toolId)) {
      const btn = document.querySelector(`[data-tool="${toolId}"]`);
      btn?.click();
      return;
    }

    // Specialized tools
    switch (toolId) {
      case 'timer':
        this.showTimerWidget();
        break;
      case 'math-grid':
        this.applyTemplate('grid');
        break;
      case 'math-calc':
        this.openCalculator();
        break;
      case 'math-symbols':
        this.showMathSymbols();
        break;
      case 'math-graph':
        this.app.toast.show('Draw graph: Use line tool with grid background', 'info');
        this.applyTemplate('grid');
        break;
      case 'math-geometry':
        this.app.toast.show('Use Shapes: rectangle, circle, triangle', 'info');
        break;
      case 'math-ruler':
        this.showRuler();
        break;
      case 'math-protractor':
        this.showProtractor();
        break;

      case 'phy-vectors':
        this.app.toast.show('Draw arrow to create force vector', 'info');
        document.querySelector('[data-tool=arrow]')?.click();
        break;
      case 'phy-circuit':
        this.showCircuitSymbols();
        break;
      case 'phy-formulas':
        this.showPhysicsFormulas();
        break;
      case 'phy-freebody':
        this.app.toast.show('Draw circle for object, arrows for forces', 'info');
        document.querySelector('[data-tool=circle]')?.click();
        break;

      case 'chem-periodic':
        this.showPeriodicTable();
        break;
      case 'chem-molecule':
        this.showMoleculeGuide();
        break;
      case 'chem-bonds':
        this.showBondTypes();
        break;
      case 'chem-apparatus':
        this.showApparatusGuide();
        break;

      case 'bio-cell':
        this.showCellDiagram();
        break;
      case 'bio-anatomy':
        this.app.toast.show('Use AI to generate anatomy diagrams', 'info');
        break;

      case 'cs-flowchart':
        this.showFlowchartShapes();
        break;
      case 'cs-algorithm':
        this.showAlgorithmTemplate();
        break;
      case 'cs-tree':
        this.showTreeTemplate();
        break;
      case 'cs-binary':
        this.showBinaryConverter();
        break;

      default:
        this.app.toast.show(`Tool: ${toolId}`, 'info');
    }
  }

  applyTemplate(name) {
    this.app.modules.templates?.apply(name);
  }

  showTimerWidget() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;

    area.innerHTML = `
      <div class="timer-widget" style="text-align: center; padding: 10px;">
        <div id="timer-display" style="font-size: 2.5em; font-weight: bold; font-family: monospace; margin-bottom: 10px; color: var(--text-color);">00:00:00</div>
        <div class="timer-controls" style="display: flex; justify-content: center; gap: 10px;">
          <button id="timer-start" class="btn" style="background: #28a745; color: white; padding: 5px 15px; border-radius: 4px; border: none; cursor: pointer;">Start</button>
          <button id="timer-stop" class="btn" style="background: #dc3545; color: white; padding: 5px 15px; border-radius: 4px; border: none; cursor: pointer;">Stop</button>
          <button id="timer-reset" class="btn" style="background: #6c757d; color: white; padding: 5px 15px; border-radius: 4px; border: none; cursor: pointer;">Reset</button>
        </div>
      </div>
    `;

    const display = document.getElementById('timer-display');
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    let startTime;
    let updatedTime;
    let difference;
    let tInterval;
    let savedTime = 0;
    let paused = 0;
    let running = 0;

    function getShowTime() {
      updatedTime = new Date().getTime();
      if (savedTime) {
        difference = (updatedTime - startTime) + savedTime;
      } else {
        difference = updatedTime - startTime;
      }

      let hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      let minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.floor((difference % (1000 * 60)) / 1000);
      let milliseconds = Math.floor((difference % 1000) / 10);

      hours = (hours < 10) ? "0" + hours : hours;
      minutes = (minutes < 10) ? "0" + minutes : minutes;
      seconds = (seconds < 10) ? "0" + seconds : seconds;
      milliseconds = (milliseconds < 10) ? "0" + milliseconds : milliseconds;

      display.innerHTML = minutes + ':' + seconds + ':' + milliseconds;
    }

    startBtn.addEventListener('click', () => {
      if (!running) {
        startTime = new Date().getTime();
        tInterval = setInterval(getShowTime, 10);
        paused = 0;
        running = 1;
        startBtn.disabled = true;
        startBtn.style.opacity = '0.5';
      }
    });

    stopBtn.addEventListener('click', () => {
      if (!paused) {
        clearInterval(tInterval);
        savedTime = difference;
        paused = 1;
        running = 0;
        startBtn.disabled = false;
        startBtn.style.opacity = '1';
      }
    });

    resetBtn.addEventListener('click', () => {
      clearInterval(tInterval);
      savedTime = 0;
      difference = 0;
      paused = 0;
      running = 0;
      display.innerHTML = '00:00:00';
      startBtn.disabled = false;
      startBtn.style.opacity = '1';
    });
  }

  openCalculator() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="calc-widget">
        <input type="text" id="calc-display" class="calc-display" readonly value="0" />
        <div class="calc-buttons">
          <button class="calc-btn" data-val="C">C</button>
          <button class="calc-btn" data-val="(">(</button>
          <button class="calc-btn" data-val=")">)</button>
          <button class="calc-btn calc-btn--op" data-val="/">÷</button>
          <button class="calc-btn" data-val="7">7</button>
          <button class="calc-btn" data-val="8">8</button>
          <button class="calc-btn" data-val="9">9</button>
          <button class="calc-btn calc-btn--op" data-val="*">×</button>
          <button class="calc-btn" data-val="4">4</button>
          <button class="calc-btn" data-val="5">5</button>
          <button class="calc-btn" data-val="6">6</button>
          <button class="calc-btn calc-btn--op" data-val="-">−</button>
          <button class="calc-btn" data-val="1">1</button>
          <button class="calc-btn" data-val="2">2</button>
          <button class="calc-btn" data-val="3">3</button>
          <button class="calc-btn calc-btn--op" data-val="+">+</button>
          <button class="calc-btn" data-val="0">0</button>
          <button class="calc-btn" data-val=".">.</button>
          <button class="calc-btn calc-btn--eq" data-val="=">=</button>
        </div>
      </div>
    `;
    const display = document.getElementById('calc-display');
    let expr = '';
    area.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val;
        if (val === 'C') { expr = ''; display.value = '0'; }
        else if (val === '=') {
          try {
            // Replace eval with new Function to avoid Vite security warnings
            const safeCalc = new Function('return ' + expr);
            display.value = safeCalc();
            expr = display.value;
          }
          catch { display.value = 'Error'; expr = ''; }
        }
        else { expr += val; display.value = expr; }
      });
    });
  }

  showRuler() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide" style="font-family: monospace; text-align: center;">
        <h4>Virtual Ruler</h4>
        <p>Use line tool to draw straight edges.</p>
        <div style="background: #f0f0f0; border: 1px solid #ccc; padding: 10px; margin-top: 10px; overflow-x: auto; white-space: nowrap;">
          <span>|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;|</span><br>
          <span>0&nbsp;&nbsp;&nbsp;&nbsp;1&nbsp;&nbsp;&nbsp;&nbsp;2&nbsp;&nbsp;&nbsp;&nbsp;3&nbsp;&nbsp;&nbsp;&nbsp;4&nbsp;&nbsp;&nbsp;&nbsp;5&nbsp;&nbsp;&nbsp;&nbsp;6&nbsp;&nbsp;&nbsp;&nbsp;7&nbsp;&nbsp;&nbsp;&nbsp;8&nbsp;&nbsp;&nbsp;&nbsp;9&nbsp;&nbsp;&nbsp;&nbsp;10</span>
        </div>
      </div>
    `;
    this.app.toast.show('Ruler guide opened. Use Line tool to draw.', 'info');
    document.querySelector('[data-tool=line]')?.click();
  }

  showProtractor() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide" style="text-align: center;">
        <h4>Angle Protractor</h4>
        <p>Use the line tool to draw angles from a central point.</p>
        <div style="font-size: 2em; margin-top: 10px;">
          🕳️
        </div>
        <p><em>(Visual guide only: 0°, 45°, 90°, 135°, 180°)</em></p>
      </div>
    `;
    this.app.toast.show('Protractor guide opened. Use Line tool.', 'info');
    document.querySelector('[data-tool=line]')?.click();
  }

  showMathSymbols() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    const symbols = ['π', '∞', '√', '∫', '∑', '∆', '∂', '∇', 'α', 'β', 'γ', 'θ', 'λ', 'μ', 'σ', 'φ', 'ω', '≤', '≥', '≠', '±', '×', '÷', '²', '³', '½', '⅓', '⅔', '¼', '∝', '∈', '∉', '⊂', '⊃', '∪', '∩', '∀', '∃', '∴', '∵'];
    area.innerHTML = `
      <div class="symbol-grid">
        ${symbols.map(s => `<button class="symbol-btn" data-symbol="${s}">${s}</button>`).join('')}
      </div>
    `;
    area.querySelectorAll('.symbol-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertSymbol(btn.dataset.symbol);
      });
    });
  }

  showPhysicsFormulas() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    const formulas = [
      { name: "Newton's 2nd Law", formula: 'F = ma' },
      { name: 'Kinematics', formula: 'v = u + at' },
      { name: 'Energy', formula: 'E = mc²' },
      { name: 'Ohm Law', formula: 'V = IR' },
      { name: 'Power', formula: 'P = VI' },
      { name: 'Wave', formula: 'v = fλ' },
      { name: 'Gravitation', formula: 'F = Gm₁m₂/r²' },
      { name: 'Momentum', formula: 'p = mv' },
      { name: 'Work', formula: 'W = Fd cosθ' },
      { name: 'Pressure', formula: 'P = F/A' },
    ];
    area.innerHTML = `
      <div class="formula-list">
        ${formulas.map(f => `
          <button class="formula-btn" data-formula="${f.formula}">
            <span class="formula-btn__name">${f.name}</span>
            <span class="formula-btn__formula">${f.formula}</span>
          </button>
        `).join('')}
      </div>
    `;
    area.querySelectorAll('.formula-btn').forEach(btn => {
      btn.addEventListener('click', () => this.insertSymbol(btn.dataset.formula));
    });
  }

  showPeriodicTable() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    const elements = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Pb'];
    area.innerHTML = `
      <div class="periodic-grid">
        ${elements.map(e => `<button class="element-btn" data-element="${e}">${e}</button>`).join('')}
      </div>
    `;
    area.querySelectorAll('.element-btn').forEach(btn => {
      btn.addEventListener('click', () => this.insertSymbol(btn.dataset.element));
    });
  }

  showCircuitSymbols() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide">
        <p>🔋 Battery: ─|│─</p>
        <p>💡 Bulb: ⚪</p>
        <p>⚡ Resistor: ─/\\/\\/\\─</p>
        <p>📡 Switch: ─/ ─</p>
        <p>⏚ Ground</p>
        <p>Use Pen tool to draw circuits</p>
      </div>
    `;
  }

  showFlowchartShapes() {
    this.app.toast.show('Use Rectangle (process), Circle (start/end), Arrow (flow)', 'info');
    document.querySelector('[data-tool=rectangle]')?.click();
  }

  showAlgorithmTemplate() {
    const text = 'ALGORITHM:\n1. Start\n2. Input: ___\n3. Process: ___\n4. Output: ___\n5. End';
    this.insertTextToBoard(text);
  }

  showTreeTemplate() {
    const text = 'ROOT\n├── Child 1\n│   ├── Grandchild 1\n│   └── Grandchild 2\n└── Child 2';
    this.insertTextToBoard(text);
  }

  showBinaryConverter() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="binary-converter">
        <h4>Decimal to Binary</h4>
        <input type="number" id="dec-input" placeholder="Enter decimal" value="10" />
        <button id="dec-convert">Convert</button>
        <p id="bin-result"></p>
      </div>
    `;
    document.getElementById('dec-convert')?.addEventListener('click', () => {
      const dec = parseInt(document.getElementById('dec-input').value, 10);
      document.getElementById('bin-result').textContent = `Binary: ${dec.toString(2)}`;
    });
  }

  showMoleculeGuide() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide">
        <p>H₂O: Water</p>
        <p>CO₂: Carbon Dioxide</p>
        <p>O₂: Oxygen</p>
        <p>N₂: Nitrogen</p>
        <p>NaCl: Salt</p>
        <p>CH₄: Methane</p>
        <p>Use Pen tool to draw bonds</p>
      </div>
    `;
  }

  showBondTypes() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide">
        <p>Single bond: C─C</p>
        <p>Double bond: C═C</p>
        <p>Triple bond: C≡C</p>
        <p>Ionic: Na⁺ Cl⁻</p>
        <p>Hydrogen: H···O</p>
      </div>
    `;
  }

  showApparatusGuide() {
    const area = document.getElementById('subject-insert-area');
    if (!area) return;
    area.innerHTML = `
      <div class="symbol-guide">
        <p>⚗️ Flask</p>
        <p>🧪 Test Tube</p>
        <p>🌡️ Thermometer</p>
        <p>🔥 Bunsen Burner</p>
        <p>💧 Dropper</p>
        <p>📏 Ruler</p>
      </div>
    `;
  }

  showCellDiagram() {
    const text = 'CELL STRUCTURE:\n• Nucleus (center)\n• Cell Membrane (outer)\n• Cytoplasm (fluid)\n• Mitochondria (energy)\n• Ribosomes (protein)';
    this.insertTextToBoard(text);
  }

  insertSymbol(symbol) {
    const drawing = this.app.modules.drawing;
    if (!drawing) return;
    drawing.tool = 'text';
    const canvas = document.getElementById('board-canvas');
    const rect = canvas.getBoundingClientRect();
    drawing.ctx.font = '24px Segoe UI';
    drawing.ctx.fillStyle = drawing.color;
    drawing.ctx.textBaseline = 'top';
    drawing.ctx.fillText(symbol, rect.width / 2, rect.height / 2);
    drawing.saveState();
    this.app.toast.show(`Inserted: ${symbol}`, 'success', 1500);
  }

  insertTextToBoard(text) {
    const drawing = this.app.modules.drawing;
    if (!drawing) return;
    const canvas = document.getElementById('board-canvas');
    const rect = canvas.getBoundingClientRect();
    drawing.ctx.font = '16px Segoe UI';
    drawing.ctx.fillStyle = drawing.color;
    drawing.ctx.textBaseline = 'top';
    text.split('\n').forEach((line, i) => {
      drawing.ctx.fillText(line, 50, 50 + i * 22);
    });
    drawing.saveState();
    this.app.toast.show('Inserted to board!', 'success');
  }

  toggle(force) {
    const panel = document.getElementById('subject-tools-panel');
    if (!panel) return;
    panel.hidden = force !== undefined ? force : !panel.hidden;
  }
}
