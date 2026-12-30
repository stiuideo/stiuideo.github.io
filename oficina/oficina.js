// A Oficina das obras: a ficha de cada obra, os passos de desfazer e o guardar. A pasta fica em pasta.js e a mesa em ponte.js.
// 4a: editar o que já existe. PRONTO liga, por fatia, o que ainda não grava de verdade.
const PRONTO = { imagens: false, tirar: false };
'use strict';
const $ = id => document.getElementById(id), copia = x => JSON.parse(JSON.stringify(x));
const h = (t, a, ...f) => { const e = document.createElement(t); for (const k in a || {}) { const v = a[k]; if (v == null || v === false || k === 'disabled' && !v) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'class') e.className = v; else if (k === 'value') e.value = v; else if (k === 'c') e.style.setProperty('--c', v); else e.setAttribute(k, v === true ? '' : v); } e.append(...f.flat().filter(x => x != null && x !== false)); return e; };
const D = { desfaz: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 11h-3', refaz: 'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 11h3', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', mais: 'M12 4v16M4 12h16', ant: 'M15 5l-7 7 7 7', dep: 'M9 5l7 7-7 7', olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 10v4M10 12h4' };
const ico = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', D[n]); s.append(p); return s; };
const bt = (rot, f, o = {}) => h('button', { type: 'button', class: 'bt ' + (o.c || '') + (rot ? ' rot' : ' so'), onclick: f, 'aria-label': o.nome, title: o.nome, disabled: o.off }, o.i && ico(o.i), rot && h('span', {}, rot));
const TIPOS = { jogo: ['jogo', '#4b7bec'], texto: ['texto', '#e4532d'], arte: ['arte', '#efb92f'], foto: ['foto', '#f0a3b5'], quadrinho: ['quadrinho', '#9b5de5'], ferramenta: ['ferramenta', '#cfd4d6'] };
const ROT = { titulo: 'título', tecnica: 'técnica', descricao: 'descrição', status: 'status', link: 'link', trailer: 'trailer', prints: 'imagens', conversa: 'conversa com', data: 'data', texto: 'texto', grifo: 'frase grifada', tam: 'tamanho', versao: 'imagem', capa: 'capa', obras: 'folhas', imagem: 'imagem' };

let lista = [], lixo = [], mds = {}, imgs = {}, sel = null, tela = 'ficha', abertos = new Set(), quadro = null, tipoNovo = 'arte', verAberta = false, passado = [], futuro = [], inicio = '', ultimo = '', novos = 0, dados = null;
const foto = () => JSON.stringify({ lista, lixo, mds, imgs }), acha = id => lista.find(o => o.id === id), chamada = o => o.titulo || 'sem título';
const src = id => imgs[id] || dados.imagens.mesa[id] || '', capaDe = o => o.obras ? o.capa || o.obras[0]?.id : o.id;
const mini = (o, c = '') => o.tipo === 'texto' && !o.obras ? h('span', { class: 'txt ' + c }, 'T') : h('img', { class: c, src: src(capaDe(o)), alt: '' });
const avisa = m => { const a = $('aviso'); a.textContent = m; a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('on'), 4200); };
const { apelido } = Paginas;

/* ---------- toda mudança passa por aqui: guarda o passo para desfazer e leva à mesa ---------- */
function muda(chave) { // chave igual em seguida (digitando no mesmo campo) conta como um passo só
  const agora = foto(); if (agora === passado.at(-1)) return; if (chave && chave === ultimo && passado.length > 1) passado[passado.length - 1] = agora; else passado.push(agora); ultimo = chave || ''; futuro = []; mostra();
}
function mostra() { quadro?.sinc(copia(lista), imgs, mds); quadro?.marca(tela === 'ficha' ? sel : null); barra(); }
function volta(e) { const x = JSON.parse(e); ({ lista, lixo, mds, imgs } = x); if (sel && !acha(sel)) sel = [sel + '-col', sel.replace(/-col$/, '')].find(acha) || null; ultimo = ''; mostra(); if (verAberta) { if (sel) quadro.abre(sel); else { verAberta = false; quadro.fecha(); } } gaveta(); }
function desfaz() { if (passado.length < 2) return; futuro.push(passado.pop()); volta(passado.at(-1)); }
function refaz() { if (!futuro.length) return; passado.push(futuro.pop()); volta(passado.at(-1)); }
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? refaz() : desfaz(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); OFICINA.confere(); } });
addEventListener('beforeunload', e => { if (mudancas().length) e.preventDefault(); });

