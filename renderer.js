const MODES = {
  WORK: { label: '专注中', cls: 'work', minutes: 25, icon: '🍅' },
  SHORT_BREAK: { label: '短休息', cls: 'short-break', minutes: 5, icon: '☕' },
  LONG_BREAK: { label: '长休息', cls: 'long-break', minutes: 15, icon: '🌿' }
};

const CIRCUMFERENCE = 565.49;

let currentMode = 'WORK';
let sessionCount = 1;
let remainingSeconds = MODES.WORK.minutes * 60;
let totalSeconds = remainingSeconds;
let running = false;

// DOM elements
const modeLabel = document.getElementById('modeLabel');
const timerText = document.getElementById('timerText');
const ringProgress = document.getElementById('ringProgress');
const sessionInfo = document.getElementById('sessionInfo');
const btnStart = document.getElementById('btnStart');
const btnReset = document.getElementById('btnReset');
const btnSkip = document.getElementById('btnSkip');
const soundCheckbox = document.getElementById('soundCheckbox');

const popupOverlay = document.getElementById('popupOverlay');
const popupIcon = document.getElementById('popupIcon');
const popupTitle = document.getElementById('popupTitle');
const popupMsg = document.getElementById('popupMsg');
const popupBtn = document.getElementById('popupBtn');

// Web Worker
const worker = new Worker('timer-worker.js');
worker.onmessage = () => {
  if (!running) return;
  remainingSeconds--;
  updateDisplay();
  if (remainingSeconds <= 0) {
    onTimerEnd();
  }
};

function updateDisplay() {
  const min = Math.floor(remainingSeconds / 60);
  const sec = remainingSeconds % 60;
  timerText.textContent = String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');

  const fraction = remainingSeconds / totalSeconds;
  ringProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - fraction);
}

function setMode(mode) {
  currentMode = mode;
  const cfg = MODES[mode];
  modeLabel.textContent = cfg.label;
  modeLabel.className = 'mode-indicator ' + cfg.cls;
  ringProgress.className = 'ring-progress ' + cfg.cls;
  remainingSeconds = cfg.minutes * 60;
  totalSeconds = remainingSeconds;
  updateDisplay();
}

function onTimerEnd() {
  stopTimer();

  const endedMode = currentMode;
  const endedCfg = MODES[endedMode];

  if (endedMode === 'WORK') {
    sessionCount++;
    const nextMode = (sessionCount % 5 === 0) ? 'LONG_BREAK' : 'SHORT_BREAK';
    setMode(nextMode);
  } else {
    setMode('WORK');
  }

  // Play sound if enabled
  if (soundCheckbox.checked) {
    playChime();
  }

  // Show popup
  const nextCfg = MODES[currentMode];
  popupIcon.textContent = endedCfg.icon;
  popupTitle.textContent = endedCfg.label + '结束';
  popupMsg.textContent = '接下来：' + nextCfg.label;
  popupOverlay.classList.add('show');

  // System notification
  if (Notification.permission === 'granted') {
    new Notification('番茄钟', { body: endedCfg.label + '结束，该' + nextCfg.label + '了' });
  }

  sessionInfo.textContent = '第 ' + sessionCount + ' 轮';
  btnStart.textContent = '开始';
}

function startTimer() {
  running = true;
  worker.postMessage('start');
  btnStart.textContent = '暂停';
  btnStart.classList.add('pause');
}

function stopTimer() {
  running = false;
  worker.postMessage('stop');
  btnStart.textContent = '开始';
  btnStart.classList.remove('pause');
}

function resetTimer() {
  stopTimer();
  remainingSeconds = MODES[currentMode].minutes * 60;
  totalSeconds = remainingSeconds;
  updateDisplay();
}

function skipMode() {
  stopTimer();
  onTimerEnd();
}

function playChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + i * 0.15);
    osc.stop(ctx.currentTime + i * 0.15 + 0.3);
  });
}

// Popup dismiss
popupBtn.addEventListener('click', () => {
  popupOverlay.classList.remove('show');
});

// Event listeners
btnStart.addEventListener('click', () => {
  if (running) {
    stopTimer();
  } else {
    startTimer();
  }
});

btnReset.addEventListener('click', resetTimer);
btnSkip.addEventListener('click', skipMode);

// Request notification permission
if (Notification.permission === 'default') {
  Notification.requestPermission();
}

// Init display
setMode('WORK');
sessionInfo.textContent = '第 1 轮';
