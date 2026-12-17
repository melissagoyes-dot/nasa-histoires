// INTRODUCCIÓN: carátula, dibujo botánico progresivo, música y transición.
// Todo se ejecuta en el navegador. Phaser está incluido localmente.
const introScreen = document.getElementById('intro-screen');
const siteContent = document.getElementById('site-content');
const introStart = document.getElementById('intro-start');
const introStartText = document.getElementById('intro-start-text');
const introSound = document.getElementById('intro-sound');
const introSoundLabel = document.getElementById('intro-sound-label');
const introAudioStatus = document.getElementById('intro-audio-status');
const introEntry = document.getElementById('intro-entry');
const introEnter = document.getElementById('intro-enter');
let introDrawingGame = null;
let drawingStart = 0;
let started = false;
let finished = false;
let revealTimer;
let pulseFrame;

// Los lienzos dejan pasar los clics. Las coordenadas se toman del contenedor visible.
function trackPaper(stage){
  const point={x:-1,y:-1};
  stage.addEventListener('pointermove',event=>{
    const box=stage.getBoundingClientRect();
    point.x=(event.clientX-box.left)/box.width;
    point.y=(event.clientY-box.top)/box.height;
  });
  const reset=()=>{point.x=point.y=-1;};
  stage.addEventListener('pointerleave',reset);
  stage.addEventListener('pointercancel',reset);
  return point;
}
const coverPointer=trackPaper(introScreen);
const heroPointer=trackPaper(document.getElementById('game'));
let storyGroups;
CrayonSketch.atlas.addEventListener('load',()=>{
  gardenTick=-1;
  if(reducedMotion && gardenVisible)animateGarden(0);
  const scene=introDrawingGame?.scene?.getScene('botanical-intro');
  if(scene?.board)scene.renderDrawing(drawingStart?(reducedMotion?6500:performance.now()-drawingStart):-1);
});
const garden=document.getElementById('story-garden');
const gardenContext=garden.getContext('2d');
let gardenTick=-1, gardenVisible=false;
function animateGarden(time){
  if(!gardenVisible)return;
  const tick=reducedMotion?0:Math.floor(time/100);
  if(storyGroups && tick!==gardenTick){
    CrayonSketch.render(gardenContext,storyGroups,1000,1000,6500,reducedMotion,tick,true,heroPointer);
    gardenTick=tick;
  }
  if(!reducedMotion || !storyGroups)requestAnimationFrame(animateGarden);
}
new IntersectionObserver(([entry])=>{
  const visible=entry.isIntersecting && introScreen.hidden;
  if(visible && !gardenVisible)requestAnimationFrame(animateGarden);
  gardenVisible=visible;
}).observe(garden);
class BotanicalIntro extends Phaser.Scene {
  constructor(){super('botanical-intro');}
  create(){
    this.groups=storyGroups=storyGroups || CrayonSketch.create();
    const w=this.scale.gameSize.width,h=this.scale.gameSize.height;
    this.board=this.textures.createCanvas('crayon-board',w,h);
    this.picture=this.add.image(0,0,'crayon-board').setOrigin(0);
    this.renderDrawing(-1);
    this.scale.on(Phaser.Scale.Events.RESIZE,size=>{
      this.board.setSize(size.width,size.height);
      this.picture.setDisplaySize(size.width,size.height);
      this.renderDrawing(drawingStart?(reducedMotion?6500:performance.now()-drawingStart):-1);
    },this);
  }
  renderDrawing(elapsed){
    CrayonSketch.render(this.board.getContext(),this.groups,this.board.width,this.board.height,elapsed,reducedMotion,this.tick||0,false,coverPointer);
    this.board.refresh();
  }
  update(time){
    const tick=Math.floor(time/100);
    if(this.tick===tick || (reducedMotion && this.lastStart===drawingStart))return;
    this.tick=tick;
    this.lastStart=drawingStart;
    this.renderDrawing(drawingStart?(reducedMotion?6500:performance.now()-drawingStart):-1);
  }
}

function createIntroDrawing(){
  try {
    introDrawingGame=new Phaser.Game({
      type:Phaser.CANVAS, parent:'intro-ink', transparent:true,
      width:Math.max(320,window.innerWidth),height:Math.max(280,window.innerHeight),
      scale:{mode:Phaser.Scale.RESIZE},
      scene:BotanicalIntro,render:{antialias:true},
      audio:{noAudio:true}
    });
  } catch(error) {
    console.warn('No se pudo iniciar el dibujo en Phaser:',error);
  }
}

