"use strict";

/* ============================================================
   Güneş Sistemi verileri

   Sayısal değerlerin TAMAMI NASA NSSDCA "Planetary Fact Sheet"
   (metrik tablo) sayfasından alınmıştır:
   https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html
   Her gezegenin kendi sayfası "sourceUrl" alanındadır.
   Veri erişim tarihi: 8 Aralık 2026.

   Sayılar dile göre değişmez; sadece birimler ve metinler çevrilir.

   Görsel alanlar (şematik, ölçekli DEĞİL):
     orbit  -> yörünge çapı (sahnenin %'si)
     size   -> gezegenin ekrandaki boyutu
     period -> ekrandaki dönüş süresi (saniye)
     phase  -> başlangıç konumu (0-1)
   ============================================================ */
const PLANETS = [
  {
    id: "mercury", orbit: 17, size: 1.2, period: 60, phase: 0.05,
    type: "terrestrial", giant: false,
    diameterKm: 4879, distanceMkm: 57.9, orbitDays: 88.0, dayHours: 4222.6,
    gravity: 3.7, tempC: 167, moons: 0, rings: false,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html",
    text: {
      tr: { name: "Merkür", description: "Güneş'e en yakın ve en küçük gezegen. Neredeyse hiç atmosferi yoktur. Bir günü (Güneş'in gökyüzünde aynı konuma dönmesi) 4.222,6 saat sürer." },
      en: { name: "Mercury", description: "The closest planet to the Sun and the smallest one. It has almost no atmosphere. One solar day (the Sun returning to the same place in the sky) lasts 4,222.6 hours." },
      es: { name: "Mercurio", description: "El planeta más cercano al Sol y el más pequeño. Casi no tiene atmósfera. Un día solar (el Sol vuelve al mismo punto del cielo) dura 4.222,6 horas." }
    }
  },
  {
    id: "venus", orbit: 25, size: 1.9, period: 90, phase: 0.4,
    type: "terrestrial", giant: false,
    diameterKm: 12104, distanceMkm: 108.2, orbitDays: 224.7, dayHours: 2802.0,
    gravity: 8.9, tempC: 464, moons: 0, rings: false,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html",
    text: {
      tr: { name: "Venüs", description: "Yüzeydeki ortalama sıcaklığı 464 °C olan, Güneş Sistemi'nin en sıcak gezegeni. Yüzey basıncı yaklaşık 92 bardır. Diğer gezegenlerin çoğunun aksine kendi ekseni etrafında ters yönde döner." },
      en: { name: "Venus", description: "The hottest planet in the Solar System, with a mean temperature of 464 °C. Its surface pressure is about 92 bars. Unlike most planets, it rotates in the opposite direction." },
      es: { name: "Venus", description: "El planeta más caliente del Sistema Solar, con una temperatura media de 464 °C. Su presión en superficie es de unos 92 bares. A diferencia de la mayoría de los planetas, gira en sentido contrario." }
    }
  },
  {
    id: "earth", orbit: 33, size: 2.0, period: 120, phase: 0.7,
    type: "terrestrial", giant: false,
    diameterKm: 12756, distanceMkm: 149.6, orbitDays: 365.2, dayHours: 24.0,
    gravity: 9.8, tempC: 15, moons: 1, rings: false,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html",
    text: {
      tr: { name: "Dünya", description: "Bilinen tek yaşam barındıran gezegen. Küresel manyetik alanı vardır ve tek doğal uydusu Ay'dır." },
      en: { name: "Earth", description: "The only planet known to host life. It has a global magnetic field and a single natural satellite, the Moon." },
      es: { name: "Tierra", description: "El único planeta que se sabe que alberga vida. Tiene un campo magnético global y un único satélite natural, la Luna." }
    }
  },
  {
    id: "mars", orbit: 41, size: 1.5, period: 160, phase: 0.2,
    type: "terrestrial", giant: false,
    diameterKm: 6792, distanceMkm: 228.0, orbitDays: 687.0, dayHours: 24.7,
    gravity: 3.7, tempC: -65, moons: 2, rings: false,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    text: {
      tr: { name: "Mars", description: "Soğuk, çok ince atmosferli kayalık bir gezegen. Bir günü Dünya gününe çok yakındır (24,7 saat). İki küçük uydusu vardır." },
      en: { name: "Mars", description: "A cold rocky planet with a very thin atmosphere. Its day is very close to an Earth day (24.7 hours). It has two small moons." },
      es: { name: "Marte", description: "Un planeta rocoso y frío con una atmósfera muy delgada. Su día es muy parecido al terrestre (24,7 horas). Tiene dos lunas pequeñas." }
    }
  },
  {
    id: "jupiter", orbit: 55, size: 4.6, period: 260, phase: 0.85,
    type: "gas", giant: true,
    diameterKm: 142984, distanceMkm: 778.5, orbitDays: 4331, dayHours: 9.9,
    gravity: 23.1, tempC: -110, moons: 95, rings: true,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html",
    text: {
      tr: { name: "Jüpiter", description: "Güneş Sistemi'nin en büyük gezegeni ve en hızlı dönenidir; bir günü yalnızca 9,9 saat sürer. Bir gaz devidir ve halka sistemi vardır." },
      en: { name: "Jupiter", description: "The largest planet in the Solar System and also the fastest rotating one; its day lasts only 9.9 hours. It is a gas giant with a ring system." },
      es: { name: "Júpiter", description: "El planeta más grande del Sistema Solar y también el que gira más rápido: su día dura solo 9,9 horas. Es un gigante gaseoso con un sistema de anillos." }
    }
  },
  {
    id: "saturn", orbit: 69, size: 3.8, period: 340, phase: 0.5,
    type: "gas", giant: true,
    diameterKm: 120536, distanceMkm: 1432.0, orbitDays: 10747, dayHours: 10.7,
    gravity: 9.0, tempC: -140, moons: 274, rings: true,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html",
    text: {
      tr: { name: "Satürn", description: "Belirgin halka sistemiyle tanınan bir gaz devi. Ortalama yoğunluğu 687 kg/m³ ile suyun yoğunluğundan (yaklaşık 1000 kg/m³) düşüktür." },
      en: { name: "Saturn", description: "A gas giant known for its prominent ring system. Its mean density of 687 kg/m³ is lower than that of water (about 1000 kg/m³)." },
      es: { name: "Saturno", description: "Un gigante gaseoso conocido por su destacado sistema de anillos. Su densidad media de 687 kg/m³ es menor que la del agua (unos 1000 kg/m³)." }
    }
  },
  {
    id: "uranus", orbit: 83, size: 2.8, period: 420, phase: 0.15,
    type: "ice", giant: true,
    diameterKm: 51118, distanceMkm: 2867.0, orbitDays: 30589, dayHours: 17.2,
    gravity: 8.7, tempC: -195, moons: 28, rings: true,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html",
    text: {
      tr: { name: "Uranüs", description: "Bir buz devi. Dönme ekseni yörünge düzlemine göre 97,8° eğiktir; bu yüzden neredeyse yan yatmış gibi döner ve ters yönde (retrograd) dönmektedir." },
      en: { name: "Uranus", description: "An ice giant. Its rotation axis is tilted 97.8° to its orbit, so it spins almost on its side, and in the retrograde direction." },
      es: { name: "Urano", description: "Un gigante helado. Su eje de rotación está inclinado 97,8° respecto a su órbita, por lo que gira casi tumbado y en sentido retrógrado." }
    }
  },
  {
    id: "neptune", orbit: 96, size: 2.7, period: 500, phase: 0.6,
    type: "ice", giant: true,
    diameterKm: 49528, distanceMkm: 4515.0, orbitDays: 59800, dayHours: 16.1,
    gravity: 11.0, tempC: -200, moons: 16, rings: true,
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html",
    text: {
      tr: { name: "Neptün", description: "Güneş'e en uzak gezegen ve bir buz devi. Yörüngesini tamamlaması 59.800 Dünya günü sürer." },
      en: { name: "Neptune", description: "The planet farthest from the Sun, and an ice giant. One orbit takes 59,800 Earth days." },
      es: { name: "Neptuno", description: "El planeta más alejado del Sol y un gigante helado. Una órbita completa dura 59.800 días terrestres." }
    }
  }
];

