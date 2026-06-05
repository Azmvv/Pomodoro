const timeEl = document.getElementById("time");
const statusEl = document.getElementById("status");
const countEl = document.getElementById("count");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const resetBtn = document.getElementById("reset");
const progressEl = document.querySelector(".timer__progress");
const timerEl = document.querySelector(".timer");
const modeBtns = document.querySelectorAll(".mode");

const CIRCUMFERENCE = 2 * Math.PI * 100;
progressEl.style.strokeDasharray = CIRCUMFERENCE;

let totalSeconds = 25 * 60; 
let remaining = totalSeconds; 
let intervalId = null;
let isRunning = false;
let completedSessions = 0;

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateDisplay() {
  timeEl.textContent = formatTime(remaining);
  document.title = `${formatTime(remaining)} · Fokus Taymeri`;

  const progress = remaining / totalSeconds;
  progressEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
}

function setStatus(text) {
  statusEl.textContent = text;
}

function tick() {
  if (remaining > 0) {
    remaining--;
    updateDisplay();
  }
  if (remaining === 0) {
    finishSession();
  }
}

function startTimer() {
  if (isRunning || remaining === 0) return;
  isRunning = true;
  intervalId = setInterval(tick, 1000);
  setStatus("İşləyir");
  startBtn.disabled = true;
  stopBtn.disabled = false;
  timerEl.classList.remove("timer--done");
}

function stopTimer() {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(intervalId);
  setStatus("Dayandırıldı");
  startBtn.disabled = false;
  stopBtn.disabled = true;
}

function resetTimer() {
  clearInterval(intervalId);
  isRunning = false;
  remaining = totalSeconds;
  updateDisplay();
  setStatus("Hazırdır");
  startBtn.disabled = false;
  stopBtn.disabled = true;
  timerEl.classList.remove("timer--done");
}

function finishSession() {
  clearInterval(intervalId);
  isRunning = false;
  startBtn.disabled = false;
  stopBtn.disabled = true;
  setStatus("Vaxt bitdi!");
  timerEl.classList.add("timer--done");

  if (totalSeconds === 25 * 60) {
    completedSessions++;
    countEl.textContent = completedSessions;
  }

  notify();
}

function notify() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (e) {
  }
}

function selectMode(btn) {
  modeBtns.forEach((b) => {
    b.classList.remove("mode--active");
    b.setAttribute("aria-selected", "false");
  });
  btn.classList.add("mode--active");
  btn.setAttribute("aria-selected", "true");

  const minutes = parseInt(btn.dataset.minutes, 10);
  totalSeconds = minutes * 60;
  resetTimer();
}

startBtn.addEventListener("click", startTimer);
stopBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", resetTimer);
modeBtns.forEach((btn) => btn.addEventListener("click", () => selectMode(btn)));

updateDisplay();
