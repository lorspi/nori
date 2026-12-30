// Pantallas de la app real para la ventana de la landing → ../demo/<escena>-<paso>.webp, .mp4 en los pasos con movimiento y <escena>.json
//   1) En la rama main de Nori: npx vite --port=5198
//   2) node pantallas.mjs [animar curvas predeterminadas booleanas grupos importar exportar archivos]
//   Las escenas se capturan a la vez y, al terminar, sus posiciones se unen en ../demo/marcas.js
// Usa los proyectos de muestra.mjs y necesita ffmpeg y Playwright.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir, abreNavegador, taza, eclipse, CAE, PLANTA } from './muestra.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../demo');
mkdirSync(OUT, { recursive: true });
const ffmpeg = async (args, entrada) => {
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-threads', '2', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }), fin = once(f, 'close');
  await entrada(f.stdin); f.stdin.end();
  const [r] = await fin; if (r) throw new Error('ffmpeg ' + args.at(-1));
};
/** foto(paso, { marca: locator }) guarda la pantalla y dónde está cada cosa señalada; clip(paso, n) la graba avanzando n fotogramas */
function camara(id, p) {
  const pasos = {}, ruta = (paso, ext) => join(OUT, `${id}-${paso}.${ext}`);
  const c = {
    async foto(paso, marcas = {}, pagina = p) {
      const png = await pagina.screenshot({ type: 'png' });
      await ffmpeg(['-f', 'png_pipe', '-i', '-', '-c:v', 'libwebp', '-quality', '80', ruta(paso, 'webp')], (e) => e.write(png));
      const m = {};
      for (const [k, l] of Object.entries(marcas)) { const b = Array.isArray(l) ? { x: l[0], y: l[1], width: l[2], height: l[3] } : await l.boundingBox({ timeout: 4000 }); m[k] = [b.x, b.y, b.width, b.height].map(Math.round); }
      pasos[paso] = m; console.log('✓', id, paso);
    },
    async clip(paso, n, { alInicio, avanza } = {}) {
      await (alInicio ?? (() => p.keyboard.press('Shift+F')))(); await p.waitForTimeout(150);
      await ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', ruta(paso, 'mp4')], async (e) => {
        for (let i = 0; i < n; i++) { if (i) await (avanza ?? (() => p.keyboard.press('g')))(i); e.write(await p.screenshot({ type: 'jpeg', quality: 95 })); }
      });
      await c.foto(paso);
    },
    guarda() { writeFileSync(join(OUT, id + '.json'), JSON.stringify(pasos)); return p.context().close(); },
  };
  return c;
}
const quieto = async (p, ms = 450) => { await p.mouse.move(790, 3); await p.waitForTimeout(ms); };
const fila = (p, id) => p.locator(`[data-row-layer="${id}"]`).first();
const nombre = (p, n) => p.locator('[data-row-layer]').getByText(n, { exact: true }).first();
const boton = (p, n) => p.getByRole('button', { name: n, exact: true }).first();
const irA = async (p, t) => { const i = p.getByLabel('Tiempo actual (segundos)'); await i.fill(String(t).replace('.', ',')); await i.press('Enter'); await i.evaluate((e) => e.blur()); };
const predeterminada = async (p, capa, pestana, cual) => {
  await nombre(p, capa).click({ button: 'right' }); await p.getByText('Animaciones predeterminadas…').click(); await p.waitForTimeout(400);
  if (pestana) await p.getByRole('tab', { name: pestana, exact: true }).click();
  return p.getByRole('button', { name: cual, exact: true });
};
const lienzo = [285, 138, 742, 417];

