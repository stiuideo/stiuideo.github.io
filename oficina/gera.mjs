// Gera as páginas e as imagens de compartilhamento a partir de novo/obras.json. Rodar da raiz: node oficina/gera.mjs
// Precisa do Playwright com o Chrome só para desenhar as imagens; `--paginas` refaz apenas as páginas.
import { readFileSync as le, writeFileSync as grava, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http'; import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { pagina, perdida, leva, versiona, apelido, RESERVADOS, ANTIGOS } from './paginas.js';
const PASTA = 'novo/', SITE = 'https://stiuideo.com/novo/', lista = JSON.parse(le(PASTA + 'obras.json', 'utf8'));
const marca = (...A) => { const h = createHash('sha1'); A.forEach(a => h.update(le(PASTA + a))); return h.digest('hex').slice(0, 8); };
const molde = versiona(le(PASTA + 'index.html', 'utf8'), Object.fromEntries(['site.css', 'fontes.css', 'mesa.js', 'lupa.js', 'fitas.js', 'texturas.js'].map(f => [f, marca(f)])), marca('obras.json', ...readdirSync(PASTA + 'textos').sort().map(f => 'textos/' + f)));
grava(PASTA + 'index.html', molde); grava(PASTA + '404.html', perdida(molde, SITE));
const vistos = new Set(); for (const o of lista) { if (!o.endereco) throw Error(`${o.id}: falta endereco (sugestão: ${apelido(o.titulo)})`); if (o.endereco !== apelido(o.endereco) || RESERVADOS.includes(o.endereco) || vistos.has(o.endereco)) throw Error(`${o.id}: endereço inválido ou repetido, ${o.endereco}`); vistos.add(o.endereco); }
const comeco = o => { const x = le(PASTA + 'textos/' + o.arquivo, 'utf8').replace(/<!--[\s\S]*?-->/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^(#|-{3,}|\*{3,})/.test(l)).map(l => l.replace(/^(?:[-*]|\d+\.)\s+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '')).join(' '); return x.slice(Math.max(0, o.trecho_de ? x.indexOf(o.trecho_de) : 0)); };
const fichas = lista.map(o => ({ ...o, trecho: o.tipo === 'texto' && !o.obras ? comeco(o) : '' })).map(o => ({ ...o, descricao: o.descricao || o.trecho }));
// obra que saiu da lista leva a página junto
for (const d of readdirSync(PASTA, { withFileTypes: true })) if (d.isDirectory() && !RESERVADOS.includes(d.name) && !vistos.has(d.name) && readdirSync(PASTA + d.name).join() === 'index.html') rmSync(PASTA + d.name, { recursive: true });
for (const o of fichas) { mkdirSync(PASTA + o.endereco, { recursive: true }); grava(`${PASTA}${o.endereco}/index.html`, pagina(molde, SITE, o)); }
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
    const folhas = o.obras ? [o.capa, ...o.obras.map(f => f.id).filter(i => i !== o.capa)].slice(0, 3) : o.tipo === 'texto' ? [] : [o.id], r = o.obras ? o.obras.find(f => f.id === o.capa).proporcao : o.proporcao;
    const d = await p.evaluate(async ([o, us]) => { const I = await Promise.all(us.map(async u => { const i = new Image(); i.src = u; await i.decode(); return i; })); return (await desenhaCartao(o, I)).toDataURL('image/jpeg', .84); }, [{ ...o, obras: null, r }, folhas.map(f => `${raiz}${PASTA}obras/grande/${f}.webp`)]);
    grava(`${PASTA}compartilhar/${o.endereco}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); srv.close(); console.log(fichas.length + 1, 'imagens');
}