/* Arayüz metinleri */
const SOLAR_UI = {
  tr: {
    viewLabel: "Güneş Sistemi",
    back: "Samanyolu'na dön",
    hint: "Bilgi için bir gezegene tıkla",
    galaxyHint: "Girmek için çift tıkla",
    close: "Kapat",
    types: { terrestrial: "Karasal gezegen", gas: "Gaz devi", ice: "Buz devi" },
    facts: {
      diameter: "Çap", distance: "Güneş'e uzaklık", orbit: "Yörünge süresi",
      day: "Gün uzunluğu", gravity: "Yüzey çekimi", temp: "Ortalama sıcaklık",
      moons: "Uydu sayısı", rings: "Halka sistemi"
    },
    units: { km: "km", distance: "milyon km", days: "gün", hours: "saat", gravity: "m/s²", temp: "°C" },
    yes: "Var", no: "Yok",
    giantNote: "Çekim ve sıcaklık değerleri, katı yüzey olmadığı için 1 bar basınç seviyesine aittir.",
    source: "Kaynak",
    accessed: "Erişim tarihi: 8 Aralık 2026",
    sourceName: "NASA NSSDCA, Gezegen Bilgi Çizelgesi (Planetary Fact Sheet)",
    opensNewTab: "yeni sekmede açılır"
  },
  en: {
    viewLabel: "Solar System",
    back: "Back to the Milky Way",
    hint: "Click a planet for details",
    galaxyHint: "Double-click to enter",
    close: "Close",
    types: { terrestrial: "Terrestrial planet", gas: "Gas giant", ice: "Ice giant" },
    facts: {
      diameter: "Diameter", distance: "Distance from Sun", orbit: "Orbital period",
      day: "Length of day", gravity: "Surface gravity", temp: "Mean temperature",
      moons: "Number of moons", rings: "Ring system"
    },
    units: { km: "km", distance: "million km", days: "days", hours: "hours", gravity: "m/s²", temp: "°C" },
    yes: "Yes", no: "No",
    giantNote: "Gravity and temperature values refer to the 1 bar pressure level, since there is no solid surface.",
    source: "Source",
    accessed: "Accessed: December 8, 2026",
    sourceName: "NASA NSSDCA, Planetary Fact Sheet",
    opensNewTab: "opens in a new tab"
  },
  es: {
    viewLabel: "Sistema Solar",
    back: "Volver a la Vía Láctea",
    hint: "Haz clic en un planeta para ver detalles",
    galaxyHint: "Doble clic para entrar",
    close: "Cerrar",
    types: { terrestrial: "Planeta rocoso", gas: "Gigante gaseoso", ice: "Gigante helado" },
    facts: {
      diameter: "Diámetro", distance: "Distancia al Sol", orbit: "Período orbital",
      day: "Duración del día", gravity: "Gravedad superficial", temp: "Temperatura media",
      moons: "Número de lunas", rings: "Sistema de anillos"
    },
    units: { km: "km", distance: "millones de km", days: "días", hours: "horas", gravity: "m/s²", temp: "°C" },
    yes: "Sí", no: "No",
    giantNote: "Los valores de gravedad y temperatura corresponden al nivel de presión de 1 bar, pues no hay superficie sólida.",
    source: "Fuente",
    accessed: "Consultado: 8 de diciembre de 2026",
    sourceName: "NASA NSSDCA, Hoja de datos planetarios (Planetary Fact Sheet)",
    opensNewTab: "se abre en una pestaña nueva"
  }
};
/* ============================================================
   Güneş
   Kaynak: NASA NSSDCA, Sun Fact Sheet
   https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html
   ============================================================ */
