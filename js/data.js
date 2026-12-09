"use strict";

const NO_SOURCE = {
  tr: "Kaynakta sayısal değer verilmiyor",
  en: "No numeric value given in the source",
  es: "La fuente no da un valor numérico"
};

const SRC = {
  spitzer: {
    label: "NASA/JPL-Caltech Spitzer: The Milky Way Galaxy (Annotated)",
    url: "https://www.spitzer.caltech.edu/image/ssc2008-10b1-the-milky-way-galaxy-annotated"
  },
  spitzerGC: {
    label: "NASA/JPL-Caltech: Looking Towards the Galactic Center",
    url: "https://coolcosmos.ipac.caltech.edu/images/102"
  },
  nasaMW: {
    label: "NASA Imagine the Universe: The Milky Way Galaxy",
    url: "https://imagine.gsfc.nasa.gov/science/featured_science/milkyway"
  },
  chandra: {
    label: "NASA Chandra: Milky Way illustrations",
    url: "https://chandra.si.edu/resources/illustrations/milkyWay.html"
  }
};

/* ---------- Kaynak satırını balona yazar ---------- */
const SOURCE_LABEL = { tr: "Kaynak", en: "Source", es: "Fuente" };
const SOURCE_NONE = {
  tr: "Kaynak: henüz eklenmedi",
  en: "Source: not added yet",
  es: "Fuente: aún no añadida"
};

function renderSources(container, sources, lang) {
  container.textContent = "";

  if (!sources || !sources.length) {
    container.textContent = SOURCE_NONE[lang] || SOURCE_NONE.tr;
    return;
  }

  container.appendChild(
    document.createTextNode((SOURCE_LABEL[lang] || SOURCE_LABEL.tr) + ": ")
  );

  sources.forEach((source, index) => {
    if (index > 0) container.appendChild(document.createTextNode(" · "));
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.label;
    container.appendChild(link);
  });
}

/* ---------- Samanyolu'nun kendisi (boş bir yere tıklayınca açılır) ---------- */
const MILKY_WAY_OBJECT = {
  id: "milky-way",
  sources: [SRC.nasaMW, SRC.chandra, SRC.spitzer, SRC.spitzerGC],
  text: {
    tr: {
      name: "Samanyolu Galaksisi",
      category: "Çubuklu spiral galaksi",
      size: "Yıldız diski yaklaşık 100.000 ışık yılı çapında",
      distance: "Dünya bu galaksinin içinde; Güneş, merkeze yaklaşık 27.000 ışık yılı uzakta",
      description: "İçinde yaşadığımız galaksi. Yukarıdan bakılsa dev bir fırıldağa benzer; yaklaşık 14 milyar yıl önce oluşmuş bir spiral galaksidir. Spitzer verileri, spiral yapıya merkezdeki çubuğun uçlarından uzanan iki ana kolun (Scutum-Centaurus ve Perseus) egemen olduğunu gösterdi. Norma ve Sagittarius kolları daha belirsiz küçük kollardır."
    },
    en: {
      name: "Milky Way Galaxy",
      category: "Barred spiral galaxy",
      size: "Stellar disk about 100,000 light-years across",
      distance: "Earth is inside this galaxy; the Sun is about 27,000 light-years from the center",
      description: "The galaxy we live in. Seen from above it would look like a giant pinwheel; it is a spiral galaxy that formed about 14 billion years ago. Spitzer data showed that its spiral structure is dominated by two major arms (Scutum-Centaurus and Perseus) extending from the ends of the central bar. The Norma and Sagittarius arms are fainter minor arms."
    },
    es: {
      name: "Vía Láctea",
      category: "Galaxia espiral barrada",
      size: "Disco estelar de unos 100.000 años luz de diámetro",
      distance: "La Tierra está dentro de esta galaxia; el Sol está a unos 27.000 años luz del centro",
      description: "La galaxia en la que vivimos. Vista desde arriba parecería un gran molinillo; es una galaxia espiral formada hace unos 14.000 millones de años. Los datos de Spitzer mostraron que su estructura espiral está dominada por dos brazos principales (Escudo-Centauro y Perseo) que salen de los extremos de la barra central. Los brazos de Norma y Sagitario son brazos menores y más tenues."
    }
  }
};

