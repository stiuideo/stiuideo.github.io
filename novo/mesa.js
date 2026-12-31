// A mesa do stiuideo: grade, filtros, coleções e obra aberta. Fitas em fitas.js, ampliação em lupa.js.
// Tudo o que aparece vem de obras.json, na ordem da mesa. Regra base: o que não está preenchido não aparece.
{
const $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const clona = x => JSON.parse(JSON.stringify(x)), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const CORES = { claro: { mesa: '#dcb891', base: '#2f8265', linha: '#cfe6cf', papel: '#f6f2e8', tinta: '#1d2622', dest: '#e4532d', folha: '#fbfaf6', papelao: '#e9e4d6', csb: 'rgba(12,18,12,.46)' }, escuro: { mesa: '#241a15', base: '#143b30', linha: '#6fae95', papel: '#1c2622', tinta: '#efe9dc', dest: '#f0683f', folha: '#cfcabd', papelao: '#2f3a34', csb: 'rgba(0,0,0,.56)' } };
const MAT = { altura: 7, esp: 5, giro: .7, tipo: 'macica', forca: 49, escala: 50, nos: 5, mg: 42, alta: 6, cortes: 76, gasto: 3, resp: 100, gota: 200, dir: 55, semente: 4 };
const PILHA = { forma: 'solta', folhas: 2, quanto: 37, atras: 'imagem', conta: 'sem', mais: '0', mouse: 'espiar', abre: 'mesa', cartao: 'sim', capas: {} };
const TONS = { todos: '#e4532d', jogo: '#4b7bec', texto: '#e4532d', arte: '#efb92f', foto: '#f0a3b5', quadrinho: '#9b5de5', ferramenta: '#cfd4d6' };
// a ordem das etiquetas; categoria sem nenhuma obra não vira etiqueta
const CATS = [['todos', 'tudo'], ['jogo', 'jogos'], ['texto', 'textos'], ['arte', 'artes'], ['foto', 'fotos'], ['quadrinho', 'quadrinhos'], ['ferramenta', 'ferramentas']];
const TRACO = { todos: 'M3 3h7v10H3zM13 3h8v6h-8zM3 16h7v5H3zM13 12h8v9h-8z', jogo: 'M7 7h10l5 5v5l-4 1-3-3H9l-3 3-4-1v-5zM8 9v5M5.5 11.5h5M16 10v.1M18 13v.1', texto: 'M5 3h10l4 4v14H5zM8 9h7M8 13h8M8 17h5', arte: 'M21 3 11 13M13 15l-4-4c-4 0-3 6-6 8 5 3 10 1 10-4z', foto: 'M3 7h5l1.5-3h5L16 7h5v12H3zM12 9l3.5 3.5L12 16l-3.5-3.5z', quadrinho: 'M3 4h18v12h-9l-5 5v-5H3zM7 8h10M7 12h6', ferramenta: 'M3.5 20.5 12 11M8.5 6.5 13 3l5 .5 3.5 4-2.5 2.5-2-1.5-3.5 4z' };
const XIS = 'M5 5l14 14M19 5 5 19';
const PLURAL = Object.fromEntries(CATS), conta = C => { const n = C.folhas.length, hq = C.tipo === 'quadrinho'; return `${n} ${n === 1 ? (hq ? 'página' : C.tipo) : hq ? 'páginas' : PLURAL[C.tipo]}`; };
// COL: as coleções; PECAS: o que vai na mesa, com @ na frente de coleção; DONO: de que coleção é cada folha
const COL = {}, PECAS = [], DONO = {};
const ico = d => `<span class="ico i-mao" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg></span>`;
const SOL = 'M12 7.5l4.5 4.5-4.5 4.5-4.5-4.5zM12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M19.5 4.5l-1.8 1.8M6.3 17.7l-1.8 1.8', LUA = 'M19.5 14.5A8.5 8.5 0 1 1 10 3.5a7 7 0 0 0 9.5 11z', CIMA = 'M12 21V4M5 11l7-7 7 7', VOLTA = 'M20 12H4M11 5l-7 7 7 7';
const PINO = '<svg viewBox="0 0 26 26"><ellipse cx="17" cy="19" rx="8" ry="4.5" transform="rotate(35 17 19)" fill="rgba(0,0,0,.38)"/><circle cx="12" cy="11" r="8.5" fill="currentColor"/><circle cx="12" cy="11" r="8.5" fill="none" stroke="rgba(0,0,0,.35)"/><circle cx="12" cy="11" r="4.8" fill="rgba(0,0,0,.16)"/><circle cx="11.3" cy="10.2" r="4.3" fill="currentColor"/><circle cx="9.5" cy="8" r="1.7" fill="rgba(255,255,255,.75)"/></svg>';
const LAPIS = '<svg class="traco" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M22 6C52-1 97 3 97 21S66 42 42 41 2 34 3 20 32 1 66 4"/></svg>';
const acaso = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 2654435761); return ((h ^ h >>> 15) >>> 0) / 4294967296 * 2 - 1; };
const DX = Math.cos(MAT.dir * Math.PI / 180), DY = Math.sin(MAT.dir * Math.PI / 180), px = v => v.toFixed(2) + 'px', rad = Math.PI / 180;

const FILTRO = { onde: 'toda', saida: 'juntas', tempo: 120, folga: 8, torto: 20, ar: 22, como: 'mouse', espera: 120, leve: 35, depois: 'fica', volta: 'nada', conta: 'nao', tons: { foto: '#d6336c', quadrinho: '#9b5de5', ferramenta: '#cfd4d6' } };
const ABAIXO = 'M12 3v13M6 11l6 6 6-6M4 21h16', FORA_ = 'M9 5H4v15h15v-5M13 4h7v7M20 4l-9 9', PLAY = 'M7 4l13 8-13 8z';

