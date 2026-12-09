"use strict";

const TRANSLATIONS = {
  tr: {
    "meta.title": "Cosmic Explorer | Etkileşimli Astronomi Platformu",
    "meta.description": "Cosmic Explorer: Samanyolu Galaksisi'ni ve Güneş Sistemi'ni keşfedin, gök cisimleri hakkında bilimsel bilgilere ulaşın.",
    "brand.label": "Cosmic Explorer ana sayfa",
    "lang.label": "Dil seçimi",
    "view.galaxy": "Samanyolu Galaksisi",
    "view.solar": "Güneş Sistemi",
    "bubble.close": "Kapat",
    "bubble.size": "Boyut",
    "bubble.distance": "Dünya'ya uzaklık",
    "bubble.more": "Detaylı bilgi",
    "bubble.moreSoon": "Bu özellik sonraki aşamada eklenecek",
    "solar.back": "Galaksiye dön",
    "solar.diameter": "Çap",
    "solar.distance": "Güneş'e uzaklık",
    "solar.period": "Dönem",
    "weather.label": "Hava durumu",
    "credit.label": "Site yapımcısı"
  },
  en: {
    "meta.title": "Cosmic Explorer | Interactive Astronomy Platform",
    "meta.description": "Cosmic Explorer: explore the Milky Way Galaxy and the Solar System and discover scientific information about celestial objects.",
    "brand.label": "Cosmic Explorer home",
    "lang.label": "Language selection",
    "view.galaxy": "Milky Way Galaxy",
    "view.solar": "Solar System",
    "bubble.close": "Close",
    "bubble.size": "Size",
    "bubble.distance": "Distance from Earth",
    "bubble.more": "More information",
    "bubble.moreSoon": "This feature will be added in a later stage",
    "solar.back": "Back to galaxy",
    "solar.diameter": "Diameter",
    "solar.distance": "Distance from the Sun",
    "solar.period": "Period",
    "weather.label": "Weather",
    "credit.label": "Site creator"
  },
  es: {
    "meta.title": "Cosmic Explorer | Plataforma de astronomía interactiva",
    "meta.description": "Cosmic Explorer: explora la Vía Láctea y el Sistema Solar y descubre información científica sobre los objetos celestes.",
    "brand.label": "Inicio de Cosmic Explorer",
    "lang.label": "Selección de idioma",
    "view.galaxy": "Vía Láctea",
    "view.solar": "Sistema Solar",
    "bubble.close": "Cerrar",
    "bubble.size": "Tamaño",
    "bubble.distance": "Distancia a la Tierra",
    "bubble.more": "Más información",
    "bubble.moreSoon": "Esta función se añadirá en una etapa posterior",
    "solar.back": "Volver a la galaxia",
    "solar.diameter": "Diámetro",
    "solar.distance": "Distancia al Sol",
    "solar.period": "Periodo",
    "weather.label": "El tiempo",
    "credit.label": "Creador del sitio"
  }
};

const I18n = (function () {
  const STORAGE_KEY = "cosmic-explorer-lang";
  const SUPPORTED = ["tr", "en", "es"];
  const DEFAULT_LANG = "tr";

  let current = DEFAULT_LANG;

  function readSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.includes(saved) ? saved : null;
    } catch (error) {
      return null; // tarayıcı depolamaya izin vermiyorsa varsayılan dil kullanılır
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* sessizce geç */
    }
  }

  // Anahtarın çevirisini döndürür; seçili dilde yoksa Türkçe'ye, o da yoksa anahtarın kendisine döner
  function t(key) {
    const dict = TRANSLATIONS[current] || {};
    if (key in dict) return dict[key];
    const fallback = TRANSLATIONS[DEFAULT_LANG] || {};
    return key in fallback ? fallback[key] : key;
  }

  // HTML'deki sabit metinleri günceller
  function applyStatic() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    const attributeMap = [
      ["data-i18n-aria-label", "aria-label"],
      ["data-i18n-title", "title"],
      ["data-i18n-content", "content"]
    ];

    attributeMap.forEach(([dataAttr, realAttr]) => {
      document.querySelectorAll("[" + dataAttr + "]").forEach((el) => {
        el.setAttribute(realAttr, t(el.getAttribute(dataAttr)));
      });
    });

    document.title = t("meta.title");
    document.documentElement.lang = current;

    document.querySelectorAll(".lang__btn").forEach((button) => {
      const isActive = button.dataset.lang === current;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang) || lang === current) return;
    current = lang;
    saveLang(lang);
    applyStatic();
    document.dispatchEvent(new CustomEvent("languagechange", { detail: { lang: lang } }));
  }

  function init() {
    current = readSavedLang() || DEFAULT_LANG;
    applyStatic();

    document.querySelectorAll(".lang__btn").forEach((button) => {
      button.addEventListener("click", () => setLang(button.dataset.lang));
    });
  }

  return {
    t: t,
    setLang: setLang,
    init: init,
    get lang() {
      return current;
    }
  };
})();

// galaxy.js yüklenmeden önce dil belli olsun diye hemen başlatılır
I18n.init();