const SUN = {
  id: "sun",
  sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html",
  text: {
    tr: {
      name: "Güneş",
      category: "Yıldız",
      description: "Güneş Sistemi'nin merkezindeki yıldız; gezegenlerin hepsi onun çevresinde dolanır. Kütlesi Dünya'nın yaklaşık 332.900 katıdır. Dönüş hızı enleme göre değişir; verilen dönme süresi 16° enlem için kabul edilen değerdir. Fotosferin üst kısmında sıcaklık yaklaşık 4400 K, alt kısmında yaklaşık 6600 K'dir.",
      facts: [
        ["Kütle", "1,9884 × 10³⁰ kg (Dünya'nın yaklaşık 332.900 katı)"],
        ["Hacim", "1,412 × 10¹⁸ km³ (Dünya'nın yaklaşık 1.304.000 katı)"],
        ["Dönme süresi", "609,12 saat (≈ 25,4 gün, 16° enlemde)"],
        ["Etkin sıcaklık", "5772 K (≈ 5499 °C)"],
        ["Eksen eğikliği", "7,25°"],
        ["Yakın yıldızlara göre hızı", "19,4 km/s"]
      ]
    },
    en: {
      name: "Sun",
      category: "Star",
      description: "The star at the center of the Solar System; all the planets orbit around it. Its mass is about 332,900 times that of Earth. Its rotation rate varies with latitude; the rotation period given is the adopted value for 16° latitude. Temperature is about 4400 K at the top of the photosphere and about 6600 K at the bottom.",
      facts: [
        ["Mass", "1.9884 × 10³⁰ kg (about 332,900 Earths)"],
        ["Volume", "1.412 × 10¹⁸ km³ (about 1,304,000 Earths)"],
        ["Rotation period", "609.12 hours (≈ 25.4 days, at 16° latitude)"],
        ["Effective temperature", "5772 K (≈ 5499 °C)"],
        ["Axial tilt (obliquity)", "7.25°"],
        ["Speed relative to nearby stars", "19.4 km/s"]
      ]
    },
    es: {
      name: "Sol",
      category: "Estrella",
      description: "La estrella en el centro del Sistema Solar; todos los planetas giran a su alrededor. Su masa es unas 332.900 veces la de la Tierra. Su velocidad de rotación varía con la latitud; el período indicado es el valor adoptado a 16° de latitud. La temperatura es de unos 4400 K en la parte superior de la fotosfera y de unos 6600 K en la inferior.",
      facts: [
        ["Masa", "1,9884 × 10³⁰ kg (unas 332.900 veces la Tierra)"],
        ["Volumen", "1,412 × 10¹⁸ km³ (unas 1.304.000 veces la Tierra)"],
        ["Período de rotación", "609,12 horas (≈ 25,4 días, a 16° de latitud)"],
        ["Temperatura efectiva", "5772 K (≈ 5499 °C)"],
        ["Oblicuidad", "7,25°"],
        ["Velocidad respecto a estrellas cercanas", "19,4 km/s"]
      ]
    }
  }
};