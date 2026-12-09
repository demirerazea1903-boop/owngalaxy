"use strict";

(function () {
  const host = document.getElementById("topbar-end");
  if (!host) return;

  // İstanbul
  const LAT = 41.01;
  const LON = 28.98;
  const REFRESH_MS = 60 * 60 * 1000; // her saat yenilenir

  const MGM_URL = "https://www.mgm.gov.tr/tahmin/saatlik.aspx?m=ISTANBUL";
  const OPEN_METEO_URL = "https://open-meteo.com/";

  /* file / nightFile: assets/weather klasöründeki resimler
     anim: weather.css içindeki küçük hareketin adı */
  const KINDS = {
    clear:    { emoji: "☀️", nightEmoji: "🌙", file: "sun.png", nightFile: "moon.png", anim: "sun",
                tr: "Açık", en: "Clear", es: "Despejado" },
    partly:   { emoji: "⛅", nightEmoji: "☁️", file: "partly-cloudy.png", nightFile: "cloud.png", anim: "",
                tr: "Parçalı bulutlu", en: "Partly cloudy", es: "Parcialmente nublado" },
    overcast: { emoji: "☁️", nightEmoji: "☁️", file: "overcast.png", nightFile: "overcast.png", anim: "",
                tr: "Çok bulutlu", en: "Overcast", es: "Nublado" },
    fog:      { emoji: "🌫️", nightEmoji: "🌫️", file: null, nightFile: null, anim: "",
                tr: "Sisli", en: "Fog", es: "Niebla" },
    drizzle:  { emoji: "🌦️", nightEmoji: "🌦️", file: "drizzle.png", nightFile: "drizzle.png", anim: "rain",
                tr: "Çisenti / hafif yağmur", en: "Drizzle / light rain", es: "Llovizna / lluvia ligera" },
    rain:     { emoji: "🌧️", nightEmoji: "🌧️", file: "rain.png", nightFile: "rain.png", anim: "rain",
                tr: "Yağmurlu", en: "Rain", es: "Lluvia" },
    snow:     { emoji: "❄️", nightEmoji: "❄️", file: "snow.png", nightFile: "snow.png", anim: "snow",
                tr: "Karlı", en: "Snow", es: "Nieve" },
    storm:    { emoji: "⛈️", nightEmoji: "⛈️", file: "thunder.png", nightFile: "thunder.png", anim: "thunder",
                tr: "Fırtınalı", en: "Thunderstorm", es: "Tormenta" }
  };

  const CITY = { tr: "İstanbul", en: "Istanbul", es: "Estambul" };

  const TEXT = {
    tr: {
      condition: "Durum", wind: "Rüzgâr", humidity: "Nem", uv: "UV indeksi", pressure: "Basınç",
      updated: "Güncelleme", source: "Kaynak", data: "Veri", official: "Resmî tahmin: MGM",
      stale: "Eski veri",
      staleNote: "Güncel veri alınamadı; son bilinen değerler gösteriliyor.",
      loading: "Hava durumu yükleniyor…",
      error: "Hava durumu verisi alınamadı. Daha sonra tekrar denenecek."
    },
    en: {
      condition: "Condition", wind: "Wind", humidity: "Humidity", uv: "UV index", pressure: "Pressure",
      updated: "Updated", source: "Source", data: "Data", official: "Official forecast: MGM",
      stale: "Outdated",
      staleNote: "Could not get fresh data; showing the last known values.",
      loading: "Loading weather…",
      error: "Weather data could not be loaded. It will be tried again later."
    },
    es: {
      condition: "Estado", wind: "Viento", humidity: "Humedad", uv: "Índice UV", pressure: "Presión",
      updated: "Actualizado", source: "Fuente", data: "Datos", official: "Pronóstico oficial: MGM",
      stale: "Desactualizado",
      staleNote: "No se pudieron obtener datos nuevos; se muestran los últimos valores conocidos.",
      loading: "Cargando el tiempo…",
      error: "No se pudieron cargar los datos del tiempo. Se volverá a intentar más tarde."
    }
  };

  const COMPASS = {
    tr: ["K", "KD", "D", "GD", "G", "GB", "B", "KB"],
    en: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
    es: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"]
  };

  function kindOf(code) {
    if (code <= 1) return "clear";
    if (code === 2) return "partly";
    if (code === 3) return "overcast";
    if (code === 45 || code === 48) return "fog";
    if ([51, 53, 55, 56, 57, 61, 80].includes(code)) return "drizzle";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 95) return "storm";
    return "rain";
  }

  function compass(deg, lang) {
    const list = COMPASS[lang] || COMPASS.tr;
    return list[Math.round(deg / 45) % 8];
  }

  let data = null;     // son alınan hava durumu
  let stale = false;   // son yenileme başarısız oldu mu
  let failed = false;  // hiç veri alınamadı mı

  /* ---------- Arayüz (weather.css'teki sınıf adlarıyla) ---------- */
  const root = document.createElement("div");
  root.className = "weather";
  root.innerHTML =
    '<button class="weather__toggle" type="button" aria-expanded="false" aria-controls="weather-panel">' +
      '<span class="weather__icon" aria-hidden="true">⏳</span>' +
      '<span class="weather__temp">--°C</span>' +
      '<span class="weather__cond"></span>' +
      '<span class="weather__stale-dot" hidden></span>' +
      '<span class="weather__chevron" aria-hidden="true"></span>' +
    "</button>" +
    '<div class="weather__panel" id="weather-panel" role="dialog">' +
      '<div class="weather__head">' +
        '<span class="weather__place"></span>' +
        '<span class="weather__badge" hidden></span>' +
      "</div>" +
      '<p class="weather__note" hidden></p>' +
      '<dl class="weather__facts"></dl>' +
      '<p class="weather__sources"></p>' +
    "</div>";
  host.appendChild(root);

  const toggle = root.querySelector(".weather__toggle");
  const iconEl = root.querySelector(".weather__icon");
  const tempEl = root.querySelector(".weather__temp");
  const condEl = root.querySelector(".weather__cond");
  const staleDot = root.querySelector(".weather__stale-dot");
  const placeEl = root.querySelector(".weather__place");
  const badgeEl = root.querySelector(".weather__badge");
  const noteEl = root.querySelector(".weather__note");
  const factsEl = root.querySelector(".weather__facts");
  const sourcesEl = root.querySelector(".weather__sources");

  /* ---------- Sekmeyi aç / kapat ---------- */
  function setOpen(open) {
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!root.classList.contains("is-open"));
  });

  // Dışarı tıklanırsa veya Esc'ye basılırsa kapanır
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  /* ---------- Yardımcılar ---------- */
  function addRow(label, value) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.appendChild(dt);
    row.appendChild(dd);
    factsEl.appendChild(row);
  }

  function addLink(parent, text, url) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = text;
    parent.appendChild(a);
  }

  function setIcon(kindName, isDay) {
    iconEl.textContent = "";
    iconEl.removeAttribute("data-icon");

    if (!kindName) {
      iconEl.textContent = "⏳";
      return;
    }

    const kind = KINDS[kindName];
    const file = isDay ? kind.file : kind.nightFile;
    const emoji = isDay ? kind.emoji : kind.nightEmoji;
    const anim = isDay || kindName !== "clear" ? kind.anim : "";

    if (anim) iconEl.setAttribute("data-icon", anim);

    if (!file) {
      iconEl.textContent = emoji;
      return;
    }

    const img = new Image();
    img.src = "assets/weather/" + file;
    img.alt = "";
    img.width = 28;
    img.height = 28;
    img.onerror = () => { iconEl.textContent = emoji; }; // resim bulunamazsa emoji
    iconEl.appendChild(img);
  }

  function renderSources(tx) {
    sourcesEl.textContent = "";
    sourcesEl.appendChild(document.createTextNode(tx.source + ": "));
    addLink(sourcesEl, tx.data + ": Open-Meteo", OPEN_METEO_URL);
    sourcesEl.appendChild(document.createTextNode(" · "));
    addLink(sourcesEl, tx.official, MGM_URL);
  }

  /* ---------- Ekranı güncelle ---------- */
  function render() {
    const lang = I18n.lang;
    const tx = TEXT[lang] || TEXT.tr;
    const city = CITY[lang] || CITY.tr;

    placeEl.textContent = city;
    renderSources(tx);

    // Henüz veri yoksa
    if (!data) {
      const message = failed ? tx.error : tx.loading;
      setIcon(null);
      tempEl.textContent = "--°C";
      condEl.textContent = "";
      badgeEl.hidden = true;
      staleDot.hidden = true;
      noteEl.textContent = message;
      noteEl.hidden = false;
      factsEl.textContent = "";
      toggle.setAttribute("aria-label", city + ": " + message);
      return;
    }

    const kind = KINDS[data.kind];
    const label = kind[lang] || kind.tr;
    const temp = Math.round(data.temp) + "°C";

    setIcon(data.kind, data.isDay);
    tempEl.textContent = temp;
    condEl.textContent = label;
    toggle.title = city + " · " + label;
    toggle.setAttribute("aria-label", city + ": " + temp + ", " + label);

    badgeEl.textContent = tx.stale;
    badgeEl.hidden = !stale;
    staleDot.hidden = !stale;
    noteEl.textContent = tx.staleNote;
    noteEl.hidden = !stale;

    factsEl.textContent = "";
    addRow(tx.condition, label);
    addRow(tx.wind, Math.round(data.wind) + " km/h " + compass(data.windDir, lang));
    addRow(tx.humidity, "%" + Math.round(data.humidity));
    addRow(tx.uv, (Number(data.uv) || 0).toFixed(1));
    addRow(tx.pressure, Math.round(data.pressure) + " hPa");
    addRow(tx.updated, data.time);
  }

  /* ---------- Veriyi al ---------- */
  function load() {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=" + LAT +
      "&longitude=" + LON +
      "&current=temperature_2m,weather_code,is_day,relative_humidity_2m," +
      "pressure_msl,wind_speed_10m,wind_direction_10m,uv_index" +
      "&timezone=auto";

    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
      .then((json) => {
        const c = json.current;
        data = {
          temp: c.temperature_2m,
          kind: kindOf(c.weather_code),
          isDay: c.is_day === 1,
          humidity: c.relative_humidity_2m,
          pressure: c.pressure_msl,
          wind: c.wind_speed_10m,
          windDir: c.wind_direction_10m,
          uv: c.uv_index,
          time: String(c.time).slice(11, 16)
        };
        stale = false;
        failed = false;
        render();
      })
      .catch(() => {
        // Eski veri varsa onu "eski veri" uyarısıyla göster, yoksa hata yaz
        if (data) stale = true;
        else failed = true;
        render();
      });
  }

  render();
  load();
  setInterval(load, REFRESH_MS);

  document.addEventListener("languagechange", render);
})();