const ESCENAS = {
  async animar() {
    const p = await abrir([taza()]), c = camara('animar', p);
    await irA(p, .8); await quieto(p);
    await c.foto('capas', { taza: nombre(p, 'Taza'), lienzo });
    await nombre(p, 'Taza').click(); await quieto(p);
    const rombo = p.locator('[data-tooltip="Activar animación de posición"]'), y = p.locator('input[data-tooltip="Posición Y"], [data-tooltip="Posición Y"] input, [data-tooltip="Posición Y"] + input, div:has(> [data-tooltip="Posición Y"]) input').last();
    await c.foto('elegida', { rombo });
    await rombo.click(); await quieto(p); await c.foto('clave', { inicio: p.locator('[data-tooltip="Ir al inicio"]'), fila: fila(p, 'taza') });
    await irA(p, 0); await y.fill('-160'); await y.press('Enter'); await y.evaluate((e) => e.blur()); await quieto(p);
    await c.foto('arriba', { y: p.locator('[data-tooltip="Posición Y"]').first(), jugar: p.locator('[data-tooltip="Reproducir"]') });
    await c.clip('cae', 72); await c.guarda();
  },
  async curvas() {
    const p = await abrir([taza({ cae: CAE })]), c = camara('curvas', p); await irA(p, 1.2);
    await nombre(p, 'Taza').click(); await quieto(p);
    const clave = p.locator('[data-kf-id]').first();
    await fila(p, 'taza').locator('[data-tooltip^="Mostrar"]').first().click(); await p.waitForTimeout(300);
    await clave.scrollIntoViewIfNeeded(); await quieto(p);
    await c.foto('fila', { clave });
    await clave.click(); await quieto(p);
    const curva = boton(p, 'Curva de suavizado'), grafica = p.getByLabel('Gráfica de la curva de suavizado');
    await c.foto('curva', { curva, grafica });
    await curva.click(); await p.waitForTimeout(300); const rebote = p.getByText('Bounce', { exact: true }).last();
    await c.foto('lista', { rebote });
    await rebote.click(); await quieto(p); await c.foto('rebote', { grafica, jugar: p.locator('[data-tooltip="Reproducir"]') });
    await c.clip('bota', 72); await c.guarda();
  },
  async predeterminadas() {
    const p = await abrir([taza()]), c = camara('predeterminadas', p); await quieto(p);
    await c.foto('capas', { sol: nombre(p, 'Sol') });
    await nombre(p, 'Sol').click({ button: 'right' }); await p.waitForTimeout(300); await c.foto('menu', { opcion: p.getByText('Animaciones predeterminadas…') });
    await p.keyboard.press('Escape'); const girar = await predeterminada(p, 'Sol', null, 'Elástico'); await girar.hover(); await p.waitForTimeout(260);
    await c.foto('galeria', { elastico: girar });
    await girar.click(); await quieto(p); await c.foto('puesta', { fila: fila(p, 'sol'), jugar: p.locator('[data-tooltip="Reproducir"]') });
    await p.keyboard.press('Escape'); await c.clip('sale', 72); await c.guarda();
  },
  async booleanas() {
    const p = await abrir([eclipse()]), c = camara('booleanas', p); await irA(p, 1.7); await quieto(p);
    await c.foto('formas', { luna: nombre(p, 'Luna') });
    await nombre(p, 'Luna').click(); await nombre(p, 'Sombra').click({ modifiers: ['Shift'] }); await quieto(p);
    const restar = boton(p, 'Resta'); await c.foto('elegidas', { restar });
    await restar.click(); await quieto(p); await c.foto('luna', { fila: p.locator('[data-row-layer]').nth(1) });
    await p.keyboard.press('Escape'); await c.clip('eclipse', 78); await c.guarda();
  },
  async grupos() {
    const p = await abrir([taza({ agrupada: false, gira: true })]), c = camara('grupos', p);
    await nombre(p, 'Logo').scrollIntoViewIfNeeded(); await quieto(p); await c.foto('sueltas', { asa: nombre(p, 'Asa') });
    await nombre(p, 'Asa').click(); for (const n of ['Cuerpo', 'Logo']) await nombre(p, n).click({ modifiers: ['Shift'] }); await quieto(p);
    const agrupar = p.getByRole('button', { name: 'Agrupar 3 capas' }); await c.foto('elegidas', { agrupar });
    await agrupar.click(); await quieto(p); const grupo = p.locator('[data-row-group]').last();
    await c.foto('grupo', { fila: grupo });
    await grupo.locator('span, div').filter({ hasText: /^Grupo/ }).last().click({ button: 'right' }); await p.getByText('Animaciones predeterminadas…').click(); await p.waitForTimeout(400);
    await p.getByRole('tab', { name: 'Movimiento', exact: true }).click(); await p.mouse.move(790, 3); await p.waitForTimeout(200); const t = boton(p, 'Tambalear');
    await c.foto('movimiento', { tambalear: t }); await t.click(); await quieto(p); await p.keyboard.press('Escape');
    await c.clip('juntas', 60); await c.guarda();
  },
  async importar() {
    const p = await abrir([taza({ cae: CAE }), eclipse()], { inicio: true }), c = camara('importar', p); await quieto(p);
    const menu = boton(p, 'Importar'); await c.foto('inicio', { menu });
    await menu.click(); await p.waitForTimeout(300); const codigo = p.getByText('Código SVG', { exact: true }).last(); await c.foto('menu', { codigo });
    await codigo.click(); await p.locator('textarea').fill(PLANTA); await p.waitForTimeout(500); const pega = boton(p.locator('.fixed'), 'Importar'); await c.foto('codigo', { pega });
    await pega.click(); await p.locator('[data-row-layer]').first().waitFor(); await quieto(p, 5500);
    await c.foto('capas', { filas: [0, 708, 256, 192] });
    // Cada capa recibe su propia entrada
    const t = [['Sol', 'Ampliar', 0], ['Tallo', 'Desplegar', .5], ['Hoja izquierda', 'Pop', .8], ['Hoja derecha', 'Pop', 1]];
    for (const [n, cual, s] of t) { await irA(p, s); const b = await predeterminada(p, n, null, cual); await b.click(); await p.waitForTimeout(200); }
    for (const [n] of t) await p.locator('[data-row-layer]').filter({ hasText: n }).first().locator('[data-tooltip^="Mostrar"]').first().click();
    await p.keyboard.press('Escape'); await quieto(p, 5000); await c.clip('crece', 60); await c.guarda();
  },
  async exportar() {
    const p = await abrir([taza({ cae: CAE.map(([t, v]) => [t, v, 'bounce']), gira: true })]), c = camara('exportar', p); await irA(p, 1.5); await quieto(p);
    const abre = boton(p, 'Exportar'); await c.foto('editor', { abre });
    await abre.click(); await p.waitForTimeout(500); const f = (n) => p.getByRole('button', { name: new RegExp('^' + n) }).first();
    await c.foto('formatos', { formatos: p.getByText('Formato de exportación').locator('xpath=following-sibling::div'), webm: f('WebM') });
    await f('WebM').click(); await quieto(p); const r = boton(p, 'Renderizar'); await c.foto('ajustes', { renderizar: r, ajustes: p.getByLabel('Resolución').locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]') });
    await r.click(); await p.waitForTimeout(500); await c.foto('render');
    const v = p.locator('.fixed video'); await v.waitFor({ timeout: 45000 }); await v.evaluate((e) => { e.loop = false; e.controls = false; e.pause(); }); await quieto(p);
    const pon = (i) => v.evaluate((e, t) => new Promise((ok) => { e.pause(); e.addEventListener('seeked', () => requestAnimationFrame(() => requestAnimationFrame(ok)), { once: true }); e.currentTime = t; }), i / 30 + .012);
    const baja = p.getByRole('button', { name: /^Descargar .*webm/ }); const caja = await baja.boundingBox();
    await c.clip('listo', 66, { alInicio: () => pon(0), avanza: pon }); await c.foto('final', { baja: [caja.x, caja.y, caja.width, caja.height] }); await c.guarda();
  },
  async archivos() {
    // Los archivos de verdad que escribe Nori, vistos en un explorador cualquiera
    const p = await abrir([taza({ cae: CAE, gira: true }), eclipse()], { inicio: true }), c = camara('archivos', p);
    await boton(p, 'Almacenamiento').click(); await p.waitForTimeout(300); const vincular = p.getByRole('button', { name: /Vincular carpeta/ }); await quieto(p); await c.foto('vincular', { vincular });
    await vincular.click(); await p.waitForTimeout(2500);
    await boton(p, 'Proyectos').click().catch(() => p.getByText('Proyectos', { exact: true }).first().click()); await quieto(p, 4500); await c.foto('app', { chip: p.getByText(/^Almacenamiento:/).locator('xpath=ancestor::*[contains(@class,"border")][1]') });
    const { nombres, json } = await p.evaluate(async () => {
      const r = await (await navigator.storage.getDirectory()).getDirectoryHandle('Mis animaciones'), nombres = [], lee = async (n) => (await (await r.getFileHandle(n)).getFile()).text();
      for await (const [k, h] of r.entries()) nombres.push([k, h.kind]);
      return { nombres, json: await lee(nombres.find(([k]) => k.startsWith('Desayuno') && k.endsWith('.nori.json'))[0]) };
    });
    await p.getByText('Desayuno', { exact: true }).first().click(); await boton(p, 'Exportar').click(); await p.getByRole('button', { name: /^SVG/ }).first().click();
    const baja = p.getByRole('button', { name: /^Descargar .*svg/ }); await p.waitForTimeout(800); const espera = p.waitForEvent('download'); await baja.click(); const d = await espera, svg = readFileSync(await d.path(), 'utf8'), nSvg = d.suggestedFilename();
    const cafe = nombres.find(([k]) => k.startsWith('Desayuno'))[0]; console.log(nombres, nSvg, svg.length);
    const lista = [...nombres.map(([k]) => k), nSvg].sort((a, b) => a.localeCompare(b, 'es'));
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const o = JSON.parse(json); const texto = JSON.stringify(o, null, 2).split('\n').slice(0, 26).join('\n');
    const pintaJson = esc(texto).replace(/"([^"]+)":/g, '<b>"$1"</b>:').replace(/: ("[^"]*"|-?[\d.]+)/g, ': <i>$1</i>');
    const pintaSvg = esc(svg.replace(/></g, '>\n<').split('\n').filter((l) => l.trim()).slice(0, 25).map((l) => (l.length > 84 ? l.slice(0, 83) + '…' : l)).join('\n')).replace(/([\w:-]+)=("[^"]*"?)/g, '<b>$1</b>=<i>$2</i>');
    const q = await p.context().newPage(); await q.setViewportSize({ width: 1600, height: 900 });
    const pinta = (abierto, t) => q.setContent(`<style>*{box-sizing:border-box;margin:0}body{background:#111317;color:#f4f3f1;font:20px/1.55 Consolas,monospace;display:grid;grid-template-columns:480px 1fr;height:900px;overflow:hidden}aside{background:#1a1d23;border-right:1px solid #2f343e;padding:26px 0;font-size:20px;line-height:42px}aside div{padding:0 28px;white-space:nowrap;color:#a3a9b5}aside .on{background:#12304f;color:#7dbcf7}header{font:700 21px "Segoe UI",sans-serif;padding:0 28px 18px;color:#f4f3f1}main{padding:34px 44px;overflow:hidden}main p{color:#a3a9b5;margin-bottom:18px}pre{font:inherit}pre b{color:#6db3f7;font-weight:400}pre i{color:#8fd6a5;font-style:normal}</style><aside><header>Mis animaciones</header>${lista.map((k) => `<div class="${k === abierto ? 'on' : ''}">${esc(k)}</div>`).join('')}</aside><main>${abierto ? `<p>${abierto}</p>` : ''}<pre>${t}</pre></main>`);
    await pinta('', ''); await c.foto('carpeta', { json: q.getByText(cafe), svg: q.getByText(nSvg) }, q);
    await pinta(cafe, pintaJson); await c.foto('json', {}, q); await pinta(nSvg, pintaSvg); await c.foto('svg', {}, q); await c.guarda();
  },
};
const pedidas = process.argv.slice(2);
const corte = setTimeout(() => { console.log('✗ más de 100 s: se corta'); process.exit(2); }, 100000);
const cola = pedidas.length ? pedidas : Object.keys(ESCENAS);
let mal = 0;
// Cuatro a la vez: más no va más rápido
await Promise.all(Array.from({ length: 4 }, async () => { for (let id; (id = cola.shift()); ) await ESCENAS[id]().catch((e) => { mal++; console.log('✗', id, e.message.split('\n').slice(0, 4).join(' ')); }); }));
await (await abreNavegador()).close(); clearTimeout(corte);
const marcas = Object.fromEntries(readdirSync(OUT).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(join(OUT, f), 'utf8'))]));
writeFileSync(join(OUT, 'marcas.js'), '// Generado por .herramientas/pantallas.mjs: posición [x, y, ancho, alto] de cada cosa en pantallas de 1600×900\nwindow.MARCAS = ' + JSON.stringify(marcas) + ';\n');
process.exit(mal ? 1 : 0);
