// As fitas das redes. No computador ficam presas na beirada; no celular, conforme MESA.CEL.fitas.
'use strict';
addEventListener('mesa-pronta', () => {
const { ico, el, anima, T, px, acaso, calmo, FORA, DENTRO } = MESA.REDE, S = MESA.t;
const FRASE = ['Apoie meu trabalho', 'sua doação mantém um artista independente criando'];
// quando a campanha existir, pôr o endereço dela, como https://apoia.se/nome; vazio, a fita não aparece
const PAGINA_DE_APOIO = '';
const REDES = [
  { id: 'ig', nome: 'Instagram', url: 'https://www.instagram.com/stiuideo.art/', d: 'M3 7h5l1.500-3h5L16 7h5v13H3zM12 9l4 4-4 4-4-4z' },
  { id: 'yt', nome: 'YouTube', url: 'https://www.youtube.com/@stiuideo.content', d: 'M3 4h18v14H3zM10 8l5 3-5 3zM8 21h8' },
  { id: 'apoio', nome: 'Apoia.se', url: PAGINA_DE_APOIO, d: 'M12 21 4 13C-1 7 8 0 12 7c4-7 13 0 8 6z' }
].filter(r => r.url).map(r => ({ ...r, d: r.d.replace('1.500', '1.5') }));
/* ---------- letra de um traço só: vira pincel atômico, neon, tinta escondida ---------- */
const LETRA = { A: 'M0 14 5 0 10 14M2 9H8', B: 'M0 0V14H5C11 14 11 7 5 7H0M5 7C10 7 10 0 5 0H0', C: 'M10 2C7-1 0-1 0 7S7 15 10 12', D: 'M0 0V14H4C12 14 12 0 4 0Z', E: 'M9 0H0V14H9M0 7H7', F: 'M9 0H0V14M0 7H7', G: 'M10 2C7-1 0-1 0 7S8 16 10 12V8H6', H: 'M0 0V14M10 0V14M0 7H10', I: 'M2 0V14', J: 'M8 0V10C8 15 1 15 0 11', K: 'M0 0V14M9 0 0 8M3 6 10 14', L: 'M0 0V14H9', M: 'M0 14V0L6 8 12 0V14', N: 'M0 14V0L10 14V0', O: 'M5 0C-2 0-2 14 5 14S12 0 5 0Z', P: 'M0 14V0H5C11 0 11 8 5 8H0', Q: 'M5 0C-2 0-2 14 5 14S12 0 5 0ZM6 10 10 15', R: 'M0 14V0H5C11 0 11 7 5 7H0M5 7 10 14', S: 'M9 2C7-1 0-1 0 3.500S10 6 10 10.500 2 16 0 12', T: 'M0 0H10M5 0V14', U: 'M0 0V9C0 16 10 16 10 9V0', V: 'M0 0 5 14 10 0', X: 'M0 0 10 14M10 0 0 14', Y: 'M0 0 5 7 10 0M5 7V14', Z: 'M0 0H10L0 14H10', W: 'M0 0 3 14 6 5 9 14 12 0', ',': 'M2 13 0 17', '.': 'M1 13.500V14', '=': 'M1 5H7M1 10H7', '+': 'M4 3V11M0 7H8', '-': 'M1 7H7', '!': 'M2 0V9M2 13.500V14', '?': 'M0 3C0-1 9-1 9 3S5 6 5 10M5 13.500V14' };
const ACENTO = { '\u0301': 'M4-3 7-6', '\u0300': 'M6-3 3-6', '\u0302': 'M2-3 5-6 8-3', '\u0303': 'M1-3C3-7 6-1 9-5', '\u0327': 'M5 15C8 17 5 19 3 18' }, larguraL = c => c === ' ' ? 6 : 'I!,.'.includes(c) ? 4 : 'MW'.includes(c) ? 12 : '-=+'.includes(c) ? 8 : 10;
function risca(txt) { let x = 0, s = ''; for (const c of txt.replace(/&/g, 'e').toUpperCase().normalize('NFD')) { if (ACENTO[c]) { const a = x - 14; s += `<path transform="translate(${a} 0)" d="${ACENTO[c]}"/>`; continue; } if (LETRA[c]) s += `<path transform="translate(${x} ${(acaso(c + x) * .5).toFixed(2)}) rotate(${(acaso(x + c) * 1.8).toFixed(1)})" d="${LETRA[c].replace(/\.500/g, '.5')}"/>`; x += larguraL(c) + 4; } return { s, w: x - 4 }; }
const letreiro = (txt, h, cls = '') => { const l = risca(txt); return `<svg class="letreiro ${cls}" viewBox="-2 -3 ${l.w + 4} 20" height="${h}" width="${(h * (l.w + 4) / 20).toFixed(1)}" aria-hidden="true"><g>${l.s}</g></svg>`; };

/* ---------- as três fitas ---------- */
const TRES = 'M5 12h.1M12 12h.1M19 12h.1', XIS = 'M5 5l14 14M19 5 5 19';
let nav = null, desliga = [];
function monta() {
  desliga.forEach(f => f()); desliga = []; nav?.remove(); const fone = MESA.estreito(), jeito = fone ? MESA.CEL.fitas : 'lateral';
  nav = el('nav', 'r-fita direita j-' + jeito + (jeito === 'fim' ? '' : ' so-icone')); nav.setAttribute('aria-label', 'Redes');
  REDES.forEach((r, i) => {
    const a = el('a', 'fita f' + i); a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = ico(r.d); a.style.setProperty('--gira', [-1.6, 1.1, -.5][i] + 'deg'); a.style.setProperty('--i', i);
    if (r.id === 'apoio') { const t = el('span', 'duas-l'); t.innerHTML = letreiro(FRASE[0], 21); t.append(el('small', '', FRASE[1])); a.append(t); a.classList.add('cafe'); a.setAttribute('aria-label', `${FRASE[0]}: ${FRASE[1]} (Apoia.se, abre em nova guia)`);
      // presa na beirada, a do apoio mostra a frase no primeiro toque e só vai no segundo
      a.onclick = e => { if ((MESA.MODO.toque || quem === 'touch') && (jeito === 'lateral' || jeito === 'some') && !a.classList.contains('puxada')) { e.preventDefault(); a.classList.add('puxada'); } }; let quem = ''; a.onpointerdown = e => { quem = e.pointerType; }; }
    else { a.insertAdjacentHTML('beforeend', letreiro(r.nome, 23)); a.setAttribute('aria-label', r.nome + ' (abre em nova guia)'); }
    nav.append(a);
  });
  const ouve = (o, ev, f) => { o.addEventListener(ev, f, { passive: true }); desliga.push(() => o.removeEventListener(ev, f)); };
  ouve(document, 'pointerdown', e => { if (!nav.contains(e.target)) { nav.querySelector('.puxada')?.classList.remove('puxada'); nav.classList.remove('aberta'); nav.querySelector('.rolinho')?.setAttribute('aria-expanded', 'false'); } });
  if (jeito === 'fim') { S.rodape.append(nav); const o = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { nav.classList.add('chegou'); o.disconnect(); } }, { threshold: .35 }); o.observe(nav); desliga.push(() => o.disconnect()); return; }
  S.fixo.append(nav);
  if (jeito === 'uma') { const b = el('button', 'fita rolinho'); b.type = 'button'; b.innerHTML = `<span class="fe">${ico(TRES)}</span><span class="ab">${ico(XIS)}</span>`; b.setAttribute('aria-label', 'Minhas redes'); b.setAttribute('aria-expanded', 'false'); b.onclick = () => { const v = nav.classList.toggle('aberta'); b.setAttribute('aria-expanded', v); }; nav.append(b); }
  if (jeito === 'some') { let y = scrollY; ouve(window, 'scroll', () => { const d = scrollY - y; if (Math.abs(d) < 12) return; nav.classList.toggle('escondida', d > 0 && scrollY > 80); y = scrollY; }); }
}
MESA.montaFitas = monta; monta(); let largo = MESA.estreito(); addEventListener('resize', () => { if (MESA.estreito() !== largo) { largo = !largo; monta(); } });
});