/* Haritadaki konumlar şematiktir, ölçekli değildir. */
const GALAXY_OBJECTS = [
  {
    id: "sagittarius-a-star",
    placement: { kind: "center" },
    sources: [],
    text: {
      tr: { name: "Sagittarius A*", category: "Süper kütleli kara delik", size: "Kütlesi yaklaşık 4 milyon Güneş kütlesi", distance: "Yaklaşık 26.000–27.000 ışık yılı", description: "Samanyolu'nun merkezinde bulunan süper kütleli kara delik. Çevresindeki yıldızların yörüngeleri izlenerek varlığı kanıtlandı. 2022'de Event Horizon Telescope ile görüntüsü yayımlandı." },
      en: { name: "Sagittarius A*", category: "Supermassive black hole", size: "Mass of about 4 million Suns", distance: "About 26,000–27,000 light-years", description: "The supermassive black hole at the center of the Milky Way. Its existence was established by tracking the orbits of stars around it. Its image was released in 2022 by the Event Horizon Telescope." },
      es: { name: "Sagitario A*", category: "Agujero negro supermasivo", size: "Masa de unos 4 millones de soles", distance: "Unos 26.000–27.000 años luz", description: "El agujero negro supermasivo en el centro de la Vía Láctea. Su existencia se demostró siguiendo las órbitas de las estrellas a su alrededor. En 2022 el Event Horizon Telescope publicó su imagen." }
    }
  },
  {
    id: "galactic-bar",
    placement: { kind: "fixed", x: 60.5, y: 44.3 },
    sources: [SRC.spitzerGC, SRC.spitzer],
    text: {
      tr: { name: "Galaktik Çubuk", category: "Merkezi yapı", size: NO_SOURCE.tr, distance: "Galaksi merkezinde", description: "Galaksinin merkezindeki kalın, yıldızlardan oluşan çubuk. İki ana kol (Scutum-Centaurus ve Perseus) bu çubuğun uçlarına bağlanır; bu yüzden Samanyolu çubuklu spiral galaksi olarak sınıflandırılır. Haritadaki konumu temsilidir." },
      en: { name: "Galactic Bar", category: "Central structure", size: NO_SOURCE.en, distance: "At the galactic center", description: "The thick bar of stars at the center of the galaxy. The two major arms (Scutum-Centaurus and Perseus) attach to its ends, which is why the Milky Way is classified as a barred spiral galaxy. Its position on the map is representative." },
      es: { name: "Barra galáctica", category: "Estructura central", size: NO_SOURCE.es, distance: "En el centro galáctico", description: "La gruesa barra de estrellas en el centro de la galaxia. Los dos brazos principales (Escudo-Centauro y Perseo) se unen a sus extremos, por eso la Vía Láctea se clasifica como galaxia espiral barrada. Su posición en el mapa es representativa." }
    }
  },
  {
    id: "solar-system",
    placement: { kind: "interarm", afterArm: 1, r: 0.26 },
    sources: [SRC.spitzerGC],
    text: {
      tr: { name: "Güneş Sistemi", category: "Gezegen sistemi", size: "Güneş'ten Neptün'e yaklaşık 30 AU", distance: "Dünya, Güneş Sistemi'nin içinde", description: "Güneş ile onun çekim alanında dolanan gezegenler, cüce gezegenler, uydular, asteroitler ve kuyruklu yıldızlardan oluşur. Galaksi merkezinden yaklaşık 27.000 ışık yılı uzaktadır ve Sagittarius ile Perseus kolları arasındaki küçük, kısmi Orion Kolu'nun (Orion Spur) yakınında yer alır." },
      en: { name: "Solar System", category: "Planetary system", size: "About 30 AU from the Sun to Neptune", distance: "Earth is inside the Solar System", description: "Made up of the Sun and the planets, dwarf planets, moons, asteroids and comets bound to it by gravity. It lies about 27,000 light-years from the galactic center, near the small, partial Orion Arm (Orion Spur) between the Sagittarius and Perseus arms." },
      es: { name: "Sistema Solar", category: "Sistema planetario", size: "Unos 30 UA del Sol a Neptuno", distance: "La Tierra está dentro del Sistema Solar", description: "Formado por el Sol y los planetas, planetas enanos, lunas, asteroides y cometas ligados a él por la gravedad. Está a unos 27.000 años luz del centro galáctico, cerca del pequeño brazo parcial de Orión (Espolón de Orión), entre los brazos de Sagitario y Perseo." }
    }
  },
  {
    id: "perseus-arm",
    placement: { kind: "arm", arm: 2, r: 0.38 },
    sources: [SRC.spitzerGC, SRC.spitzer],
    text: {
      tr: { name: "Perseus Kolu", category: "Ana spiral kol", size: "En yüksek genç ve yaşlı yıldız yoğunluğuna sahip iki ana koldan biri", distance: "Güneş, Perseus ve Sagittarius kolları arasındaki Orion Kolu'nda yer alır", description: "Samanyolu'nun iki ana kolundan biri. Merkezdeki kalın çubuğun bir ucuna bağlanır. Ana kollar hem genç hem yaşlı yıldızların en yoğun olduğu bölgelerdir." },
      en: { name: "Perseus Arm", category: "Major spiral arm", size: "One of the two major arms, with the highest densities of young and old stars", distance: "The Sun lies in the Orion Arm, between the Sagittarius and Perseus arms", description: "One of the two major arms of the Milky Way. It attaches to one end of the thick central bar. The major arms hold the highest densities of both young and old stars." },
      es: { name: "Brazo de Perseo", category: "Brazo espiral principal", size: "Uno de los dos brazos principales, con las mayores densidades de estrellas jóvenes y viejas", distance: "El Sol está en el Brazo de Orión, entre los brazos de Sagitario y Perseo", description: "Uno de los dos brazos principales de la Vía Láctea. Se une a un extremo de la gruesa barra central. Los brazos principales concentran las mayores densidades de estrellas, tanto jóvenes como viejas." }
    }
  },
  {
    id: "scutum-centaurus-arm",
    placement: { kind: "arm", arm: 0, r: 0.31 },
    sources: [SRC.spitzerGC, SRC.spitzer],
    text: {
      tr: { name: "Scutum-Centaurus Kolu", category: "Ana spiral kol", size: "En yüksek genç ve yaşlı yıldız yoğunluğuna sahip iki ana koldan biri", distance: NO_SOURCE.tr, description: "Samanyolu'nun iki ana kolundan biri. Merkezdeki kalın çubuğun bir ucuna bağlanır. Ana kollar hem genç hem yaşlı yıldızların en yoğun olduğu bölgelerdir." },
      en: { name: "Scutum-Centaurus Arm", category: "Major spiral arm", size: "One of the two major arms, with the highest densities of young and old stars", distance: NO_SOURCE.en, description: "One of the two major arms of the Milky Way. It attaches to one end of the thick central bar. The major arms hold the highest densities of both young and old stars." },
      es: { name: "Brazo Escudo-Centauro", category: "Brazo espiral principal", size: "Uno de los dos brazos principales, con las mayores densidades de estrellas jóvenes y viejas", distance: NO_SOURCE.es, description: "Uno de los dos brazos principales de la Vía Láctea. Se une a un extremo de la gruesa barra central. Los brazos principales concentran las mayores densidades de estrellas, tanto jóvenes como viejas." }
    }
  },
  {
    id: "sagittarius-arm",
    placement: { kind: "arm", arm: 1, r: 0.2 },
    sources: [SRC.spitzerGC, SRC.spitzer],
    text: {
      tr: { name: "Sagittarius Kolu", category: "Küçük spiral kol", size: "Ana kollar arasında yer alan, daha az belirgin küçük kol", distance: "Güneş'in bulunduğu Orion Kolu, Sagittarius ile Perseus arasındadır", description: "Eskiden dört ana koldan biri sayılırdı; Spitzer'in kızılötesi verilerinden sonra küçük kol olarak yeniden sınıflandırıldı. Ağırlıklı olarak gaz ve yıldız oluşum bölgeleri içerir. Haritadaki konumu şematiktir." },
      en: { name: "Sagittarius Arm", category: "Minor spiral arm", size: "A fainter minor arm located between the major arms", distance: "The Sun's Orion Arm lies between Sagittarius and Perseus", description: "Once counted among four major arms, it was reclassified as a minor arm after Spitzer's infrared data. It is filled mainly with gas and pockets of star formation. Its position on the map is schematic." },
      es: { name: "Brazo de Sagitario", category: "Brazo espiral menor", size: "Un brazo menor y más tenue, situado entre los brazos principales", distance: "El Brazo de Orión, donde está el Sol, queda entre Sagitario y Perseo", description: "Antes se contaba entre los cuatro brazos principales; tras los datos infrarrojos de Spitzer se reclasificó como brazo menor. Contiene sobre todo gas y focos de formación estelar. Su posición en el mapa es esquemática." }
    }
  },
  {
    id: "norma-arm",
    placement: { kind: "arm", arm: 3, r: 0.28 },
    sources: [SRC.spitzerGC, SRC.spitzer],
    text: {
      tr: { name: "Norma (Dış) Kolu", category: "Küçük spiral kol", size: "Ana kollar arasında yer alan, daha az belirgin küçük kol", distance: NO_SOURCE.tr, description: "Eskiden dört ana koldan biri sayılırdı; Spitzer'in kızılötesi verilerinden sonra küçük kol olarak yeniden sınıflandırıldı. Ağırlıklı olarak gaz ve yıldız oluşum bölgeleri içerir. Haritadaki konumu şematiktir." },
      en: { name: "Norma (Outer) Arm", category: "Minor spiral arm", size: "A fainter minor arm located between the major arms", distance: NO_SOURCE.en, description: "Once counted among four major arms, it was reclassified as a minor arm after Spitzer's infrared data. It is filled mainly with gas and pockets of star formation. Its position on the map is schematic." },
      es: { name: "Brazo de Norma (exterior)", category: "Brazo espiral menor", size: "Un brazo menor y más tenue, situado entre los brazos principales", distance: NO_SOURCE.es, description: "Antes se contaba entre los cuatro brazos principales; tras los datos infrarrojos de Spitzer se reclasificó como brazo menor. Contiene sobre todo gas y focos de formación estelar. Su posición en el mapa es esquemática." }
    }
  },
  {
    id: "large-magellanic-cloud",
    placement: { kind: "fixed", x: 87, y: 15 },
    sources: [],
    text: {
      tr: { name: "Büyük Macellan Bulutu", category: "Uydu galaksi (düzensiz cüce galaksi)", size: "Çapı yaklaşık 14.000 ışık yılı", distance: "Yaklaşık 160.000 ışık yılı", description: "Samanyolu'nun çevresinde dolanan en büyük uydu galaksilerden biri. Güney yarımküreden çıplak gözle görülebilir. Haritadaki konumu temsilidir." },
      en: { name: "Large Magellanic Cloud", category: "Satellite galaxy (irregular dwarf galaxy)", size: "About 14,000 light-years across", distance: "About 160,000 light-years", description: "One of the largest satellite galaxies orbiting the Milky Way. It is visible to the naked eye from the Southern Hemisphere. Its position on the map is representative." },
      es: { name: "Gran Nube de Magallanes", category: "Galaxia satélite (galaxia enana irregular)", size: "Unos 14.000 años luz de diámetro", distance: "Unos 160.000 años luz", description: "Una de las mayores galaxias satélite que orbitan la Vía Láctea. Se ve a simple vista desde el hemisferio sur. Su posición en el mapa es representativa." }
    }
  },
  {
    id: "small-magellanic-cloud",
    placement: { kind: "fixed", x: 12, y: 86 },
    sources: [],
    text: {
      tr: { name: "Küçük Macellan Bulutu", category: "Uydu galaksi (düzensiz cüce galaksi)", size: "Çapı yaklaşık 7.000 ışık yılı", distance: "Yaklaşık 200.000 ışık yılı", description: "Samanyolu'nun uydu galaksilerinden biri; Büyük Macellan Bulutu'ndan daha küçüktür. Güney yarımküreden çıplak gözle görülebilir. Haritadaki konumu temsilidir." },
      en: { name: "Small Magellanic Cloud", category: "Satellite galaxy (irregular dwarf galaxy)", size: "About 7,000 light-years across", distance: "About 200,000 light-years", description: "One of the Milky Way's satellite galaxies, smaller than the Large Magellanic Cloud. It is visible to the naked eye from the Southern Hemisphere. Its position on the map is representative." },
      es: { name: "Pequeña Nube de Magallanes", category: "Galaxia satélite (galaxia enana irregular)", size: "Unos 7.000 años luz de diámetro", distance: "Unos 200.000 años luz", description: "Una de las galaxias satélite de la Vía Láctea, más pequeña que la Gran Nube de Magallanes. Se ve a simple vista desde el hemisferio sur. Su posición en el mapa es representativa." }
    }
  }
];

// Samanyolu'nun kendisi dahil, id'ye göre nesneyi bulur
function findGalaxyObject(id) {
  if (id === MILKY_WAY_OBJECT.id) return MILKY_WAY_OBJECT;
  return GALAXY_OBJECTS.find((item) => item.id === id);
}

function getGalaxyObjectText(object, lang) {
  return object.text[lang] || object.text.tr;
}