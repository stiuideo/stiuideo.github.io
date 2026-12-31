// Gera as páginas e as imagens de compartilhamento a partir de novo/obras.json. Rodar da raiz: node oficina/gera.mjs
// Precisa do Playwright com o Chrome só para desenhar as imagens; `--paginas` refaz apenas as páginas.
import { readFileSync as le, writeFileSync as grava, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http'; import { createRequire } from 'node:module';
import './paginas.js';
const { leva, monta, fichas: emFichas, CODIGO, RESERVADOS, ANTIGOS } = globalThis.Paginas;
const PASTA = 'novo/', SITE = 'https://stiuideo.com/novo/', lista = JSON.parse(le(PASTA + 'obras.json', 'utf8')), texto = f => le(PASTA + f, 'utf8').replace(/\r\n/g, '\n');
const textos = Object.fromEntries(readdirSync(PASTA + 'textos').map(f => [f, texto('textos/' + f)])), fichas = emFichas(lista, textos), vistos = new Set(lista.map(o => o.endereco));
const paginas = await monta({ lista, molde: texto('index.html'), codigo: Object.fromEntries(CODIGO.map(f => [f, texto(f)])), textos, site: SITE });
// obra que saiu da lista leva a página junto
for (const d of readdirSync(PASTA, { withFileTypes: true })) if (d.isDirectory() && !RESERVADOS.includes(d.name) && !vistos.has(d.name) && readdirSync(PASTA + d.name).join() === 'index.html') rmSync(PASTA + d.name, { recursive: true });
for (const o of fichas) mkdirSync(PASTA + o.endereco, { recursive: true });
for (const f in paginas) grava(PASTA + f, paginas[f]);
// os desvios do site antigo só vão para a raiz na troca (fatia 5); até lá, ficam guardados aqui
if (process.argv.includes('--antigos')) for (const [d, cat] of Object.entries(ANTIGOS)) { mkdirSync(d, { recursive: true }); grava(d + '/index.html', leva(SITE, cat)); }
console.log(fichas.length, 'páginas');
if (!process.argv.includes('--paginas')) {
  const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/npm-tools/node_modules/playwright'); }
  mkdirSync(PASTA + 'compartilhar', { recursive: true }); const tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };
  const srv = createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0].slice(1)), f = p.endsWith('/') ? p + 'index.html' : p; if (f.includes('..') || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tipos[f.split('.').pop()] || 'application/octet-stream' }); r.end(le(f)); }).listen(0, '127.0.0.1'); await new Promise(k => srv.on('listening', k));
  const raiz = `http://127.0.0.1:${srv.address().port}/`, b = await pw.chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  // a home mostra a própria mesa
  await p.goto(raiz + PASTA); await p.waitForFunction(() => window.MESA); await p.waitForTimeout(1500); await p.screenshot({ path: PASTA + 'compartilhar/mesa.jpg', type: 'jpeg', quality: 84 });
  await p.addScriptTag({ url: raiz + 'oficina/cartao.js' });
  for (const o of fichas) {
    const folhas = o.tipo === 'texto' ? [] : o.obras ? [o.capa, ...o.obras.map(f => f.id).filter(i => i !== o.capa)].slice(0, 3) : [o.id], r = o.obras ? o.obras.find(f => f.id === o.capa)?.proporcao : o.proporcao;
    const d = await p.evaluate(async ([o, us]) => { const I = await Promise.all(us.map(async u => { const i = new Image(); i.src = u; await i.decode(); return i; })); return (await desenhaCartao(o, I)).toDataURL('image/jpeg', .84); }, [{ ...o, folhas: o.tipo === 'texto' && o.obras?.length, obras: null, r }, folhas.map(f => `${raiz}${PASTA}obras/grande/${f}.webp`)]);
    grava(`${PASTA}compartilhar/${o.endereco}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); srv.close(); console.log(fichas.length + 1, 'imagens');
}
