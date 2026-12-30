const THEMES = {
  light: "Jasny",
  dark: "Ciemny",
  radiation: "Promieniowanie",
};

const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");
const menu = document.querySelector("#theme-menu");
const label = document.querySelector(".theme-toggle__label");
const canvas = document.querySelector("#starfield");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

let stars = [];
let shooting = null;
let frame = 0;
let running = false;

function currentTheme() {
  const theme = root.dataset.theme;
  return theme === "dark" || theme === "radiation" ? theme : "light";
}

function setMenu(open) {
  if (!toggle || !menu) return;
  toggle.setAttribute("aria-expanded", String(open));
  menu.hidden = !open;
}

function applyTheme(theme) {
  const next = THEMES[theme] ? theme : "light";
  if (next === "light") delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    localStorage.setItem("mrelich-theme", next);
  } catch {}
  if (label) label.textContent = THEMES[next];
  if (toggle) toggle.setAttribute("aria-label", `Zmień motyw. Teraz: ${THEMES[next]}`);
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === next));
  });
  syncStars();
}

function resizeCanvas() {
  if (!canvas) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: Math.round((window.innerWidth * window.innerHeight) / 7000) }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.7 + 0.45,
    a: Math.random() * 0.45 + 0.5,
    twinkle: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.22 + 0.05,
    hue: Math.random() > 0.78 ? (Math.random() > 0.5 ? "#ffd166" : "#ff4fd8") : "#e7f0ff",
  }));
}

function drawStars(time) {
  if (!canvas || !running) return;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (const star of stars) {
    const pulse = reduceMotion.matches ? 1 : 0.55 + Math.sin(time / 700 + star.twinkle) * 0.45;
    if (!reduceMotion.matches) {
      star.y += star.speed;
      if (star.y > window.innerHeight + 4) {
        star.y = -4;
        star.x = Math.random() * window.innerWidth;
      }
    }
    context.globalAlpha = star.a * pulse;
    context.fillStyle = star.hue;
    context.beginPath();
    context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    context.fill();
  }
  if (!reduceMotion.matches) {
    if (!shooting && Math.random() < 0.012) {
      shooting = {
        x: Math.random() * window.innerWidth * 0.7,
        y: Math.random() * window.innerHeight * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 2.4 + Math.random() * 1.6,
        life: 1,
      };
    }
    if (shooting) {
      context.globalAlpha = Math.max(shooting.life, 0);
      context.strokeStyle = "#f4f7ff";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(shooting.x, shooting.y);
      context.lineTo(shooting.x - shooting.vx * 8, shooting.y - shooting.vy * 8);
      context.stroke();
      shooting.x += shooting.vx;
      shooting.y += shooting.vy;
      shooting.life -= 0.02;
      if (shooting.life <= 0) shooting = null;
    }
  }
  context.globalAlpha = 1;
  if (!reduceMotion.matches) frame = requestAnimationFrame(drawStars);
}

function stopStars() {
  running = false;
  cancelAnimationFrame(frame);
  shooting = null;
  if (!canvas) return;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function syncStars() {
  if (!canvas) return;
  if (currentTheme() !== "radiation" || document.hidden) {
    stopStars();
    return;
  }
  resizeCanvas();
  running = true;
  cancelAnimationFrame(frame);
  drawStars(0);
}

if (toggle && menu) {
  applyTheme(currentTheme());
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenu(menu.hidden);
  });
  menu.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-theme-choice]");
    if (!choice) return;
    applyTheme(choice.dataset.themeChoice);
    setMenu(false);
    toggle.focus();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".theme-switch")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (running) resizeCanvas();
  });
  document.addEventListener("visibilitychange", syncStars);
  reduceMotion.addEventListener("change", syncStars);
}
