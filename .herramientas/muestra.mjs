// Los proyectos ficticios de la landing y cómo abrirlos en Nori.
// Necesita la app en http://localhost:5198/ (o APP=…) y Playwright (el de tike-marca/web, o PLAYWRIGHT_FROM=<package.json>).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? 'E:/GitHub/tike-marca/web/package.json')('playwright');
export const APP = process.env.APP ?? 'http://localhost:5198/', VISTA = { width: 1600, height: 900 };

const AZUL = '#308CE8', NOCHE = '#14406E';
const PETALOS = [...readFileSync(new URL('../img/icon.svg', import.meta.url), 'utf8').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(' ');
// Los trazos se escriben alrededor del 0,0, que es donde gira y escala la capa
const alCentro = (d, cx, cy) => d.replace(/([A-Z])([^A-Z]*)/g, (_, c, r) => { const n = r.trim().split(/[\s,]+/).filter(Boolean).map(Number); return c === 'Z' ? 'Z' : c === 'V' ? `V${n[0] - cy}` : c === 'H' ? `H${n[0] - cx}` : c + n.map((v, i) => +(v - (i % 2 ? cy : cx)).toFixed(2)).join(' '); });
const LOGO = alCentro(PETALOS, 128, 128);

let id = 0;
const curva = (type) => ({ type, bezier: { x1: .16, y1: 1, x2: .3, y2: 1 }, spring: { stiffness: 270.18, damping: 13.2, mass: 1 } });
const ETIQUETA = { x: ['Posición X', 'px'], y: ['Posición Y', 'px'], opacity: ['Opacidad', '%'], rotation: ['Rotación', '°'], scaleX: ['Escala X', '%'], scaleY: ['Escala Y', '%'] };
const pista = (property, claves) => ({ property, label: ETIQUETA[property][0], unit: ETIQUETA[property][1], keyframes: claves.map(([time, value, c = 'ease-in-out']) => ({ id: 'k' + ++id, time, value, easing: curva(c) })) });
const capa = (name, type, props, { pistas = {}, dentro, ...mas } = {}) => ({
  id: mas.id ?? 'c' + ++id, name, type, visible: true, locked: false, inTime: 0, outTime: 9, expanded: false, ...(dentro && { parentId: dentro }), ...mas,
  properties: { x: 0, y: 0, anchorX: 0, anchorY: 0, width: 0, height: 0, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, fill: 'transparent', stroke: 'transparent', strokeWidth: 0, radius: 0, ...props },
  tracks: Object.entries(pistas).map(([p, k]) => pista(p, k)),
});
const proyecto = (pid, title, duration, backgroundColor, layers) => ({ id: pid, title, width: 1280, height: 720, fps: 30, duration, backgroundColor, layers: layers.map((l) => ({ ...l, outTime: duration })) });

const X = 600, Y = 420;
/** La taza de café. agrupada: con el grupo «Taza» · cae: claves de su posición · gira: el logo da una vuelta */
export function taza({ agrupada = true, cae, gira, titulo = 'Desayuno', pid = 'cafe', dur = 2.4 } = {}) {
  const d = agrupada ? { dentro: 'taza' } : {}, ox = agrupada ? 0 : X, oy = agrupada ? 0 : Y;
  const humo = (n, x, t) => capa('Vapor ' + n, 'path', { x: x - X, y: 0, stroke: '#FFFFFF', strokeWidth: 16, opacity: 0, pathData: 'M0 60C-34 30 34 0 0 -30C-24 -52 14 -66 0 -84' },
    { dentro: 'vapor', pistas: { y: [[t, 35, 'ease-out'], [t + 1.1, -25]], opacity: [[t, 0], [t + .35, .95], [t + 1.1, 0]] } });
  return proyecto(pid, titulo, dur, '#BFE0FB', [
    capa('Sol', 'ellipse', { x: 960, y: 210, width: 210, height: 210, fill: '#FFC23D' }, { id: 'sol' }),
    capa('Mesa', 'rect', { x: 640, y: 640, width: 1280, height: 160, fill: NOCHE }),
    capa('Vapor', 'group', { x: X, y: 215 }, { id: 'vapor' }), humo(1, 520, .75), humo(2, 600, .95), humo(3, 680, .85),
    capa('Plato', 'rect', { x: X, y: 560, width: 460, height: 36, radius: 18, fill: '#FFFFFF' }),
    ...(agrupada ? [capa('Taza', 'group', { x: X, y: Y }, { id: 'taza', pistas: cae ? { y: cae } : {} })] : []),
    capa('Asa', 'ellipse', { x: ox + 160, y: oy - 15, width: 120, height: 130, stroke: AZUL, strokeWidth: 34 }, { ...d, id: 'asa' }),
    capa('Cuerpo', 'path', { x: ox, y: oy, fill: AZUL, pathData: 'M-160 -122H160C168 -122 174 -116 174 -108V10C174 82 118 124 54 124H-54C-118 124 -174 82 -174 10V-108C-174 -116 -168 -122 -160 -122Z' }, { ...d, id: 'cuerpo' }),
    capa('Logo', 'path', { x: ox, y: oy, fill: '#FFFFFF', scaleX: .78, scaleY: .78, pathData: LOGO }, { ...d, id: 'logo', pistas: gira ? { rotation: [[0, 0], [1.6, 360]] } : {} }),
  ]);
}
export const CAE = [[0, -160, 'ease-out'], [.8, Y, 'ease-out']];
export function eclipse() {
  const e = (x, y, r) => capa('Estrella', 'star', { x: x - 640, y: y - 360, width: r, height: r, points: 4, innerRadius: .35, fill: '#FFFFFF' }, { dentro: 'estrellas' });
  return proyecto('eclipse', 'Eclipse', 2.6, '#101D38', [
    capa('Estrellas', 'group', { x: 640, y: 360 }, { id: 'estrellas' }), e(210, 170, 44), e(1080, 150, 60), e(1010, 560, 36), e(300, 540, 54),
    capa('Luna', 'ellipse', { x: 640, y: 360, width: 400, height: 400, fill: '#FFD25E' }, { id: 'luna' }),
    capa('Sombra', 'ellipse', { x: 1120, y: 360, width: 400, height: 400, fill: AZUL }, { id: 'sombra', pistas: { x: [[0, 1120], [2.5, 180]] } }),
  ]);
}
export const PLANTA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <circle id="Sol" cx="640" cy="330" r="250" fill="#FFD98A"/>
  <path id="Tallo" d="M640 500V200" stroke="#1F7A4D" stroke-width="16" stroke-linecap="round" fill="none"/>
  <path id="Hoja izquierda" d="M640 400C540 410 480 350 470 260C570 260 640 310 640 400Z" fill="#2FA866"/>
  <path id="Hoja derecha" d="M640 340C730 340 790 280 800 190C700 200 640 250 640 340Z" fill="#46C27F"/>
  <path id="Maceta" d="M530 500H750L722 660C720 672 710 680 698 680H582C570 680 560 672 558 660Z" fill="#308CE8"/>
  <rect id="Borde" x="510" y="470" width="260" height="56" rx="16" fill="#14406E"/>
</svg>`;

let navegador;
export const abreNavegador = () => (navegador ??= chromium.launch());
/** Abre Nori con esos proyectos guardados; el primero queda abierto en el editor (o Inicio, con inicio: true) */
export async function abrir(proyectos, { inicio } = {}) {
  const ctx = await (await abreNavegador()).newContext({ viewport: VISTA, deviceScaleFactor: 1.5, colorScheme: 'dark', locale: 'es-CO', acceptDownloads: true });
  await ctx.addInitScript(({ ps, inicio }) => {
    // La carpeta vinculada vive en el almacenamiento privado del navegador, no en el disco
    window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('Mis animaciones', { create: true });
    for (const m of ['queryPermission', 'requestPermission']) FileSystemHandle.prototype[m] = async () => 'granted';
    if (localStorage.getItem('nori-projects')) return;
    const ya = Date.now();
    localStorage.setItem('nori-projects', JSON.stringify(ps.map((p, i) => ({ id: p.id, title: p.title, createdAt: ya - 864e5, updatedAt: ya - i * 36e5 - 2e5 }))));
    for (const p of ps) localStorage.setItem('nori-project:' + p.id, JSON.stringify(p));
    localStorage.setItem('nori-last-project-id', ps[0].id); localStorage.setItem('nori-theme', 'dark'); localStorage.setItem('nori-language', 'es'); localStorage.setItem('nori-storage-warning-dismissed', '1');
    localStorage.setItem('nori-last-view', JSON.stringify(inicio ? { screen: 'home', section: 'projects', folderId: null } : { screen: 'editor' }));
  }, { ps: proyectos, inicio });
  await ctx.route('**/raw.githubusercontent.com/**', (r) => r.abort()); // sin el aviso de «nueva versión»
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => console.log('ERROR', e.message));
  await p.goto(APP, { waitUntil: 'load' });
  await p.getByText('Nori', { exact: true }).first().waitFor({ timeout: 60000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  return p;
}
