"use strict";

(function () {
  const stage = document.getElementById("galaxy-stage");
  const galaxyCanvas = document.getElementById("galaxy-canvas");
  const markersLayer = document.getElementById("galaxy-markers");

  const bubble = document.getElementById("info-bubble");
  const bubbleClose = document.getElementById("bubble-close");
  const bubbleCategory = document.getElementById("bubble-category");
  const bubbleTitle = document.getElementById("bubble-title");
  const bubbleSize = document.getElementById("bubble-size");
  const bubbleDistance = document.getElementById("bubble-distance");
  const bubbleText = document.getElementById("bubble-text");
  const bubbleMore = document.getElementById("bubble-more");

  const ARM_COUNT = 4;
  const ARM_WEIGHTS = [0.31, 0.19, 0.31, 0.19];
  const R_MIN = 0.04;
  const R_MAX = 0.48;
  const SPIRAL_TIGHTNESS = 2.3;
  const BAR_ANGLE = -0.5;
  const STAR_COUNT = 18000;
  const BULGE_STAR_COUNT = 4500;
  const NEBULA_COUNT = 46;
  const BUBBLE_GAP = 36;
  const BUBBLE_MARGIN = 40;

  function createRandom(seed) {
    let a = seed;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussian(rand) {
    let u = 0;
    let v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function armAngle(armIndex, r) {
    return armIndex * ((Math.PI * 2) / ARM_COUNT) + SPIRAL_TIGHTNESS * Math.log(r / R_MIN);
  }

  function pickArm(randomValue) {
    let total = 0;
    for (let i = 0; i < ARM_WEIGHTS.length; i++) {
      total += ARM_WEIGHTS[i];
      if (randomValue <= total) return i;
    }
    return ARM_WEIGHTS.length - 1;
  }

  function polarToPercent(r, theta) {
    return { x: 50 + r * Math.cos(theta) * 100, y: 50 + r * Math.sin(theta) * 100 };
  }

  function objectText(object) {
    return getGalaxyObjectText(object, I18n.lang);
  }

  /* ---------- Galaksiyi çiz ---------- */
  function drawGalaxy() {
    const dpr = window.devicePixelRatio || 1;
    const size = Math.round(galaxyCanvas.clientWidth * dpr);
    if (!size) return;

    galaxyCanvas.width = size;
    galaxyCanvas.height = size;

    const ctx = galaxyCanvas.getContext("2d");
    const rand = createRandom(20261208);

    ctx.clearRect(0, 0, size, size);
    ctx.globalCompositeOperation = "lighter";

    const disc = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    disc.addColorStop(0, "rgba(255, 220, 170, 0.32)");
    disc.addColorStop(0.15, "rgba(200, 160, 255, 0.15)");
    disc.addColorStop(0.5, "rgba(80, 90, 200, 0.07)");
    disc.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = disc;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < STAR_COUNT; i++) {
      const onArm = rand() < 0.8;
      const r = R_MIN + Math.pow(rand(), 1.3) * (R_MAX - R_MIN);
      let theta;

      if (onArm) {
        const arm = pickArm(rand());
        const scatter = 0.16 + 0.55 * Math.pow(1 - r / R_MAX, 3);
        theta = armAngle(arm, r) + gaussian(rand) * scatter;
      } else {
        theta = rand() * Math.PI * 2;
      }

      const t = (r - R_MIN) / (R_MAX - R_MIN);
      const red = Math.round(255 - 85 * t);
      const green = Math.round(226 - 26 * t);
      const blue = Math.round(170 + 85 * t);
      const alpha = (0.25 + rand() * 0.65) * (onArm ? 1 : 0.55) * (1 - 0.5 * t * t);

      const x = size * (0.5 + r * Math.cos(theta));
      const y = size * (0.5 + r * Math.sin(theta));
      const isBright = rand() < 0.04;
      const starSize = (isBright ? 2.2 : 0.6 + rand() * 0.9) * dpr;

      ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(2)})`;
      ctx.fillRect(x, y, starSize, starSize);
    }

    const cosBar = Math.cos(BAR_ANGLE);
    const sinBar = Math.sin(BAR_ANGLE);

    for (let i = 0; i < BULGE_STAR_COUNT; i++) {
      const bx = gaussian(rand) * 0.075;
      const by = gaussian(rand) * 0.028;
      const x = size * (0.5 + bx * cosBar - by * sinBar);
      const y = size * (0.5 + bx * sinBar + by * cosBar);
      const alpha = 0.2 + rand() * 0.6;
      const starSize = (0.6 + rand() * 0.9) * dpr;

      ctx.fillStyle = `rgba(255, 226, 170, ${alpha.toFixed(2)})`;
      ctx.fillRect(x, y, starSize, starSize);
    }

    for (let i = 0; i < NEBULA_COUNT; i++) {
      const arm = pickArm(rand());
      const r = 0.14 + rand() * 0.32;
      const theta = armAngle(arm, r) + gaussian(rand) * 0.08;
      const x = size * (0.5 + r * Math.cos(theta));
      const y = size * (0.5 + r * Math.sin(theta));
      const radius = size * (0.012 + rand() * 0.03);
      const color = i % 2 === 0 ? "255, 120, 190" : "110, 160, 255";

      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `rgba(${color}, 0.10)`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    const coreRadius = size * 0.11;
    const core = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, coreRadius);
    core.addColorStop(0, "rgba(255, 244, 214, 0.9)");
    core.addColorStop(0.25, "rgba(255, 214, 150, 0.45)");
    core.addColorStop(1, "rgba(255, 190, 120, 0)");
    ctx.fillStyle = core;
    ctx.fillRect(size / 2 - coreRadius, size / 2 - coreRadius, coreRadius * 2, coreRadius * 2);

    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- İşaretçiler ---------- */
  function computePosition(placement) {
    switch (placement.kind) {
      case "center":
        return { x: 50, y: 50 };
      case "arm":
        return polarToPercent(placement.r, armAngle(placement.arm, placement.r));
      case "interarm":
        return polarToPercent(
          placement.r,
          armAngle(placement.afterArm, placement.r) + Math.PI / ARM_COUNT
        );
      case "fixed":
        return { x: placement.x, y: placement.y };
      default:
        return { x: 50, y: 50 };
    }
  }

  function createMarkers() {
    GALAXY_OBJECTS.forEach((object) => {
      const position = computePosition(object.placement);
      const marker = document.createElement("button");

      marker.type = "button";
      marker.className = "marker";
      marker.dataset.id = object.id;
      marker.style.left = position.x + "%";
      marker.style.top = position.y + "%";

      marker.innerHTML =
        '<span class="marker__inner">' +
        '<span class="marker__ring"></span>' +
        '<span class="marker__core"></span>' +
        '<span class="marker__label"></span>' +
        "</span>";

      markersLayer.appendChild(marker);
    });

    refreshMarkerText();
  }

  function refreshMarkerText() {
    markersLayer.querySelectorAll(".marker").forEach((marker) => {
      const object = GALAXY_OBJECTS.find((item) => item.id === marker.dataset.id);
      if (!object) return;

      const name = objectText(object).name;
      marker.setAttribute("aria-label", name);
      marker.querySelector(".marker__label").textContent = name;
    });
  }

    /* ---------- Bilgi balonu ---------- */
  const MILKY_WAY_ID = "milky-way";
  const galaxyBox = document.getElementById("galaxy");
  const bubbleSources = document.getElementById("bubble-sources");

  let selectedId = null;
  let anchor = { x: 0, y: 0 };

  // Balonu, sahneye göre verilen noktanın yanına yerleştirir
  function positionBubbleAt(centerX, centerY) {
    anchor = { x: centerX, y: centerY };

    const stageRect = stage.getBoundingClientRect();
    const bubbleWidth = bubble.offsetWidth;
    const bubbleHeight = bubble.offsetHeight;

    let left =
      centerX < stageRect.width / 2
        ? centerX + BUBBLE_GAP
        : centerX - BUBBLE_GAP - bubbleWidth;

    left = clamp(left, BUBBLE_MARGIN, stageRect.width - bubbleWidth - BUBBLE_MARGIN);

    const top = clamp(
      centerY - bubbleHeight / 2,
      BUBBLE_MARGIN,
      stageRect.height - bubbleHeight - BUBBLE_MARGIN
    );

    bubble.style.left = left + "px";
    bubble.style.top = top + "px";
  }

  function positionBubbleOnMarker(markerElement) {
    const stageRect = stage.getBoundingClientRect();
    const markerRect = markerElement.getBoundingClientRect();
    positionBubbleAt(
      markerRect.left + markerRect.width / 2 - stageRect.left,
      markerRect.top + markerRect.height / 2 - stageRect.top
    );
  }

  function fillBubble(object) {
    const text = objectText(object);

    bubbleCategory.textContent = text.category;
    bubbleTitle.textContent = text.name;
    bubbleSize.textContent = text.size;
    bubbleDistance.textContent = text.distance;
    bubbleText.textContent = text.description;
    renderSources(bubbleSources, object.sources, I18n.lang);

    // "Detaylı bilgi" sadece Güneş Sistemi için aktif
    const canOpen = object.id === "solar-system";
    bubbleMore.disabled = !canOpen;
    bubbleMore.title = canOpen ? "" : I18n.t("bubble.moreSoon");
  }

  function getSelectedMarker() {
    return markersLayer.querySelector(".marker.is-selected");
  }

  // point verilirse (Samanyolu'nun kendisi) balon o noktanın yanında açılır
  function openBubble(id, point) {
    const object = findGalaxyObject(id);
    if (!object) return;

    selectedId = id;

    markersLayer.querySelectorAll(".marker").forEach((marker) => {
      marker.classList.toggle("is-selected", marker.dataset.id === id);
    });

    fillBubble(object);

    stage.classList.add("has-selection");
    document.body.classList.add("focus-mode");

    bubble.classList.add("is-open");
    bubble.setAttribute("aria-hidden", "false");

    if (point) {
      positionBubbleAt(point.x, point.y);
    } else {
      const selectedMarker = getSelectedMarker();
      if (selectedMarker) positionBubbleOnMarker(selectedMarker);
    }
  }

  function closeBubble() {
    selectedId = null;

    markersLayer.querySelectorAll(".marker").forEach((marker) => {
      marker.classList.remove("is-selected");
    });

    stage.classList.remove("has-selection");
    document.body.classList.remove("focus-mode");

    bubble.classList.remove("is-open");
    bubble.setAttribute("aria-hidden", "true");
  }

  /* ---------- Olaylar ---------- */
  markersLayer.addEventListener("click", (event) => {
    const marker = event.target.closest(".marker");
    if (!marker) return;

    if (selectedId === marker.dataset.id) {
      closeBubble();
    } else {
      openBubble(marker.dataset.id);
    }
  });

  bubbleClose.addEventListener("click", closeBubble);

  bubbleMore.addEventListener("click", () => {
    if (selectedId === "solar-system") {
      closeBubble();
      showView("solar-system");
    }
  });

  // Galaksinin üstünde boş bir yere tıklanırsa Samanyolu'nun bilgisi açılır, dışına tıklanırsa kapanır
  stage.addEventListener("click", (event) => {
    if (event.target.closest(".marker") || event.target.closest(".bubble")) return;

    const box = galaxyBox.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    const insideGalaxy = Math.hypot(dx, dy) <= box.width * R_MAX;

    if (insideGalaxy && selectedId !== MILKY_WAY_ID) {
      const stageRect = stage.getBoundingClientRect();
      openBubble(MILKY_WAY_ID, {
        x: event.clientX - stageRect.left,
        y: event.clientY - stageRect.top
      });
    } else {
      closeBubble();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeBubble();
  });

  document.addEventListener("viewchange", closeBubble);

  // Dil değişince balon kapanmaz, aynı nesnede kalır ve yeni dilde yazılır
  document.addEventListener("languagechange", () => {
    refreshMarkerText();

    if (selectedId) {
      const object = findGalaxyObject(selectedId);
      if (object) {
        fillBubble(object);
        if (selectedId === MILKY_WAY_ID) {
          positionBubbleAt(anchor.x, anchor.y);
        } else {
          const selectedMarker = getSelectedMarker();
          if (selectedMarker) positionBubbleOnMarker(selectedMarker);
        }
      }
    }
  });

  let resizeTimer = null;
  const resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      closeBubble();
      drawGalaxy();
    }, 120);
  });
  resizeObserver.observe(galaxyCanvas);

  createMarkers();
})();