/* ---------- imagens: reduzidas aqui mesmo, no navegador ---------- */
const peso = b => b > 1e6 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
async function reduz(f) { const i = await createImageBitmap(f), k = Math.min(1, 1100 / Math.max(i.width, i.height)), c = h('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/webp', .8)); return { url: URL.createObjectURL(b), r: i.width / i.height, de: f.size, para: b.size }; }
async function traz(fs, pre) { const L = []; let de = 0, para = 0; for (const f of fs) { try { const x = await reduz(f), id = `${pre}-${++novos}`; imgs[id] = x.url; de += x.de; para += x.para; L.push({ id, proporcao: +x.r.toFixed(4), cor: '#dcd8cc', _nome: f.name }); } catch { avisa(`Não consegui abrir ${f.name}. Use JPG, PNG ou WebP.`); } } if (L.length) avisa(`${L.length === 1 ? 'Imagem reduzida' : L.length + ' imagens reduzidas'}: ${peso(de)} viraram ${peso(para)}.`); return L; }
function escolheArq(f, o = {}) { const i = h('input', { type: 'file', accept: o.texto ? '.md,.txt' : 'image/png,image/jpeg,image/webp', multiple: o.varias }); i.onchange = () => i.files.length && f([...i.files]); i.click(); }
const nomeDe = n => { const t = n.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

/* ---------- a barra de cima ---------- */
function mudancas() {
  if (!inicio) return []; const a = JSON.parse(inicio), A = new Map(a.lista.map(o => [o.id, o])), L = [], virou = new Set(), B = new Set(lista.map(o => o.id));
  for (const o of lista) { const v = A.get(o.id), era = !v && (o.obras?.length && a.lista.find(x => !x.obras && x.id + '-col' === o.id) || a.lista.find(x => x.obras && x.id === o.id + '-col' || x.obras?.length && !o.obras && x.obras.some(f => f.id === o.id))); if (era) { virou.add(era.id); L.push([o, o.obras ? `virou coleção, com ${o.obras.length} imagens` : 'voltou a ser obra única']); continue; } if (!v) { L.push([o, 'obra nova']); continue; } const c = [...new Set([...Object.keys(v), ...Object.keys(o)])].filter(k => JSON.stringify(v[k]) !== JSON.stringify(o[k])).map(k => ROT[k] || (k === 'cor' || k === 'proporcao' ? 'imagem' : k)); if (mds[o.id] !== a.mds[o.id]) c.push('texto'); if (c.length) L.push([o, 'mudou: ' + [...new Set(c)].join(', ')]); }
  for (const o of a.lista) if (!B.has(o.id) && !virou.has(o.id)) L.push([o, 'saiu da mesa, está na lixeira']);
  const f = (x, y) => x.map(o => o.id).filter(i => y.some(o => o.id === i)).join(); if (f(a.lista, lista) !== f(lista, a.lista)) L.push([null, 'a ordem da mesa mudou']); return L;
}
function barra() { const n = mudancas().length; $('barra').replaceChildren(...[bt('', desfaz, { i: 'desfaz', nome: 'Desfazer', off: passado.length < 2 }), bt('', refaz, { i: 'refaz', nome: 'Refazer', off: !futuro.length }), PRONTO.tirar && bt(lixo.length ? `lixeira (${lixo.length})` : 'lixeira', () => vaiTela('lixo'), { i: 'lixo', nome: 'Lixeira' }), PRONTO.imagens && bt('nova obra', () => vaiTela('nova'), { i: 'mais', nome: 'Nova obra' }), bt(n ? `guardar (${n})` : 'guardar', () => vaiTela('guardar'), { c: 'forte', off: !n, nome: 'Conferir e guardar' })].filter(Boolean)); $('barra').lastChild.classList.remove('rot'); $('barra').lastChild.classList.remove('so'); }
function vaiTela(x) { tela = x; if (x !== 'ficha' && verAberta) { verAberta = false; quadro.fecha(); } quadro?.marca(x === 'ficha' ? sel : null); gaveta(); }

/* ---------- a gaveta ---------- */
function gaveta() { const g = $('gaveta'), y = g.scrollTop; g.replaceChildren(...{ ficha: () => sel && acha(sel) ? ficha(acha(sel)) : [nada()], nova, lixo: telaLixo, guardar, guardado }[tela]()); g.scrollTop = gaveta.de === tela + sel ? y : 0; gaveta.de = tela + sel; }
const nada = () => h('div', { class: 'ficha' }, h('h2', {}, 'Escolha uma obra'), h('p', {}, 'Clique numa folha da mesa para abrir a ficha dela.'), h('p', {}, 'Para mudar de lugar, arraste a folha até onde ela deve ficar.'), PRONTO.imagens && bt('nova obra', () => vaiTela('nova'), { i: 'mais', c: 'forte' }));
function campo(o, k, op = {}) {
  const val = op.le ? op.le() : o[k] || '', e = h(op.area ? 'textarea' : 'input', { value: val, placeholder: op.ex, rows: op.area && 3, spellcheck: 'true' });
  e.oninput = () => { if (op.poe) op.poe(e.value); else if (e.value.trim()) o[k] = e.value; else delete o[k]; muda(o.id + k); };
  return h('label', { class: 'campo ' + (op.c || ''), 'data-k': k }, h('span', {}, op.rot || ROT[k], op.fixo ? '' : h('button', { type: 'button', class: 'x', onclick: ev => { ev.preventDefault(); if (op.poe) op.poe(''); else delete o[k]; abertos.delete(o.id + k); muda(); gaveta(); } }, 'esvaziar')), e);
}
// obra única <-> coleção. A folha guarda o id antigo, então o "conversa com" de outras obras continua valendo; título, endereço e textos ficam com a coleção
const DA_FOLHA = ['proporcao', 'cor', 'original', 'versao'];
function troca(o, n) { lista[lista.indexOf(o)] = n; sel = n.id; muda(); if (verAberta) quadro.abre(n.id); gaveta(); }
function viraColecao(o, N) { const f = { id: o.id }, c = { ...o, id: o.id + '-col', capa: o.id }; for (const k of DA_FOLHA) { if (k in o) f[k] = o[k]; delete c[k]; } c.obras = [f, ...N.map(({ _nome, ...x }) => x)]; troca(o, c); avisa(`${chamada(c)} agora é uma coleção com ${c.obras.length} imagens.`); }
function viraUnica(o) { const { capa, obras: [f], ...c } = o; troca(o, { ...f, ...c, id: f.id }); }
// a imagem do alto da ficha troca ali mesmo: clicando nela ou soltando outra em cima
const rotCapa = o => o.tipo === 'jogo' || o.tipo === 'ferramenta' ? 'trocar a capa' : 'trocar a imagem';
async function trocaImagem(o, fs) { const [n] = await traz(fs.slice(0, 1), o.id); if (!n) return; imgs[o.id] = imgs[n.id]; Object.assign(o, { proporcao: n.proporcao, cor: n.cor, versao: (o.versao || 0) + 1 }); muda(); gaveta(); }
function miniatura(o) { if (o.tipo === 'texto' || o.obras || !PRONTO.imagens) return mini(o, 'mini'); const b = h('button', { type: 'button', class: 'mini troca', onclick: () => escolheArq(fs => trocaImagem(o, fs)) }, mini(o), h('span', {}, rotCapa(o))); b.ondragover = e => { e.preventDefault(); b.classList.add('sobre'); }; b.ondragleave = () => b.classList.remove('sobre'); b.ondrop = e => { e.preventDefault(); const fs = [...e.dataTransfer.files]; if (fs.length) trocaImagem(o, fs); }; return b; }
// uma imagem da vitrine vira capa, e a capa antiga fica no lugar dela
function promove(o, id) { const p = o.prints.find(p => p.id === id), a = src(o.id), b = src(id); imgs[o.id] = b; imgs[id] = a; for (const k of ['proporcao', 'cor']) [o[k], p[k]] = [p[k], o[k]]; o.versao = (o.versao || 0) + 1; p.versao = (p.versao || 0) + 1; }
// data: digitada como 22/12/1998, 12/1998 ou 1998; na lista, 1998-12-22; no site, 22 dez 1998
function lerData(t) {
  let P = t.trim().split(/[\s/.\-]+/).filter(Boolean); if (P.some(p => /\D/.test(p))) return null; if (P.length === 1 && P[0].length === 8) P = [P[0].slice(0, 2), P[0].slice(2, 4), P[0].slice(4)]; else if (P.length === 1 && P[0].length === 6) P = [P[0].slice(0, 2), P[0].slice(2)]; if (P.length === 3 && P[0].length === 4) P.reverse();
  const [a, m, d] = [...P].reverse(); if (P.length > 3 || !/^(19|20)\d\d$/.test(a || '') || [m, d].some(v => v && v.length > 2)) return null; if (m != null && !(+m >= 1 && +m <= 12)) return null; if (d != null && !(+d >= 1 && +d <= new Date(+a, +m, 0).getDate())) return null;
  return [a, m, d].filter(Boolean).map((v, i) => i ? v.padStart(2, '0') : v).join('-');
}
const mostraData = d => (d || '').split('-').reverse().join('/');
function campoData(o) {
  const c = campo(o, 'data', { ex: '22/12/1998, 12/1998 ou 1998', le: () => mostraData(o.data), poe: v => { const d = lerData(v); if (d) o.data = d; else if (!v.trim()) delete o.data; } }), i = c.querySelector('input'), nota = h('small', { class: 'nota' }); i.inputMode = 'numeric'; i.setAttribute('aria-describedby', nota.id = 'nota-data');
  const conta = () => { nota.classList.remove('erro'); i.removeAttribute('aria-invalid'); nota.textContent = lerData(i.value) ? `no site: ${quadro.dataDe(lerData(i.value))}` : 'dia/mês/ano, mês/ano ou só o ano'; }; i.addEventListener('input', conta); conta();
  i.addEventListener('blur', () => { const d = lerData(i.value); if (d) i.value = mostraData(d); else if (i.value.trim()) { i.setAttribute('aria-invalid', 'true'); nota.classList.add('erro'); nota.textContent = `Essa data não existe ou está incompleta. ${o.data ? `Continua valendo ${mostraData(o.data)}.` : 'Ela não será guardada.'} Use 22/12/1998, 12/1998 ou 1998.`; } });
  c.append(nota); return c;
}
function ficha(o) {
  const col = !!o.obras, vit = o.tipo === 'jogo' || o.tipo === 'ferramenta', tx = o.tipo === 'texto' && !col, L = [], falta = [];
  const talvez = (k, cheio, cria) => cheio || abertos.has(o.id + k) ? L.push(...[cria()].flat()) : falta.push(k);
  const i = lista.indexOf(o), anda = d => { lista.splice(i, 1); lista.splice(i + d, 0, o); muda(); gaveta(); };
  const cab = h('div', { class: 'cab' }, miniatura(o), h('div', {}, h('span', { class: 'cat', c: TIPOS[o.tipo][1] }, h('i'), col ? `${TIPOS[o.tipo][0]}, coleção` : TIPOS[o.tipo][0]), h('small', {}, 'stiuideo.com/' + (o.endereco || apelido(chamada(o)))), bt(verAberta ? 'voltar à mesa' : 'ver aberta', () => { verAberta = !verAberta; verAberta ? quadro.abre(o.id) : quadro.fecha(); setTimeout(() => quadro.marca(sel), 60); gaveta(); }, { i: 'olho' })));
  L.push(cab, campo(o, 'titulo', { c: 'tit', fixo: 1, ex: 'só isto é obrigatório' }));
  if (tx) L.push(campo(o, 'texto', { area: 1, fixo: 1, le: () => mds[o.id] || '', poe: v => { mds[o.id] = v; } }), h('p', {}, bt('grifar o trecho escolhido', () => { const t = document.querySelector('[data-k=texto] textarea'), s = t.value.slice(t.selectionStart, t.selectionEnd).trim(); if (!s) return avisa('Escolha antes uma frase do texto, com o mouse.'); o.grifo = s; muda(); gaveta(); })));
  if (tx) { talvez('grifo', o.grifo, () => campo(o, 'grifo')); talvez('data', o.data, () => campoData(o)); }
  if (col) { L.push(h('h3', {}, `folhas (${o.obras.length})`), tiras(o.obras, 'folha', { capa: o.capa || o.obras[0]?.id, poeCapa: id => { o.capa = id; }, tira: id => { if (o.obras.length < 2) return avisa('A última folha não sai. Para isso, tire a coleção da mesa.'); o.obras = o.obras.filter(f => f.id !== id); if (o.capa === id) o.capa = o.obras[0].id; } }), solta('mais folhas', fs => traz(fs, o.id).then(N => { o.obras.push(...N.map(({ _nome, ...x }) => x)); muda(); gaveta(); }), { varias: 1 })); if (PRONTO.imagens && o.obras.length === 1) L.push(h('p', { style: 'margin-top:14px' }, bt('voltar a ser obra única', () => viraUnica(o)))); }
  else if (!tx && !vit) L.push(solta(o.tipo === 'quadrinho' ? 'mais páginas' : 'mais imagens', fs => traz(fs, o.id).then(N => N.length && viraColecao(o, N)), { varias: 1, sub: o.tipo === 'quadrinho' ? 'a página única vira um quadrinho em ordem' : 'a obra única vira coleção' }));
  if (!tx) { talvez('data', o.data, () => campoData(o)); talvez('tecnica', o.tecnica, () => campo(o, 'tecnica')); talvez('descricao', o.descricao, () => campo(o, 'descricao', { area: 1 })); }
  if (vit) {
    talvez('status', o.status, () => campo(o, 'status', { ex: 'em breve, em construção...' }));
    talvez('link', o.link, () => [campo(o, 'link', { rot: 'botão do link', ex: 'jogar no Itch', le: () => o.link?.texto || '', poe: v => { o.link = { texto: v, url: o.link?.url || '' }; if (!v && !o.link.url) delete o.link; } }), campo(o, 'link', { rot: 'endereço do link', fixo: 1, ex: 'https://...', le: () => o.link?.url || '', poe: v => { o.link = { texto: o.link?.texto || 'abrir', url: v }; } })]);
    talvez('trailer', o.trailer, () => campo(o, 'trailer', { ex: 'endereço do YouTube' }));
    if (PRONTO.imagens || o.prints?.length) talvez('prints', o.prints?.length, () => [h('h3', {}, 'imagens da vitrine'), o.prints?.length ? tiras(o.prints, 'imagem', { poeCapa: PRONTO.imagens && (id => promove(o, id)), tira: id => { o.prints = o.prints.filter(p => p.id !== id); if (!o.prints.length) delete o.prints; } }) : '', solta('mais imagens', fs => traz(fs, o.id).then(N => { o.prints = [...(o.prints || []), ...N.map(({ _nome, ...x }) => x)]; muda(); gaveta(); }), { varias: 1 })]);
  }
  talvez('conversa', o.conversa?.length, () => conversa(o));
  if (falta.length) L.push(h('div', { class: 'mais', 'aria-label': 'Campos vazios, que não aparecem no site' }, falta.map(k => h('button', { type: 'button', onclick: () => { abertos.add(o.id + k); gaveta(); document.querySelector(`[data-k="${k}"] :is(input,textarea)`)?.focus(); } }, ico('mais'), ROT[k]))));
  L.push(h('h3', {}, 'na mesa'), h('div', { class: 'linha' }, h('span', {}, `lugar: ${i + 1} de ${lista.length}`), bt('', () => anda(-1), { i: 'ant', nome: 'Antes', off: !i }), bt('', () => anda(1), { i: 'dep', nome: 'Depois', off: i === lista.length - 1 })), h('div', { class: 'linha' }, h('span', {}, `tamanho: ${o.tam || 3}`), bt('', () => { o.tam = (o.tam || 3) - 1; muda(); gaveta(); }, { i: 'ant', nome: 'Menor', off: (o.tam || 3) < 3 }), bt('', () => { o.tam = (o.tam || 3) + 1; muda(); gaveta(); }, { i: 'dep', nome: 'Maior', off: (o.tam || 3) > 5 })));
  if (PRONTO.tirar) L.push(h('div', {}, h('button', { type: 'button', class: 'tirar', onclick: () => { lixo.unshift({ o, i }); lista.splice(i, 1); sel = null; if (verAberta) { verAberta = false; quadro.fecha(); } muda(); gaveta(); avisa(`${chamada(o)} foi para a lixeira.`); } }, 'tirar da mesa')));
  return [h('div', { class: 'ficha' }, ...L)];
}
// miniaturas que se arrastam para mudar a ordem
function tiras(L, nome, op) {
  let de = null; return h('ul', { class: 'tiras' }, L.map((f, i) => { const li = h('li', { draggable: 'true', class: op.capa === f.id ? 'capa' : '' }, h('img', { src: src(f.id), alt: f.titulo || `${nome} ${i + 1}`, draggable: 'false' }), h('div', { class: 'op' }, op.poeCapa && op.capa !== f.id && h('button', { type: 'button', onclick: () => { op.poeCapa(f.id); muda(); gaveta(); } }, 'capa'), PRONTO.tirar && h('button', { type: 'button', 'aria-label': `Tirar ${nome} ${i + 1}`, onclick: () => { op.tira(f.id); muda(); gaveta(); } }, 'tirar')));
    li.ondragstart = e => { de = i; e.dataTransfer.setData('text/plain', i); e.stopPropagation(); }; li.ondragover = e => { if (de == null) return; e.preventDefault(); li.classList.add('sobre'); }; li.ondragleave = () => li.classList.remove('sobre'); li.ondrop = e => { if (de == null) return; e.preventDefault(); e.stopPropagation(); L.splice(i, 0, L.splice(de, 1)[0]); de = null; muda(); gaveta(); }; return li; }));
}
function solta(rot, f, o = {}) { if (!PRONTO.imagens) return ''; const b = h('button', { type: 'button', class: 'solta', onclick: () => escolheArq(f, o) }, h('b', {}, rot), o.sub || 'arraste para cá ou clique'); b.ondragover = e => { e.preventDefault(); b.classList.add('sobre'); }; b.ondragleave = () => b.classList.remove('sobre'); b.ondrop = e => { e.preventDefault(); b.classList.remove('sobre'); const fs = [...e.dataTransfer.files]; if (fs.length) f(fs); }; return b; }
function conversa(o) {
  const donoDe = id => acha(id) || lista.find(c => c.obras?.some(f => f.id === id)), C = o.conversa || [], busca = h('input', { placeholder: 'procurar uma obra', 'aria-label': 'Procurar uma obra' }), pode = h('ul', { class: 'tiras' });
  const enche = () => { const q = apelido(busca.value); pode.replaceChildren(...lista.filter(x => x !== o && !C.includes(x.id) && apelido(chamada(x)).includes(q)).slice(0, 8).map(x => h('li', { style: 'cursor:default' }, mini(x), h('small', {}, chamada(x)), h('div', { class: 'op' }, h('button', { type: 'button', onclick: () => { o.conversa = [...C, x.id]; abertos.delete(o.id + 'ligar'); muda(); gaveta(); } }, 'ligar'))))); }; busca.oninput = enche; enche();
  return [h('h3', { 'data-k': 'conversa' }, 'conversa com'), C.length ? h('ul', { class: 'tiras' }, C.map(id => { const d = donoDe(id); if (!d) return null; const f = d.id === id ? d : d.obras.find(f => f.id === id); return h('li', {}, d.id === id ? mini(d) : h('img', { src: src(id), alt: '' }), h('small', {}, f.titulo || d.titulo), h('div', { class: 'op' }, h('button', { type: 'button', onclick: () => { o.conversa = C.filter(z => z !== id); if (!o.conversa.length) delete o.conversa; muda(); gaveta(); } }, 'soltar'))); })) : '', C.length < 3 ? C.length && !abertos.has(o.id + 'ligar') ? h('p', {}, bt('ligar outra', () => { abertos.add(o.id + 'ligar'); gaveta(); }, { i: 'mais' })) : [h('label', { class: 'campo' }, busca), pode] : h('p', {}, 'Três é o máximo que aparece no site.')].flat();
}
/* ---------- obra nova ---------- */
function nova() {
  const cria = async fs => {
    const pre = 'nova' + ++novos; let o;
    if (tipoNovo === 'texto') { const f = fs[0], md = f ? await f.text() : '', t = (md.match(/^#\s+(.+)/m) || [])[1] || (f ? nomeDe(f.name) : 'Texto novo'); o = { id: pre, tipo: 'texto', titulo: t, tam: 3, arquivo: apelido(t) + '.md', lingua: 'pt-BR' }; mds[pre] = md || `# ${t}\n\nEscreva aqui.`; }
    else { const N = await traz(fs, pre); if (!N.length) return; const vit = tipoNovo === 'jogo' || tipoNovo === 'ferramenta', [a] = N, L = N.map(({ _nome, ...x }) => x);
      if (N.length === 1 || vit) { imgs[pre] = imgs[a.id]; o = { id: pre, tipo: tipoNovo, titulo: nomeDe(a._nome), tam: a.proporcao > 1.2 ? 4 : 3, proporcao: a.proporcao, cor: a.cor, ...(L.length > 1 && { prints: L.slice(1) }) }; } else o = { id: pre, tipo: tipoNovo, titulo: 'Coleção nova', tam: 4, capa: a.id, obras: L }; }
    lista.unshift(o); sel = o.id; tela = 'ficha'; quadro.topo(); muda(); gaveta(); const t = document.querySelector('.tit input'); t.focus(); t.select();
  };
  const tx = tipoNovo === 'texto', vit = tipoNovo === 'jogo' || tipoNovo === 'ferramenta';
  return [h('div', { class: 'ficha' }, h('h2', {}, 'Nova obra'), h('div', { class: 'tipos' }, Object.entries(TIPOS).map(([k, [r, c]]) => h('button', { type: 'button', c, 'aria-pressed': k === tipoNovo ? 'true' : 'false', onclick: () => { tipoNovo = k; gaveta(); } }, h('i'), r))),
    solta(tx ? 'solte o texto aqui' : 'solte a imagem aqui', cria, { varias: !tx, texto: tx, sub: tx ? 'arquivo .md ou .txt' : vit ? 'a primeira é a capa, as outras vão para a vitrine' : tipoNovo === 'quadrinho' ? 'várias páginas viram um quadrinho, em ordem' : 'uma vira obra, várias viram coleção' }), tx && h('p', { style: 'margin:16px 0 0' }, bt('começar em branco', () => cria([]))))];
}
/* ---------- lixeira e guardar ---------- */
const telaLixo = () => [h('div', { class: 'ficha' }, h('h2', {}, 'Lixeira'), lixo.length ? h('ul', { class: 'lista' }, lixo.map((x, k) => h('li', {}, mini(x.o, 'mi'), h('div', {}, chamada(x.o)), bt('trazer de volta', () => { lixo.splice(k, 1); lista.splice(Math.min(x.i, lista.length), 0, x.o); sel = x.o.id; tela = 'ficha'; muda(); gaveta(); })))) : h('p', {}, 'Vazia. O que você tirar da mesa fica aqui até ser trazido de volta.'))];
function guardar() {
  const L = mudancas(), sem = lista.filter(o => !o.titulo?.trim());
  return [h('div', { class: 'ficha' }, h('h2', {}, 'O que mudou'), h('ul', { class: 'lista' }, L.map(([o, t]) => h('li', {}, o ? mini(o, 'mi') : '', h('div', {}, o ? chamada(o) : 'Mesa', h('small', {}, t))))), sem.length ? h('p', {}, h('b', {}, `${sem.length === 1 ? 'Uma obra está' : sem.length + ' obras estão'} sem título. `), 'É o único campo obrigatório.') : '', bt('guardar na pasta', guardaMesmo, { c: 'forte', off: !L.length || sem.length }))];
}
let ultimaCopia = '', ultimaConta = '';
async function guardaMesmo(ev) {
  const b = ev.currentTarget; b.disabled = true; b.querySelector('span').textContent = 'guardando...'; const agora = foto(), textos = { ...dados.textos }; for (const o of lista.flatMap(o => o.obras || [o])) if (o.tipo === 'texto' && o.arquivo) textos[o.arquivo] = mds[o.id];
  try { const r = await Pasta.guarda(copia(lista), textos, n => { b.querySelector('span').textContent = `guardando, ${n}...`; }); dados.textos = textos; ultimaCopia = r.copia; ultimaConta = `${r.arquivos} ${r.arquivos === 1 ? 'arquivo' : 'arquivos'} do site em ${r.segundos.toFixed(1).replace('.', ',')} s.`; inicio = agora; ultimo = ''; barra(); vaiTela('guardado'); }
  catch (e) { console.error(e); gaveta(); $('gaveta').firstChild.append(h('p', { class: 'erro', role: 'alert' }, h('b', {}, 'Não consegui guardar. '), e.name === 'NotAllowedError' ? 'O Chrome perdeu a permissão da pasta. Suas mudanças continuam aqui: clique em guardar de novo e aceite.' : e.message)); }
}
const guardado = () => { const noAr = dados.ramo === 'main'; return [h('div', { class: 'ficha' }, h('h2', {}, 'Guardado na pasta'), h('p', {}, h('b', {}, ultimaConta)), h('p', {}, noAr ? 'Para ir ao ar, no GitHub Desktop:' : 'Para enviar ao GitHub, no GitHub Desktop:'), h('ol', { class: 'passos' }, h('li', {}, 'Escreva uma frase curta em Summary, como "Título do Zé corrigido".'), h('li', {}, `Clique em Commit to ${dados.ramo || 'main'}.`), h('li', {}, 'Clique em Push origin.')), noAr ? '' : h('p', {}, h('b', {}, 'Isso ainda não muda o site no ar'), dados.ramo ? `, porque a branch é a ${dados.ramo}.` : '.'), h('small', { class: 'nota' }, 'Cópia da versão anterior: ' + ultimaCopia))]; };

/* ---------- conversa com a mesa e com a pasta ---------- */
window.OFICINA = {
  desfaz, refaz, dados: null, confere() { if (mudancas().length) { document.activeElement?.blur(); vaiTela('guardar'); } },
  fechaAberta() { verAberta = false; quadro.fecha(); setTimeout(() => quadro.marca(sel), 60); gaveta(); },
  escolhe(id) { if (!id) return; ultimo = ''; sel = id; tela = 'ficha'; if (verAberta) quadro.abre(id); setTimeout(() => quadro.marca(sel), 60); gaveta(); },
  leva(id, alvo) { const o = acha(id), a = lista.findIndex(x => x.id === alvo); if (!o || a < 0) return; lista.splice(lista.indexOf(o), 1); lista.splice(a, 0, o); sel = id; tela = 'ficha'; muda(); gaveta(); }
};
async function abrePasta(h_) {
  const E = $('entrada'); E.querySelectorAll('button').forEach(b => { b.disabled = true; });
  try {
    dados = await Pasta.abre(h_); lista = copia(dados.lista); for (const o of lista.flatMap(o => o.obras || [o])) if (o.arquivo) mds[o.id] = dados.textos[o.arquivo] || '';
    OFICINA.dados = { lista: copia(lista), textos: { ...mds }, imagem: (p, id) => dados.imagens[p][id] || dados.imagens.mesa[id] || '', entra(w, S) { quadro = ponte(w, S, OFICINA); inicio = foto(); passado = [inicio]; futuro = []; document.body.classList.remove('fechada'); E.hidden = true; $('pasta').textContent = `pasta: ${dados.nome}${dados.ramo ? `, branch ${dados.ramo}` : ''}`; barra(); gaveta(); S.Texturas.madeira({ cor: '#4a3122', tipo: 'macica', forca: 49, escala: 50, nos: 5, semente: 7 }).then(u => document.documentElement.style.setProperty('--madeira', u)); } };
    const q = h('iframe', { id: 'mesa', title: 'A mesa do site' }); q.srcdoc = montaQuadro(dados); $('lugar').prepend(q);
  } catch (e) { if (e.name !== 'AbortError') console.error(e); entrada(e.name === 'AbortError' ? '' : e.message); }
}
async function entrada(erro) {
  const E = $('entrada'); if (!Pasta.pode()) return E.replaceChildren(h('div', { class: 'ficha' }, h('h2', {}, 'Abra no Chrome'), h('p', {}, 'Este navegador não deixa uma página gravar numa pasta do computador. A Oficina funciona no Chrome e no Edge.')));
  const velha = await Pasta.lembrada();
  E.replaceChildren(h('div', { class: 'ficha' }, h('h2', {}, 'Abra a pasta do site'), h('p', {}, velha ? 'É a mesma da última vez?' : 'É a pasta stiuideo.github.io, a que o GitHub Desktop baixou. O Chrome vai pedir permissão para editar os arquivos dela.'), erro && h('p', { class: 'erro', role: 'alert' }, erro), h('div', { class: 'mais' }, velha && bt('abrir ' + velha.name, () => abrePasta(velha), { c: 'forte' }), bt(velha ? 'escolher outra' : 'escolher a pasta', () => abrePasta(), { c: velha ? '' : 'forte' }))));
}
entrada();
