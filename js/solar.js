"use strict";

/* ============================================================
   Güneş Sistemi görünümü

   - Samanyolu'nda "Güneş Sistemi" noktasına İKİ KEZ tıklayınca bu görünüme geçer.
   - Gezegenler Güneş'in etrafında yavaşça döner (şematik, ölçekli değil).
   - Güneş'e veya bir gezegene tıklayınca bilgi balonu açılır: özellikler + kaynak ve link.
   - Dil değişince balon kapanmaz, aynı gök cisminde kalır.
   ============================================================ */
(function () {
  const stage = document.getElementById("solar-stage");
  const markersLayer = document.getElementById("galaxy-markers");
  if (!stage) return;

  const BUBBLE_GAP = 36;
  const BUBBLE_MARGIN = 24;
  const DOUBLE_CLICK_MS = 450;

  let selectedId = null;
  let lastSolarClick = 0;

  /* ------------------------------------------------------------
     Yardımcılar
     ------------------------------------------------------------ */
  function lang() {
    return typeof I18n !== "undefined" && SOLAR_UI[I18n.lang] ? I18n.lang : "tr";
  }

  function ui() {
    return SOLAR_UI[lang()];
  }

  function planetText(planet) {
    return planet.text[lang()] || planet.text.tr;
  }

  // Güneş de dahil, id'ye göre gök cismini bulur
  function findBody(id) {
    return id === "sun" ? SUN : PLANETS.find((item) => item.id === id);
  }

  function num(value) {
    return new Intl.NumberFormat(lang(), { maximumFractionDigits: 1 }).format(value);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /* ------------------------------------------------------------
     Görünümü oluştur
     ------------------------------------------------------------ */
  function orbitHtml(planet) {
    return (
      '<div class="orbit" style="--d:' + planet.orbit + "%;--period:" + planet.period +
      "s;--phase:" + planet.phase + ";--s:" + planet.size + '">' +
        '<button class="planet" type="button" data-id="' + planet.id + '">' +
          '<span class="planet__inner">' +
            '<span class="planet__body" data-planet="' + planet.id + '"></span>' +
            '<span class="planet__label"></span>' +
          "</span>" +
        "</button>" +
      "</div>"
    );
  }

  stage.innerHTML =
    '<div class="solar" id="solar" role="group">' +
      '<button class="solar__sun" type="button" data-id="sun"></button>' +
      PLANETS.map(orbitHtml).join("") +
    "</div>" +

    '<button class="solar__back" id="solar-back" type="button">' +
      '<span aria-hidden="true">&larr;</span> <span id="solar-back-text"></span>' +
    "</button>" +

    '<p class="solar__hint" id="solar-hint"></p>' +

    '<aside class="bubble planet-bubble" id="planet-bubble" aria-hidden="true">' +
      '<button class="bubble__close" id="planet-close" type="button">&times;</button>' +
      '<p class="bubble__category" id="planet-category"></p>' +
      '<h2 class="bubble__title" id="planet-title"></h2>' +
      '<dl class="bubble__facts planet-bubble__facts" id="planet-facts"></dl>' +
      '<p class="planet-bubble__note" id="planet-note"></p>' +
      '<p class="bubble__text" id="planet-text"></p>' +
      '<div class="planet-bubble__source">' +
        '<p class="planet-bubble__source-title" id="planet-source-title"></p>' +
        '<p class="planet-bubble__source-name" id="planet-source-name"></p>' +
        '<a class="planet-bubble__link" id="planet-link" target="_blank" rel="noopener noreferrer"></a>' +
        '<p class="planet-bubble__accessed" id="planet-accessed"></p>' +
      "</div>" +
    "</aside>";

  const solar = document.getElementById("solar");
  const sunButton = stage.querySelector(".solar__sun");
  const backButton = document.getElementById("solar-back");
  const backText = document.getElementById("solar-back-text");
  const hint = document.getElementById("solar-hint");
  const bubble = document.getElementById("planet-bubble");
  const closeButton = document.getElementById("planet-close");
  const categoryEl = document.getElementById("planet-category");
  const titleEl = document.getElementById("planet-title");
  const factsEl = document.getElementById("planet-facts");
  const noteEl = document.getElementById("planet-note");
  const textEl = document.getElementById("planet-text");
  const sourceTitleEl = document.getElementById("planet-source-title");
  const sourceNameEl = document.getElementById("planet-source-name");
  const linkEl = document.getElementById("planet-link");
  const accessedEl = document.getElementById("planet-accessed");

  /* ------------------------------------------------------------
     Metinleri seçili dile göre yaz
     ------------------------------------------------------------ */
  function refreshStaticText() {
    const t = ui();

    solar.setAttribute("aria-label", t.viewLabel);
    backText.textContent = t.back;
    hint.textContent = t.hint;
    closeButton.setAttribute("aria-label", t.close);

    const sunName = planetText(SUN).name;
    sunButton.setAttribute("aria-label", sunName);
    sunButton.setAttribute("title", sunName);

    stage.querySelectorAll(".planet").forEach((button) => {
      const planet = PLANETS.find((item) => item.id === button.dataset.id);
      if (!planet) return;
      const name = planetText(planet).name;
      button.setAttribute("aria-label", name);
      button.querySelector(".planet__label").textContent = name;
    });

    // Samanyolu'ndaki "Güneş Sistemi" noktasının etiketine ipucu ekle
    const galaxyLabel = markersLayer &&
      markersLayer.querySelector('.marker[data-id="solar-system"] .marker__label');
    if (galaxyLabel) galaxyLabel.setAttribute("data-hint", t.galaxyHint);
  }

  function factRow(label, value) {
    const wrap = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    wrap.appendChild(dt);
    wrap.appendChild(dd);
    return wrap;
  }

  function fillBubble(body) {
    const t = ui();
    const text = planetText(body);
    const u = t.units;
    const isSun = body.id === "sun";

    categoryEl.textContent = isSun ? text.category : t.types[body.type];
    titleEl.textContent = text.name;

    factsEl.innerHTML = "";

    if (isSun) {
      text.facts.forEach((row) => factsEl.appendChild(factRow(row[0], row[1])));
    } else {
      factsEl.appendChild(factRow(t.facts.diameter, num(body.diameterKm) + " " + u.km));
      factsEl.appendChild(factRow(t.facts.distance, num(body.distanceMkm) + " " + u.distance));
      factsEl.appendChild(factRow(t.facts.orbit, num(body.orbitDays) + " " + u.days));
      factsEl.appendChild(factRow(t.facts.day, num(body.dayHours) + " " + u.hours));
      factsEl.appendChild(factRow(t.facts.gravity, num(body.gravity) + " " + u.gravity));
      factsEl.appendChild(factRow(t.facts.temp, num(body.tempC) + " " + u.temp));
      factsEl.appendChild(factRow(t.facts.moons, num(body.moons)));
      factsEl.appendChild(factRow(t.facts.rings, body.rings ? t.yes : t.no));
    }

    noteEl.textContent = body.giant ? t.giantNote : "";
    noteEl.hidden = !body.giant;

    textEl.textContent = text.description;

    sourceTitleEl.textContent = t.source;
    sourceNameEl.textContent = t.sourceName + " — " + text.name;
    linkEl.href = body.sourceUrl;
    linkEl.textContent = body.sourceUrl.replace("https://", "");
    linkEl.setAttribute("title", t.opensNewTab);
    accessedEl.textContent = t.accessed;
  }

  /* ------------------------------------------------------------
     Balon aç / kapat
     ------------------------------------------------------------ */
  function positionBubble(bodyEl) {
    const stageRect = stage.getBoundingClientRect();
    const rect = bodyEl.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2 - stageRect.left;
    const centerY = rect.top + rect.height / 2 - stageRect.top;

    const width = bubble.offsetWidth;
    const height = bubble.offsetHeight;

    let left = centerX < stageRect.width / 2
      ? centerX + BUBBLE_GAP
      : centerX - BUBBLE_GAP - width;

    left = clamp(left, BUBBLE_MARGIN, stageRect.width - width - BUBBLE_MARGIN);

    const top = clamp(
      centerY - height / 2,
      BUBBLE_MARGIN,
      Math.max(BUBBLE_MARGIN, stageRect.height - height - BUBBLE_MARGIN)
    );

    bubble.style.left = left + "px";
    bubble.style.top = top + "px";
  }

  function selectedButton() {
    return stage.querySelector(".planet.is-selected, .solar__sun.is-selected");
  }

  function openPlanet(id) {
    const body = findBody(id);
    if (!body) return;

    selectedId = id;

    stage.querySelectorAll(".planet, .solar__sun").forEach((button) => {
      button.classList.toggle("is-selected", button.dataset.id === id);
    });

    fillBubble(body);

    solar.classList.add("has-selection");
    document.body.classList.add("focus-mode");

    bubble.classList.add("is-open");
    bubble.setAttribute("aria-hidden", "false");
    bubble.scrollTop = 0;

    const button = selectedButton();
    if (button) positionBubble(button);
  }

  function closePlanet() {
    selectedId = null;

    stage.querySelectorAll(".planet, .solar__sun").forEach((button) => {
      button.classList.remove("is-selected");
    });

    solar.classList.remove("has-selection");
    document.body.classList.remove("focus-mode");

    bubble.classList.remove("is-open");
    bubble.setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------
     Olaylar
     ------------------------------------------------------------ */
  solar.addEventListener("click", (event) => {
    const button = event.target.closest(".planet, .solar__sun");
    if (!button) return;

    if (selectedId === button.dataset.id) {
      closePlanet();
    } else {
      openPlanet(button.dataset.id);
    }
  });

  closeButton.addEventListener("click", closePlanet);

  // Boş bir yere tıklayınca kapat
  stage.addEventListener("click", (event) => {
    if (event.target.closest(".planet") || event.target.closest(".solar__sun") ||
        event.target.closest(".bubble") || event.target.closest(".solar__back")) return;
    closePlanet();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePlanet();
  });

  // Samanyolu'na dön (showView main.js içinde tanımlı)
  backButton.addEventListener("click", () => {
    if (typeof showView === "function") showView("galaxy");
  });

  // Görünüm değişince açık balonu kapat
  document.addEventListener("viewchange", closePlanet);

  // Dil değişince: metinler güncellenir, balon açık kalır
  document.addEventListener("languagechange", () => {
    refreshStaticText();

    if (selectedId) {
      const body = findBody(selectedId);
      if (body) {
        fillBubble(body);
        const button = selectedButton();
        if (button) positionBubble(button);
      }
    }
  });

  // Pencere boyutu değişince balonu kapat (konum bozulmasın)
  if (window.ResizeObserver) {
    let resizeTimer = null;
    new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(closePlanet, 120);
    }).observe(solar);
  }

  /* ------------------------------------------------------------
     Samanyolu -> Güneş Sistemi: "Güneş Sistemi" noktasına çift tıklama
     (dokunmatik ekranda da çalışsın diye süreyi kendimiz ölçüyoruz)
     ------------------------------------------------------------ */
  if (markersLayer) {
    markersLayer.addEventListener("click", (event) => {
      const marker = event.target.closest(".marker");

      if (!marker || marker.dataset.id !== "solar-system") {
        lastSolarClick = 0;
        return;
      }

      const now = Date.now();
      if (now - lastSolarClick < DOUBLE_CLICK_MS) {
        lastSolarClick = 0;
        if (typeof showView === "function") showView("solar-system");
      } else {
        lastSolarClick = now;
      }
    });
  }

  /* ------------------------------------------------------------
     Başlat
     ------------------------------------------------------------ */
  refreshStaticText();
})();