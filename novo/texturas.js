// Texturas desenhadas por código, uma vez só, e guardadas. Nenhuma foto: ficam leves e seguem a paleta.
const Texturas = (() => {
  const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const T = new Float32Array(65536); { const r = sorte(11); for (let i = 0; i < 65536; i++) T[i] = r() * 2 - 1; }
  const lattice = (x, y) => T[((y & 255) << 8) | (x & 255)];
  const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = lattice(i, j), q = lattice(i, j + 1); const e = p + (lattice(i + 1, j) - p) * u, f = q + (lattice(i + 1, j + 1) - q) * u; return e + (f - e) * v; };
  const guarda = new Map();
  const pronto = (k, faz) => { if (!guarda.has(k)) guarda.set(k, new Promise(ok => faz().toBlob(b => ok(`url(${URL.createObjectURL(b)})`)))); if (guarda.size > 80) guarda.delete(guarda.keys().next().value); return guarda.get(k); };

  // madeira com veio correndo na horizontal; as emendas caem nas juntas das tábuas
  function madeira({ cor, tipo, forca, escala, nos, semente }) {
    if (tipo === 'lisa' || !forca) return Promise.resolve('none');
    return pronto(['m', cor, tipo, forca, escala, nos, semente].join(), () => {
      const W = 1200, H = 960, [c, x] = tela(W, H), im = x.createImageData(W, H), d = im.data, C = rgb(cor), r = sorte(semente * 97 + 5);
      const escuro = C[0] + C[1] + C[2] < 260, sombra = C.map((v, i) => v * [.5, .42, .34][i]), brilho = C.map((v, i) => v + ([255, 236, 200][i] - v) * (escuro ? .2 : .42));
      const n = tipo === 'tabuas' ? 6 : tipo === 'compensado' ? 1 : 2, alt = H / n, k = forca / 100, z = escala / 100;
      const P = Array.from({ length: n }, () => ({ s: r() * 200, t: (r() - .5) * (tipo === 'tabuas' ? .5 : .1), junta: Math.floor(r() * W), nos: [] }));
      for (let i = 0; i < nos; i++) { const p = P[i % n]; p.nos.push({ x: 120 + r() * (W - 240), y: alt * (.25 + r() * .5), a: 11 + r() * 13 }); }
      for (let y = 0; y < H; y++) {
        const p = P[Math.min(n - 1, Math.floor(y / alt))], v = y % alt, borda = Math.min(v, alt - v);
        for (let u0 = 0; u0 < W; u0++) {
          // cada tábua começa na sua junta, então a repetição não aparece
          const u = (u0 - p.junta + W) % W, X = u / z, Y = v / z;
          let campo = Y * .052 + ruido(X * .0021 + p.s, Y * .011 + p.s) * 2.6 + ruido(X * .008 + p.s, Y * .03) * .35, nucleo = 0;
          for (const q of p.nos) { const dx = (u - q.x) / (q.a * 4.6), dy = (v - q.y) / (q.a * 1.7), e = Math.exp(-(dx * dx + dy * dy)); campo += e * 2.4 * (v > q.y ? 1 : -1) * Math.min(1, Math.abs(v - q.y) / q.a); const m = Math.hypot((u - q.x) / 1.5, v - q.y) / q.a; if (m < 1.15) nucleo = Math.max(nucleo, m < .8 ? .75 + .25 * Math.sin(m * 21) : (1.15 - m) * 2.1); }
          const f = campo - Math.floor(campo), anel = f < .82 ? f / .82 : (1 - f) / .18;            // anel: sobe devagar, cai rápido
          const fibra = ruido(X * .022 + p.s, Y * .95), poro = ruido(X * .05, Y * 1.7 + p.s * 3) > .62 ? -.35 : 0;
          let t = (tipo === 'compensado' ? -.32 : -.52) * anel * anel + .2 + fibra * .2 + poro + ruido(X * .004 + 9, Y * .02 + p.s) * .16 + p.t;
          t -= nucleo * 1.15; t *= k * 1.25;
          if (tipo === 'tabuas') { if (borda < 1.2) t = -1.25 * (.45 + k * .55); else if (v < 3) t += .22; if (u < 1.6) t = -1.05 * (.45 + k * .55); }
          t = Math.max(-1.3, Math.min(1, t)); const o = (y * W + u0) * 4, g = t < 0 ? sombra : brilho, w = Math.abs(t) * (t < 0 ? .72 : .8);
          for (let i = 0; i < 3; i++) d[o + i] = C[i] + (g[i] - C[i]) * w; d[o + 3] = 255;
        }
      }
      x.putImageData(im, 0, 0); return c;
    });
  }
  // cortes de estilete: um sulco escuro com a rebarba clara do lado
  const cortes = ({ q, semente }) => q ? pronto(['c', q, semente].join(), () => {
    const L = 1400, [c, x] = tela(L, L), r = sorte(semente * 31 + 7), risca = (a, b, g, t, f) => { for (const X of [0, -L, L]) for (const Y of [0, -L, L]) { if (Math.abs(X) && Math.abs(Y)) continue; const x1 = a + X, y1 = b + Y, cx = Math.cos(g), sy = Math.sin(g); x.lineCap = 'round'; x.lineWidth = f; x.strokeStyle = 'rgba(4,14,10,.42)'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 + cx * t, y1 + sy * t); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.27)'; x.lineWidth = f * .8; x.beginPath(); x.moveTo(x1 - sy * f, y1 + cx * f); x.lineTo(x1 + cx * t - sy * f, y1 + sy * t + cx * f); x.stroke(); } };
    for (let i = 0; i < q * 1.1; i++) {
      const a = r() * L, b = r() * L, reto = r() < .72, g = reto ? (r() < .5 ? 0 : Math.PI / 2) + (r() - .5) * .05 : r() * Math.PI, t = reto ? 90 + r() * r() * 620 : 14 + r() * 90, m = r() < .22 ? 2 + Math.floor(r() * 4) : 1;
      for (let j = 0; j < m; j++) risca(a - Math.sin(g) * j * (3 + r() * 5) + r() * 9, b + Math.cos(g) * j * (3 + r() * 5) + r() * 9, g + (r() - .5) * .012, t * (.7 + r() * .4), .6 + r() * .9);
    }
    return c;
  }) : Promise.resolve('none');
  // manchas de uso e falhas na impressão das linhas
  const mapa = (q, semente, falha) => q ? pronto(['g', q, semente, falha].join(), () => {
    const L = 450, [c, x] = tela(L, L), im = x.createImageData(L, L), d = im.data, s = semente * 3.7, k = q / 100;
    // ruído em volta de um círculo nos dois eixos, para repetir sem emenda
    const N = (i, j, e) => { const f = 256 / Math.round(256 / e), wrap = a => a * f / L; let A = wrap(i), B = wrap(j), P = Math.round(f), g = (p, o) => T[(((o % P + P) % P + (s | 0)) & 255) << 8 | (((p % P + P) % P + 40) & 255)], a = Math.floor(A), b = Math.floor(B), u = A - a, v = B - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const m = g(a, b) + (g(a + 1, b) - g(a, b)) * u, n = g(a, b + 1) + (g(a + 1, b + 1) - g(a, b + 1)) * u; return m + (n - m) * v; };
    for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
      const qx = i + N(i, j + 90, 30) * 46 + N(i, j, 9) * 9, qy = j + N(i + 170, j, 30) * 46 + N(i + 60, j, 9) * 9, n = N(qx, qy, 47) * .62 + N(qx, qy, 13) * .3 + N(i, j, 2) * .2, o = (j * L + i) * 4;
      if (falha) { d[o + 3] = 255 * Math.max(0, Math.min(1, 1 - k * Math.max(0, (n + .22) * 2.6))); }
      else { const v = n > 0 ? 255 : 0; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = Math.min(255, Math.abs(n) * k * (n > 0 ? 58 : 96)); }
    }
    x.putImageData(im, 0, 0); return c;
  }) : Promise.resolve('none');

  // respingo: gota principal com pontas e gotinhas lançadas numa direção
  function respingo(r, R) {
    const n = 22, A = r() * 6.28, pts = [], pontas = Array.from({ length: 2 + Math.floor(r() * 4) }, () => [Math.floor(r() * n), 1.25 + r() * .8]);
    for (let i = 0; i < n; i++) { let q = R * (.86 + r() * .24); for (const [k, m] of pontas) if (k === i) q = R * m; pts.push([Math.cos(i / n * 6.283) * q, Math.sin(i / n * 6.283) * q]); }
    const f = v => v.toFixed(1), meio = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; let D = 'M' + meio(pts[n - 1], pts[0]); pts.forEach((p, i) => { D += `Q${f(p[0])} ${f(p[1])} ${meio(p, pts[(i + 1) % n])}`; }); D += 'Z';
    const gotas = 5 + Math.floor(r() * 12);
    for (let i = 0; i < gotas; i++) { const a = A + (r() - .5) * (r() < .7 ? 1.1 : 6), l = R * (1.5 + r() * r() * 7), g = Math.max(.6, R * (.05 + r() * r() * .3) * (1 - l / R / 14)), cx = Math.cos(a) * l, cy = Math.sin(a) * l, e = 1 + r() * .9; const ux = Math.cos(a) * g * e, uy = Math.sin(a) * g * e, vx = -Math.sin(a) * g, vy = Math.cos(a) * g; D += `M${f(cx + ux)} ${f(cy + uy)}Q${f(cx + ux + vx)} ${f(cy + uy + vy)} ${f(cx + vx)} ${f(cy + vy)}T${f(cx - ux)} ${f(cy - uy)}T${f(cx - vx)} ${f(cy - vy)}T${f(cx + ux)} ${f(cy + uy)}Z`; }
    return D;
  }
  return { sorte, madeira, cortes, mancha: (q, s) => mapa(q, s, 0), falha: (q, s) => mapa(q, s, 1), respingo };
})();
