/* ===================================================================
   USTAWIENIA
   =================================================================== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hourHand = document.getElementById("hourHand");
const minHand = document.getElementById("minHand");
const secHand = document.getElementById("secHand");
const timeEl = document.getElementById("time");
const labelEl = document.getElementById("label");
const dateEl = document.getElementById("dateNum");
const presets = document.querySelectorAll(".preset");

let tickTimer = null;
let hovering = false;

/* ===================================================================
   TARCZA: ustawianie wskazówek
   =================================================================== */
function setHands(hours, minutes, seconds, animated) {
  const h = (hours % 12) + minutes / 60;
  const m = minutes + seconds / 60;
  const s = seconds;

  hourHand.style.transition = animated ? "" : "none";
  minHand.style.transition = animated ? "" : "none";

  hourHand.style.transform = `rotate(${h * 30}deg)`;
  minHand.style.transform = `rotate(${m * 6}deg)`;
  secHand.style.transform = `rotate(${s * 6}deg)`;
}

function pad(n) {
  return n.toString().padStart(2, "0");
}

function renderLiveTick() {
  if (hovering) return;
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();

  secHand.classList.remove("paused");
  setHands(h, m, s, true);
  timeEl.textContent = `${pad(h)}:${pad(m)}`;
  labelEl.textContent = "CZAS RZECZYWISTY";
  if (dateEl) dateEl.textContent = pad(now.getDate());
}

function startLiveTick() {
  renderLiveTick();
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = setInterval(renderLiveTick, 1000);
}

function tuneTo(preset) {
  hovering = true;
  const [hh, mm] = preset.dataset.time.split(":").map(Number);
  const label = preset.querySelector(".preset__label").textContent;

  secHand.classList.add("paused");
  setHands(hh, mm, 0, true);

  timeEl.textContent = `${pad(hh)}:${pad(mm)}`;
  labelEl.textContent = label.toUpperCase();
}

function resetDial() {
  hovering = false;
  renderLiveTick();
}

presets.forEach((preset) => {
  preset.addEventListener("mouseenter", () => tuneTo(preset));
  preset.addEventListener("focus", () => tuneTo(preset));
  preset.addEventListener("mouseleave", resetDial);
  preset.addEventListener("blur", resetDial);
});

startLiveTick();

/* ===================================================================
   ROK W STOPCE
   =================================================================== */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ===================================================================
   SUBTELNA FAKTURA SZCZOTKOWANEGO METALU (canvas)
   pomijana całkowicie, jeśli użytkownik woli mniej ruchu na ekranie
   =================================================================== */
if (!reduceMotion) {
  const canvas = document.getElementById("grain");
  const ctx = canvas.getContext("2d");
  let width, height, imageData;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    imageData = ctx.createImageData(width, height);
  }
  resize();
  window.addEventListener("resize", resize);

  function drawGrain() {
    const buffer = imageData.data;
    for (let i = 0; i < buffer.length; i += 4) {
      const shade = 140 + Math.random() * 115;
      buffer[i] = shade;
      buffer[i + 1] = shade * 0.92;
      buffer[i + 2] = shade * 0.72;
      buffer[i + 3] = 14;
    }
    ctx.putImageData(imageData, 0, 0);
    requestAnimationFrame(drawGrain);
  }
  drawGrain();
} else {
  const canvas = document.getElementById("grain");
  if (canvas) canvas.remove();
}
