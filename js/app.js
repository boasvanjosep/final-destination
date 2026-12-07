/* ==========================================================================
   CYBER TERMINAL AUTO-HIJACK PRANK - APPLICATION LOGIC
   Pure Vanilla JavaScript (Visual Simulation + Auto-Redirect to Destination)
   ========================================================================== */

(function () {
  'use strict';

  const CONFIG = window.PRANK_CONFIG;
  const STAGES = CONFIG.stages;
  const TIMING = CONFIG.timing;

  // Allow ?noredirect=1 for preview/testing without immediately navigating away
  const urlParams = new URLSearchParams(window.location.search);
  const suppressAutoRedirect = urlParams.get('noredirect') === '1';

  // DOM References
  const terminalScroll = document.getElementById('terminalScroll');
  const terminalLog = document.getElementById('terminalLog');
  const progressBarTrack = document.getElementById('progressBarTrack');
  const progressBarFill = document.getElementById('progressBarFill');
  const progressPercent = document.getElementById('progressPercent');
  const stageIndicator = document.getElementById('stageIndicator');
  const hijackBadge = document.getElementById('hijackBadge');
  const lockTag = document.getElementById('lockTag');

  const protocolTitle = document.getElementById('protocolTitle');
  const protocolVersion = document.getElementById('protocolVersion');

  const memoryGrid = document.getElementById('memoryGrid');
  const firewallGrid = document.getElementById('firewallGrid');
  const statCpu = document.getElementById('statCpu');
  const statMemory = document.getElementById('statMemory');
  const statNetwork = document.getElementById('statNetwork');
  const statSecurity = document.getElementById('statSecurity');
  const statEncryption = document.getElementById('statEncryption');

  const autoTypedText = document.getElementById('autoTypedText');
  const autoBadge = document.getElementById('autoBadge');
  const mainCloseBtn = document.getElementById('mainCloseBtn');

  const revealOverlay = document.getElementById('revealOverlay');
  const revealTag = document.getElementById('revealTag');
  const revealHeadline = document.getElementById('revealHeadline');
  const revealSubtext = document.getElementById('revealSubtext');
  const revealBanner = document.getElementById('revealBanner');
  const redirectStatus = document.getElementById('redirectStatus');
  const openDestinationBtn = document.getElementById('openDestinationBtn');
  const replayBtn = document.getElementById('replayBtn');

  // Application State
  const state = {
    progress: 0,
    isFrozen: false,
    isRevealed: false,
    telemetryRange: {
      cpu: [32, 44],
      memory: [42, 52],
      network: '接続中...',
      security: 'レベル5',
      encryption: '有効'
    },
    memoryCells: [],
    lastFlashedCells: [],
    firewallCells: [],
    memoryTimer: null,
    telemetryTimer: null,
    firewallPulseTimer: null,
    redirectTimer: null,
    countdownTimer: null,
    sessionRunId: 0
  };

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function delay(ms, runId) {
    const actualMs = prefersReducedMotion() ? Math.min(ms, 60) : ms;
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

    revealTag.textContent = CONFIG.reveal.tag;
    revealHeadline.textContent = CONFIG.reveal.headline;
    revealSubtext.textContent = CONFIG.reveal.subtext;
    revealBanner.textContent = CONFIG.reveal.banner;
    openDestinationBtn.textContent = CONFIG.reveal.fallbackButtonLabel;
    openDestinationBtn.href = CONFIG.destinationUrl;
    replayBtn.textContent = CONFIG.reveal.replayButtonLabel;
  }

  function buildMemoryGrid() {
    memoryGrid.innerHTML = '';
    state.memoryCells = [];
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

  function highlightGuideStage(command, status) {
    const item = document.querySelector(`[data-stage-item="${command}"]`);
    if (!item) return;
    item.classList.remove('stage-active', 'stage-done');
    if (status === 'active') item.classList.add('stage-active');
    if (status === 'done') item.classList.add('stage-done');
  }

  function resetGuideStages() {
    document.querySelectorAll('[data-stage-item]').forEach((el) => {
      el.classList.remove('stage-active', 'stage-done');
    });
  }

  /* ------------------------------------------------------------------------
     LIVE DASHBOARD ANIMATION LOOPS
     ------------------------------------------------------------------------ */

  function startBackgroundLoops() {
    stopBackgroundLoops();

    const memInterval = prefersReducedMotion() ? 1000 : 140;
    state.memoryTimer = window.setInterval(() => {
      if (state.isFrozen) return;
      for (const prev of state.lastFlashedCells) {
        prev.classList.remove('flash');
      }
      state.lastFlashedCells = [];
      for (let i = 0; i < 10; i += 1) {
        const idx = randInt(0, state.memoryCells.length - 1);
        const cell = state.memoryCells[idx];
        cell.textContent = randomHexByte();
        if (!prefersReducedMotion()) {
          cell.classList.add('flash');
          state.lastFlashedCells.push(cell);
        }
      }
    }, memInterval);

    state.telemetryTimer = window.setInterval(() => {
      if (state.isFrozen) return;
      const [cpuMin, cpuMax] = state.telemetryRange.cpu;
      const [memMin, memMax] = state.telemetryRange.memory;
      statCpu.textContent = `${randInt(cpuMin, cpuMax)}%`;
      statMemory.textContent = `${randInt(memMin, memMax)}%`;
    }, prefersReducedMotion() ? 1000 : 320);

    state.firewallPulseTimer = window.setInterval(() => {
      if (state.isFrozen || prefersReducedMotion()) return;
      const idx = randInt(0, state.firewallCells.length - 1);
      const cell = state.firewallCells[idx];
      cell.classList.add('pulse');
      window.setTimeout(() => cell.classList.remove('pulse'), 280);
    }, 340);
  }

  function stopBackgroundLoops() {
    if (state.memoryTimer) window.clearInterval(state.memoryTimer);
    if (state.telemetryTimer) window.clearInterval(state.telemetryTimer);
    if (state.firewallPulseTimer) window.clearInterval(state.firewallPulseTimer);
    state.memoryTimer = null;
    state.telemetryTimer = null;
    state.firewallPulseTimer = null;
  }

  function clearRedirectTimers() {
    if (state.redirectTimer) window.clearTimeout(state.redirectTimer);
    if (state.countdownTimer) window.clearInterval(state.countdownTimer);
    state.redirectTimer = null;
    state.countdownTimer = null;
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

    if (target.mode === 'scan-start' || target.mode === 'scan-sweep') {
      const limit = Math.min(target.count, cells.length);
      for (let i = 0; i < limit; i += 1) {
        if (cells[i].dataset.state === 'scanning' || cells[i].dataset.state === 'breached') continue;
        cells[i].classList.add('scanning');
        cells[i].dataset.state = 'scanning';
      }
      updateFirewallAria();
    } else if (target.mode === 'breach-all') {
      // Sweep 3 rows of 5 nodes rapidly (~135ms total)
      for (let row = 0; row < 3; row += 1) {
        if (row > 0 && !(await delay(50, runId))) return;
        for (let col = 0; col < 5; col += 1) {
          const cell = cells[row * 5 + col];
          if (!cell || cell.dataset.state === 'breached') continue;
          cell.classList.remove('scanning');
          cell.classList.add('breached');
          cell.dataset.state = 'breached';
        }
      }
      updateFirewallAria();
    }
  }

  /* ------------------------------------------------------------------------
     TERMINAL LOGS, AUTO-TYPING & PROGRESS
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

  async function autoTypeCommand(command, runId) {
    autoTypedText.textContent = '';
    for (let i = 0; i < command.length; i += 1) {
      if (!(await delay(TIMING.charTypeMs, runId))) return false;
      autoTypedText.textContent += command[i];
    }
    if (!(await delay(TIMING.postEnterMs, runId))) return false;
    appendLog(`> ${command}`, 'cmd');
    autoTypedText.textContent = '';
    return true;
  }

  /* ------------------------------------------------------------------------
     MAIN AUTO-HIJACK SEQUENCE (~3.4s BEFORE REVEAL + ~1.45s BEFORE REDIRECT)
     ------------------------------------------------------------------------ */

  async function runAutoHijackSequence() {
    const runId = state.sessionRunId;
    setProgress(0);
    stageIndicator.textContent = 'REMOTE HIJACK // INITIALIZING';
    hijackBadge.textContent = '[!] REMOTE OVERRIDE ACTIVE';
    lockTag.textContent = 'INPUT LOCKED';
    autoBadge.textContent = 'AUTO-EXEC';

    if (!(await delay(TIMING.initialPauseMs, runId))) return;

    // Brief takeover warning lines
    for (const item of CONFIG.bootSequence) {
      if (!(await delay(item.delay, runId))) return;
      appendLog(item.text, item.type);
    }

    // Run all 5 commands automatically
    for (let stageIdx = 0; stageIdx < STAGES.length; stageIdx += 1) {
      const stage = STAGES[stageIdx];
      stageIndicator.textContent = `REMOTE HIJACK // STAGE ${stageIdx + 1}/${STAGES.length}: ${stage.command}`;
      highlightGuideStage(stage.command, 'active');

      const typedOk = await autoTypeCommand(stage.command, runId);
      if (!typedOk) return;

      applyTelemetry(stage.telemetry);
      const fwPromise = animateFirewallStage(stage.firewallTarget, runId);

      const startProgress = state.progress;
      const endProgress = stage.targetProgress;
      const totalLogs = stage.logs.length;

      for (let i = 0; i < totalLogs; i += 1) {
        const entry = stage.logs[i];
        if (!(await delay(entry.delay, runId))) return;
        appendLog(entry.text, entry.type);

        const fraction = (i + 1) / totalLogs;
        let nextProgress = startProgress + (endProgress - startProgress) * fraction;
        if (stageIdx === STAGES.length - 1 && i === totalLogs - 1) {
          nextProgress = 99;
        }
        setProgress(nextProgress);
      }

      await fwPromise;
      if (runId !== state.sessionRunId) return;
      highlightGuideStage(stage.command, 'done');
    }

    await triggerRevealAndRedirect(runId);
  }

  /* ------------------------------------------------------------------------
     FREEZE -> GLITCH -> 100% -> PUNCHLINE REVEAL -> AUTO-REDIRECT TO SHEETS
     ------------------------------------------------------------------------ */

  async function triggerRevealAndRedirect(runId) {
    // 1. Abrupt freeze
    state.isFrozen = true;
    document.body.classList.add('is-frozen');
    stageIndicator.textContent = 'OVERRIDE 100% // LAUNCHING PAYLOAD';
    autoBadge.textContent = 'OVERRIDDEN';

    if (!(await delay(TIMING.freezeMs, runId))) return;

    // 2. Dramatic screen glitch
    document.body.classList.add('is-glitching');
    if (!(await delay(Math.round(TIMING.glitchMs * 0.45), runId))) return;

    // 3. Snap progress to 100%
    setProgress(100);
    statCpu.textContent = '100%';
    statMemory.textContent = '99%';
    statNetwork.textContent = '完了';

    if (!(await delay(Math.round(TIMING.glitchMs * 0.55), runId))) return;

    // 4. Show punchline reveal modal
    document.body.classList.remove('is-glitching');
    state.isRevealed = true;
    revealOverlay.hidden = false;
    revealOverlay.setAttribute('aria-hidden', 'false');

    window.requestAnimationFrame(() => {
      revealOverlay.classList.add('visible');
      openDestinationBtn.focus();
    });

    // 5. Schedule automatic redirect to Google Sheets (with visible countdown & fallback link)
    if (!CONFIG.autoRedirect || suppressAutoRedirect) {
      redirectStatus.textContent = 'Mode pratinjau aktif. Klik tombol di bawah untuk membuka Google Sheets.';
      return;
    }

    const redirectMs = TIMING.redirectDelayMs;
    const deadline = Date.now() + redirectMs;

    const renderCountdown = () => {
      const remainingMs = Math.max(0, deadline - Date.now());
      if (remainingMs <= 100) {
        redirectStatus.textContent = CONFIG.reveal.redirectingNowText;
      } else {
        const seconds = (remainingMs / 1000).toFixed(1);
        redirectStatus.textContent = `${CONFIG.reveal.redirectingPrefix} ${seconds}s...`;
      }
    };

    renderCountdown();
    state.countdownTimer = window.setInterval(renderCountdown, 100);

    state.redirectTimer = window.setTimeout(() => {
      if (runId !== state.sessionRunId) return;
      clearRedirectTimers();
      redirectStatus.textContent = CONFIG.reveal.redirectingNowText;
      window.location.assign(CONFIG.destinationUrl);
    }, redirectMs);
  }

  /* ------------------------------------------------------------------------
     REPLAY PRANK SEQUENCE
     ------------------------------------------------------------------------ */

  function replayPrank() {
    state.sessionRunId += 1;
    clearRedirectTimers();

    state.progress = 0;
    state.isFrozen = false;
    state.isRevealed = false;

    document.body.classList.remove('is-frozen', 'is-glitching');
    revealOverlay.classList.remove('visible');
    revealOverlay.setAttribute('aria-hidden', 'true');
    revealOverlay.hidden = true;

    terminalLog.innerHTML = '';
    autoTypedText.textContent = '';
    resetGuideStages();

    applyTelemetry({
      cpu: [32, 44],
      memory: [42, 52],
      network: '接続中...',
      security: 'レベル5',
      encryption: '有効'
    });

    buildMemoryGrid();
    buildFirewallGrid();
    startBackgroundLoops();
    runAutoHijackSequence();
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS
     ------------------------------------------------------------------------ */

  // Playful locked-close feedback if victim tries to click X during hijack
  mainCloseBtn.addEventListener('click', () => {
    if (state.isRevealed) return;
    appendLog('[!] Access denied: remote hijack lock active!', 'error');
  });

  // Clicking the replay button cancels pending redirect and restarts
  replayBtn.addEventListener('click', replayPrank);

  // Stop timer if user clicks the fallback link immediately
  openDestinationBtn.addEventListener('click', () => {
    clearRedirectTimers();
  });

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */

  applyConfigStrings();
  buildMemoryGrid();
  buildFirewallGrid();
  startBackgroundLoops();
  runAutoHijackSequence();
})();
