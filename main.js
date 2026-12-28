const box = document.getElementById("zoomBox");
const img = document.getElementById("zoomImg");
const imgList = 26;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

let isZoomed = false;
let x = 0;
let y = 0;

let level = 1;
let zoomScore = 0;
let maxClicks = 3;
let clicks = 0;

// Gestion du cache
function getUsedImages() {
  const cache = JSON.parse(localStorage.getItem("usedImages")) || {};
  const now = Date.now();

  for (const [image, timestamp] of Object.entries(cache)) {
    if (now - timestamp >= CACHE_DURATION) {
      delete cache[image];
    }
  }

  localStorage.setItem("usedImages", JSON.stringify(cache));

  return cache;
}

// Sélection d'une image aléatoire sans répétition
function getRandomImage() {
  const cache = getUsedImages();

  const availableImages = Array.from(
    { length: imgList },
    (_, i) => i + 1,
  ).filter((id) => !cache[id]);

  // Si toutes les images sont utilisées
  if (availableImages.length === 0) {
    localStorage.removeItem("usedImages");
    return getRandomImage();
  }

  const randomId =
    availableImages[Math.floor(Math.random() * availableImages.length)];

  cache[randomId] = Date.now();

  localStorage.setItem("usedImages", JSON.stringify(cache));

  return `/cineguessr/img/${randomId}.jpg`;
}

// Gestion du zoom
function zoom(zoomLevel, x, y) {
  img.style.transformOrigin = `${x}% ${y}%`;
  img.style.transform = `scale(${zoomLevel})`;
}

function normalZoom() {
  img.style.transformOrigin = "center center";
  img.style.transform = "scale(1)";
  isZoomed = false;
}

function randomZoom(level) {
  const zoomLevel = Math.random() * level + level;

  x = Math.random() * 100;
  y = Math.random() * 100;

  zoom(zoomLevel, x, y);
  isZoomed = true;
}

// Calcul du zoom
function calculateZoom() {
  const resolution = Math.max(img.naturalWidth, img.naturalHeight);

  level = Math.max(2, resolution / 250);

  maxClicks = 3;

  zoomScore = (level - 1) / (Math.pow(2, maxClicks) - 1);

  clicks = 0;

  randomZoom(level);
}

// Chargement initial
img.onload = () => {
  calculateZoom();
};

img.src = getRandomImage();

// Bouton de zoom
document.querySelector("#button").addEventListener("click", () => {
  if (clicks < maxClicks) {
    level -= zoomScore;
    zoomScore *= 2;
    clicks++;

    if (clicks === maxClicks) {
      level = 1;
    }

    zoom(level, x, y);

    console.log("Zoom :", level);
  }
});

document.querySelector("#new").addEventListener("click", () => {
  img.src = getRandomImage();
});
