// Proyecto académico: página interactiva inspirada en Nasa Histoires.
const artData = {
  logo: { name: 'Nasa Histoires', category: 'IDENTIDAD VISUAL', description: 'Los girasoles y las flores rodean el logotipo y le dan una identidad cálida, orgánica y nostálgica.', alt: 'Logotipo con flores', image: 'logo.webp', link: 'https://www.youtube.com/@nasahistoires1', linkText: 'Conocer a la banda ↗' },
  cactus: { name: 'Cactus', category: 'FLORA', description: 'Un contraste entre la fragilidad y la fuerza. Los cactus, el naranja intenso y el verde forman parte del lenguaje visual de este jardín.', alt: 'Persona en un jardín de cactus', image: 'cactus.webp', link: 'https://youtu.be/6iT_1LvYV1M', linkText: 'Escuchar Cactus ↗' },
  ballenas: { name: 'Ballenas', category: 'FAUNA', description: 'Dos criaturas rosadas flotan entre ramas y flores, en un paisaje de amarillo brillante y pequeñas pinceladas rojas.', alt: 'Ballenas rosadas y violetas', image: 'ballenas.webp', link: 'https://www.youtube.com/watch?v=jwtigqtpgi0', linkText: 'Escuchar Ballenas ↗' },
  viajero: { name: 'El viajero', category: 'ILUSTRACIÓN', description: 'Una criatura fantástica con alas, sombrero y bastón. Una interpretación visual del misterio, la imaginación y los mundos por recorrer.', alt: 'Criatura fantástica en una embarcación', image: 'viajero.webp', link: null }
};

const introAudio = document.getElementById('intro-audio');
const audioToggle = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-label');
const audioStatus = document.getElementById('audio-status');
const audioDialog = document.getElementById('audio-dialog');
const audioFile = document.getElementById('audio-file');
const stopAudio = document.getElementById('stop-audio');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let introStarted = false;
let objectAudioURL = null;
let audioFileName = 'Girasol · Nasa Histoires';
let defaultAvailable = true;

function updateAudioButton() {
  const playing = !introAudio.paused && !introAudio.ended;
  audioToggle.classList.toggle('playing', playing);
  audioToggle.setAttribute('aria-pressed', String(playing));
  audioToggle.setAttribute('aria-label', playing ? 'Pausar música de introducción' : 'Reproducir música de introducción');
  audioLabel.textContent = playing ? 'Pausar intro' : introAudio.ended ? 'Repetir intro' : introStarted ? 'Continuar intro' : 'Escuchar intro';
}
function playIntro(restart = false) {
  introAudio.volume = 0.92;
  introAudio.muted = false;
  if (restart || introAudio.ended) introAudio.currentTime = 0;
  return introAudio.play().then(() => {
    introStarted = true;
    updateAudioButton();
    return true;
  }).catch(() => {
    // El audio se inicia mediante un clic en la portada o en el botón de sonido.
    updateAudioButton();
    return false;
  });
}
introAudio.addEventListener('play', updateAudioButton);
introAudio.addEventListener('pause', updateAudioButton);
introAudio.addEventListener('ended', updateAudioButton);
introAudio.addEventListener('error', () => {
  if (!objectAudioURL) defaultAvailable = false;
  audioStatus.textContent = 'No se pudo abrir el archivo. Puedes elegir otro audio.';
  updateAudioButton();
});
audioToggle.addEventListener('click', () => {
  if (!defaultAvailable && !objectAudioURL) {
    audioDialog.showModal();
    return;
  }
  if (!introAudio.paused) {
    introAudio.pause();
    updateAudioButton();
  } else playIntro(introAudio.ended);
});
document.getElementById('audio-settings').addEventListener('click', () => audioDialog.showModal());
document.getElementById('close-audio').addEventListener('click', () => audioDialog.close());
audioFile.addEventListener('change', () => {
  const file = audioFile.files[0];
  if (!file) return;
  introAudio.pause();
  if (objectAudioURL) URL.revokeObjectURL(objectAudioURL);
  objectAudioURL = URL.createObjectURL(file);
  introAudio.src = objectAudioURL;
  audioFileName = file.name;
  audioStatus.textContent = 'Audio seleccionado: ' + audioFileName;
  stopAudio.hidden = false;
  introStarted = false;
  audioDialog.close();
  playIntro(true);
});
stopAudio.addEventListener('click', () => {
  introAudio.pause();
  if (objectAudioURL) URL.revokeObjectURL(objectAudioURL);
  objectAudioURL = null;
  introAudio.src = 'intro.mp3';
  defaultAvailable = true;
  introAudio.load();
  audioFile.value = '';
  audioFileName = 'Girasol · Nasa Histoires';
  audioStatus.textContent = 'Fragmento de ' + audioFileName;
  stopAudio.hidden = true;
  introStarted = false;
  updateAudioButton();
});
document.getElementById('enter-button').addEventListener('click', () => {
  if (!introStarted && introAudio.paused && (defaultAvailable || objectAudioURL)) playIntro();
  document.getElementById('banda').scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth'});
  history.replaceState(null, '', '#banda');
});
// El audio se inicia en intro.js mediante una interacción real del usuario.

const artDialog = document.getElementById('art-dialog');
function openArt(key) {
  const item = artData[key];
  if (!item) return;
  const image = document.getElementById('art-image');
  image.src = item.image;
  image.alt = item.alt;
  document.getElementById('art-category').textContent = item.category;
  document.getElementById('art-title').textContent = item.name;
  document.getElementById('art-description').textContent = item.description;
  const link = document.getElementById('art-link');
  link.hidden = !item.link;
  if (item.link) {
    link.href = item.link;
    link.textContent = item.linkText;
  }
  artDialog.setAttribute('aria-label', item.name);
  artDialog.showModal();
}
document.querySelectorAll('[data-art]').forEach(button => button.addEventListener('click', () => openArt(button.dataset.art)));
document.getElementById('close-art').addEventListener('click', () => artDialog.close());
[artDialog, audioDialog].forEach(dialog => dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
}));

// Destaca en el menú la sección visible.
const links = Array.from(document.querySelectorAll('.nav-link'));
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      links.forEach(link => link.classList.toggle('active', link.hash === '#' + entry.target.id));
    }
  }
}, { threshold: 0.4 });
document.querySelectorAll('main section').forEach(section => sectionObserver.observe(section));

document.querySelector('#game button').addEventListener('click',()=>openArt('logo'));

