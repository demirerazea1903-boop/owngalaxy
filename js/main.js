"use strict";

/* ============================================================
   1. Yıldız alanı (canvas) — hafif hareket ve fare paralaksı
   ============================================================ */
const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STAR_LAYERS = [
  { count: 120, size: 0.6, speed: 0.02, parallax: 4 },   // uzak
  { count: 70,  size: 1.0, speed: 0.04, parallax: 10 },  // orta
  { count: 30,  size: 1.5, speed: 0.07, parallax: 20 }   // yakın
];

let width = 0;
let height = 0;
let stars = [];
let mouseX = 0;
let mouseY = 0;
let targetMouseX = 0;
let targetMouseY = 0;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  createStars();
}

function createStars() {
  stars = [];
  STAR_LAYERS.forEach((layer, layerIndex) => {
    for (let i = 0; i < layer.count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: layer.size * (0.7 + Math.random() * 0.6),
        speed: layer.speed,
        parallax: layer.parallax,
        baseAlpha: 0.4 + Math.random() * 0.6,
        twinkleOffset: Math.random() * Math.PI * 2,
        layer: layerIndex
      });
    }
  });
}

function drawStars(time) {
  ctx.clearRect(0, 0, width, height);

  // Fare konumunu yumuşak takip et
  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  for (const star of stars) {
    if (!reducedMotion) {
      star.x -= star.speed;
      if (star.x < -2) star.x = width + 2;
    }

    const px = star.x + mouseX * star.parallax;
    const py = star.y + mouseY * star.parallax;

    const twinkle = reducedMotion
      ? 1
      : 0.75 + 0.25 * Math.sin(time * 0.001 + star.twinkleOffset);

    ctx.globalAlpha = star.baseAlpha * twinkle;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px, py, star.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(drawStars);
}

window.addEventListener("resize", resizeCanvas);

if (!reducedMotion) {
  window.addEventListener("mousemove", (e) => {
    // -1 ile 1 arasında normalize edilmiş fare konumu
    targetMouseX = (e.clientX / width - 0.5) * 2;
    targetMouseY = (e.clientY / height - 0.5) * 2;
  });
}

resizeCanvas();
requestAnimationFrame(drawStars);

/* ============================================================
   2. Görünüm (view) geçişi
   ============================================================ */
const navButtons = document.querySelectorAll(".nav__item");
const views = document.querySelectorAll(".view");

function showView(viewName) {
  views.forEach((view) => {
    view.classList.toggle("is-active", view.id === `view-${viewName}`);
  });

  navButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === viewName);
  });

  // Başka sekmeye geçildiğinde açık balonları kapatmak için haber ver
  document.dispatchEvent(new CustomEvent("viewchange", { detail: { view: viewName } }));
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});