/* ---------- a lista única ---------- */
// RAIZ: a pasta da mesa, guardada na chegada, porque o endereço muda quando uma obra abre
const RAIZ = new URL('./', document.baseURI).href, NAOFICINA = window.OFICINA_DADOS, caminho = (pasta, id) => NAOFICINA ? NAOFICINA.imagem(pasta, id) : `${RAIZ}obras/${pasta}/${id}.webp`, ONDE = {}, ENDERECO = {};
// datas ficam na lista como 1998-12-22, 1998-12 ou 1998, e aparecem como 22 dez 1998, dez 1998 ou 1998
const MES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' '), dataDe = d => { const [, a, m, x] = (d || '').match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/) || []; return a ? [x && +x, m && MES[m - 1], a].filter(Boolean).join(' ') : d; };
function recebe(lista) {
  const versao = o => o.versao && !NAOFICINA ? '?v=' + o.versao : '', guarda = (o, dono) => { obras[o.id] = { ...o, proprio: !!o.titulo, tipo: o.tipo || dono.tipo, titulo: o.titulo || dono?.titulo || '', r: o.proporcao || .66, fio: o.conversa || [] }; if ((o.tipo || dono.tipo) !== 'texto') { IMG[o.id] = caminho('mesa', o.id) + versao(o); GR[o.id] = caminho('grande', o.id) + versao(o); } (o.prints || []).forEach((p, i) => guarda({ ...p, prints: null, titulo: p.titulo || `${o.titulo}, imagem ${i + 1}`, proporcao: p.proporcao || 16 / 9 }, { tipo: 'print' })); };
  for (const o of lista) {
    if (o.endereco) { ONDE[o.id] = o.endereco; ENDERECO[o.endereco] = o.id; }
    if (!o.obras) { guarda(o); PECAS.push(o.id); continue; }
    if (!o.obras.length) continue;
    o.obras.forEach(f => { guarda(f, o); DONO[f.id] = o.id; }); PECAS.push('@' + o.id); PILHA.capas[o.id] = o.capa || o.obras[0].id;
    COL[o.id] = { ...o, nome: o.titulo, tam: o.tam || 3, folhas: o.obras.map(f => f.id) };
  }
}
// o trecho que aparece na folha: sem o título e sem as marcas do markdown. trecho_de diz em que palavras começar; vazio, começa do começo
const comeco = (md, de) => { const x = md.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^(#|-{3,}|\*{3,})/.test(l)).map(l => l.replace(/^(?:[-*]|\d+\.)\s+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '')).join(' '); return x.slice(Math.max(0, de ? x.indexOf(de) : 0)).slice(0, 1100); };
// adianta as imagens que estão para aparecer, para a folha não chegar em branco
const vindas = new Set(), traz = (ids, M = IMG) => ids.forEach(id => { if (!M[id] || vindas.has(M[id])) return; vindas.add(M[id]); new Image().src = M[id]; });
// foto sem título próprio se chama pelo nome da coleção e o número dela
const chamada = id => { const C = COL[DONO[id]], o = obras[id]; return C && o.titulo === C.nome && !(o.tipo === 'texto' && o.proprio) ? `${C.nome}, ${C.folhas.indexOf(id) + 1}` : o.titulo; };

// com quem a coleção conversa: o que as folhas dela citam fora dela, sem repetir; outra coleção entra pela capa
const vizinhas = k => { const V = new Map(); for (const f of [...(COL[k].conversa || []), ...COL[k].folhas.flatMap(id => obras[id].fio)]) { const c = COL[f] ? f : DONO[f]; if (c === k || !c && !obras[f]) continue; V.set(c || f, c ? { id: PILHA.capas[c], col: 1 } : { id: f }); } return [...V.values()].slice(0, 3); };

// com quem uma obra conversa, em ids de folha: uma coleção citada entra pela capa
const fios = (t, id) => [...new Set((obras[id].fio || []).map(f => COL[f] ? PILHA.capas[f] : f))].filter(f => obras[f] && t.els[f] && f !== id).slice(0, 3);
// texto de coleção abre inteiro, como qualquer texto, e o voltar leva à coleção; imagem de coleção abre a lupa
const textoDeCol = id => !!DONO[id] && obras[id].tipo === 'texto';

/* ---------- regulagens ---------- */
const OBRA = { lugar: 'direita', alto: 105, ficha: 'cartao', conversa: 'lado', folhas: 'longa', coluna: 60, grifo: 'sim', prints: 'grade', status: 'carimbo' };
const TEXTO = { forma: 'larga', coluna: 76, conversa: 'embaixo', corpo: 18, entre: 160, titulo: 42 };
let st = { tema: 'claro' }, filtro = 'todos', aberta = null, voltaY = 0, lenta = false, obras = {}, IMG = {}, GR = {}, MD = {}, perto = false, vindo = null;
try { st.tema = localStorage.getItem('stiuideo-tema') || 'claro'; } catch {}
const salva = () => { try { localStorage.setItem('stiuideo-tema', st.tema); } catch {} };
let avisa = () => {};
// escolhas do celular (menos de 620 px de mesa). toque: finge dedo quando o site roda no celular simulado
const CEL = { grade: 'mista', fitas: 'uma', filtros: 'duas' }, MODO = { toque: false }, dedo = ev => MODO.toque || ev.pointerType === 'touch';

/* ---------- a mão ---------- */
const T = ms => ms * (lenta ? 5 : 1), espera = ms => calmo.matches ? 0 : T(ms), REP = MAT.altura, FORA = 'cubic-bezier(.2,.8,.2,1)', DENTRO = 'cubic-bezier(.6,0,.9,.4)', MEIO = 'cubic-bezier(.65,0,.25,1)', ALT = 31;
const anima = (e, kf, ms, o = {}) => calmo.matches ? null : e.animate(kf, { duration: Math.max(1, T(ms)), delay: T(o.atraso || 0), easing: o.curva || 'linear', fill: o.fill || 'backwards' });
const tSb = a => `translate(${px(DX * (MAT.esp + a))},${px(DY * (MAT.esp + a))})`, tCorpo = a => `scale(${(1 + (a - REP) * .0013).toFixed(4)})`;
const altura = (e, as, ms, o = {}) => { for (const [z, f] of [[e.corpo, tCorpo], [e.sb, tSb]]) anima(z, as.map((a, i) => ({ transform: f(a), offset: o.em ? o.em[i] : i / (as.length - 1), easing: 'ease-in-out' })), ms, o); };
const pousa = (e, a, ms, curva = FORA) => { const tr = `transform ${calmo.matches ? 0 : T(ms)}ms ${curva}`; for (const [z, f] of [[e.corpo, tCorpo], [e.sb, tSb]]) { z.style.transition = tr; z.style.transform = a == null ? '' : f(a); } };

/* ---------- o site, montado duas vezes ---------- */
const NS = 'http://www.w3.org/2000/svg', sites = [], fq = () => FILTRO, zq = () => OBRA, tq = () => TEXTO, ehObra = k => !!k && !COL[k];
const descreve = o => { const b = el('div', 'desc et_'); b.append(...o.descricao.split(/\n+/).map(x => el('p', '', x))); if (o.lingua) b.lang = o.lingua; return b; };
function folha(t, id, o) {
  const ob = el('article', 'ob'), gira = el('div', 'gira'), sb = el('i', 'sb'), corpo = el('div', 'corpo'), p = el('div', 'papel'), pino = el('span', 'sin'), e = t.els[id] = { id, ob, gira, sb, corpo, pino };
  if (o.titulo_) { ob.classList.add('texto', 'titulo'); const z = el('div', 'miolo'), b = el('button', 'bt'); b.innerHTML = ico(VOLTA); b.setAttribute('aria-label', 'Fechar a coleção'); b.onclick = ev => { ev.stopPropagation(); fecha(); }; z.append(el('h2', '', o.nome), el('p', 'info', conta(o))); [dataDe(o.data), o.tecnica].filter(Boolean).forEach(x => z.children[1].append(el('span', '', x))); if (o.descricao) { ob.classList.add('com-desc'); z.append(descreve(o)); } const k = el('div', 'teclas'); k.append(b); if (o.tipo === 'quadrinho') { const ler = tecla('ler', TRACO.texto, () => window.LUPA?.abre(o.folhas, o.folhas[0])); ler.classList.add('forte'); k.append(ler); } z.append(k); e.miolo_ = z; p.append(z); }
  else if (o.tipo === 'texto') { ob.classList.add('texto'); const z = el('div', 'miolo'), m = el('p'); m.append(el('mark', '', o.grifo)); z.append(el('h2', '', chamada(id)), ...(o.grifo ? [m] : []), el('p', '', comeco(MD[id], o.trecho_de))); z.lang = o.lingua || 'pt-BR'; e.miolo = z; e.inteiro = el('div', 'inteiro'); e.inteiro.lang = o.lingua || 'pt-BR'; p.append(z, e.inteiro); }
  else { const i = e.img = el('img'); i.loading = 'lazy'; i.decoding = 'async'; p.style.background = o.cor || ''; i.src = IMG[id]; i.alt = chamada(id); i.draggable = false; p.append(i); if (DONO[id]) p.append(el('i', 'verso')); }
  pino.innerHTML = PINO; ob.style.setProperty('--sb', TONS[o.tipo]); corpo.append(p); gira.append(sb, corpo);
  if (DONO[id] && !o.titulo_) { const c = e.cinta = el('span', 'cinta'), C = COL[DONO[id]]; c.append(el('b', '', C.nome), document.createTextNode(conta(C))); corpo.append(c); pino.append(el('span', 'num', C.folhas.length)); }
  gira.append(pino); if ((o.tipo !== 'texto' || DONO[id]) && !o.titulo_) gira.append(e.nome = el('span', 'nome', o.titulo)); ob.append(gira); ob.style.setProperty('--giro', acaso(id) * MAT.giro + 'deg'); t.cx.append(ob);
  const k = o.titulo_ ? null : DONO[id], fechada = () => !!(t.g.C[id] && t.g.C[id].k);
  ob.onpointerenter = ev => { if (dedo(ev)) return; if (fechada()) entraPilha(t, k); else if (!o.titulo_ && aberta !== id) pousa(e, 22, 170); };
  ob.onpointermove = ev => { if (!dedo(ev) && fechada()) folheia(t, k, ev); };
  ob.onpointerleave = () => { if (fechada()) saiPilha(t, k); else pousa(e, null, 230, 'cubic-bezier(.5,0,.6,1)'); };
  ob.onpointerdown = () => aberta !== id && pousa(fechada() ? t.els[PILHA.capas[k]] : e, 2, 80); ob.onpointerup = () => aberta !== id && pousa(fechada() ? t.els[PILHA.capas[k]] : e, null, 200);
  ob.onclick = ev => id === aberta && t.monte ? viraNoClique(t, id, ev) : toca(t, id); if (!o.titulo_) { ob.tabIndex = 0; ob.setAttribute('role', 'button'); ob.setAttribute('aria-label', 'Abrir ' + o.titulo); ob.onkeydown = ev => { if (ev.target === ob && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); toca(t, id); } }; }
}
function site(L) {
  const s = el('div', 'site'), topo = el('header', 'topo'), f = el('nav', 'filtros'), tema = el('button', 'bt'), volta = el('button', 'bt volta'), area = el('section', 'area'), base = el('div', 'base'), tintas = document.createElementNS(NS, 'svg'), chao = document.createElementNS(NS, 'svg'), cx = el('div', 'obras'), pe = el('div', 'pe'), sobe = el('button', 'bt'), veu = el('i', 'veu');
  const t = { lado: L, s, topo, volta, f, tema, base, tintas, chao, cx, veu, els: {}, vez: 0, relogios: [], W: 0, g: null, exp: false };
  f.setAttribute('aria-label', 'Filtrar obras'); volta.innerHTML = ico(VOLTA); volta.setAttribute('aria-label', 'Voltar para a mesa'); volta.onclick = sai; const marca = el('b'), casa = el('a', '', 'stiuideo'); casa.href = RAIZ; casa.setAttribute('aria-label', 'stiuideo, página inicial'); casa.onclick = ev => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); inicio(); }; marca.append(casa); topo.append(marca, volta, f, tema); area.onclick = ev => { if (aberta && !ev.target.closest('.ob,button,a')) sai(); };
  // sair do topo inteiro (pilha e fileira) é o que recolhe; passear entre as etiquetas não
  topo.onpointerenter = () => clearTimeout(t.sai); topo.onpointerleave = ev => { clearTimeout(t.vem); if (!dedo(ev) && fq(t).como === 'mouse' && t.exp) t.sai = setTimeout(() => recolhe(t), 380); };
  tema.onclick = trocaTema; sobe.innerHTML = ico(CIMA); sobe.setAttribute('aria-label', 'Voltar ao topo'); sobe.onclick = () => scrollTo({ top: 0, behavior: calmo.matches ? 'instant' : 'smooth' });
  tintas.setAttribute('class', 'tintas'); chao.setAttribute('class', 'tintas chao'); for (const x of [tintas, chao]) x.setAttribute('aria-hidden', 'true'); base.append(el('i', 'gasto'), el('i', 'grade'), el('i', 'regua'), el('i', 'cortes'));
  for (const p of PECAS) { if (p[0] === '@') COL[p.slice(1)].folhas.forEach(id => folha(t, id, obras[id])); else folha(t, p, obras[p]); }
  for (const k in COL) folha(t, 'T-' + k, { ...COL[k], titulo_: 1 });

  t.vazio = el('p', 'vazia'); pe.append(sobe); area.append(chao, base, tintas, t.vazio, el('i', 'luz'), cx, el('i', 'luz sobre'), pe); t.area = area; t.fixo = el('div', 'rede-fixo'); t.naMesa = el('div', 'rede-mesa'); t.rodape = el('div', 'rede-pe'); area.append(t.naMesa); s.append(topo, area, t.rodape, t.fixo, veu); return t;
}