function syncIntroAudio(){
  const playing=!introAudio.paused&&!introAudio.ended;
  introSound.classList.toggle('playing',playing);
  introSound.setAttribute('aria-pressed',String(playing));
  introSoundLabel.textContent=playing?'Pausar sonido':introAudio.ended?'Repetir música':'Activar sonido';
  if(playing)introAudioStatus.textContent='♫ Girasol · Nasa Histoires';
  else if(started&&introAudio.ended)introAudioStatus.textContent='La melodía terminó · puedes repetirla';
  else if(started)introAudioStatus.textContent='Audio en pausa · puedes volver a activarlo';
}
function playCoverMusic(restart=false){
  // IMPORTANTE: se llama directamente desde el clic del usuario.
  // No se usa Web Audio ni un temporizador para iniciar el MP3.
  return playIntro(restart).then(ok=>{
    syncIntroAudio();
    if(!ok)introAudioStatus.textContent='Pulsa Activar sonido para intentarlo nuevamente.';
    return ok;
  });
}
function completeIntro(){
  finished=true;
  introScreen.classList.add('ready');
  introEntry.hidden=false;
  introEnter.focus({preventScroll:true});
}
function beginCover(){
  if(started)return;
  started=true;
  // Comienza el audio ANTES de cualquier espera; esto evita el bloqueo de autoplay.
  playCoverMusic(true);
  drawingStart=performance.now();
  introScreen.classList.add('started');
  introStart.disabled=true;
  introStartText.disabled=true;
  revealTimer=setTimeout(completeIntro,reducedMotion?550:6400);
}
function openSite(){
  if(!finished||introScreen.classList.contains('leaving'))return;
  introScreen.classList.add('leaving');
  clearTimeout(revealTimer);
  setTimeout(()=>{
    introScreen.hidden=true;
    if(!gardenVisible){gardenVisible=true;requestAnimationFrame(animateGarden);}
    document.body.classList.remove('intro-active');
    siteContent.inert=false;
    window.scrollTo({top:0,behavior:'instant'});
    if(introDrawingGame){introDrawingGame.destroy(true);introDrawingGame=null;}
    document.querySelector('.site-header .wordmark').focus({preventScroll:true});
  },reducedMotion?160:850);
}
function replayCover(){
  introAudio.pause();
  introAudio.currentTime=0;
  started=false;finished=false;drawingStart=0;
  introScreen.classList.remove('started','ready','leaving');
  introEntry.hidden=true;
  introStart.disabled=false;
  introStartText.disabled=false;
  introAudioStatus.textContent='';
  gardenVisible=false;
  introScreen.hidden=false;
  document.body.classList.add('intro-active');
  siteContent.inert=true;
  createIntroDrawing();
  syncIntroAudio();
  introStart.focus({preventScroll:true});
}
introStart.addEventListener('click',beginCover);
introStartText.addEventListener('click',beginCover);
introSound.addEventListener('click',()=>{
  if(!started){beginCover();return;}
  if(!introAudio.paused)introAudio.pause();
  else playCoverMusic(introAudio.ended);
});
introEnter.addEventListener('click',openSite);
document.getElementById('replay-intro').addEventListener('click',replayCover);
['play','pause','ended'].forEach(e=>introAudio.addEventListener(e,syncIntroAudio));
introAudio.addEventListener('error',()=>{
  introAudioStatus.textContent='No se pudo cargar la música. Comprueba que intro.mp3 esté en la carpeta.';
});

// La amplitud se calcula a partir del propio MP3. El pulso del botón sigue
// la posición actual de la música sin crear un AudioContext que pueda bloquearla.
const volumeEnvelope = [0.29, 0.62, 0.9, 0.62, 0.88, 0.7, 0.5, 0.43, 0.61, 0.56, 0.78, 0.76, 0.77, 0.65, 0.57, 0.56, 0.69, 0.73, 0.87, 0.68, 0.91, 0.57, 0.53, 0.4, 0.67, 0.66, 0.77, 0.76, 0.77, 0.67, 0.52, 0.61, 0.66, 0.78, 0.81, 0.74, 1.0, 0.62, 0.51, 0.44, 0.74, 0.63, 0.7, 0.72, 0.74, 0.71, 0.59, 0.54, 0.74, 0.86, 0.68, 0.63, 0.92, 0.59, 0.54, 0.52, 0.64, 0.54, 0.61, 0.58, 0.71, 0.64, 0.68, 0.63, 0.58, 0.91, 0.68, 0.71, 0.88, 0.55, 0.44, 0.55, 0.65, 0.68, 0.77, 0.76, 0.62, 0.56, 0.46, 0.63, 0.68, 0.9, 0.67, 0.73, 0.89, 0.58, 0.46, 0.62, 0.58, 0.67, 0.66, 0.58, 0.44, 0.3, 0.21, 0.2, 0.18, 0.28, 0.14, 0.06];
function animatePulse(){
  if(finished&&!introScreen.hidden&&!reducedMotion&&!introAudio.paused&&!introAudio.ended){
    const index=Math.min(volumeEnvelope.length-1,Math.floor(introAudio.currentTime/.12));
    introEnter.style.setProperty('--beat',String(1+.075*(volumeEnvelope[index]||0)));
  }else introEnter.style.setProperty('--beat','1');
  pulseFrame=requestAnimationFrame(animatePulse);
}
createIntroDrawing();
animatePulse();








