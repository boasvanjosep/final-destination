/* ==========================================================================
   CYBER TERMINAL PRANK INTERFACE - APPLICATION LOGIC
   Pure Vanilla JavaScript (Visual Simulation Only - Zero Real Network Calls)
   ========================================================================== */

(function () {
  'use strict';

  const CONFIG = window.PRANK_CONFIG;
  const STAGES = CONFIG.stages;
  const VALID_COMMANDS = STAGES.map((s) => s.command);
  const EXTRA_COMMANDS = ['help', 'status', 'clear'];

  // DOM References
  const terminalScroll = document.getElementById('terminalScroll');
  const terminalLog = document.getElementById('terminalLog');
  const progressBarTrack = document.getElementById('progressBarTrack');
  const progressBarFill = document.getElementById('progressBarFill');
  const progressPercent = document.getElementById('progressPercent');
  const stageIndicator = document.getElementById('stageIndicator');

  const protocolTitle = document.getElementById('protocolTitle');
  const protocolVersion = document.getElementById('protocolVersion');

  const memoryGrid = document.getElementById('memoryGrid');
  const firewallGrid = document.getElementById('firewallGrid');
  const statCpu = document.getElementById('statCpu');
  const statMemory = document.getElementById('statMemory');
  const statNetwork = document.getElementById('statNetwork');
  const statSecurity = document.getElementById('statSecurity');
  const statEncryption = document.getElementById('statEncryption');

  const commandForm = document.getElementById('commandForm');
  const commandInput = document.getElementById('commandInput');
  const inputMirror = document.getElementById('inputMirror');
  const runBtn = document.getElementById('runBtn');
  const mainCloseBtn = document.getElementById('mainCloseBtn');

  const revealOverlay = document.getElementById('revealOverlay');
  const revealHeadline = document.getElementById('revealHeadline');
  const revealSubtext = document.getElementById('revealSubtext');
  const revealBanner = document.getElementById('revealBanner');
  const revealJokeBox = document.getElementById('revealJokeBox');
  const revealJokeText = document.getElementById('revealJokeText');
  const jokeBtn = document.getElementById('jokeBtn');
  const rebootBtn = document.getElementById('rebootBtn');

  // Application State
  const state = {
    currentStageIndex: 0,
    progress: 0,
    isBusy: true,
    isFrozen: false,
    isRevealed: false,
    history: [],
    historyCursor: -1,
    jokeIndex: 0,
    telemetryRange: {
      cpu: [22, 34],
      memory: [35, 45],
      network: '待機中',
      security: 'レベル5',
      encryption: '有効'
    },
    memoryCells: [],
    firewallCells: [],
    memoryTimer: null,
    telemetryTimer: null,
    firewallPulseTimer: null,
    sessionRunId: 0
  };

  // Reduced-motion helper
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function delay(ms, runId) {
    const actualMs = prefersReducedMotion() ? Math.min(ms, 45) : ms;
    return new Promise((resolve) => {
      window.setTimeout(() => {
        resolve(runId === undefined || runId === state.sessionRunId);
      }, actualMs);
    });
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomHexByte() {
    return randInt(0, 255).toString(16).padStart(2, '0');
  }

  /* ------------------------------------------------------------------------
     INITIALIZE STATIC CONFIG TEXT & DASHBOARD GRIDS
     ------------------------------------------------------------------------ */

  function applyConfigStrings() {
    protocolTitle.textContent = CONFIG.protocolTitle;
    protocolVersion.textContent = CONFIG.protocolVersion;

    const tagEl = document.querySelector('.reveal-tag');
    if (tagEl) tagEl.textContent = CONFIG.reveal.tag;
    revealHeadline.textContent = CONFIG.reveal.headline;
    revealSubtext.textContent = CONFIG.reveal.subtext;
    revealBanner.textContent = CONFIG.reveal.banner;
    jokeBtn.textContent = CONFIG.reveal.primaryButtonLabel;
    rebootBtn.textContent = CONFIG.reveal.rebootButtonLabel;
  }

  function buildMemoryGrid() {
    memoryGrid.innerHTML = '';
    state.memoryCells = [];
    // 11 cols x 10 rows = 110 bytes so every row fits cleanly without bottom clipping
    const totalBytes = 110;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < totalBytes; i += 1) {
      const cell = document.createElement('span');
      cell.className = 'hex-byte';
      cell.textContent = randomHexByte();
      state.memoryCells.push(cell);
      frag.appendChild(cell);
    }
    memoryGrid.appendChild(frag);
  }

  function buildFirewallGrid() {
    firewallGrid.innerHTML = '';
    state.firewallCells = [];
    // 5 columns x 3 rows = 15 security blocks matching reference screenshot
    const totalNodes = 15;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < totalNodes; i += 1) {
      const cell = document.createElement('div');
      cell.className = 'fw-cell';
      cell.dataset.state = 'locked';
      state.firewallCells.push(cell);
      frag.appendChild(cell);
    }
    firewallGrid.appendChild(frag);
    updateFirewallAria();
  }

  function updateFirewallAria() {
    const breached = state.firewallCells.filter((c) => c.dataset.state === 'breached').length;
    const scanning = state.firewallCells.filter((c) => c.dataset.state === 'scanning').length;
    const locked = state.firewallCells.length - breached - scanning;
    firewallGrid.setAttribute(
      'aria-label',
      `Firewall grid status: ${locked} locked, ${scanning} scanning, ${breached} bypassed`
    );
  }

  /* ------------------------------------------------------------------------
     LIVE DASHBOARD ANIMATION LOOPS
     ------------------------------------------------------------------------ */

  function startBackgroundLoops() {
    stopBackgroundLoops();

    const memInterval = prefersReducedMotion() ? 1400 : 180;
    state.memoryTimer = window.setInterval(() => {
      if (state.isFrozen) return;
      const burstCount = state.isBusy ? 18 : 6;
      for (let i = 0; i < burstCount; i += 1) {
        const idx = randInt(0, state.memoryCells.length - 1);
        const cell = state.memoryCells[idx];
        cell.textContent = randomHexByte();
        if (!prefersReducedMotion()) {
          cell.classList.add('flash');
          window.setTimeout(() => cell.classList.remove('flash'), 160);
        }
      }
    }, memInterval);

    state.telemetryTimer = window.setInterval(() => {
      if (state.isFrozen) return;
      const [cpuMin, cpuMax] = state.telemetryRange.cpu;
      const [memMin, memMax] = state.telemetryRange.memory;
      statCpu.textContent = `${randInt(cpuMin, cpuMax)}%`;
      statMemory.textContent = `${randInt(memMin, memMax)}%`;
    }, prefersReducedMotion() ? 1800 : 650);

    state.firewallPulseTimer = window.setInterval(() => {
      if (state.isFrozen || prefersReducedMotion()) return;
      const idx = randInt(0, state.firewallCells.length - 1);
      const cell = state.firewallCells[idx];
      cell.classList.add('pulse');
      window.setTimeout(() => cell.classList.remove('pulse'), 450);
    }, 520);
  }

  function stopBackgroundLoops() {
    if (state.memoryTimer) window.clearInterval(state.memoryTimer);
    if (state.telemetryTimer) window.clearInterval(state.telemetryTimer);
    if (state.firewallPulseTimer) window.clearInterval(state.firewallPulseTimer);
    state.memoryTimer = null;
    state.telemetryTimer = null;
    state.firewallPulseTimer = null;
  }

  function applyTelemetry(telemetry) {
    state.telemetryRange = { ...telemetry };
    statCpu.textContent = `${randInt(telemetry.cpu[0], telemetry.cpu[1])}%`;
    statMemory.textContent = `${randInt(telemetry.memory[0], telemetry.memory[1])}%`;
    statNetwork.textContent = telemetry.network;
    statSecurity.textContent = telemetry.security;
    statEncryption.textContent = telemetry.encryption;

    const highAlert = telemetry.security === 'レベル1' || telemetry.security === '解除済';
    statSecurity.classList.toggle('status-alert', highAlert);
  }

  async function animateFirewallStage(target, runId) {
    if (!target) return;
    const cells = state.firewallCells;

    if (target.mode === 'scan-start') {
      for (let i = 0; i < Math.min(target.count, cells.length); i += 1) {
        if (!(await delay(140, runId))) return;
        cells[i].classList.remove('breached');
        cells[i].classList.add('scanning');
        cells[i].dataset.state = 'scanning';
      }
      updateFirewallAria();
    } else if (target.mode === 'scan-sweep') {
      for (let i = 0; i < Math.min(target.count, cells.length); i += 1) {
        if (!(await delay(110, runId))) return;
        cells[i].classList.remove('breached');
        cells[i].classList.add('scanning');
        cells[i].dataset.state = 'scanning';
      }
      updateFirewallAria();
    } else if (target.mode === 'breach-all') {
      for (let i = 0; i < cells.length; i += 1) {
        if (cells[i].dataset.state === 'breached') continue;
        cells[i].classList.add('scanning');
        cells[i].dataset.state = 'scanning';
        if (!(await delay(75, runId))) return;
        cells[i].classList.remove('scanning');
        cells[i].classList.add('breached');
        cells[i].dataset.state = 'breached';
      }
      updateFirewallAria();
    }
  }

  /* ------------------------------------------------------------------------
     TERMINAL OUTPUT & PROGRESS RENDERING
     ------------------------------------------------------------------------ */

  function appendLog(text, type = 'normal') {
    const p = document.createElement('p');
    p.className = `log-line log-${type}`;
    p.textContent = text;
    terminalLog.appendChild(p);
    terminalScroll.scrollTop = terminalScroll.scrollHeight;
  }

  function setProgress(value) {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    state.progress = clamped;
    progressBarFill.style.width = `${clamped}%`;
    progressPercent.textContent = `${clamped}%`;
    progressBarTrack.setAttribute('aria-valuenow', String(clamped));
    terminalScroll.scrollTop = terminalScroll.scrollHeight;
  }

  function updateStageIndicator() {
    if (state.currentStageIndex >= STAGES.length) {
      stageIndicator.textContent = 'STAGE 5/5 // OVERRIDE COMPLETE';
      commandInput.placeholder = 'sequence complete...';
      return;
    }
    const nextCmd = STAGES[state.currentStageIndex].command;
    stageIndicator.textContent = `STAGE ${state.currentStageIndex}/${STAGES.length} // NEXT: ${nextCmd}`;
    commandInput.placeholder = `type '${nextCmd}' + Enter`;
  }

  function setInputEnabled(enabled) {
    state.isBusy = !enabled;
    commandInput.disabled = !enabled;
    runBtn.disabled = !enabled;
    if (enabled && !state.isRevealed) {
      commandInput.focus();
    }
  }

  function syncInputMirror() {
    inputMirror.textContent = commandInput.value;
  }

  /* ------------------------------------------------------------------------
     BOOT SEQUENCE & STAGE EXECUTION
     ------------------------------------------------------------------------ */

  async function runBootSequence() {
    const runId = state.sessionRunId;
    setInputEnabled(false);
    setProgress(0);
    updateStageIndicator();

    for (const item of CONFIG.bootSequence) {
      const ok = await delay(item.delay, runId);
      if (!ok) return;
      appendLog(item.text, item.type);
    }

    setInputEnabled(true);
  }

  async function executeStage(stageIndex) {
    const runId = state.sessionRunId;
    const stage = STAGES[stageIndex];
    setInputEnabled(false);

    applyTelemetry(stage.telemetry);

    // Kick off firewall animation concurrently with terminal logs
    const fwPromise = animateFirewallStage(stage.firewallTarget, runId);

    const startProgress = state.progress;
    const endProgress = stage.targetProgress;
    const totalLogs = stage.logs.length;

    for (let i = 0; i < totalLogs; i += 1) {
      const entry = stage.logs[i];
      const ok = await delay(entry.delay, runId);
      if (!ok) return;

      appendLog(entry.text, entry.type);

      // Hold final 100% jump for the dramatic reveal transition on stage 5
      const fraction = (i + 1) / totalLogs;
      let stepProgress = startProgress + (endProgress - startProgress) * fraction;
      if (stageIndex === STAGES.length - 1 && i === totalLogs - 1) {
        stepProgress = 99;
      }
      setProgress(stepProgress);
    }

    await fwPromise;
    if (runId !== state.sessionRunId) return;

    state.currentStageIndex = stageIndex + 1;
    updateStageIndicator();

    if (state.currentStageIndex >= STAGES.length) {
      await triggerPrankReveal(runId);
    } else {
      setProgress(endProgress);
      setInputEnabled(true);
    }
  }

  /* ------------------------------------------------------------------------
     CINEMATIC FREEZE -> GLITCH -> 100% -> PRANK REVEAL
     ------------------------------------------------------------------------ */

  async function triggerPrankReveal(runId) {
    // 1. Freeze terminal abruptly
    state.isFrozen = true;
    document.body.classList.add('is-frozen');
    appendLog('[+] Extraction complete. Verifying payload integrity...', 'success');

    if (!(await delay(550, runId))) return;

    // 2. Brief dramatic screen glitch
    document.body.classList.add('is-glitching');
    if (!(await delay(420, runId))) return;

    // 3. Progress hits 100%
    setProgress(100);
    statCpu.textContent = '100%';
    statMemory.textContent = '99%';
    statNetwork.textContent = '完了';

    if (!(await delay(650, runId))) return;

    // 4. End glitch and reveal the prank modal
    document.body.classList.remove('is-glitching');
    state.isRevealed = true;
    state.jokeIndex = 0;
    revealJokeBox.hidden = true;
    revealJokeText.textContent = '';
    jokeBtn.textContent = CONFIG.reveal.primaryButtonLabel;

    revealOverlay.hidden = false;
    revealOverlay.setAttribute('aria-hidden', 'false');

    // Trigger CSS transition on next animation frame
    window.requestAnimationFrame(() => {
      revealOverlay.classList.add('visible');
      jokeBtn.focus();
    });
  }

  /* ------------------------------------------------------------------------
     COMMAND PARSER & HANDLERS
     ------------------------------------------------------------------------ */

  function handleCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    state.history.push(trimmed);
    state.historyCursor = state.history.length;

    appendLog(`> ${trimmed}`, 'cmd');

    if (cmd === 'help') {
      appendLog('[i] Available simulation commands (run in order):', 'muted');
      STAGES.forEach((s, idx) => {
        const marker = idx < state.currentStageIndex
          ? '[DONE]'
          : idx === state.currentStageIndex
            ? '[NEXT]'
            : '[LOCK]';
        appendLog(`    ${marker} ${s.command.padEnd(10, ' ')} - ${s.jaLabel}`, idx === state.currentStageIndex ? 'success' : 'normal');
      });
      appendLog("[i] Utility commands: help, status, clear", 'muted');
      return;
    }

    if (cmd === 'status') {
      const nextName = state.currentStageIndex < STAGES.length
        ? STAGES[state.currentStageIndex].command
        : 'none (complete)';
      appendLog(`[i] Progress: ${state.progress}% | Completed stages: ${state.currentStageIndex}/${STAGES.length} | Next: ${nextName}`, 'muted');
      return;
    }

    if (cmd === 'clear') {
      terminalLog.innerHTML = '';
      const nextName = state.currentStageIndex < STAGES.length
        ? STAGES[state.currentStageIndex].command
        : 'completed';
      appendLog(`[i] Terminal buffer cleared. Current progress: ${state.progress}% (next: '${nextName}').`, 'muted');
      return;
    }

    const stageIdx = VALID_COMMANDS.indexOf(cmd);
    if (stageIdx === -1) {
      const nextCmd = state.currentStageIndex < STAGES.length
        ? STAGES[state.currentStageIndex].command
        : 'none';
      appendLog(`[!] Error: Unknown command '${trimmed}'.`, 'error');
      appendLog(`[i] Valid commands: ${VALID_COMMANDS.join(', ')} (try '${nextCmd}' or 'help').`, 'muted');
      return;
    }

    if (stageIdx < state.currentStageIndex) {
      const nextCmd = STAGES[state.currentStageIndex].command;
      appendLog(`[i] Stage '${cmd}' already completed. Run '${nextCmd}' to continue.`, 'warn');
      return;
    }

    if (stageIdx > state.currentStageIndex) {
      const requiredCmd = STAGES[state.currentStageIndex].command;
      appendLog(`[!] Sequence violation: '${cmd}' is locked until '${requiredCmd}' completes.`, 'warn');
      appendLog(`[i] Enter '${requiredCmd}' to advance the sequence.`, 'muted');
      return;
    }

    // Valid next command!
    executeStage(stageIdx);
  }

  /* ------------------------------------------------------------------------
     RESET / REBOOT TERMINAL
     ------------------------------------------------------------------------ */

  function rebootTerminal() {
    state.sessionRunId += 1;
    state.currentStageIndex = 0;
    state.progress = 0;
    state.isFrozen = false;
    state.isRevealed = false;
    state.jokeIndex = 0;

    document.body.classList.remove('is-frozen', 'is-glitching');
    revealOverlay.classList.remove('visible');
    revealOverlay.setAttribute('aria-hidden', 'true');
    revealOverlay.hidden = true;
    revealJokeBox.hidden = true;

    terminalLog.innerHTML = '';
    commandInput.value = '';
    syncInputMirror();

    applyTelemetry({
      cpu: [22, 34],
      memory: [35, 45],
      network: '待機中',
      security: 'レベル5',
      encryption: '有効'
    });

    buildMemoryGrid();
    buildFirewallGrid();
    startBackgroundLoops();
    runBootSequence();
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS
     ------------------------------------------------------------------------ */

  commandForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.isBusy || state.isRevealed) return;
    const value = commandInput.value;
    commandInput.value = '';
    syncInputMirror();
    handleCommand(value);
  });

  commandInput.addEventListener('input', syncInputMirror);

  commandInput.addEventListener('keydown', (e) => {
    if (state.isBusy || state.isRevealed) return;

    // History navigation (Up / Down)
    if (e.key === 'ArrowUp') {
      if (state.history.length === 0) return;
      e.preventDefault();
      state.historyCursor = Math.max(0, state.historyCursor - 1);
      commandInput.value = state.history[state.historyCursor] || '';
      syncInputMirror();
    } else if (e.key === 'ArrowDown') {
      if (state.history.length === 0) return;
      e.preventDefault();
      state.historyCursor = Math.min(state.history.length, state.historyCursor + 1);
      commandInput.value = state.history[state.historyCursor] || '';
      syncInputMirror();
    } else if (e.key === 'Tab') {
      // Tab autocomplete for current next command or matching command
      e.preventDefault();
      const val = commandInput.value.trim().toLowerCase();
      const pool = [...VALID_COMMANDS, ...EXTRA_COMMANDS];
      if (!val && state.currentStageIndex < STAGES.length) {
        commandInput.value = STAGES[state.currentStageIndex].command;
      } else {
        const match = pool.find((c) => c.startsWith(val));
        if (match) commandInput.value = match;
      }
      syncInputMirror();
    }
  });

  // Clicking the command bar focuses input
  commandForm.addEventListener('click', () => {
    if (!state.isBusy && !state.isRevealed) {
      commandInput.focus();
    }
  });

  // Playful close button feedback
  mainCloseBtn.addEventListener('click', () => {
    if (state.isBusy || state.isRevealed) return;
    appendLog('[!] Termination denied: simulated session cannot be closed until sequence completes.', 'warn');
  });

  // Prank reveal playful follow-up button
  jokeBtn.addEventListener('click', () => {
    const jokes = CONFIG.reveal.humorousMessages;
    if (!jokes || jokes.length === 0) return;

    revealJokeBox.hidden = false;
    revealJokeText.textContent = jokes[state.jokeIndex % jokes.length];
    state.jokeIndex += 1;
    jokeBtn.textContent = CONFIG.reveal.nextJokeButtonLabel;
  });

  // Reboot terminal button
  rebootBtn.addEventListener('click', rebootTerminal);

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */

  applyConfigStrings();
  buildMemoryGrid();
  buildFirewallGrid();
  syncInputMirror();
  startBackgroundLoops();
  runBootSequence();
})();