/* ---------- onde cada folha fica ---------- */
const margem = () => Math.min(MAT.mg, innerWidth < 600 ? 22 : 200);
// posição da folha d (0 = capa) dentro da pilha, para uma célula w x h
function naPilha(z, k, id, d, n) {
  const a = z.quanto / 100, v = Math.min(d, n);
  if (z.forma === 'escada') { const s = 5.5 + a * 12; return { x: v * s, y: v * s, r: 0 }; }
  if (z.forma === 'solta') return v ? { x: acaso(id + 'x') * (3 + a * 15), y: acaso(id + 'y') * (3 + a * 15), r: (acaso(id + 'r') + (d % 2 ? .5 : -.5)) * (1 + a * 7) } : { x: 0, y: 0, r: 0 };
  return { x: 0, y: 0, r: -v * (1.2 + a * 6) };
}
const folga = (z, n, w, h) => { const a = z.quanto / 100; if (z.forma === 'escada') { const s = n * (5.5 + a * 12); return [0, 0, s, s]; } if (z.forma === 'solta') { const s = (3 + a * 15) * .8 + Math.sin((1 + a * 7) * 1.2 * rad) * h * .5; return [s, s * .8, s, s * .8]; } const g = Math.min(20, n * (1.2 + a * 6)) * rad; return [0, 0, Math.sin(g) * h * .82, Math.sin(g) * w * .82]; };
// no celular a mesa tem 6 colunas: meia folha (3) ou folha inteira (6)
const largFone = p => CEL.grade === 'uma' || p.k ? 6 : CEL.grade === 'mista' ? (p.tx || p.r >= 1.1 || p.id.startsWith('T-') ? 6 : 3) : p.tam < 4 ? 3 : 6;
const rFone = (p, s) => s < 6 || CEL.grade === 'duas' ? p.r : p.tx ? 1.42 : p.id && p.id.startsWith('T-') ? 1.95 : p.r;
/* ---------- página 404: a folha que não existe ---------- */
// perdida: a página 404.html liga isto; qualquer saída (filtro, marca, teclas) devolve a mesa e o endereço dela
let perdida = 'perdida' in document.documentElement.dataset;
const DADO = 'M4 4h16v16H4zM8.5 8.5v.1M15.5 8.5v.1M12 12v.1M8.5 15.5v.1M15.5 15.5v.1';
function acha() { if (!perdida) return; perdida = false; try { history.replaceState(null, '', RAIZ); } catch {} }
function aoAcaso() { const L = PECAS.map(p => p.replace('@', '')), k = L[Math.floor(Math.random() * L.length)]; acha(); COL[k] ? abreCol(k) : abreObra(k); }
function arranjaPerdida(t) {
  const W = t.W, fone = W < 620, n = fone ? 6 : Math.max(6, Math.round(W / 94)), m = W / (n * 4 + 3), col = m * 4, s = Math.min(6, n), w = s * col - m, e = peca(t, 'X-marca', 'perdida', 'aviso marca');
  if (!e.dentro.firstChild) { // o canto rasgado, o alfinete e o recado escrito na mesa
    e.dentro.innerHTML = `<svg class="resto" viewBox="0 0 120 96" aria-hidden="true"><path class="rs" d="M14 8H112V84L101 71 95 74 83 57 74 60 66 44 52 41 45 27 31 26 24 15Z"/><path class="rp" d="M8 2H106V78L95 65 89 68 77 51 68 54 60 38 46 35 39 21 25 20 18 9Z"/></svg><span class="pino404">${PINO}</span>`;
    const b = el('div', 'escrito'), k = el('p', 'teclas'), v = tecla('ver a mesa', VOLTA, () => { acha(); vai(0); }); v.classList.add('forte'); k.append(v, tecla('uma ao acaso', DADO, aoAcaso)); b.append(el('h1', '', 'Só ficou o alfinete.'), el('p', '', 'A folha que você procura não está nesta mesa.'), k); e.dentro.append(b);
  }
  const h = Math.max(w * .72, alturaDe(e, w, e.dentro.lastChild) + (fone ? w * .4 : 195)), C = { 'X-marca': { x: Math.floor((n - s) / 2) * col + 2 * m, y: 3 * m, w, h, r: 0, d: 0, giro: -.6 } };
  return { ...regua(Math.max(h + 5 * m, innerHeight - 88 - 5 * m), n, m), C, m, faixa: 0 };
}
function calcula(t) {
  if (perdida && !aberta) return arranjaPerdida(t);
  if (ehObra(aberta)) return arranja(t, aberta);
  const z = PILHA, W = t.W, fone = W < 620, n = fone ? 6 : Math.max(6, Math.round(W / 94)), m = W / (n * 4 + 3), col = m * 4, alto = Array(n).fill(0), ate = v => Math.ceil(v / m - .02) * m, C = {};
  let itens = [];
  const cartao = k => { const e = t.els['T-' + k], d = (COL[k].descricao || '').length; return { id: 'T-' + k, tam: !d ? 2 : d < 260 ? 3 : 4, r: .92, ...(d && { mede: w => alturaDe(e, w, e.miolo_) }) }; };
  // quadrinho é lido em ordem: as páginas vão em fileiras, da esquerda para a direita, todas do mesmo tamanho
  const daCol = k => [...(z.cartao === 'sim' ? [cartao(k)] : []), ...COL[k].folhas.map(id => obras[id].tipo === 'texto' ? { id, tam: 3, r: obras[id].r, tx: 1 } : { id, tam: obras[id].r < 1 ? 2 : 3, r: obras[id].r })].map(p => ({ ...p, fila: 1, ordem: COL[k].tipo === 'quadrinho' }));
  const mesa = PECAS.filter(p => { const o = p[0] === '@' ? COL[p.slice(1)] : obras[p]; return filtro === 'todos' || o.tipo === filtro; }).map(p => { if (p[0] !== '@') return { id: p, tam: obras[p].tam || 3, r: obras[p].r, tx: obras[p].tipo === 'texto' }; const k = p.slice(1); return { k, tam: Math.max(2, COL[k].tam + +z.mais), r: obras[z.capas[k]].r, tx: COL[k].tipo === 'texto' }; });
  if (aberta && z.abre === 'mesa') itens = daCol(aberta);
  else if (aberta) { const i = mesa.findIndex(p => p.k === aberta), B = daCol(aberta); B[0].quebra = 1; const resto = mesa.slice(i + 1); if (resto[0]) resto[0] = { ...resto[0], quebra: 1 }; itens = [...mesa.slice(0, i), ...B, ...resto]; }
  else itens = mesa;
  const extra = itens.length <= 6 && !fone && !aberta ? 1 : 0; let faixa = 0, bloco = [], cur = { i: 0, y: 0 };
  const enche = falta => { while (falta.length) {
    if (falta[0].ordem) { const p = falta.shift(), s = fone ? largFone(p) : Math.min(n, p.tam), w = s * col - m, h = p.mede ? p.mede(w) : w / (fone ? rFone(p, s) : p.r); if (cur.i + s > n) cur = { i: 0, y: Math.max(...alto) }; C[p.id] = { x: cur.i * col + 2 * m, y: cur.y + 2 * m, w, h, r: 0, d: 0 }; for (let j = cur.i; j < cur.i + s; j++) alto[j] = ate(cur.y + 2 * m + h) + m; for (let j = 0; j < n; j++) alto[j] = Math.max(alto[j], cur.y); cur.i += s; continue; }
    let b = null; const larg = p => fone ? largFone(p) : Math.min(n, p.tam + extra);
    falta.slice(0, falta[0].fila && !(fone && CEL.grade === 'mista') ? 1 : fone ? 7 : 5).forEach((p, k) => { const s = larg(p); for (let i = 0; i + s <= n; i++) { const f = alto.slice(i, i + s), y = Math.max(...f), nota = y + f.reduce((a, h) => a + y - h, 0) * .7 + k * (fone ? 20 : 38) - (p.pula || 0) * 55; if (!b || nota < b.nota) b = { nota, p, i, s, y, k }; } });
    let { p, i, s, y, k } = b; if (fone) for (let q = 0; q < k; q++) falta[q].pula = (falta[q].pula || 0) + 1; /* quem foi pulado ganha a vez */ falta.splice(k, 1);
    if (!fone) { let d = i + s; while (d < n && alto[d] <= y + 60) d++; const v = d - i - s; if (v === 1 || v === 2 && !(p.fila && p.tx) && !falta.some(r => larg(r) <= 2)) { s += v; y = Math.max(y, ...alto.slice(i, i + s)); } let e = i; while (e > 0 && alto[e - 1] <= y + 60) e--; if (i - e === 1) { i--; s++; y = Math.max(y, alto[i]); } }
    const w = s * col - m, x0 = i * col + 2 * m, y0 = y + 2 * m; let h = p.mede ? p.mede(w) : w / (fone ? rFone(p, s) : p.r);
    if (p.k) { // pilha: a capa encolhe o bastante para as folhas de trás caberem no espaço dela
      const c = COL[p.k], cap = z.capas[p.k], nv = Math.min(z.folhas, c.folhas.length - 1), [l, tp, r, bx] = folga(z, nv, w, h), cw = w - l - r, ch = cw / (fone ? rFone(p, s) : p.r); h = ch + tp + bx;
      [cap, ...c.folhas.filter(f => f !== cap)].forEach((id, d) => { const o = naPilha(z, p.k, id, d, nv); C[id] = { x: x0 + l + o.x, y: y0 + tp + o.y, w: cw, h: ch, r: o.r, d, some: d > nv, k: p.k }; });
    } else C[p.id] = { x: x0, y: y0, w, h, r: 0, d: 0 };
    for (let j = i; j < i + s; j++) alto[j] = ate(y + h) + m;
  } };
  for (const p of itens) { if (p.quebra) { enche(bloco); bloco = []; const y = Math.max(...alto); alto.fill(y); if (aberta && !faixa) faixa = y + .01; } bloco.push(p); }
  enche(bloco);
  const viz = aberta ? vizinhas(aberta).filter(v => !C[v.id]) : [];
  if (viz.length) { const y = Math.max(...alto) + 2 * m, s = fone ? 3 : 2, Y = y + 26 + m; peca(t, 'X-conversa', viz[0].id, 'aviso').dentro.textContent = 'conversa com'; C['X-conversa'] = { x: 2 * m, y: Y - 34, w: n * col - m, h: 26, r: 0, d: 0, giro: 0 }; const H = Array(Math.floor(n / s)).fill(Y); viz.forEach((v, i) => { const a = i % H.length, w = s * col - m, h = Math.min(w / obras[v.id].r, w * 1.45); C[v.id] = { x: a * s * col + 2 * m, y: H[a], w, h, r: 0, d: 0, viz: 1, col: v.col }; H[a] = ate(H[a] + h) + m; }); alto.fill(Math.max(...H)); }
  return { ...regua(Math.max(...alto), n, m), C, m, faixa };
}
function regua(fundo, n, m) {
  const L = Math.round(Math.max(fundo, m * 8) / m + 3), nx = n * 4 + 1; let r = '';
  for (let i = 0; i <= nx; i += 4) r += `<i style="left:${(i + 1) * m}px;top:${m * .5}px">${i / 4}</i>`; for (let i = 4; i <= L - 2; i += 4) r += `<i style="left:${m * .5}px;top:${(i + 1) * m}px">${i / 4}</i>`;
  return { H: L * m, r };
}
function respingos(g, W0, mg, escuro) {
  const r = Texturas.sorte(MAT.semente * 131 + 3), W = W0 + 2 * mg, H = g.H + mg, C = Object.values(g.C), dentro = (x, y) => C.some(c => x > mg + c.x - 4 && x < mg + c.x + c.w + 4 && y > c.y - 4 && y < c.y + c.h + 4), tons = ['#101314', '#101314', '#e4532d', '#e9b32f', '#2746c7']; let h = '';
  for (let i = 0; i < Math.round(MAT.resp / 100 * W * H / 62000); i++) { let p; for (let j = 0; j < 90 && !p; j++) { const x = r() * W, y = r() * H; if (!dentro(x, y)) p = [x, y]; } if (!p) break; const R = (1.6 + r() ** 2.6 * 15) * MAT.gota / 100, c = tons[Math.floor(r() * tons.length)]; h += `<path d="${Texturas.respingo(r, R)}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})" fill="${c}" opacity="${c === '#101314' ? .88 : escuro ? .7 : .86}"/>`; }
  return h;
}
function assenta(t) {
  const g = t.g; t.vazio.hidden = Object.keys(g.C).length > 0; t.vazio.textContent = 'Nada por aqui ainda.'; t.base.style.height = g.H + 'px'; t.s.style.setProperty('--hb', g.H + 'px'); t.s.style.setProperty('--m', g.m + 'px'); t.base.querySelector('.regua').innerHTML = g.r;
  for (const id in t.els) {
    const e = t.els[id], c = g.C[id], b = e.ob; b.hidden = !c || c.some; b.style.translate = ''; e.gira.style.rotate = ''; if (e.img && !b.hidden) { const u = (id === aberta && e.nitida) || IMG[id]; if (e.img.src !== u) e.img.src = u; } b.classList.toggle('aberta', id === aberta); b.classList.toggle('fixa', !!e.extra); b.classList.toggle('vizinha', !!c && !!c.viz); if (!c) continue;
    Object.assign(b.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px', zIndex: c.k ? 40 - c.d : c.z || 1 }); e.gira.style.transform = c.r ? `rotate(${c.r.toFixed(2)}deg)` : '';
    b.classList.toggle('col', !!c.k); b.classList.toggle('capa', !!c.k && c.d === 0); b.classList.toggle('fundo', !!c.k && c.d > 0); e.pino.style.visibility = c.k && c.d || e.extra ? 'hidden' : ''; if (e.extra) { b.style.setProperty('--giro', c.giro == null ? acaso(id) * MAT.giro + 'deg' : c.giro + 'deg'); continue; } b.style.setProperty('--giro', c.k || c.reta ? '0deg' : acaso(id) * MAT.giro + 'deg');
    if (!id.startsWith('T-')) { const le = id === aberta && !!e.miolo, fundo = c.k && c.d > 0, naCol = DONO[id] && aberta === DONO[id]; if (le || fundo) { b.removeAttribute('role'); b.removeAttribute('aria-label'); b.tabIndex = -1; } else { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', naCol ? (textoDeCol(id) ? 'Abrir ' : 'Ver de perto: ') + chamada(id) : c.k ? `Abrir ${COL[c.k].nome}, ${conta(COL[c.k])}` : id === aberta ? (perto ? 'Afastar' : 'Ver de perto') : 'Abrir ' + (c.col ? COL[DONO[id]].nome : chamada(id))); } }
    if (DONO[id] && !id.startsWith('T-')) { const C = COL[DONO[id]]; e.nome.hidden = textoDeCol(id) && !c.k && !c.col; e.nome.textContent = c.k || c.col ? C.nome : C.tipo === 'quadrinho' && aberta === DONO[id] ? C.folhas.indexOf(id) + 1 : chamada(id); b.classList.toggle('numerada', C.tipo === 'quadrinho' && aberta === DONO[id]); }
  }
}

/* ---------- a obra aberta: tudo o que cerca a folha ---------- */
const peca = (t, id, dono, classe) => { if (t.els[id]) return t.els[id]; const ob = el('article', 'ob extra ' + classe), gira = el('div', 'gira'), sb = el('i', 'sb'), corpo = el('div', 'corpo'), p = el('div', 'papel'), pino = el('span', 'sin'), dentro = el('div', 'dentro'); p.append(dentro); corpo.append(p); gira.append(sb, corpo, pino); ob.append(gira); ob.hidden = true; t.cx.append(ob); return t.els[id] = { id, ob, gira, sb, corpo, pino, dentro, extra: dono }; };
function limpa(t) { for (const id in t.els) { const e = t.els[id]; if (e.extra && !t.g.C[id]) { e.ob.remove(); delete t.els[id]; } } }
const alturaDe = (e, w, alvo) => { const b = e.ob, a = b.hidden, l = b.style.width; b.hidden = false; b.style.width = w + 'px'; const h = (alvo || e.dentro).offsetHeight; b.hidden = a; b.style.width = l; return h; };
const inline = (pai, x) => { x.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/).forEach(p => { let k; if (k = p.match(/^\*\*(.+)\*\*$/)) pai.append(el('strong', '', k[1])); else if (k = p.match(/^\*(.+)\*$/)) pai.append(el('em', '', k[1])); else if (k = p.match(/^\[(.+)\]\((.+)\)$/)) { const a = el('a', '', k[1]); if (/^https?:/.test(k[2])) { a.href = k[2]; a.target = '_blank'; a.rel = 'noopener'; } pai.append(a); } else if (p) pai.append(p); }); return pai; };
function blocos(id) { // o markdown do texto vira títulos, parágrafos e listas
  const L = [el('h2', '', chamada(id))], linhas = MD[id].replace(/<!--[\s\S]*?-->/g, '').trim().split('\n'); let lista = null, viu = 0;
  for (const l0 of linhas) { const l = l0.trim(); if (!l) continue; let k; if (k = l.match(/^(#+)\s+(.*)/)) { lista = null; if (!viu++ && L.length === 1) continue; L.push(inline(el('h3'), k[2])); } else if (/^(-{3,}|\*{3,})$/.test(l)) { lista = null; } else if (k = l.match(/^(?:[-*]|(\d+)\.)\s+(.*)/)) { if (!lista) L.push(lista = el(k[1] ? 'ol' : 'ul')); lista.append(inline(el('li'), k[2])); } else if (k = l.match(/^>\s?(.*)/)) { lista = null; L.push(inline(el('blockquote'), k[1])); } else { lista = null; L.push(inline(el('p'), l)); } }
  return L;
}
function grifa(id, L) { if (zq().grifo !== 'sim' || !obras[id].grifo) return; const alvo = obras[id].grifo.replace(/[.!]$/, ''); for (const b of L) { const n = b.tagName !== 'H2' && [...b.childNodes].find(n => n.nodeType === 3 && n.data.includes(alvo)); if (n) { const d = n.splitText(n.data.indexOf(alvo)); d.splitText(alvo.length); d.replaceWith(el('mark', '', alvo)); return; } } }
function pagina(D, B, util) { // enche uma folha por vez; parágrafo que não cabe continua na próxima, sem partir frase
  const G = [], fila = [...B], util_ = () => typeof util === 'function' ? util(G.length) : util; let f = []; D.replaceChildren(); const alt = () => { const a = D.firstElementChild, z = D.lastElementChild; return z.offsetTop + z.offsetHeight - a.offsetTop; };
  while (fila.length) { const q = fila.shift(); D.append(q); f.push(q); if (alt() <= util_()) continue; let resto = q;
    if (q.tagName === 'P' && !q.children.length) { const F = q.textContent.match(/[^.!?]+[.!?]*["”)]*\s*/g) || [q.textContent]; let k = F.length; while (k > 0) { k--; q.textContent = F.slice(0, k).join('').trim(); if (k && alt() <= util_()) break; } if (k) { resto = el('p', '', F.slice(k).join('').trim()); fila.unshift(resto); } else { q.textContent = F.join(''); resto = null; } } else resto = null;
    if (!resto) { if (f.length === 1) { if (!fila.length) break; } else { f.pop(); q.remove(); fila.unshift(q); if (/^H/.test(f[f.length - 1].tagName) && f.length > 1) { const t = f.pop(); fila.unshift(t); } } }
    G.push(f); f = []; D.replaceChildren(); }
  if (f.length) G.push(f); return G;
}
const tecla = (rot, d, f) => { const b = el(typeof f === 'string' ? 'a' : 'button', 'bt'); b.innerHTML = ico(d); if (typeof f === 'string') { if (f) { b.href = f; b.target = '_blank'; b.rel = 'noopener'; } } else { b.type = 'button'; b.onclick = ev => { ev.stopPropagation(); f(); }; } if (rot) b.append(el('span', '', rot)); return b; };
const leva = id => Math.max(1, Math.round(MD[id].split(/\s+/).length / 200)) + ' min de leitura';
function montaFicha(t, id) {
  const e = peca(t, 'X-ficha', id, 'ficha'); e.ob.classList.remove('faixa'); e.extra = id; const o = obras[id], d = e.dentro, X = []; d.replaceChildren();
  const cat = el('span', 'cat'); cat.innerHTML = ico(TRACO[o.tipo]); cat.append(el('span', '', o.tipo)); cat.style.setProperty('--sb', TONS[o.tipo]);
  const info = (o.tipo === 'texto' ? [dataDe(o.data), leva(id)] : [dataDe(o.data), o.tecnica]).filter(Boolean);
  if (o.tipo !== 'texto') X.push(el('h2', 'et_', o.titulo)); const l = el('p', 'info'); l.append(cat, ...info.map(x => el('span', 'et_', x))); X.push(l);
  if (o.status) X.push(el('p', 'status', o.status));
  if (o.descricao) X.push(descreve(o));
  const k = el('p', 'teclas'); if (o.link?.url) { const b = tecla(o.link.texto, o.tipo === 'ferramenta' ? ABAIXO : FORA_, o.link.url); b.classList.add('forte'); k.append(b); } const v = tecla('', VOLTA, fecha); v.setAttribute('aria-label', 'Voltar para a mesa'); k.prepend(v); X.push(k); d.append(...X); return e;
}
// trailer: endereço do YouTube ou de um arquivo de vídeo. Só a capa aparece; o vídeo é buscado no clique
const doYouTube = u => (u.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/) || [])[1];
function capaTrailer(e, o) {
  const b = el('button', 'tocar'), i = el('img'); b.type = 'button'; b.setAttribute('aria-label', `Assistir ao trailer de ${o.titulo}`); i.src = o.trailer_capa ? new URL(o.trailer_capa, RAIZ).href : IMG[o.id]; i.alt = ''; const p = el('span', 'bt'); p.innerHTML = ico(PLAY); p.append(el('span', '', 'trailer')); b.append(i, p); e.toca = false; e.dentro.replaceChildren(b);
  b.onclick = ev => { ev.stopPropagation(); const y = doYouTube(o.trailer); let v;
    if (y) { v = el('iframe'); v.src = `https://www.youtube-nocookie.com/embed/${y}?autoplay=1&playsinline=1&rel=0`; v.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; v.allowFullscreen = true; v.referrerPolicy = 'strict-origin-when-cross-origin'; v.title = `Trailer de ${o.titulo}`; }
    else { v = el('video'); v.src = new URL(o.trailer, RAIZ).href; v.controls = v.autoplay = v.playsInline = true; v.setAttribute('aria-label', `Trailer de ${o.titulo}`); }
    e.toca = true; e.dentro.replaceChildren(v); v.focus({ preventScroll: true }); };
}
// ao sair da obra, o vídeo para na hora
const calaTrailer = t => { for (const id in t.els) { const e = t.els[id]; if (e.toca && e.extra !== aberta) capaTrailer(e, obras[e.extra]); } };
function montaPrints(t, id) {
  const o = obras[id], L = (o.prints || []).map(p => p.id), X = [];
  if (o.trailer) { const k = id + '-trailer', e = peca(t, k, id, 'print trailer'); if (!e.dentro.firstChild) capaTrailer(e, o); X.push({ id: k, r: 16 / 9, trailer: 1 }); }
  for (const p of L) { const e = peca(t, p, id, 'print'); X.push({ id: p, r: obras[p].r }); if (e.dentro.firstChild) continue; const i = el('img'), b = e.ob; i.loading = 'lazy'; i.decoding = 'async'; i.src = IMG[p]; i.alt = obras[p].titulo; i.draggable = false; e.dentro.append(i); e.dentro.style.background = obras[p].cor || '';
    b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Ver de perto: ' + obras[p].titulo); const abre = () => window.LUPA?.abre(L, p); b.onclick = abre; b.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abre(); } }; b.onpointerenter = ev => { if (!dedo(ev)) pousa(e, 22, 170); }; b.onpointerleave = () => pousa(e, null, 230, 'cubic-bezier(.5,0,.6,1)'); }
  return X;
}
/* ---------- o texto aberto: a folha manda na largura, o resto se ajeita em volta ---------- */
const ANTES = 'M15 4l-8 8 8 8', DEPOIS = 'M9 4l8 8-8 8'; let folha0 = 0, NOTA = '';
function cabeca(id, comTecla) {
  const o = obras[id], d = el('div', 'cabeca'), c = el('span', 'cat'); c.innerHTML = ico(TRACO.texto); c.append(el('span', '', 'texto')); c.style.setProperty('--sb', TONS.texto);
  if (comTecla) { const v = tecla('', VOLTA, sai); v.setAttribute('aria-label', textoDeCol(id) ? 'Voltar para ' + COL[DONO[id]].nome : 'Voltar para a mesa'); d.append(v); }
  d.append(c, ...[dataDe(o.data), leva(id)].filter(Boolean).map(x => el('span', '', x))); return d;
}
function arranjaTexto(t, id) {
  const z = tq(), W = t.W, fone = W < 620, n = fone ? 6 : Math.max(6, Math.round(W / 94)), m = W / (n * 4 + 3), col = m * 4, X = i => i * col + 2 * m, L = s => s * col - m, ate = v => Math.ceil(v / m - .02) * m, C = {}, o = obras[id], e = t.els[id], topo = 2 * m, D = e.inteiro;
  const bota = (k, x, w, y, h, q = {}) => { C[k] = { x, y, w, h, r: 0, d: 0, ...q }; return ate(y + h) + m; }, viz = fios(t, id), letra = z.corpo * .585, pad = fone ? 17 : Math.max(30, Math.min(68, W * .05)), tela = innerHeight - 88 - 3 * m, colunas = px_ => Math.min(n, Math.max(4, Math.ceil((px_ + m) / col - .02)));
  const conversa = (i, s, y) => { if (!viz.length) return y; const c = peca(t, 'X-conversa', id, 'aviso'); c.dentro.textContent = 'conversa com'; y = bota('X-conversa', X(i), L(s), y, 26, { giro: 0 }); C['X-conversa'].y = y - 34; const sp = fone ? 3 : 2, nc = Math.max(1, Math.floor(s / sp)), H = Array(nc).fill(y); viz.forEach(f => { const a = H.indexOf(Math.min(...H)), w = L(Math.min(sp, s)); H[a] = bota(f, X(i + a * sp), w, H[a], Math.min(w / obras[f].r, w * 1.45), { viz: 1, col: DONO[f] && o.fio.includes(DONO[f]) }); }); return Math.max(...H); };
  // mede com a folha visível e na largura certa
  const b = e.ob, a0 = b.hidden, w0 = b.style.width; b.classList.add('aberta'); b.hidden = false; const larg = w => { b.style.width = w + 'px'; }; D.style.minHeight = ''; D.dataset.n = ''; D.style.setProperty('--pad', pad + 'px');
  let forma = fone ? 'larga' : z.forma, fim, s, i0; NOTA = '';
  // duas colunas ou dois montes só valem se cada um tiver pelo menos 36 letras
  if (forma === 'margem' && W - 2 * pad - 260 < 50 * letra) { forma = 'larga'; NOTA = 'A margem não cabe nesta largura; virou folha larga.'; }
  if (forma === 'colunas' && (L(n) - 2 * pad - 52) / 2 < 36 * letra) { forma = 'larga'; NOTA = 'Duas colunas não cabem nesta largura; virou folha larga.'; }
  if (forma === 'caderno' && (L(n) - m) / 2 - 2 * Math.min(pad, 44) < 36 * letra) { forma = 'larga'; NOTA = 'Dois montes não cabem nesta largura; virou folha larga.'; }
  t.monte = null; D.className = 'inteiro t-' + forma;
  if (forma === 'larga' || forma === 'margem') {
    const lat = forma === 'margem' ? 260 : 0; s = colunas(z.coluna * letra + 2 * pad + lat); let lado = z.conversa === 'lado' && viz.length && n - s >= 2; const f = lado ? Math.min(4, n - s) : 0; i0 = Math.floor((n - s - f) / 2); const B = blocos(id), io = i0 + f; larg(L(s));
    if (lat) { const l = el('div', 'lat'), gr = el('div', 'gruda'), c = el('div', 'cor'); gr.append(B[0], cabeca(id, 1)); l.append(gr); c.append(...B.slice(1)); D.replaceChildren(l, c); } else D.replaceChildren(cabeca(id, 1), ...B);
    grifa(id, B); if (fone) larg(W - 1.2 * m); fim = bota(id, fone ? .6 * m : X(io), fone ? W - 1.2 * m : L(s), topo, D.offsetHeight, { reta: 1 }); fim = lado ? Math.max(fim, conversa(i0, f, topo)) : conversa(io, s, fim);
  } else if (forma === 'colunas') {
    s = colunas(2 * 66 * letra + 2 * pad + 52); i0 = Math.floor((n - s) / 2); const lar = L(s), cw = (lar - 2 * pad - 52) / 2; larg(lar);
    // cada folha cabe numa tela, para não ter que subir de volta no meio da leitura
    const monta = (alt, ult) => { const B = blocos(id), cab = el('div', 'topoT'), c = el('div', 'medeCol'); cab.append(cabeca(id, 1), B[0]); D.replaceChildren(cab, c); c.style.width = cw + 'px'; const hh = cab.offsetHeight + 30, util = k => { const f = Math.floor(k / 2), u = alt - 2 * pad - 24 - (f ? 0 : hh); return ult && f === ult.f ? ult.u : u; }; return { G: pagina(c, B.slice(1), util), cab, util }; };
    let alt = Math.max(560, tela), R, nf; const cont = q => (q || []).map(x => x.textContent).join('').length;
    for (const f of [1, 1.08, 1.16, 1.24]) { alt = Math.max(560, tela) * f; R = monta(alt); nf = Math.ceil(R.G.length / 2); const u = R.G.slice(nf * 2 - 2); if (nf < 2 || cont(u[0]) + cont(u[1]) > cont(R.G[0]) * .8) break; }
    let u = R.util(nf * 2 - 2), melhor = null; for (let k = 0; k < 16; k++) { u *= .93; const q = monta(alt, { f: nf - 1, u }); if (Math.ceil(q.G.length / 2) > nf) break; melhor = u; } R = monta(alt, melhor ? { f: nf - 1, u: melhor } : null);
    let y = topo; grifa(id, R.G.flat()); for (let f = 0; f < nf; f++) { const pid = f ? 'X-p' + (f + 1) : id, E = f ? peca(t, pid, id, 'pagina') : e, A = f ? E.dentro : D, du = el('div', 'duas'); for (const q of [R.G[f * 2], R.G[f * 2 + 1]]) { const c = el('div', 'cor'); c.append(...(q || [])); du.append(c); } A.className = 'inteiro t-colunas'; A.style.setProperty('--pad', pad + 'px'); A.style.minHeight = ''; A.lang = D.lang; A.replaceChildren(...(f ? [du] : [R.cab, du])); A.dataset.n = nf > 1 ? `${f + 1} / ${nf}` : ''; const alto = f ? alturaDe(E, lar, A) : A.offsetHeight; y = bota(pid, X(i0), lar, y, alto, f ? { giro: acaso(pid) * .35 } : { reta: 1 }); }
    fim = conversa(i0, s, y);
  } else {
    // dois montes: o que já foi lido à esquerda, o que falta à direita
    const p2 = Math.min(pad, 44), sp = Math.min(Math.floor(n / 2), colunas(66 * letra + 2 * p2)), lar = sp * 2 === n || sp < Math.floor(n / 2) ? L(sp) : L(n / 2); D.style.setProperty('--pad', p2 + 'px'); larg(lar); const cheia = Math.max(430, tela - 92), B = [cabeca(id, 0), ...blocos(id)], G = pagina(D, B, () => cheia - 2 * p2 - 26); grifa(id, G.flat().filter(q => !q.classList.contains('cabeca')));
    const uma = G.length < 2, tot = uma ? lar : lar * 2 + m, x0 = ate((W - tot) / 2 - m) + 0; folha0 = Math.max(0, Math.min(folha0, G.length - 2)); t.monte = { n: G.length, x0, lar, y: topo, h: cheia, ids: [] };
    G.forEach((q, k) => { const pid = k ? 'X-p' + (k + 1) : id, E = k ? peca(t, pid, id, 'pagina') : e, A = k ? E.dentro : D; A.className = 'inteiro t-caderno'; A.style.setProperty('--pad', p2 + 'px'); A.lang = D.lang; A.replaceChildren(...q); A.dataset.n = `${k + 1} / ${G.length}`; A.style.minHeight = cheia + 'px'; if (k) E.ob.onclick = ev => viraNoClique(t, pid, ev); t.monte.ids.push(pid); });
    poeMonte(t, C, m); let y = ate(topo + cheia + 10) + m; const v = peca(t, 'X-vira', id, 'aviso vira'), bt = (d, r_, f) => { const q = tecla('', d, f); q.setAttribute('aria-label', r_); return q; };
    if (!v.dentro.firstChild) { v.dentro.append(bt(VOLTA, 'Voltar para a mesa', fecha), bt(ANTES, 'Folhas anteriores', () => vira(t, -1)), el('span'), bt(DEPOIS, 'Próximas folhas', () => vira(t, 1))); } mostraVira(t); y = bota('X-vira', x0, tot, y - m * .5, 58, { giro: 0 });
    const ic = Math.max(0, Math.round((x0 - 2 * m) / col)); fim = conversa(ic, n - ic, y);
  }
  b.hidden = a0; b.style.width = w0; return { ...regua(Math.max(fim, innerHeight - 88 - 5 * m), n, m), C, m, faixa: 0 };
}
function poeMonte(t, C, m) { const q = t.monte; q.ids.forEach((pid, k) => { const lido = k <= folha0, d = lido ? folha0 - k : k - folha0 - 1, o = Math.min(d, 3) * 5; C[pid] = { x: q.x0 + (lido ? 0 : q.lar + m) + o * (lido ? -1 : 1), y: q.y + o, w: q.lar, h: q.h, r: 0, d: 0, z: lido ? 10 + k : 60 - k, giro: d ? acaso(pid) * 1.3 : 0, reta: 1 }; }); }
function mostraVira(t) { const v = t.els['X-vira'], n = t.monte.n, B = v.dentro.querySelectorAll('button'); v.dentro.querySelector('span:not(.ico)').textContent = n < 2 ? '1 folha' : `folhas ${folha0 + 1} e ${folha0 + 2} de ${n}`; B[1].disabled = folha0 <= 0; B[2].disabled = folha0 >= n - 2; }
// virar: as folhas lidas atravessam a mesa, uma depois da outra, de um monte para o outro
function vira(t, lado) {
  const q = t.monte; if (!q) return; const antes = folha0, novo = Math.max(0, Math.min(q.n - 2, folha0 + 2 * lado)); if (novo === antes) return; folha0 = novo; const velho = {}; q.ids.forEach(k => { velho[k] = t.g.C[k]; }); para(t); poeMonte(t, t.g.C, t.g.m); assenta(t); mostraVira(t); const anda = q.ids.filter((k, i) => i > Math.min(antes, novo) && i <= Math.max(antes, novo)); if (lado < 0) anda.reverse();
  for (const k of q.ids) { const v = velho[k], c = t.g.C[k], e = t.els[k], i = anda.indexOf(k), dx = v.x - c.x, dy = v.y - c.y; if (!dx && !dy) continue; if (i < 0) { anima(e.ob, [{ transform: `translate(${px(dx)},${px(dy)})` }, { transform: 'none' }], 300, { atraso: 160, curva: MEIO }); continue; }
    const at = i * 150; e.ob.style.zIndex = lado > 0 ? 100 + i : 100 + i; anima(e.ob, [{ transform: `translate(${px(dx)},${px(dy)})` }, { transform: 'none' }], 560, { atraso: at + 30, curva: MEIO }); altura(e, [7, ALT, ALT, 7], 620, { atraso: at, em: [0, .22, .74, 1] }); }
  const vez = t.vez; t.relogios.push(setTimeout(() => { if (vez === t.vez) assenta(t); }, T(anda.length * 150 + 680)));
}
function viraNoClique(t, id, ev) { if (ev.target.closest('a,button') || String(getSelection())) return; const q = t.monte; if (q) vira(t, q.ids.indexOf(id) <= folha0 ? -1 : 1); }
// quanto o leitor recebe de fato, medido na folha
function leitura() { avisa(); }
function arranja(t, id) {
  if (obras[id].tipo === 'texto') return arranjaTexto(t, id); t.monte = null;
  const z = zq(), W = t.W, fone = W < 620, n = fone ? 6 : Math.max(6, Math.round(W / 94)), m = W / (n * 4 + 3), col = m * 4, X = i => i * col + 2 * m, L = s => s * col - m, ate = v => Math.ceil(v / m - .02) * m, C = {}, o = obras[id], e = t.els[id], texto = o.tipo === 'texto', topo = 2 * m, bota = (k, i, s, y, h, x = {}) => { C[k] = { x: X(i), y, w: L(s), h, r: 0, d: 0, ...x }; return ate(y + h) + m; };
  const pilhado = n < 10, lugar = pilhado ? 'pilha' : z.lugar, teto = (innerHeight - 88 - 4 * m) * z.alto / 100, paginas = texto && z.folhas === 'paginas' && !pilhado, viz = fios(t, id); montaFicha(t, id); if (texto) e.ob.classList.add('aberta'); const ficha = t.els['X-ficha'], prints = montaPrints(t, id);
  const conversa = (i, s, y) => { if (!viz.length) return y; y = bota('X-conversa', i, s, y, 26, { giro: 0 }); C['X-conversa'].y = y - 34; const nc = fone ? 2 : Math.max(1, Math.floor(s / 2)), H = Array(nc).fill(y); viz.forEach(f => { const a = H.indexOf(Math.min(...H)), r = obras[f].r, sp = fone ? 3 : Math.min(2, s), h = Math.min(L(sp) / r, L(sp) * 1.45); H[a] = bota(f, i + a * sp, sp, H[a], h, { viz: 1, col: DONO[f] && o.fio.includes(DONO[f]) }); }); return Math.max(...H); };
  if (viz.length) { const c = peca(t, 'X-conversa', id, 'aviso'); if (!c.dentro.firstChild) { c.dentro.textContent = 'conversa com'; } }
  const poeFicha = (i, s, y) => bota('X-ficha', i, s, y, alturaDe(ficha, L(s)));
  let s, i0 = 0, fim;
  if (perto && !texto) { s = Math.min(n, pilhado ? n : Math.max(6, Math.floor(((innerHeight - 90) * 1.7 * o.r + m) / col))); i0 = Math.floor((n - s) / 2); fim = bota(id, i0, s, topo, L(s) / o.r, { reta: 1 }); }
  else {
    // quantas colunas a obra ocupa
    const lados = lugar === 'centro' ? 6 : 4, maxS = pilhado ? n : n - lados; if (texto) { const alvo = z.coluna * 10.0 + 2 * Math.min(56, W * .06); s = Math.max(4, Math.min(maxS, Math.round((alvo + m) / col))); } else s = pilhado ? n : Math.max(3, Math.min(maxS, Math.round((teto * o.r + m) / col)));
    const poeObra = (i, y, w) => {
      if (!texto) { const h = L(w) / o.r; return bota(id, i, w, y, h, { reta: 1 }); }
      const B = blocos(id), D = e.inteiro; D.dataset.n = ''; D.style.minHeight = ''; D.replaceChildren(...B);
      if (!paginas) { grifa(id, B); return bota(id, i, w, y, alturaDe(e, L(w), D), { reta: 1 }); }
      const lar = L(w), b = e.ob, a0 = b.hidden, w0 = b.style.width; b.hidden = false; b.style.width = lar + 'px'; let cheia, G; for (const f of [1, 1.05, 1.1, 1.16]) { cheia = Math.max(lar / .72, 520) * f; G = pagina(D, blocos(id), cheia - parseFloat(getComputedStyle(D).paddingTop) * 2 - 26); const cont = q => q.map(x => x.textContent).join('').length; if (G.length < 2 || cont(G[G.length - 1]) > cont(G[0]) * .3) break; } // evita página final quase vazia
       b.hidden = a0; b.style.width = w0; grifa(id, G.flat());
      const cab = Math.max(1, Math.floor((n - i) / w)), H = Array(cab).fill(y); G.forEach((q, k) => { const pid = k ? 'X-p' + (k + 1) : id, E = k ? peca(t, pid, id, 'pagina') : e, A = k ? E.dentro : D; A.classList.add('inteiro'); A.lang = D.lang; A.replaceChildren(...q); A.dataset.n = `${k + 1} / ${G.length}`; A.style.minHeight = cheia + 'px'; const h = alturaDe(E, lar, A), c = k % cab; H[c] = bota(pid, i + c * w, w, H[c], h, k ? { giro: acaso(pid) * 1.1 } : { reta: 1 }); }); return Math.max(...H);
    };
    if (pilhado) { let y = poeObra(0, topo, n); if (texto) { y = poeFicha(0, n, y); } else y = poeFicha(0, n, y); y = poePrints(0, n, y); fim = conversa(0, n, y); }
    else if (paginas) { const w = Math.max(5, Math.min(7, Math.floor(n / 2))), cab = Math.floor(n / w), sobra = n - cab * w; if (sobra >= 2) { const d = lugar === 'direita' ? 0 : cab * w, i = lugar === 'direita' ? sobra : 0; let y = poeFicha(d, sobra, topo); if (z.conversa === 'lado') y = conversa(d, sobra, y); fim = Math.max(y, poeObra(i, topo, w)); } else { ficha.ob.classList.add('faixa'); const y = poeFicha(0, n, topo); fim = poeObra(0, y, w); } if (!C['X-conversa']) fim = conversa(0, n, fim); }
    else if (lugar === 'centro') { const a = Math.max(2, Math.min(4, Math.floor((n - s) / 2))); i0 = Math.floor((n - s) / 2); const y1 = poeFicha(i0 - a, a, topo), y2 = poeObra(i0, topo, s), i2 = i0 + s; const y3 = z.conversa === 'lado' ? conversa(i2, Math.min(a, n - i2), topo) : topo; let yb = poePrints(i0, s, y2); if (z.conversa !== 'lado') yb = conversa(i0, s, yb); fim = Math.max(y1, yb, y3); }
    else { const f = Math.min(texto ? 3 : 5, n - s) < 3 ? n - s : Math.min(texto ? 4 : 5, n - s); i0 = Math.floor((n - s - f) / 2); const dir = lugar === 'direita', io = i0 + (dir ? f : 0), if_ = i0 + (dir ? 0 : s); let y1 = poeFicha(if_, f, topo); if (z.conversa === 'lado') y1 = conversa(if_, f, y1); let y2 = poePrints(io, s, poeObra(io, topo, s)); if (z.conversa !== 'lado') y2 = conversa(io, s, y2); fim = Math.max(y1, y2); }
  }
  function poePrints(i, s, y) {
    if (!prints.length) return y; const cheia = L(s), F = [...prints]; let y1 = y;
    // fileiras de duas, da mesma altura e sem cortar nada; no celular o trailer vai sozinho, na largura toda
    while (F.length) { const so = pilhado && F[0].trailer, par = F.splice(0, so ? 1 : 2), soma = par.reduce((a, p) => a + p.r, 0), h = par.length > 1 ? (cheia - m) / soma : (so || pilhado && par[0].r > 1 ? cheia : (cheia - m) / 2) / par[0].r; let x = X(i); for (const p of par) { C[p.id] = { x, y: y1, w: h * p.r, h, r: 0, d: 0, ...(p.trailer && { giro: 0 }) }; x += h * p.r + m; } y1 = ate(y1 + h) + m; }
    return y1;
  }
  return { ...regua(Math.max(fim, innerHeight - 88 - 5 * m), n, m), C, m, faixa: 0 };
}
function toca(t, id) {
  const c = t.g.C[id], k = DONO[id]; if (!c || c.some) return; if (c.k) return abreCol(k); if (id.startsWith('T-')) return; if (k && aberta === k) return textoDeCol(id) ? abreObra(id) : window.LUPA?.abre(COL[k].folhas, id);
  if (id === aberta && estreito() && obras[id].tipo !== 'texto') return window.LUPA?.abre([id], id);
  if (id === aberta) { if (obras[id].tipo !== 'texto') { perto = !perto; vai(perto ? 0 : 0); } return; }
  if (k) return abreCol(k); abreObra(id);
}
// troca a imagem da mesa pela grande, sem piscar
function afina(id, ms) { const e = sites[0].els[id]; if (GR[id] && !e.nitida) { const i = new Image(); i.src = GR[id]; i.decode().then(() => setTimeout(() => { e.nitida = i.src; if (aberta === id) e.img.src = i.src; }, ms)).catch(() => {}); } }
let voltaCol = [];
function abreObra_(id) {
  traz([id], GR); if (!aberta) voltaY = scrollY; voltaCol = aberta && aberta === DONO[id] ? [id, scrollY] : []; vindo = aberta; aberta = id; folha0 = 0; perto = false; vai(0); const t = sites[0], e = t.els[id];
  afina(id, T(800));
  setTimeout(() => { if (aberta === id) (t.els['X-ficha']?.ob.querySelector('button') || t.els['X-vira']?.ob.querySelector('button') || e.inteiro?.querySelector('.cabeca button'))?.focus({ preventScroll: true }); }, espera(950));
}
// mudou a receita: se há obra aberta, as folhas andam até o arranjo novo
/* ---------- cada obra tem endereço próprio, e o voltar do aparelho fecha o que está aberto ---------- */
const enderecoDe = id => { const e = ONDE[id] || ONDE[DONO[id]]; return RAIZ + (e ? e + '/' : ''); }, noEndereco = () => ENDERECO[(p => { try { return decodeURIComponent(p); } catch { return p; } })(location.pathname.slice(new URL(RAIZ).pathname.length)).split('/')[0].toLowerCase()];
const prof = () => history.state?.prof || 0, marcaRota = (id, extra) => { const e = { prof: prof() + 1, id, ...extra }; try { history.pushState(e, '', enderecoDe(id)); } catch { try { history.pushState(e, ''); } catch {} } };
function abreObra(id) { if (id === aberta) return; marcaRota(id); abreObra_(id); }
function abreCol(k) { if (k === aberta) return; marcaRota(k); abreCol_(k); }
function fecha() { if (!aberta) return; const n = prof(); if (!n) { try { history.replaceState(null, '', RAIZ); } catch {} return fecha_(); } history.go(-n); setTimeout(() => { if (aberta) fecha_(); }, 350); }
// o voltar da página: de um texto de coleção, para a coleção; do resto, para a mesa
function sai() { const id = aberta, k = DONO[id]; if (!k) return fecha(); if (prof() < 2) { try { history.replaceState({ prof: prof(), id: k }, '', enderecoDe(k)); } catch {} return abreCol_(k); } history.back(); setTimeout(() => { if (aberta === id) abreCol_(k); }, 350); }
// home: fecha o que estiver aberto, mostra todas as obras e volta ao topo
function inicio() { window.LUPA?.guarda(); sites.forEach(recolhe); if (aberta) { filtro = 'todos'; voltaY = 0; return fecha(); } if (filtro !== 'todos' || perdida) return filtrar('todos'); scrollTo({ top: 0, behavior: calmo.matches ? 'instant' : 'smooth' }); }
function segueRota() { const id = history.state?.id || noEndereco(); if (window.LUPA?.aberta && !history.state?.lupa) { LUPA.guarda(); if (id === aberta) return; } if (obras[id] || COL[id]) { if (id !== aberta) COL[id] ? abreCol_(id) : DONO[id] && !textoDeCol(id) ? abreCol_(DONO[id]) : abreObra_(id); } else if (aberta) fecha_(); }
// quem chega pelo link de uma obra já a encontra aberta; a mesa fica por baixo, para o voltar
function chegada() {
  // #jogos, #fotos...: a mesa já filtrada, para onde levam os endereços do site antigo
  const c = CATS.find(c => '#' + c[1] === location.hash); if (c && quantasObras(c[0])) { filtro = c[0]; try { history.replaceState(history.state, '', RAIZ); } catch {} }
  const id = history.state?.id || noEndereco(); if (!COL[id] && !obras[id]) return nomeia(); perdida = false; aberta = DONO[id] && !textoDeCol(id) ? DONO[id] : id; sites[0].ultima = ehObra(aberta) ? aberta : null; nomeia(); if (!history.state?.prof) try { history.replaceState(null, '', RAIZ); history.pushState({ prof: 1, id: aberta }, '', enderecoDe(aberta)); } catch {} }
try { history.scrollRestoration = 'manual'; } catch {} // o anel de foco só aparece para quem navega pelo teclado
addEventListener('keydown', () => document.documentElement.classList.add('teclado'), true); addEventListener('pointerdown', () => document.documentElement.classList.remove('teclado'), true);
 addEventListener('popstate', segueRota);

/* ---------- gesto do mouse na pilha ---------- */
const saindo = {};
function entraPilha(t, k) { const key = t.lado + k; if (saindo[key]) { clearTimeout(saindo[key]); saindo[key] = 0; return; } traz(COL[k].folhas); const z = PILHA, cap = t.els[z.capas[k]]; pousa(cap, z.mouse === 'espiar' ? 14 : 24, 170);
  if (z.mouse === 'espiar') for (const id of COL[k].folhas) { const c = t.g.C[id]; if (!c || !c.d || c.some) continue; const e = t.els[id], o = naPilha(z, k, id, c.d, z.folhas); if (z.forma === 'leque') e.gira.style.rotate = c.d * -3.5 + 'deg'; else { const f = z.forma === 'escada' ? [c.d * 9, c.d * 9] : [o.x * .9 + (c.d % 2 ? 15 : -15), o.y * .8 + 9]; e.ob.style.translate = f.map(px).join(' '); if (z.forma === 'solta') e.gira.style.rotate = o.r * .5 + 'deg'; } } }
function saiPilha(t, k) { const key = t.lado + k; clearTimeout(saindo[key]); saindo[key] = setTimeout(() => { saindo[key] = 0; const cap = t.els[PILHA.capas[k]]; pousa(cap, null, 230, 'cubic-bezier(.5,0,.6,1)'); if (cap.img) cap.img.src = IMG[cap.id]; COL[k].folhas.forEach(id => { t.els[id].ob.style.translate = ''; t.els[id].gira.style.rotate = ''; }); }, 40); }
function folheia(t, k, ev) { const z = PILHA; if (z.mouse !== 'folhear' || COL[k].tipo === 'texto') return; const cap = t.els[z.capas[k]], r = cap.ob.getBoundingClientRect(), L = [z.capas[k], ...COL[k].folhas.filter(f => f !== z.capas[k])], i = Math.max(0, Math.min(L.length - 1, Math.floor((ev.clientX - r.left) / r.width * L.length))); if (cap.img.src !== IMG[L[i]]) cap.img.src = IMG[L[i]]; }

/* ---------- levar tudo de um arranjo para outro ---------- */
function para(t) { t.vez++; t.relogios.forEach(clearTimeout); t.relogios = []; t.s.getAnimations({ subtree: true }).forEach(a => a.id !== 'filtro' && a.cancel()); for (const id in t.els) { const e = t.els[id]; e.corpo.style.transform = e.sb.style.transform = ''; if (e.miolo) e.miolo.style.display = e.inteiro.style.display = ''; } }
const vista = (c, s) => c.y - s < innerHeight && c.y + c.h - s > -90;
function transita(t, velho, s0, s1) { // s0 e s1: rolagem antes e depois
  para(t); assenta(t); if (calmo.matches) return limpa(t); const novo = t.g.C, lado = c => c.x + c.w / 2 < t.W / 2 ? -c.x - c.w - 90 : t.W - c.x + 90, some = [], sai = [], fica = [], entra = [], desloca = v => ({ ...v, y: v.y - s0 + s1 });
  // o que acompanha a obra (páginas, prints) sai de baixo dela e volta para baixo dela
  const sob = (c, e, dono) => { const a = c[dono]; if (!a || a.some || e.ob.matches('.ficha,.aviso')) return null; const n = novo[e.id] || velho[e.id], k = Math.min(a.w / n.w, a.h / n.h, 1); return { x: a.x + (a.w - n.w * k) / 2, y: a.y + (a.h - n.h * k) / 2, w: n.w * k, h: n.h * k, r: 0, d: 2 }; };
  for (const id in t.els) { const e = t.els[id], n = novo[id]; let v = velho[id] && desloca(velho[id]); if (e.extra && n && !v && velho[e.extra]) { v = sob(velho, e, e.extra); if (v) v = desloca(v); }
    if (v && n && (vista(v, s1) || vista(n, s1)) && !(v.some && n.some)) { const dx = v.x - n.x, dy = v.y - n.y, k = v.w / n.w; if (Math.abs(dx) + Math.abs(dy) > 1 || Math.abs(k - 1) > .004 || v.r !== n.r || Math.abs(v.h / k - n.h) > 3) fica.push({ id, e, v, n, dx, dy, k }); }
    else if (n && !n.some && !v && vista(n, s1)) entra.push({ id, e, n }); else if (v && !n && !v.some && vista(v, s1)) sai.push({ id, e, v }); }
  const pinoSome = (e, ms, a, b) => anima(e.pino, [{ transform: 'none', opacity: 1, offset: 0 }, { transform: 'translate(3px,-16px) scale(1.5)', opacity: 0, offset: a }, { transform: 'translate(3px,-16px) scale(1.5)', opacity: 0, offset: b }, { transform: 'none', opacity: 1, offset: 1 }], ms);
  sai.forEach(({ e, v }, i) => { Object.assign(e.ob.style, { left: v.x + 'px', top: v.y + 'px', width: v.w + 'px', height: v.h + 'px', zIndex: 60 - (v.d || 0) }); e.gira.style.transform = v.r ? `rotate(${v.r}deg)` : ''; e.ob.hidden = false; some.push(e.ob); const casa = e.extra && sob(novo, e, e.extra); if (casa) { anima(e.ob, [{ transform: 'none' }, { transform: `translate(${px(casa.x - v.x)},${px(casa.y - v.y)}) scale(${(casa.w / v.w).toFixed(4)})` }], 440, { curva: MEIO, fill: 'both' }); e.ob.style.zIndex = 12; return; }
    const at = 60 + (v.k ? 0 : i * 9); if (!e.extra) pinoSome(e, 520, .2, .99); altura(e, [7, ALT, ALT], 480); anima(e.ob, [{ transform: 'none' }, { transform: `translateX(${px(lado(v))})` }], 400, { atraso: at, curva: DENTRO, fill: 'both' }); });
  // a obra vai primeiro; as folhas de uma coleção, uma por vez, de cima para baixo da pilha
  const peso = x => (x.id === aberta || x.id === t.ultima ? -1 : x.v.k === aberta || x.n.k && !x.v.k ? 0 : 1); fica.sort((a, b) => peso(a) - peso(b) || (a.v.k ? a.v.d - b.v.d : 0) || a.n.y - b.n.y || a.n.x - b.n.x);
  let maior = 0, i = 0; for (const { id, e, v, n, dx, dy, k } of fica) {
    const at = 150 + Math.min(i++, 26) * (v.k || n.k ? 38 : e.extra ? 55 : 14), h0 = v.h / k; maior = Math.max(maior, at); e.ob.hidden = false; e.ob.style.zIndex = id === aberta || id === t.ultima ? 96 : e.extra ? 50 - i : v.k ? 90 - v.d : n.k ? 70 - n.d : 20; if (n.some) some.push(e.ob);
    anima(e.ob, [{ transform: `translate(${px(dx)},${px(dy)}) scale(${k})` }, { transform: 'none' }], 560, { atraso: at + 40, curva: MEIO }); if (Math.abs(h0 - n.h) > 3) anima(e.ob, [{ height: px(h0) }, { height: px(n.h) }], 560, { atraso: at + 40, curva: MEIO }); if (v.r || n.r) anima(e.gira, [{ transform: `rotate(${v.r}deg)` }, { transform: `rotate(${n.r}deg)` }], 560, { atraso: at + 40, curva: MEIO });
    if (e.miolo && (id === aberta || id === t.ultima) && t.ultima !== aberta) { const [sai_, vem_] = id === aberta ? [e.miolo, e.inteiro] : [e.inteiro, e.miolo]; sai_.style.display = 'block'; t.relogios.push(setTimeout(() => { sai_.style.display = ''; }, T(at + 330))); anima(sai_, [{ opacity: 1 }, { opacity: 0 }], 240, { atraso: at + 60, fill: 'both' }); anima(vem_, [{ opacity: 0 }, { opacity: 1 }], 300, { atraso: at + 240 }); }
    altura(e, [7, ALT, ALT, 7], 640, { atraso: at, em: [0, .2, .74, 1] }); if (!e.extra) pinoSome(e, 760 + at, v.k && v.d ? .001 : .16, .9); }
  entra.sort((a, b) => a.n.y - b.n.y || a.n.x - b.n.x).forEach(({ e, n }, j) => { const at = (e.ob.matches('.titulo,.ficha,.aviso') ? 90 : 300) + j * 24; maior = Math.max(maior, at); anima(e.ob, [{ transform: `translateX(${px(lado(n))})` }, { transform: 'none' }], 520, { atraso: at, curva: FORA }); altura(e, [ALT, ALT, 7], 640, { atraso: at, em: [0, .66, 1] }); if (!e.extra) pinoSome(e, 700 + at, .01, .9); });
  t.ultima = ehObra(aberta) ? aberta : null; const vez = t.vez; t.relogios.push(setTimeout(() => { if (vez !== t.vez) return; some.forEach(o => { o.hidden = true; o.getAnimations({ subtree: true }).forEach(a => a.cancel()); }); assenta(t); limpa(t); }, T(maior + 860)));
}
const nomeia = () => { document.title = aberta ? `${COL[aberta]?.nome || chamada(aberta)} | stiuideo` : perdida ? 'Só ficou o alfinete | stiuideo' : 'stiuideo'; };
function vai(s1, dono) { nomeia(); sites.forEach(t => t.volta.setAttribute('aria-label', DONO[aberta] ? 'Voltar para ' + COL[DONO[aberta]].nome : 'Voltar para a mesa')); sites.forEach(calaTrailer); const s0 = scrollY, velhos = sites.map(t => t.g.C); for (const k in saindo) { clearTimeout(saindo[k]); saindo[k] = 0; } sites.forEach(t => { t.g = calcula(t); }); if (typeof s1 === 'function') s1 = s1((dono || sites[0]).g); sites.forEach(t => { t.base.style.height = t.g.H + 'px'; t.s.style.setProperty('--hb', t.g.H + 'px'); }); scrollTo({ top: s1, behavior: 'instant' }); s1 = scrollY; sites.forEach((t, i) => { t.s.classList.toggle('com-obra', !!aberta); transita(t, velhos[i], s0, s1); }); marcaFiltro(); leitura(); }
function abreCol_(k) { traz(COL[k].folhas); if (!aberta) voltaY = scrollY; const [lido, y] = aberta && voltaCol[0] === aberta && DONO[aberta] === k ? voltaCol : []; aberta = k; perto = false; const t = sites[0]; vai(y || 0); const bt = t.els['T-' + k]; setTimeout(() => { if (aberta !== k) return; const e = lido ? t.els[lido].ob : bt.ob.querySelector('.bt'); if (!bt.ob.hidden) e.focus({ preventScroll: true }); }, espera(900)); }
function fecha_() { if (!aberta) return; const k = aberta; aberta = null; perto = false; vai(voltaY); const c = COL[k] ? k : DONO[k], o = sites[0].els[c ? PILHA.capas[c] : k]; setTimeout(() => { if (!aberta) o?.ob.focus({ preventScroll: true }); }, espera(900)); }
/* ---------- os filtros ---------- */
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const firme = h => { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), k = h; for (let i = 0; i < 20 && (lum(CORES.claro.mesa) + .05) / (lum(k) + .05) < 2.5; i++) { c = c.map(v => v * .93); k = '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); } return k; };
// no claro, cada cor escurece até aparecer na madeira; no escuro, é a cor do alfinete
const corFiltro = (t, id) => { const z = fq(t), esc = st.tema === 'escuro'; if (id === 'foto') return esc ? TONS.foto : z.tons.foto; const c = z.tons[id] || TONS[id]; return esc ? c : id === 'arte' ? '#b87a00' : id === 'todos' || id === 'jogo' || id === 'texto' ? c : firme(c); };
const quantasObras = id => PECAS.filter(p => id === 'todos' || (p[0] === '@' ? COL[p.slice(1)] : obras[p]).tipo === id).length;
const estreito = () => $('palco').clientWidth < 720;
function botao(t, id) {
  const z = fq(t), b = el('button', 'etq'); b.type = 'button'; b.dataset.t = id; b.innerHTML = '<i class="sbe"></i>' + ico(TRACO[id]) + '<span></span>' + LAPIS; b.querySelector('span:not(.ico)').textContent = id === 'todos' ? 'todos' : CATS.find(c => c[0] === id)[1];
  if (z.conta === 'sim') b.insertBefore(el('sup', '', quantasObras(id)), b.lastChild); b.style.setProperty('--fc', corFiltro(t, id)); b.setAttribute('aria-pressed', id === filtro); b.onclick = ev => escolhe(t, id, dedo(ev)); return b;
}
// com o mouse, a fileira só recolhe quando ele sai dela; com o toque não há "sair", então recolhe ao escolher
function escolhe(t, id, toque) { filtrar(id); if (t.exp && (toque || fq(t).depois === 'recolhe')) { clearTimeout(t.sai); t.sai = setTimeout(() => recolhe(t), T(200)); } }
const quais = () => CATS.map(c => c[0]).filter(quantasObras);
// o que fica no topo: a pilha com a categoria atual em cima
function montaFiltro(t) {
  const z = fq(t), f = t.f, X = [], m = botao(t, filtro); f.className = 'filtros' + (t.nicho ? ' fora' : '');
  if (filtro !== 'todos' && z.volta === 'todos' && !estreito()) X.push(botao(t, 'todos'));
  m.classList.add('mono'); m.setAttribute('aria-expanded', t.exp); m.append(el('i', 'et e1'), el('i', 'et e2')); if (estreito()) m.querySelector('sup')?.remove();
  m.onclick = ev => { clearTimeout(t.vem); expande(t); if (ev.detail === 0) t.nicho?.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
  m.onpointerenter = ev => { if (dedo(ev) || fq(t).como !== 'mouse' || performance.now() - (t.fechou || -999) < 250) return; clearTimeout(t.vem); t.vem = setTimeout(() => expande(t), fq(t).espera); }; m.onpointerleave = () => clearTimeout(t.vem); X.push(m);
  if (filtro !== 'todos' && (z.volta === 'x' || estreito() && z.volta === 'todos')) { const b = el('button', 'mais'); b.type = 'button'; b.innerHTML = ico(XIS); b.setAttribute('aria-label', 'Voltar a todos'); b.onclick = () => escolhe(t, 'todos'); X.push(b); }
  f.replaceChildren(...X); if (t.nicho) t.nicho.querySelectorAll('.etq').forEach(b => { b.setAttribute('aria-pressed', b.dataset.t === filtro); b.style.setProperty('--fc', corFiltro(t, b.dataset.t)); });
}
// a madeira que aparece quando a mesa de corte desce, com as etiquetas soltas em cima
function montaNicho(t) {
  const z = fq(t), n = el('div', 'nicho'); n.setAttribute('role', 'group'); n.setAttribute('aria-label', 'Categorias'); n.style.justifyContent = { esquerda: 'flex-start', centro: 'center', direita: 'flex-end', toda: 'space-between' }[z.onde]; n.style.gap = `${8 + z.torto * .08}px ${z.folga}px`; n.style.paddingBlock = `${z.ar * .25}px ${z.ar - 10}px`;
  n.append(el('i', 'chapa'), ...quais().map(id => { const b = botao(t, id), k = z.torto / 100; b._r = acaso(id + 'r') * 6 * k; b._y = acaso(id + 'y') * 9 * k; b.style.transform = `translate(0px,${px(b._y)}) rotate(${b._r.toFixed(2)}deg) scale(1)`; return b; })); t.topo.append(n); t.nicho = n;
  // as etiquetas ficam juntas, perto da pilha: sobra de tela não vira distância entre elas
  if (estreito()) n.classList.add('n-' + CEL.filtros);
  else { const L = [...n.querySelectorAll('.etq')], livre = n.clientWidth - parseFloat(getComputedStyle(n).paddingLeft) * 2 - L.reduce((s, b) => s + b.offsetWidth, 0); n.style.justifyContent = 'flex-end'; n.style.columnGap = px(Math.max(z.folga, Math.min(16, livre / (L.length - 1)))); }
  if (estreito() && CEL.filtros === 'desliza') { n.style.justifyContent = 'flex-start'; clearTimeout(t.correT); t.correT = setTimeout(() => { if (t.nicho !== n || !t.exp) return; n.classList.add('corre'); const s = n.querySelector('[aria-pressed=true]'); n.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - n.clientWidth / 2, behavior: 'smooth' }); }, T(620)); } else if (estreito()) n.style.justifyContent = 'center';
  t.f.classList.add('fora'); return n;
}
const meio = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width]; };
const solta = a => { if (a) a.id = 'filtro'; return a; };
// a mesa de corte e tudo o que está sobre ela andam juntos; a madeira do fundo não se mexe
function moveMesa(t, H, ms) {
  const agora = (t.desce || 0) + new DOMMatrix(getComputedStyle(t.base).transform).m42; (t.mv || []).forEach(a => a.cancel()); t.desce = H; t.s.style.setProperty('--desce', H + 'px'); t.mv = []; if (!ms) return;
  t.mv = [t.base, t.tintas, t.cx, t.vazio].map(e => solta(anima(e, [{ transform: `translateY(${px(agora - H)})` }, { transform: 'none' }], ms, { curva: MEIO }))).filter(Boolean);
  const c = t.nicho?.querySelector('.chapa'); if (c) { const h = t.nicho.offsetHeight; const a = solta(anima(c, [{ clipPath: `inset(0 0 ${px(h - agora)} 0)` }, { clipPath: `inset(0 0 ${px(h - H)} 0)` }], ms, { curva: MEIO, fill: 'both' })); if (a) t.mv.push(a); }
}
const larga = t => { t.nicho?.remove(); t.nicho = null; t.f.classList.remove('fora'); t.fechou = performance.now(); };
function guardaJa(t) { clearTimeout(t.sai); clearTimeout(t.vem); t.exp = false; larga(t); moveMesa(t, 0); montaFiltro(t); }
function refaz(t) { if (!t.nicho) return; const on = t.exp; larga(t); if (!on) return moveMesa(t, 0); montaNicho(t); moveMesa(t, t.nicho.offsetHeight); }
const ARCO = [0, .22, .74, 1];
function voa(b, de, para_, ms, at, fill) { // ergue, arrasta e pousa, como as folhas
  solta(anima(b, [{ transform: de }, { transform: para_ }], ms, { atraso: at, curva: MEIO, fill }));
  solta(anima(b.querySelector('.sbe'), [4, 17, 17, 4].map((a, i) => ({ transform: `translate(${px(DX * a)},${px(DY * a)})`, offset: ARCO[i], easing: 'ease-in-out' })), ms, { atraso: at, fill }));
}
const noMonte = (b, i, de, ate) => `translate(${px(ate[0] - de[0] - Math.max(0, i ? 0 : (ate[2] - b.offsetWidth) / 2))},${px(ate[1] - de[1] + b._y)}) rotate(${[0, 2.5, -2.8][i % 3]}deg) scale(${Math.min(1, ate[2] / b.offsetWidth).toFixed(3)})`;
const monteDe = (t, id) => t.f.querySelector(`[data-t="${id}"]:not(.mono)`) || t.f.querySelector('.mono');
function expande(t) {
  if (t.exp) return; clearTimeout(t.sai); const z = fq(t), v = 100 / z.tempo, novo = !t.nicho; t.exp = true; if (novo) montaNicho(t); t.f.querySelector('.mono').setAttribute('aria-expanded', true);
  const L = [...t.nicho.querySelectorAll('.etq')], antes = novo ? null : L.map(b => getComputedStyle(b).transform); L.forEach(b => b.getAnimations({ subtree: true }).forEach(a => a.cancel())); moveMesa(t, t.nicho.offsetHeight, 440 * v);
  L.forEach((b, i) => { const sel = b.dataset.t === filtro; b.style.zIndex = sel ? 30 : 20 - i; const at = novo ? (z.saida === 'depois' ? 330 : 70) + (z.saida === 'juntas' ? 0 : i * 36) : 0; voa(b, novo ? noMonte(b, sel ? 0 : i, meio(b), meio(monteDe(t, b.dataset.t))) : antes[i], b.style.transform, 480 * v, at * v); });
}
function recolhe(t) {
  if (!t.exp) return; clearTimeout(t.sai); if (t.nicho.classList.contains('corre')) { const x = t.nicho.scrollLeft; t.nicho.classList.remove('corre'); t.nicho.querySelector('.etq').style.marginLeft = -x + 'px'; } const z = fq(t), v = 100 / z.tempo, L = [...t.nicho.querySelectorAll('.etq')], antes = L.map(b => getComputedStyle(b).transform), foco = t.nicho.contains(document.activeElement); t.exp = false; montaFiltro(t);
  L.forEach(b => b.getAnimations({ subtree: true }).forEach(a => a.cancel())); const n = L.length, passo = z.saida === 'juntas' ? 0 : 20;
  L.forEach((b, i) => { const sel = b.dataset.t === filtro; b.style.zIndex = sel ? 30 : 20 - i; voa(b, antes[i], noMonte(b, sel ? 0 : i, meio(b), meio(monteDe(t, b.dataset.t))), 380 * v, (n - 1 - i) * passo * v, 'both'); });
  moveMesa(t, 0, 440 * v); const nicho = t.nicho, fim = () => { if (t.exp || t.nicho !== nicho) return; larga(t); if (foco) t.f.querySelector('.mono').focus({ preventScroll: true }); }; if (calmo.matches) fim(); else setTimeout(fim, T((400 + (n - 1) * passo) * v));
}
addEventListener('scroll', () => sites.forEach(t => t.topo.classList.toggle('rolou', scrollY > 2)), { passive: true });
addEventListener('pointerdown', e => sites.forEach(t => { if (t.exp && !t.topo.contains(e.target)) recolhe(t); }));
function filtrar(id) { if (id === filtro && !aberta && !perdida) return; acha(); filtro = id; if (aberta) try { history.replaceState({ prof: prof() }, '', RAIZ); } catch {} aberta = null; perto = false; vai(0); }
const marcaFiltro = () => sites.forEach(montaFiltro);
addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key) && sites[0]?.monte) { e.preventDefault(); return vira(sites[0], e.key === 'ArrowRight' ? 1 : -1); } if (e.key !== 'Escape') return; const x = sites.filter(t => t.exp); if (x.length) x.forEach(recolhe); else if (perto) { perto = false; vai(0); } else if (aberta) sai(); });
function mede() { sites.forEach(t => { t.topo.style.minHeight = ''; }); const ht = Math.max(...sites.map(t => t.topo.offsetHeight)), mg = margem(), W = $('palco').clientWidth - 2 * mg; sites.forEach(t => { t.topo.style.minHeight = ht + 'px'; t.s.style.setProperty('--ht', ht + 'px'); t.W = W; }); }
const TINTA = {};
function reflete() { // muda a regulagem: rearruma sem animar
  sites.forEach(t => { para(t); t.g = calcula(t); assenta(t); const a = aberta, f = filtro, q = perdida; aberta = null; perdida = false; filtro = 'todos'; const cheio = calcula(t); aberta = a; filtro = f; perdida = q; if (a || q) t.g = calcula(t); TINTA[t.lado] = { claro: respingos(cheio, t.W, margem(), false), escuro: respingos(cheio, t.W, margem(), true) }; t.tintas.innerHTML = t.chao.innerHTML = TINTA[t.lado][st.tema]; }); marcaFiltro(); sites.forEach(refaz); leitura();
}
const vesteClasse = t => { const z = PILHA; t.s.style.setProperty('--leve', Math.min(1, fq(t).leve / 100 * (st.tema === 'escuro' ? 1.7 : 1))); const q = zq(); const x = tq(); for (const [k, v] of [['ch', x.coluna], ['corpo', x.corpo + 'px'], ['entre', x.entre / 100], ['titulo', x.titulo + 'px']]) t.s.style.setProperty('--' + k, v); t.s.className = `site ${aberta ? 'com-obra' : ''} fi-${q.ficha} su-${q.status} ${st.tema} f-lapis b-tecla s-alfinete n-papel pe-t pe-d c-${z.conta} atras-${z.atras}`; };
const TEX = {};
function veste(t, tom) {
  const c = CORES[tom], esc = tom === 'escuro', v = (k, x) => t.s.style.setProperty('--' + k, x), k = MAT.alta, S = [], B = []; vesteClasse(t); for (const z in c) v(z, c[z]); 
  for (let i = 1; i <= MAT.esp; i++) S.push(`${px(DX * i)} ${px(DY * i)} 0 ${c.tinta}`); for (let i = 1; i <= k; i++) B.push(`${px(DX * i)} ${px(DY * i)} 0 ${esc ? '#0a211a' : i === k ? '#174a38' : '#22664f'}`); B.push(`${px(DX * (k + 3))} ${px(DY * (k + 3))} ${4 + k * 1.8}px rgba(20,10,0,.45)`);
  v('sombra', S.join(',')); v('sbase', B.join(',')); v('mg', margem() + 'px'); v('st', 1); v('sf', 1); v('rx', px(DX * (MAT.esp + REP))); v('ry', px(DY * (MAT.esp + REP)));
  t.tema.innerHTML = ico(esc ? SOL : LUA); t.tema.setAttribute('aria-label', esc ? 'Usar o modo claro' : 'Usar o modo escuro'); if (TEX[tom]) TEX[tom].forEach((x, i) => v(['madeira', 'riscos', 'mancha', 'falha'][i], x)); if (TINTA[t.lado]) t.tintas.innerHTML = t.chao.innerHTML = TINTA[t.lado][tom];
}
function trocaTema() { setTimeout(marcaFiltro, 0); st.tema = st.tema === 'claro' ? 'escuro' : 'claro'; salva(); for (const t of sites) { if (calmo.matches) { veste(t, st.tema); avisa(); continue; } t.veu.getAnimations().forEach(x => x.cancel()); anima(t.veu, [{ opacity: 0 }, { opacity: .93 }], 110, { fill: 'forwards' }); setTimeout(() => { veste(t, st.tema); avisa(); t.veu.getAnimations().forEach(x => x.cancel()); anima(t.veu, [{ opacity: .93 }, { opacity: 0 }], 280); }, T(110)); } }

// no-cache: o navegador guarda a cópia, mas pergunta ao servidor se ela mudou antes de usar. A lista e os textos chegam sempre em dia
const pega = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(`${u}: ${r.status}`); return r; });
const LETRAS = ['400 25px "Cutive Mono"', '400 18px "Courier Prime"', '700 17px "Courier Prime"', '700 42px "Fraunces"'];
// NAOFICINA só existe quando a Oficina das obras abre a mesa dentro dela, com os arquivos da pasta do autor
(NAOFICINA ? Promise.resolve(NAOFICINA.lista) : pega(RAIZ + 'obras.json').then(r => r.json())).then(async lista => {
  recebe(lista); const letras = Promise.all(LETRAS.map(f => document.fonts.load(f))).catch(() => {});
  await Promise.all(Object.values(obras).filter(o => o.tipo === 'texto').map(async o => { MD[o.id] = NAOFICINA ? NAOFICINA.textos[o.id] || '' : await pega(RAIZ + 'textos/' + encodeURIComponent(o.arquivo)).then(r => r.text()).catch(e => { console.error(e); return ''; }); }));
  const tex = async tom => { TEX[tom] = await Promise.all([Texturas.madeira({ cor: CORES[tom].mesa, tipo: MAT.tipo, forca: MAT.forca, escala: MAT.escala, nos: MAT.nos, semente: MAT.semente }), Texturas.cortes({ q: MAT.cortes, semente: MAT.semente }), Texturas.mancha(MAT.gasto, MAT.semente), Texturas.falha(30, MAT.semente)]); };
  sites.push(site('a')); await Promise.all([tex(st.tema), letras]); $('palco').append(...sites.map(t => t.s)); chegada(); sites.forEach(t => veste(t, st.tema)); marcaFiltro(); mede(); reflete(); if (obras[aberta]) afina(aberta, 0); setTimeout(() => tex(st.tema === 'claro' ? 'escuro' : 'claro'), 900);
  window.MESA = { get aberta() { return aberta; }, get filtro() { return filtro; }, get tema() { return st.tema; }, get lenta() { return lenta; }, set lenta(v) { lenta = v; }, get g() { return sites[0].g; }, t: sites[0], obras, IMG, REDE: { ico, el, anima, T, px, acaso, calmo, FORA, DENTRO, MEIO }, abreObra, abreCol, fecha, inicio, trocaTema, marcaRota, chamada, COL, GR: () => GR, CEL, MODO, estreito, aoMudar: f => { avisa = f; }, regula(c) { const muda = Object.keys(c).some(k => CEL[k] !== c[k]); Object.assign(CEL, c); if (!muda) return; const t = sites[0], aberto = t.exp; if (t.nicho) guardaJa(t); if (aberta) reflete(); else vai(Math.min(scrollY, 1e6)); if (aberto) setTimeout(() => expande(t), T(700)); }, filtros: () => { const t = sites[0]; t.exp ? recolhe(t) : expande(t); } };
  NAOFICINA?.entra(window, { Texturas, COL, DONO, PILHA, PECAS, ONDE, ENDERECO, obras, MD, IMG, GR, t: sites[0], recebe, folha, quantasObras, dataDe, vai, fecha: fecha_, abreObra: abreObra_, abreCol: abreCol_, get aberta() { return aberta; }, set aberta(v) { aberta = v; }, get filtro() { return filtro; }, set filtro(v) { filtro = v; } });
  dispatchEvent(new Event('mesa-pronta'));
  let w = $('palco').clientWidth; new ResizeObserver(() => { const n = $('palco').clientWidth; if (n !== w) { w = n; sites.forEach(t => veste(t, st.tema)); marcaFiltro(); mede(); reflete(); } }).observe($('palco'));
}).catch(e => { $('palco').textContent = 'Não consegui carregar as obras. Recarregue a página.'; console.error(e); });
}
