/* La ventana que se mueve sola. Cada escena es una lista de pasos sobre pantallas de 1600×900:
     foto    demo/<escena>-<foto>.webp
     texto   lo que se lee debajo
     camara  [x, y, ancho visible] del centro del encuadre; sin ella se ve la pantalla entera
     movil   lo mismo para pantallas estrechas; sin ella se acerca a la luz o al puntero
     luz     recuadro: nombre de una marca de demo/marcas.js, o [x, y, ancho, alto]
     clic    adónde va el puntero y hace clic antes de pasar al paso siguiente
     clip    segundos de demo/<escena>-<foto>.mp4: el paso se reproduce y termina en su foto
   «quien» es la figura que se mueve al elegir la escena. */
{
const ESCENAS = {
  animar: { quien: 'rombo', pasos: [
    { foto: 'capas', texto: 'Cada parte del dibujo es una capa. Elige la taza.', clic: 'taza', movil: [450, 450, 900] },
    { foto: 'elegida', texto: 'El rombo guarda dónde está la taza en ese momento.', camara: [1150, 380, 900], clic: 'rombo', movil: [1400, 380, 400] },
    { foto: 'clave', texto: 'Ya hay un fotograma clave. Vuelve al principio.', camara: [480, 640, 960], luz: 'fila', clic: 'inicio', movil: [240, 740, 480] },
    { foto: 'arriba', texto: 'Ahí, sube la taza hasta sacarla del lienzo.', camara: [1150, 380, 900], luz: 'y', movil: [1400, 380, 400] },
    { foto: 'cae', clip: 2.4, texto: 'Nori anima lo que pasa entre un punto y otro.', movil: [656, 370, 742] },
  ] },
  curvas: { quien: 'estrella', pasos: [
    { foto: 'fila', texto: 'La taza cae, pero le falta gracia. Elige su fotograma clave.', camara: [480, 640, 960], clic: [249, 849, 16, 16], movil: [300, 720, 520] },
    { foto: 'curva', texto: 'Esta es su curva: cómo acelera y cómo frena.', camara: [1200, 420, 800], luz: 'grafica', clic: 'curva', movil: [1400, 420, 400] },
    { foto: 'lista', texto: 'Cámbiala por un rebote.', camara: [1200, 380, 800], clic: 'rebote', movil: [1400, 360, 400] },
    { foto: 'rebote', texto: 'La gráfica muestra cada bote.', camara: [1200, 420, 800], luz: 'grafica', movil: [1400, 480, 400] },
    { foto: 'bota', clip: 2.4, texto: 'La misma caída, con otra personalidad.', movil: [656, 370, 742] },
  ] },
  predeterminadas: { quien: 'petalo', pasos: [
    { foto: 'capas', texto: 'El sol está quieto. Haz clic derecho en su capa.', clic: 'sol', movil: [450, 450, 900] },
    { foto: 'menu', texto: 'Abre las animaciones predeterminadas.', camara: [480, 640, 960], clic: 'opcion', movil: [240, 740, 480] },
    { foto: 'galeria', texto: 'Al pasar el ratón ves cómo se mueve cada una.', camara: [800, 450, 1000], clic: 'elastico', movil: [800, 450, 800] },
    { foto: 'puesta', texto: 'Se añade como fotogramas clave que puedes editar.', camara: [480, 640, 960], luz: [0, 709, 340, 116], movil: [260, 720, 520] },
    { foto: 'sale', clip: 2.4, texto: 'Y el sol aparece con un salto elástico.', movil: [656, 370, 742] },
  ] },
  booleanas: { quien: 'luna', pasos: [
    { foto: 'formas', texto: 'Dos círculos. El azul pasa por delante del amarillo.', clic: 'luna', movil: [656, 370, 742] },
    { foto: 'elegidas', texto: 'Elige los dos y resta uno del otro.', camara: [1100, 340, 1000], clic: 'restar', movil: [1400, 260, 400] },
    { foto: 'luna', texto: 'Queda una luna, que sigue hecha de dos círculos.', camara: [656, 450, 1300], luz: 'fila', movil: [450, 450, 900] },
    { foto: 'eclipse', clip: 2.6, texto: 'Por eso la forma cambia cuando uno de ellos se mueve.', movil: [656, 370, 742] },
  ] },
  grupos: { quien: 'rombo', pasos: [
    { foto: 'sueltas', texto: 'La taza está hecha de tres capas sueltas.', clic: 'asa', movil: [450, 450, 900] },
    { foto: 'elegidas', texto: 'Elígelas y agrúpalas.', camara: [1100, 340, 1000], clic: 'agrupar', movil: [1400, 280, 400] },
    { foto: 'grupo', texto: 'Ahora se mueven como una sola pieza.', camara: [480, 600, 1000], luz: 'fila', movil: [450, 450, 900] },
    { foto: 'movimiento', texto: 'Dale un movimiento al grupo entero.', camara: [800, 450, 1000], clic: 'tambalear', movil: [800, 450, 800] },
    { foto: 'juntas', clip: 2, texto: 'La taza se tambalea y el logo sigue girando por su cuenta.', movil: [656, 370, 742] },
  ] },
  importar: { quien: 'estrella', pasos: [
    { foto: 'inicio', texto: 'Si ya tienes el dibujo, tráelo.', camara: [800, 300, 1100], clic: 'menu', movil: [620, 330, 640] },
    { foto: 'menu', texto: 'Desde un archivo, desde Figma o pegando el código.', camara: [800, 300, 1000], clic: 'codigo', movil: [700, 300, 480] },
    { foto: 'codigo', texto: 'Pega el SVG y listo.', camara: [800, 520, 1000], clic: 'pega', movil: [800, 450, 800] },
    { foto: 'capas', texto: 'Cada forma llega como una capa, con su nombre.', luz: 'filas', movil: [450, 450, 900] },
    { foto: 'crece', clip: 2, texto: 'Desde ahí, solo falta darle vida.', movil: [656, 370, 742] },
  ] },
  exportar: { quien: 'petalo', pasos: [
    { foto: 'editor', texto: 'Cuando la animación esté lista, expórtala.', clic: 'abre', movil: [1300, 300, 600] },
    { foto: 'formatos', texto: 'Hay cinco formatos: imagen, video y vectores.', camara: [800, 400, 1000], luz: 'formatos', clic: 'webm', movil: [560, 330, 480] },
    { foto: 'ajustes', texto: 'Elige el tamaño, los fotogramas por segundo y el fondo.', camara: [800, 600, 1000], clic: 'renderizar', movil: [800, 600, 600] },
    { foto: 'render', texto: 'El render se hace en tu computador, sin subir nada.', camara: [800, 450, 1000], ms: 2600, movil: [900, 450, 600] },
    { foto: 'listo', clip: 2.2, texto: 'Mírala antes de descargarla.', camara: [800, 450, 1000], movil: [954, 420, 580] },
    { foto: 'final', texto: 'Y ya es tuya.', camara: [800, 600, 1000], clic: 'baja', movil: [980, 580, 580] },
  ] },
  archivos: { quien: 'luna', pasos: [
    { foto: 'vincular', texto: 'Elige una carpeta de tu computador.', camara: [900, 300, 1100], clic: 'vincular', movil: [990, 330, 660] },
    { foto: 'app', texto: 'Desde ahora, tus proyectos viven en ella.', luz: 'chip', movil: [1070, 450, 900] },
    { foto: 'carpeta', texto: 'Estos son los archivos, sin Nori de por medio.', camara: [480, 270, 960], clic: 'json', movil: [260, 260, 520] },
    { foto: 'json', texto: 'Un proyecto es un JSON que se puede leer.', camara: [700, 394, 1400], clic: 'svg', movil: [780, 300, 620] },
    { foto: 'svg', texto: 'Y lo que exportas en SVG también es texto.', camara: [700, 394, 1400], movil: [840, 300, 680] },
  ] },
};
// El clic en «svg» usa la posición guardada con la carpeta
MARCAS.archivos.json.svg = MARCAS.archivos.carpeta.svg;

const lista = document.querySelector('.lista-demo'), M = window.MARCAS, calma = matchMedia('(prefers-reduced-motion: reduce)');
const temas = [...lista.children].map((li) => ({ id: li.dataset.escena, titulo: li.querySelector('h3').textContent, sobre: li.querySelector('p').textContent, ...ESCENAS[li.dataset.escena] }));
const JUGAR = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>', PARAR = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>', OTRA = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3a6 6 0 1 0 6 6h-2.2A3.8 3.8 0 1 1 9 5.2V8l5-4-5-4z"/></svg>';

const visor = document.createElement('div');
visor.className = 'visor';
visor.innerHTML = `
  <div role="tablist" aria-label="Características">${temas.map((t) => `<button role="tab" id="tab-${t.id}" aria-controls="panel-demo">${t.titulo}</button>`).join('')}</div>
  <div role="tabpanel" id="panel-demo">
    <div class="repisa" aria-hidden="true">${['rombo', 'petalo', 'luna', 'estrella'].map((n) => `<img src="img/${n}.svg" alt="" data-n="${n}" width="62" height="62">`).join('')}</div>
    <div class="ventana">
      <div class="vista"><div class="escenario" role="img"><div class="luz"></div><div class="puntero"><svg viewBox="0 0 24 24"><path d="M4 2l15 13-7 .8L8.5 22z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg></div></div></div>
      <div class="mandos"><button class="jugar" type="button"></button><p class="leyenda"></p><div class="pasos"></div></div>
    </div>
    <div class="sobre"><p></p><button type="button"></button></div>
  </div>`;
lista.replaceWith(visor);
const $ = (s) => visor.querySelector(s), tabs = [...visor.querySelectorAll('[role=tab]')];
const vista = $('.vista'), escenario = $('.escenario'), luz = $('.luz'), puntero = $('.puntero'), jugar = $('.jugar'), leyenda = $('.leyenda'), pasos = $('.pasos'), sigue = $('.sobre button');

let n = 0, k = 0, t = 0, andando = false, visible = false, fin = false, listo = false, antes = 0, pulsado = false, turno = 0;
const tema = () => temas[n], paso = () => tema().pasos[k];
const caja = (v) => (typeof v === 'string' ? M[tema().id][paso().foto][v] : v);
const centro = ([x, y, w, h]) => [x + w / 2, y + h / 2];
const dura = (p) => p.ms ?? Math.max(2900, 1500 + p.texto.length * 45, (p.clip ?? 0) * 1000 + 1100);

function encuadra() {
  const W = vista.clientWidth, H = vista.clientHeight, p = paso(), estrecha = W / H < 1.4;
  let [x, y, w] = (estrecha && p.movil) || p.camara || [800, 450, 1600];
  w = Math.min(w, 1600, 900 * W / H);
  const z = W / w, h = H / z;
  x = Math.min(Math.max(x - w / 2, 0), 1600 - w); y = Math.min(Math.max(y - h / 2, 0), 900 - h);
  escenario.style.transform = `translate(${-x * z}px, ${-y * z}px) scale(${z})`;
  escenario.style.setProperty('--z', z);
}
const mueve = (v) => { const [x, y] = centro(v); puntero.style.transform = `translate(${x}px, ${y}px)`; };

function pinta(seco) {
  const p = paso();
  visor.classList.toggle('quieto', !!seco);
  for (const i of pantallas()) i.classList.toggle('on', i.dataset.foto === p.foto);
  luz.classList.remove('on'); puntero.classList.remove('clic'); pulsado = false;
  puntero.style.opacity = p.clic ? 1 : 0;
  leyenda.textContent = p.texto; escenario.setAttribute('aria-label', 'Pantalla de Nori. ' + p.texto);
  encuadra(); prepara(); marca();
  if (seco) { void escenario.offsetWidth; requestAnimationFrame(() => visor.classList.remove('quieto')); }
}
const pantallas = () => [...escenario.querySelectorAll('.pantalla')], video = () => (paso().clip ? escenario.querySelector('video.on') : null);
// Al llegar a un paso con movimiento: desde el principio si está andando, o en su imagen final si está quieto
function prepara() {
  for (const v of escenario.querySelectorAll('video')) v.pause();
  const v = video(); if (v && v.readyState && !calma.matches) v.currentTime = andando ? 0 : v.duration;
}
// El video espera al fundido de entrada y se detiene con la pausa
function sincroniza() {
  const v = video(); if (!v || calma.matches) return;
  if (andando && listo && visible && !document.hidden) { if (v.paused && !v.ended && t > 300 && t < paso().clip * 1000 + 300) v.play().catch(() => {}); } else if (!v.paused) v.pause();
}
// Lo que pasa dentro de un paso según el tiempo transcurrido
function marca() {
  const p = paso(), d = dura(p), foto = !andando && t === 0;
  if (p.luz && (t > 700 || foto || calma.matches)) { const [x, y, w, h] = caja(p.luz); Object.assign(luz.style, { left: x - 4 + 'px', top: y - 4 + 'px', width: w + 8 + 'px', height: h + 8 + 'px' }); luz.classList.add('on'); }
  if (p.clic && (t > d - 1700 || foto || calma.matches)) mueve(caja(p.clic));
  if (p.clic && t > d - 420 && !pulsado) { pulsado = true; puntero.classList.add('clic'); }
  [...pasos.children].forEach((b, i) => { b.querySelector('b').style.transform = `scaleX(${i < k || fin ? 1 : i > k ? 0 : calma.matches ? 1 : Math.min(1, t / d)})`; b.setAttribute('aria-current', i === k ? 'step' : 'false'); });
}
function boton() {
  jugar.innerHTML = fin ? OTRA : andando ? PARAR : JUGAR;
  jugar.setAttribute('aria-label', fin ? 'Ver de nuevo' : andando ? 'Pausar la animación' : 'Reproducir la animación');
  sigue.classList.toggle('llama', fin);
}
function reloj(ahora) {
  sincroniza();
  const dt = Math.min(ahora - antes, 100); antes = ahora;
  if (andando && listo && visible && !document.hidden) {
    t += dt;
    if (t >= dura(paso())) {
      if (k < tema().pasos.length - 1) { k++; t = 0; pinta(); } else { andando = false; fin = true; marca(); boton(); }
    } else marca();
  }
  requestAnimationFrame(reloj);
}
const fotos = (i) => temas[i].pasos.map((p) => `demo/${temas[i].id}-${p.foto}.webp`);
const trae = (i) => fotos(i).forEach((src) => { new Image().src = src; });

async function elige(i, { foco, salta = true } = {}) {
  n = i; k = 0; t = 0; fin = false; listo = false; andando = !calma.matches;
  const mio = ++turno;
  tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  const b = tabs[i], tira = b.parentElement; if (foco) b.focus({ preventScroll: true });
  if (tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: b.offsetLeft - tira.offsetLeft - (tira.clientWidth - b.offsetWidth) / 2, behavior: calma.matches ? 'auto' : 'smooth' });
  $('[role=tabpanel]').setAttribute('aria-labelledby', b.id);
  $('.sobre p').textContent = tema().sobre; sigue.textContent = 'Siguiente: ' + temas[(i + 1) % temas.length].titulo;
  pasos.innerHTML = tema().pasos.map((p, j) => `<button type="button" aria-label="Paso ${j + 1} de ${tema().pasos.length}"><i><b></b></i></button>`).join('');
  pantallas().forEach((x) => { if (x.pause) { x.removeAttribute('src'); x.load(); } x.remove(); });
  luz.before(...tema().pasos.map((p, j) => {
    const f = fotos(i)[j], x = p.clip && !calma.matches ? Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: f.replace('.webp', '.mp4') }) : Object.assign(new Image(1600, 900), { src: f, alt: '' });
    x.className = 'pantalla'; x.dataset.foto = p.foto; return x;
  }));
  puntero.style.transform = 'translate(800px, 700px)';
  pinta(true); boton();
  if (salta) { const q = $(`[data-n=${tema().quien}]`); q.classList.remove('salta'); void q.offsetWidth; q.classList.add('salta'); }
  await Promise.allSettled(pantallas().map((x) => x.decode?.() ?? new Promise((ok) => {
    x.addEventListener('loadeddata', ok, { once: true }); setTimeout(ok, 5000);
    // Sin el video queda su imagen final
    x.addEventListener('error', () => { x.poster = fotos(i)[tema().pasos.findIndex((p) => p.foto === x.dataset.foto)] ?? ''; ok(); }, { once: true });
  })));
  if (mio === turno) { listo = true; trae((i + 1) % temas.length); }
}

tabs.forEach((b, i) => { b.addEventListener('click', () => elige(i)); b.addEventListener('pointerenter', () => trae(i), { once: true }); });
$('[role=tablist]').addEventListener('keydown', (e) => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], a = e.key === 'Home' ? 0 : e.key === 'End' ? temas.length - 1 : d && (n + d + temas.length) % temas.length;
  if (a === undefined) return; e.preventDefault(); elige(a, { foco: true });
});
sigue.addEventListener('click', () => elige((n + 1) % temas.length));
jugar.addEventListener('click', () => {
  if (fin) { k = 0; t = 0; fin = false; andando = true; pinta(); } else { andando = !andando; if (t === 0) prepara(); }
  boton();
});
// Elegir un paso lo deja quieto para poder mirarlo
pasos.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; k = [...pasos.children].indexOf(b); t = 0; fin = false; andando = false; pinta(); boton(); });

new ResizeObserver(() => { visor.classList.add('quieto'); encuadra(); requestAnimationFrame(() => visor.classList.remove('quieto')); }).observe(vista);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .35 }).observe(vista);
elige(0, { salta: false });
requestAnimationFrame(reloj);
}
