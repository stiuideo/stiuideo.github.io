// A imagem que aparece quando um link é compartilhado: a obra inteira sobre a mesa de corte.
// Roda no navegador e precisa de Texturas (novo/texturas.js) e das fontes do site já carregadas. A Oficina das obras usa esta mesma função ao guardar.
const CARTAO = { w: 1200, h: 630, z: 1.5, cores: { jogo: '#4b7bec', texto: '#e4532d', arte: '#efb92f', foto: '#f0a3b5', quadrinho: '#9b5de5', ferramenta: '#cfd4d6' } };
// o: { id, tipo, titulo, r, grifo, trecho, folhas }, folhas: quantas a coleção de textos tem. imagens: a obra ou, em coleção, a capa e as folhas de trás
async function desenhaCartao(o, imagens) {
  const { w: W, h: H, z } = CARTAO, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), rad = Math.PI / 180, DX = Math.cos(55 * rad), DY = Math.sin(55 * rad);
  const acaso = s => { let h = 7; for (const k of s) h = Math.imul(h ^ k.charCodeAt(0), 2654435761); return ((h ^ h >>> 15) >>> 0) / 4294967296 * 2 - 1; };
  // a mesa: base, cortes de estilete e linhas
  x.fillStyle = '#2f8265'; x.fillRect(0, 0, W, H);
  const corte = new Image(); corte.src = (await Texturas.cortes({ q: 76, semente: 4 })).slice(4, -1); await corte.decode(); x.drawImage(corte, 0, 0);
  const linhas = (passo, larg, op) => { x.globalAlpha = op; x.fillStyle = '#cfe6cf'; for (let i = passo / 2; i < W; i += passo) x.fillRect(Math.round(i), 0, larg, H); for (let i = (H % passo) / 2; i < H; i += passo) x.fillRect(0, Math.round(i), W, larg); x.globalAlpha = 1; };
  linhas(30, 1, .2); linhas(120, 2, .47);
  // onde a obra fica
  const quantas = imagens.length || o.folhas || 1, pilha = quantas > 1, r = o.tipo === 'texto' && !imagens.length ? 1.42 : o.r, maxH = pilha ? 470 : 510, maxW = pilha ? 800 : 860, w = Math.min(maxW, maxH * r), h = w / r, X = (W - w) / 2, Y = (H - h) / 2 - 4;
  // respingos de tinta, sempre fora da obra
  const R = Texturas.sorte(Math.round((acaso(o.id) + 1) * 1e6)), tons = ['#101314', '#101314', '#e4532d', '#e9b32f', '#2746c7'];
  for (let i = 0; i < 7; i++) { let p; for (let j = 0; j < 60 && !p; j++) { const a = R() * W, b = R() * H; if (a < X - 45 || a > X + w + 45 || b < Y - 45 || b > Y + h + 45) p = [a, b]; } const d = Texturas.respingo(R, 5 + R() ** 2.4 * 30), cor = tons[Math.floor(R() * tons.length)]; if (!p) continue; x.save(); x.translate(...p); x.fillStyle = cor; x.globalAlpha = .87; x.fill(new Path2D(d)); x.restore(); }
  const luz = op => { x.save(); x.globalAlpha = op; x.translate(W / 2, H / 2); x.rotate(28 * rad); x.fillStyle = 'rgba(6,22,40,.5)'; x.filter = 'blur(5px)'; x.fillRect(-420, -900, 270, 1800); x.fillRect(130, -900, 84, 1800); x.restore(); };
  luz(.35);
  const folha = (giro, dx, dy, pinta) => {
    x.save(); x.translate(W / 2 + dx, Y + h / 2 + dy); x.rotate(giro * rad); x.translate(-w / 2, -h / 2);
    x.save(); x.filter = 'blur(12px)'; x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(10, 20, w - 12, h); x.restore();
    x.fillStyle = 'rgba(12,18,12,.46)'; x.fillRect(DX * 12 * z, DY * 12 * z, w, h);
    x.fillStyle = '#1d2622'; for (let i = Math.round(5 * z); i > 0; i -= .5) x.fillRect(DX * i, DY * i, w, h);
    x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); pinta(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(0, 0, w, 1); x.fillRect(0, 0, 1, h); x.restore();
  };
  const imagem = i => { const k = Math.max(w / (i.naturalWidth || i.width), h / (i.naturalHeight || i.height)), a = (i.naturalWidth || i.width) * k, b = (i.naturalHeight || i.height) * k; x.imageSmoothingQuality = 'high'; x.drawImage(i, (w - a) / 2, (h - b) / 2, a, b); };
  const texto = () => {
    const m = 62, util = w - 2 * m; let y = m + 34; x.textBaseline = 'alphabetic';
    const quebra = t => { const L = []; let l = ''; for (const p of t.split(/\s+/)) { if (l && x.measureText(l + ' ' + p).width > util) { L.push(l); l = p; } else l = l ? l + ' ' + p : p; } if (l) L.push(l); return L; };
    x.fillStyle = '#1d2622'; x.font = "700 56px Fraunces"; x.letterSpacing = '-2.8px'; for (const l of quebra(o.titulo)) { x.fillText(l, m, y); y += 60; } y += 6;
    x.font = "400 25px 'Courier Prime'"; x.letterSpacing = '-.4px';
    if (o.grifo) { for (const l of quebra(o.grifo)) { x.fillStyle = '#e4532d'; x.fillRect(m - 6, y - 24, x.measureText(l).width + 12, 34); x.fillStyle = '#141414'; x.fillText(l, m, y); y += 40; } y += 14; }
    x.fillStyle = '#1d2622'; for (const l of quebra(o.trecho || '')) { if (y > h + 30) break; x.fillText(l, m, y); y += 40; }
  };
  for (let i = Math.min(2, quantas - 1); i > 0; i--) folha((acaso(o.id + i + 'r') * .6 + (i % 2 ? 1 : -1)) * 2.6, acaso(o.id + i + 'x') * 10 + (i % 2 ? 9 : -9), acaso(o.id + i + 'y') * 8 + 5, () => imagens[i] && imagem(imagens[i]));
  const giro = pilha ? 0 : acaso(o.id) * .7; folha(giro, 0, 0, () => imagens.length ? imagem(imagens[0]) : texto());
  // o alfinete da categoria, no canto superior direito
  x.save(); x.translate(W / 2, Y + h / 2); x.rotate(giro * rad); x.translate(w / 2 - 48, -h / 2 + 9); x.scale(z, z); const cor = CARTAO.cores[o.tipo], bola = (a, b, q, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(17, 19, 8, 4.5, 35 * rad, 0, 7); x.fill(); bola(12, 11, 8.5, cor); x.strokeStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(12, 11, 8.5, 0, 7); x.stroke(); bola(12, 11, 4.8, 'rgba(0,0,0,.16)'); bola(11.3, 10.2, 4.3, cor); bola(9.5, 8, 1.7, 'rgba(255,255,255,.75)'); x.restore();
  luz(.13); return c;
}
