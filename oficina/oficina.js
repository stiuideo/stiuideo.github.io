// A Oficina das obras: a ficha de cada obra, os passos de desfazer e o guardar. A pasta fica em pasta.js e a mesa em ponte.js.
'use strict';
const $ = id => document.getElementById(id), copia = x => JSON.parse(JSON.stringify(x));
const h = (t, a, ...f) => { const e = document.createElement(t); for (const k in a || {}) { const v = a[k]; if (v == null || v === false || k === 'disabled' && !v) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'class') e.className = v; else if (k === 'value') e.value = v; else if (k === 'c') e.style.setProperty('--c', v); else e.setAttribute(k, v === true ? '' : v); } e.append(...f.flat().filter(x => x != null && x !== false)); return e; };
const D = { desfaz: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 11h-3', refaz: 'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 11h3', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', mais: 'M12 4v16M4 12h16', ant: 'M15 5l-7 7 7 7', dep: 'M9 5l7 7-7 7', olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 10v4M10 12h4' };
const ico = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', D[n]); s.append(p); return s; };
const bt = (rot, f, o = {}) => h('button', { type: 'button', class: 'bt ' + (o.c || '') + (rot ? ' rot' : ' so'), onclick: f, 'aria-label': o.nome, title: o.nome, disabled: o.off }, o.i && ico(o.i), rot && h('span', {}, rot));
const TIPOS = { jogo: ['jogo', '#4b7bec'], texto: ['texto', '#e4532d'], arte: ['arte', '#efb92f'], foto: ['foto', '#f0a3b5'], quadrinho: ['quadrinho', '#9b5de5'], ferramenta: ['ferramenta', '#cfd4d6'] };
const ROT = { titulo: 'título', tecnica: 'técnica', descricao: 'descrição', status: 'status', link: 'link', trailer: 'trailer', prints: 'imagens', conversa: 'conversa com', data: 'data', texto: 'texto', grifo: 'frase grifada', tam: 'tamanho', versao: 'imagem', arquivo: 'texto', trecho_de: 'trecho', capa: 'capa', obras: 'folhas', imagem: 'imagem' };

// sub: a folha da coleção, ou a imagem da vitrine, cuja ficha está aberta
let lista = [], lixo = [], mds = {}, imgs = {}, sel = null, sub = null, tela = 'ficha', abertos = new Set(), quadro = null, tipoNovo = 'arte', verAberta = false, passado = [], futuro = [], inicio = '', ultimo = '', dados = null;
// lixo: o que saiu, com o lugar de onde saiu. apagados: ids que serão apagados de vez no próximo guardar
let apagados = [];
const foto = () => JSON.stringify({ lista, lixo, mds, imgs, apagados }), acha = id => lista.find(o => o.id === id), chamada = o => o.titulo || 'sem título';
const src = id => imgs[id] || dados.imagens.mesa[id] || '', capaDe = o => o.obras ? o.capa || o.obras[0]?.id : o.id;
const partes = o => o.obras || o.prints || [], parte = (o, id) => partes(o).find(f => f.id === id);
const mini = (o, c = '') => o.tipo === 'texto' ? h('span', { class: 'txt ' + c }, 'T') : h('img', { class: c, src: src(capaDe(o)), alt: '' });
// erro: fica junto do próximo aviso, para não ser apagado por ele
const avisa = (m, erro) => { const a = $('aviso'); if (!erro && avisa.erro) m = avisa.erro + ' ' + m; avisa.erro = erro ? m : ''; a.textContent = m; a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => { a.classList.remove('on'); avisa.erro = ''; }, m.length > 90 ? 8000 : 4200); };
const { apelido } = Paginas;

/* ---------- toda mudança passa por aqui: guarda o passo para desfazer e leva à mesa ---------- */
function muda(chave) { // chave igual em seguida (digitando no mesmo campo) conta como um passo só
  const agora = foto(); if (agora === passado.at(-1)) return; if (chave && chave === ultimo && passado.length > 1) passado[passado.length - 1] = agora; else passado.push(agora); ultimo = chave || ''; futuro = []; mostra();
}
function mostra() { quadro?.sinc(copia(lista), mds); marca(); barra(); }
const marca = () => quadro?.marca(tela === 'ficha' ? sel : null, sub), marcaJa = () => setTimeout(marca, 60);
// o que o quadro mostra aberto: a obra, ou o texto da coleção que está sendo editado
const vista = () => sub && acha(sel)?.obras && acha(sel).tipo === 'texto' ? sub : sel, abreVista = () => quadro.abre(vista());
function volta(e) { const x = JSON.parse(e); ({ lista, lixo, mds, imgs, apagados } = x); if (sel && !acha(sel)) sel = [sel + '-col', sel.replace(/-col$/, '')].find(acha) || null; if (!sel || !parte(acha(sel), sub)) sub = null; ultimo = ''; mostra(); if (verAberta) { if (sel) abreVista(); else { verAberta = false; quadro.fecha(); } } gaveta(); }
function desfaz() { if (passado.length < 2) return; futuro.push(passado.pop()); volta(passado.at(-1)); }
function refaz() { if (!futuro.length) return; passado.push(futuro.pop()); volta(passado.at(-1)); }
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? refaz() : desfaz(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); OFICINA.confere(); } });
// arquivo solto fora do lugar: sem isto, o Chrome abriria a imagem por cima da Oficina
for (const ev of ['dragover', 'drop']) addEventListener(ev, e => e.preventDefault());
addEventListener('beforeunload', e => { if (mudancas().length) e.preventDefault(); });

/* ---------- imagens: reduzidas aqui mesmo, no navegador ---------- */
const peso = b => b > 1e6 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
// cada imagem vive em dois tamanhos: o da mesa e o grande, que só carrega de perto. FONTE guarda os dois pelo endereço do primeiro
const FONTE = new Map(), TAMANHOS = { mesa: [1100, .8], grande: [2000, .84] }; let usados = new Set(), noDisco = {}, noLixo = {};
const guardaFonte = x => { const url = URL.createObjectURL(x.mesa); FONTE.set(url, { ...x, url: URL.createObjectURL(x.grande) }); return url; };
async function reduz(f) {
  const i = await createImageBitmap(f), x = {}; if (Math.min(i.width, i.height) < 2) throw Error('imagem vazia');
  const pinta = (w, h_) => { const c = h('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h_)); const q = c.getContext('2d', { colorSpace: 'srgb' }); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, c.width, c.height); return c; };
  for (const p in TAMANHOS) { const [lado, q] = TAMANHOS[p], k = Math.min(1, lado / Math.max(i.width, i.height)); x[p] = await new Promise((s, n) => pinta(i.width * k, i.height * k).toBlob(b => b ? s(b) : n(Error('sem memória')), 'image/webp', q)); }
  // cor média: aparece na folha enquanto a imagem carrega
  const d = pinta(24, 24).getContext('2d').getImageData(0, 0, 24, 24).data, m = [0, 0, 0]; for (let n = 0; n < d.length; n += 4) for (const c of [0, 1, 2]) m[c] += d[n + c]; const cor = '#' + m.map(v => Math.round(v / 576).toString(16).padStart(2, '0')).join('');
  const r = { url: guardaFonte(x), r: i.width / i.height, cor, de: f.size, para: x.mesa.size + x.grande.size }; i.close(); return r;
}
// nomes de arquivo que ninguém usa. O Windows não aceita alguns, e um id não pode ter final com sentido próprio
const PROIBIDO = /^(con|prn|aux|nul|com\d|lpt\d|constructor)$|-(col|trailer)$/;
function livre(base, ocupado = usados) { base = apelido(base).slice(0, 40).replace(/-$/, '') || 'obra'; if (PROIBIDO.test(base) || /^\d/.test(base)) base = 'obra-' + base.replace(/-(col|trailer)$/, ''); let n = 1, id = base; while (ocupado.has(id)) id = `${base}-${++n}`; ocupado.add(id); return id; }
const naOrdem = fs => [...fs].sort((a, b) => a.name.localeCompare(b.name, 'pt', { numeric: true })), semCol = id => id.replace(/-col$/, '');
async function traz(fs, pre) { const L = [], ruins = []; let de = 0, para = 0; for (const f of naOrdem(fs)) { if (fs.length > 2) avisa(`Preparando ${L.length + 1} de ${fs.length}...`); try { const x = await reduz(f), id = livre(pre || f.name.replace(/\.\w+$/, '')); imgs[id] = x.url; de += x.de; para += x.para; L.push({ id, proporcao: +x.r.toFixed(4), cor: x.cor, _nome: f.name }); } catch (e) { console.warn(e); ruins.push(f.name); } } if (ruins.length) avisa(`Não consegui abrir ${ruins.join(', ')}. Use JPG, PNG ou WebP.`, 1); else if (L.length) avisa(`${L.length === 1 ? 'Imagem reduzida' : L.length + ' imagens reduzidas'}: ${peso(de)} viraram ${peso(para)}.`); return L; }
const semNome = N => N.map(({ _nome, ...x }) => x);
// antes de trocar uma imagem que está na pasta, ela é copiada para a memória: assim desfazer funciona mesmo depois de guardar por cima
async function segura(id) { const u = src(id); if (!u || FONTE.has(u)) return u; const le = async p => { const f = dados.discos[p][id]; return f && new Blob([await f.arrayBuffer()], { type: 'image/webp' }); }, mesa = await le('mesa'), n = guardaFonte({ mesa, grande: await le('grande') || mesa }); dados.imagens.mesa[id] = n; dados.imagens.grande[id] = FONTE.get(n).url; if (noDisco[id] === u) noDisco[id] = n; if (noLixo[id] === u) noLixo[id] = n; return n; }
// textos: .md ou .txt. O título é o do próprio texto; sem ele, o nome do arquivo
async function leTexto(f) { const b = await f.arrayBuffer(); let t = new TextDecoder().decode(b); if (t.includes('\ufffd')) t = new TextDecoder('windows-1252').decode(b); return t.replace(/\r\n?/g, '\n'); }
function textoNovo(md, nome, pre) { const l = md.replace(/<!--[\s\S]*?-->/g, '').trim().split('\n')[0], t = (l.match(/^#+\s+(.+)/) || [])[1]?.replace(/[*#]+/g, '').trim() || nome, id = livre(pre || t); mds[id] = md; return { id, titulo: t, arquivo: 'novo.md' }; } // o nome do arquivo nasce do título, ao guardar
async function trazTextos(fs, pre) { if (!fs.length) return [textoNovo('', 'Texto novo', pre)]; const L = []; for (const f of naOrdem(fs)) { if (!/\.(md|markdown|txt)$/i.test(f.name)) { avisa(`${f.name} não é um texto. Use .md ou .txt.`, 1); continue; } L.push(textoNovo(await leTexto(f), nomeDe(f.name), pre)); } return L; }
function escolheArq(f, o = {}) { const i = h('input', { type: 'file', accept: o.texto ? '.md,.markdown,.txt' : 'image/png,image/jpeg,image/webp', multiple: o.varias }); i.onchange = () => i.files.length && f([...i.files]); i.click(); }
const nomeDe = n => { const t = n.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

/* ---------- a barra de cima ---------- */
function mudancas() {
  if (!inicio) return []; const a = JSON.parse(inicio), A = new Map(a.lista.map(o => [o.id, o])), L = [], virou = new Set(), B = new Set(lista.map(o => o.id));
  for (const o of lista) { const v = A.get(o.id), era = !v && (o.obras?.length && a.lista.find(x => !x.obras && x.id + '-col' === o.id) || a.lista.find(x => x.obras && x.id === o.id + '-col' || x.obras?.length && !o.obras && x.obras.some(f => f.id === o.id))); if (era) { virou.add(era.id); L.push([o, o.obras ? `virou coleção, com ${o.obras.length} ${o.tipo === 'texto' ? 'textos' : 'imagens'}` : 'voltou a ser obra única']); continue; } if (!v) { L.push([o, a.lixo.some(x => x.o.id === o.id) ? 'voltou da lixeira' : 'obra nova']); continue; } const c = [...new Set([...Object.keys(v), ...Object.keys(o)])].filter(k => !['endereco', 'lingua', 'original', 'arquivo'].includes(k) && JSON.stringify(v[k]) !== JSON.stringify(o[k])).map(k => ROT[k] || (k === 'cor' || k === 'proporcao' ? 'imagem' : k)); if ((o.obras || [o]).some(f => mds[f.id] !== a.mds[f.id])) c.push('texto'); if (c.length) L.push([o, 'mudou: ' + [...new Set(c)].join(', ')]); }
  for (const o of a.lista) if (!B.has(o.id) && !virou.has(o.id)) L.push([o, apagados.includes(o.id) ? 'sai da mesa e é apagada de vez' : lixo.some(x => x.o.id === o.id) ? 'saiu da mesa, está na lixeira' : 'saiu da mesa']);
  for (const x of lixo) if (!a.lixo.some(y => y.o.id === x.o.id) && !a.lista.some(o => idsDe(o).includes(x.o.id))) L.push([null, `${x.nome || chamada(x.o)} foi para a lixeira`, 'Lixeira']);
  const some = a.lixo.filter(x => apagados.includes(x.o.id)).length; if (some) L.push([null, `${some === 1 ? '1 item é apagado' : some + ' itens são apagados'} de vez`, 'Lixeira']);
  for (const x of a.lixo) if (!L.some(([o]) => o && (o.id === x.pai || o.id === x.o.id)) && !apagados.includes(x.o.id) && !lixo.some(y => y.o.id === x.o.id)) L.push([null, 'algo voltou da lixeira', 'Lixeira']);
  const f = (x, y) => x.map(o => o.id).filter(i => y.some(o => o.id === i)).join(); if (f(a.lista, lista) !== f(lista, a.lista)) L.push([null, 'a ordem da mesa mudou']); return L;
}
function barra() { const n = mudancas().length; $('barra').replaceChildren(...[bt('', desfaz, { i: 'desfaz', nome: 'Desfazer', off: passado.length < 2 }), bt('', refaz, { i: 'refaz', nome: 'Refazer', off: !futuro.length }), bt(lixo.length ? `lixeira (${lixo.length})` : 'lixeira', () => vaiTela('lixo'), { i: 'lixo', nome: 'Lixeira' }), bt('nova obra', () => vaiTela('nova'), { i: 'mais', nome: 'Nova obra' }), bt(n ? `guardar (${n})` : 'guardar', () => vaiTela('guardar'), { c: 'forte', off: !n, nome: 'Conferir e guardar' })].filter(Boolean)); $('barra').lastChild.classList.remove('rot'); $('barra').lastChild.classList.remove('so'); }
function vaiTela(x) { tela = x; sub = null; if (x !== 'ficha' && verAberta) { verAberta = false; quadro.fecha(); } marca(); gaveta(); }

/* ---------- a gaveta ---------- */
function gaveta() { const g = $('gaveta'), y = g.scrollTop; g.replaceChildren(...{ ficha: () => sel && acha(sel) ? sub && parte(acha(sel), sub) ? fichaParte(acha(sel), parte(acha(sel), sub)) : ficha(acha(sel)) : [nada()], nova, lixo: telaLixo, guardar, guardado }[tela]()); const de = tela + sel + sub; g.scrollTop = gaveta.de === de ? y : gaveta.voltaDe === de ? gaveta.y : 0; if (gaveta.de !== de) { gaveta.voltaDe = gaveta.de; gaveta.y = y; } gaveta.de = de; }
const nada = () => h('div', { class: 'ficha' }, h('h2', {}, 'Escolha uma obra'), h('p', {}, 'Clique numa folha da mesa para abrir a ficha dela.'), h('p', {}, 'Para mudar de lugar, arraste a folha até onde ela deve ficar.'), bt('nova obra', () => vaiTela('nova'), { i: 'mais', c: 'forte' }));
function campo(o, k, op = {}) {
  const val = op.le ? op.le() : o[k] || '', e = h(op.area ? 'textarea' : 'input', { value: val, placeholder: op.ex, rows: op.area && 3, spellcheck: 'true' });
  e.oninput = () => { if (op.poe) op.poe(e.value); else if (e.value.trim()) o[k] = e.value; else delete o[k]; muda(o.id + k); if (k === 'titulo' && !o.endereco && $('endereco')) $('endereco').textContent = 'stiuideo.com/' + enderecoNovo(o); };
  // div, e não label: num label, clicar em volta do campo aperta o primeiro botão de dentro, que é o esvaziar
  e.setAttribute('aria-label', op.rot || ROT[k]);
  return h('div', { class: 'campo ' + (op.c || ''), 'data-k': k }, h('span', {}, op.rot || ROT[k], op.fixo ? '' : h('button', { type: 'button', class: 'x', onclick: ev => { ev.preventDefault(); if (op.poe) op.poe(''); else delete o[k]; abertos.delete(o.id + k); muda(); gaveta(); } }, 'esvaziar')), e);
}
// obra única <-> coleção. A folha guarda o id antigo, então o "conversa com" de outras obras continua valendo; título, endereço e textos ficam com a coleção
const DA_FOLHA = ['proporcao', 'cor', 'original', 'versao', 'arquivo', 'grifo', 'trecho_de', 'lingua'], DO_TEXTO = ['titulo', 'data'];
function troca(o, n) { lista[lista.indexOf(o)] = n; for (const x of lixo) if (x.pai === o.id) x.pai = n.id; sel = n.id; sub = null; muda(); if (verAberta) quadro.abre(n.id); gaveta(); }
function viraColecao(o, N) {
  const f = { id: o.id }, c = { ...o, id: o.id + '-col', capa: o.id }, tx = o.tipo === 'texto'; if (tx) { for (const k of DO_TEXTO) if (k in o) f[k] = o[k]; delete c.data; } for (const k of DA_FOLHA) { if (k in o) f[k] = o[k]; delete c[k]; } c.obras = [f, ...semNome(N)]; troca(o, c);
  avisa(`${chamada(c)} agora é uma coleção com ${c.obras.length} ${tx ? 'textos. Dê um nome a ela.' : 'imagens.'}`); if (tx) noTitulo();
}
function viraUnica(o) { const { capa, obras: [f], ...c } = o, n = { ...f, ...c, id: f.id }; if (o.tipo === 'texto') for (const k of DO_TEXTO) if (f[k]) n[k] = f[k]; for (const x of lista) if (x.conversa?.includes(o.id)) x.conversa = [...new Set(x.conversa.map(i => i === o.id ? f.id : i))]; troca(o, n); }
const noTitulo = () => { const t = document.querySelector('.tit input'); t?.focus(); t?.select(); };
// a imagem do alto da ficha troca ali mesmo: clicando nela ou soltando outra em cima. o: a obra, a folha da coleção ou a imagem da vitrine
const rotCapa = o => o.tipo === 'jogo' || o.tipo === 'ferramenta' ? 'trocar a capa' : 'trocar a imagem';
async function trocaImagem(o, fs) { await segura(o.id); const [n] = await traz(fs.slice(0, 1), o.id); if (!n) return; imgs[o.id] = imgs[n.id]; delete imgs[n.id]; Object.assign(o, { proporcao: n.proporcao, cor: n.cor, versao: (o.versao || 0) + 1 }); delete o.original; muda(); gaveta(); }
const recebeSolto = (b, f) => { b.ondragover = e => { e.preventDefault(); b.classList.add('sobre'); }; b.ondragleave = () => b.classList.remove('sobre'); b.ondrop = e => { e.preventDefault(); b.classList.remove('sobre'); const fs = [...e.dataTransfer.files]; if (fs.length) f(fs); }; return b; };
function miniatura(o) { if (o.tipo === 'texto' || o.obras) return mini(o, 'mini'); return recebeSolto(h('button', { type: 'button', class: 'mini troca', onclick: () => escolheArq(fs => trocaImagem(o, fs)) }, mini(o), h('span', {}, rotCapa(o))), fs => trocaImagem(o, fs)); }
// uma imagem da vitrine vira capa, e a capa antiga fica no lugar dela
async function promove(o, id) { await segura(o.id); await segura(id); const p = o.prints.find(p => p.id === id), a = src(o.id), b = src(id); imgs[o.id] = b; imgs[id] = a; for (const k of ['proporcao', 'cor', 'original']) { [o[k], p[k]] = [p[k], o[k]]; for (const x of [o, p]) if (x[k] == null) delete x[k]; } o.versao = (o.versao || 0) + 1; p.versao = (p.versao || 0) + 1; muda(); gaveta(); }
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
// endereço: nasce do título ao guardar pela primeira vez e não muda depois
const NASCIDOS = {}, ARQUIVOS = {}, enderecoNovo = (o, L = lista) => { const ja = new Set([...Paginas.RESERVADOS, ...L.filter(x => x !== o && x.endereco).map(x => x.endereco), ...lixo.map(x => x.o.endereco).filter(Boolean)]), v = NASCIDOS[semCol(o.id)]; if (v && !ja.has(v)) return v; let b = apelido(chamada(o)) || o.tipo; if (/^(con|prn|aux|nul|com\d|lpt\d)$/.test(b)) b += '-1'; let n = 1, e = b; while (ja.has(e)) e = `${b}-${++n}`; return e; };
const olho = o => bt(verAberta ? 'voltar à mesa' : 'ver aberta', () => { verAberta = !verAberta; verAberta ? abreVista() : quadro.fecha(); marcaJa(); gaveta(); }, { i: 'olho' });
const campoTexto = f => [campo(f, 'texto', { area: 1, fixo: 1, ex: 'escreva ou cole aqui', le: () => mds[f.id] || '', poe: v => { mds[f.id] = v; } }), h('p', {}, bt('grifar o trecho escolhido', () => { const t = document.querySelector('[data-k=texto] textarea'), s = t.value.slice(t.selectionStart, t.selectionEnd).trim(); if (!s) return avisa('Escolha antes uma frase do texto, com o mouse.'); f.grifo = s; muda(); gaveta(); }))];
const camposVazios = (o, falta) => falta.length ? h('div', { class: 'mais', 'aria-label': 'Campos vazios, que não aparecem no site' }, falta.map(k => h('button', { type: 'button', onclick: () => { abertos.add(o.id + k); gaveta(); document.querySelector(`[data-k="${k}"] :is(input,textarea)`)?.focus(); } }, ico('mais'), ROT[k]))) : '';
const vaiParte = id => { sub = id; ultimo = ''; if (verAberta) abreVista(); marcaJa(); gaveta(); };
// a ficha de uma folha de coleção ou de uma imagem da vitrine: só o que o site mostra dela
function fichaParte(o, f) {
  const P = partes(o), i = P.indexOf(f), tx = o.tipo === 'texto', falta = [], L = [], talvez = (k, cria) => f[k] || abertos.has(f.id + k) ? L.push(cria()) : falta.push(k), nome = `${chamada(o)}, ${o.obras ? '' : 'imagem '}${i + 1}`;
  L.push(h('p', {}, bt(`voltar para ${o.obras ? 'a coleção' : 'a obra'}`, () => vaiParte(null), { i: 'ant' })), h('div', { class: 'cab' }, tx ? h('span', { class: 'txt mini' }, 'T') : miniatura(f), h('div', {}, h('b', {}, `${i + 1} de ${P.length}`), h('small', {}, chamada(o)), tx && olho(o))), campo(f, 'titulo', { c: 'tit', fixo: 1, ex: nome }));
  if (tx) { L.push(...campoTexto(f)); talvez('grifo', () => campo(f, 'grifo')); talvez('data', () => campoData(f)); }
  L.push(camposVazios(f, falta), h('div', { class: 'linha' }, h('span', {}, o.obras && (o.capa || P[0].id) === f.id ? 'é a capa da coleção' : ''), bt('', () => vaiParte(P[i - 1].id), { i: 'ant', nome: 'Anterior', off: !i }), bt('', () => vaiParte(P[i + 1].id), { i: 'dep', nome: 'Próxima', off: i === P.length - 1 })), h('div', {}, h('button', { type: 'button', class: 'tirar', onclick: () => tiraParte(o, f.id) }, o.obras ? 'tirar da coleção' : 'tirar da vitrine')));
  return [h('div', { class: 'ficha' }, ...L)];
}
function ficha(o) {
  const col = !!o.obras, vit = o.tipo === 'jogo' || o.tipo === 'ferramenta', tx = o.tipo === 'texto' && !col, L = [], falta = [];
  const talvez = (k, cheio, cria) => cheio || abertos.has(o.id + k) ? L.push(...[cria()].flat()) : falta.push(k);
  const i = lista.indexOf(o), anda = d => { lista.splice(i, 1); lista.splice(i + d, 0, o); muda(); gaveta(); };
  const cab = h('div', { class: 'cab' }, miniatura(o), h('div', {}, h('span', { class: 'cat', c: TIPOS[o.tipo][1] }, h('i'), col ? `${TIPOS[o.tipo][0]}, coleção` : TIPOS[o.tipo][0]), h('small', { id: 'endereco' }, 'stiuideo.com/' + (o.endereco || enderecoNovo(o))), olho(o)));
  L.push(cab, campo(o, 'titulo', { c: 'tit', fixo: 1, ex: 'só isto é obrigatório' }));
  if (tx) L.push(...campoTexto(o));
  if (tx) { talvez('grifo', o.grifo, () => campo(o, 'grifo')); talvez('data', o.data, () => campoData(o)); }
  if (col) { L.push(h('h3', {}, `${o.tipo === 'texto' ? 'textos' : 'folhas'} (${o.obras.length})`), tiras(o.obras, o.tipo === 'texto' ? 'texto' : 'folha', { texto: o.tipo === 'texto', capa: o.capa || o.obras[0]?.id, poeCapa: id => { o.capa = id; muda(); gaveta(); }, tira: id => tiraParte(o, id) }), maisFolhas(o)); if (o.obras.length === 1) L.push(h('p', { style: 'margin-top:14px' }, bt('voltar a ser obra única', () => viraUnica(o)))); }
  else if (tx) L.push(maisTextos(N => viraColecao(o, N), 'este texto vira uma coleção'));
  else if (!vit) L.push(solta(o.tipo === 'quadrinho' ? 'mais páginas' : 'mais imagens', fs => traz(fs, semCol(o.id)).then(N => N.length && viraColecao(o, N)), { varias: 1, sub: o.tipo === 'quadrinho' ? 'a página única vira um quadrinho em ordem' : 'a obra única vira coleção' }));
  if (!tx) { talvez('data', o.data, () => campoData(o)); talvez('tecnica', o.tecnica, () => campo(o, 'tecnica')); talvez('descricao', o.descricao, () => campo(o, 'descricao', { area: 1 })); }
  if (vit) {
    talvez('status', o.status, () => campo(o, 'status', { ex: 'em breve, em construção...' }));
    talvez('link', o.link, () => [campo(o, 'link', { rot: 'botão do link', ex: 'jogar no Itch', le: () => o.link?.texto || '', poe: v => { o.link = { texto: v, url: o.link?.url || '' }; if (!v && !o.link.url) delete o.link; } }), campo(o, 'link', { rot: 'endereço do link', fixo: 1, ex: 'https://...', le: () => o.link?.url || '', poe: v => { o.link = { texto: o.link?.texto || 'abrir', url: v }; } })]);
    talvez('trailer', o.trailer, () => campo(o, 'trailer', { ex: 'endereço do YouTube' }));
    talvez('prints', o.prints?.length, () => [h('h3', {}, 'imagens da vitrine'), o.prints?.length ? tiras(o.prints, 'imagem', { poeCapa: id => promove(o, id), tira: id => tiraParte(o, id) }) : '', solta('mais imagens', fs => traz(fs, semCol(o.id)).then(N => { if (!N.length) return; o.prints = [...(o.prints || []), ...semNome(N)]; muda(); gaveta(); }), { varias: 1 })]);
  }
  talvez('conversa', o.conversa?.length, () => conversa(o));
  L.push(camposVazios(o, falta));
  L.push(h('h3', {}, 'na mesa'), h('div', { class: 'linha' }, h('span', {}, `lugar: ${i + 1} de ${lista.length}`), bt('', () => anda(-1), { i: 'ant', nome: 'Antes', off: !i }), bt('', () => anda(1), { i: 'dep', nome: 'Depois', off: i === lista.length - 1 })), h('div', { class: 'linha' }, h('span', {}, `tamanho: ${o.tam || 3}`), bt('', () => { o.tam = (o.tam || 3) - 1; muda(); gaveta(); }, { i: 'ant', nome: 'Menor', off: (o.tam || 3) < 3 }), bt('', () => { o.tam = (o.tam || 3) + 1; muda(); gaveta(); }, { i: 'dep', nome: 'Maior', off: (o.tam || 3) > 5 })));
  L.push(previa(o));
  L.push(h('div', {}, h('button', { type: 'button', class: 'tirar', onclick: () => tiraObra(o) }, 'tirar da mesa')));
  return [h('div', { class: 'ficha' }, ...L)];
}
const maisTextos = (f, sub_) => h('div', {}, solta('mais textos', fs => trazTextos(fs).then(N => N.length && f(N)), { varias: 1, texto: 1, sub: sub_ }), h('p', {}, bt('escrever um novo', () => trazTextos([]).then(f))));
const maisFolhas = o => { const poe = N => { if (!N.length) return; o.obras.push(...semNome(N)); muda(); o.tipo === 'texto' && N.length === 1 ? (vaiParte(N[0].id), noTitulo()) : gaveta(); }; return o.tipo === 'texto' ? maisTextos(poe) : solta('mais folhas', fs => traz(fs, semCol(o.id)).then(poe), { varias: 1 }); };
// miniaturas que se arrastam para mudar a ordem
function tiras(L, nome, op) {
  let de = null; return h('ul', { class: 'tiras tres' }, L.map((f, i) => { const li = h('li', { draggable: 'true', class: op.capa === f.id ? 'capa' : '' }, op.texto ? h('span', { class: 'txt' }, 'T') : h('img', { src: src(f.id), alt: f.titulo || `${nome} ${i + 1}`, draggable: 'false' }), op.texto && h('small', {}, f.titulo || `${nome} ${i + 1}`), h('div', { class: 'op' }, h('button', { type: 'button', 'aria-label': `Editar ${f.titulo || `${nome} ${i + 1}`}`, onclick: () => vaiParte(f.id) }, 'editar'), op.poeCapa && op.capa !== f.id && h('button', { type: 'button', 'aria-label': `Usar ${f.titulo || `${nome} ${i + 1}`} como capa`, onclick: () => op.poeCapa(f.id) }, 'capa'), h('button', { type: 'button', 'aria-label': `Tirar ${f.titulo || `${nome} ${i + 1}`}`, onclick: () => op.tira(f.id) }, 'tirar')));
    li.ondragstart = e => { de = i; e.dataTransfer.setData('text/plain', i); e.stopPropagation(); }; li.ondragover = e => { if (de == null) return; e.preventDefault(); li.classList.add('sobre'); }; li.ondragleave = () => li.classList.remove('sobre'); li.ondrop = e => { if (de == null) return; e.preventDefault(); e.stopPropagation(); L.splice(i, 0, L.splice(de, 1)[0]); de = null; muda(); gaveta(); }; return li; }));
}
function solta(rot, f, o = {}) { const b = h('button', { type: 'button', class: 'solta', onclick: () => escolheArq(f, o) }, h('b', {}, rot), o.sub || 'arraste para cá ou clique'); return recebeSolto(b, f); }
function conversa(o) {
  const donoDe = id => acha(id) || lista.find(c => c.obras?.some(f => f.id === id)), C = o.conversa || [], busca = h('input', { placeholder: 'procurar uma obra', 'aria-label': 'Procurar uma obra' }), pode = h('ul', { class: 'tiras' });
  const enche = () => { const q = apelido(busca.value); pode.replaceChildren(...lista.filter(x => x !== o && !C.includes(x.id) && !x.obras?.some(f => C.includes(f.id)) && apelido(chamada(x)).includes(q)).slice(0, 8).map(x => h('li', { style: 'cursor:default' }, mini(x), h('small', {}, chamada(x)), h('div', { class: 'op' }, h('button', { type: 'button', onclick: () => { o.conversa = [...C, x.id]; abertos.delete(o.id + 'ligar'); muda(); gaveta(); } }, 'ligar'))))); }; busca.oninput = enche; enche();
  return [h('h3', { 'data-k': 'conversa' }, 'conversa com'), C.length ? h('ul', { class: 'tiras' }, C.map(id => { const d = donoDe(id); if (!d) return null; const f = d.id === id ? d : d.obras.find(f => f.id === id); return h('li', {}, d.id === id || d.tipo === 'texto' ? mini(d) : h('img', { src: src(id), alt: '' }), h('small', {}, f.titulo || d.titulo), h('div', { class: 'op' }, h('button', { type: 'button', onclick: () => { o.conversa = C.filter(z => z !== id); if (!o.conversa.length) delete o.conversa; muda(); gaveta(); } }, 'soltar'))); })) : '', C.length < 3 ? C.length && !abertos.has(o.id + 'ligar') ? h('p', {}, bt('ligar outra', () => { abertos.add(o.id + 'ligar'); gaveta(); }, { i: 'mais' })) : [h('div', { class: 'campo' }, busca), pode] : h('p', {}, 'Três é o máximo que aparece no site.')].flat();
}
/* ---------- obra nova ---------- */
function nova() {
  const cria = async fs => {
    const vit = tipoNovo === 'jogo' || tipoNovo === 'ferramenta', tx = tipoNovo === 'texto', N = tx ? await trazTextos(fs) : await traz(vit ? naOrdem(fs).slice(0, 1) : fs); if (!N.length) return; let o; const [a] = N;
    if (vit && fs.length > 1) o = await traz(naOrdem(fs).slice(1), a.id).then(P => ({ prints: semNome(P) }));
    if (N.length > 1) o = { id: livre(a.id + '-e-mais') + '-col', tipo: tipoNovo, titulo: 'Coleção nova', tam: tx ? 3 : 4, capa: a.id, obras: semNome(N) };
    else { const { _nome, ...x } = a; o = { id: x.id, tipo: tipoNovo, titulo: x.titulo || nomeDe(_nome), tam: x.proporcao > 1.2 ? 4 : 3, ...x, ...(o?.prints.length && o) }; }
    lista.unshift(o); sel = o.id; sub = null; tela = 'ficha'; quadro.topo(); muda(); gaveta(); noTitulo();
  };
  const tx = tipoNovo === 'texto', vit = tipoNovo === 'jogo' || tipoNovo === 'ferramenta';
  return [h('div', { class: 'ficha' }, h('h2', {}, 'Nova obra'), h('div', { class: 'tipos' }, Object.entries(TIPOS).map(([k, [r, c]]) => h('button', { type: 'button', c, 'aria-pressed': k === tipoNovo ? 'true' : 'false', onclick: () => { tipoNovo = k; gaveta(); } }, h('i'), r))),
    solta(tx ? 'solte o texto aqui' : 'solte a imagem aqui', cria, { varias: 1, texto: tx, sub: tx ? '.md ou .txt. Vários viram coleção' : vit ? 'a primeira é a capa, as outras vão para a vitrine' : tipoNovo === 'quadrinho' ? 'várias páginas viram um quadrinho, em ordem' : 'uma vira obra, várias viram coleção' }), tx && h('p', { style: 'margin:16px 0 0' }, bt('escrever um novo', () => cria([]))))];
}
/* ---------- lixeira ---------- */
// cada item: { o, i (lugar), liga (quem conversava com ele), e, se for folha ou imagem da vitrine, pai, parte, cat e capa }
const idsDe = o => [o, ...(o.obras || []), ...(o.prints || [])].map(f => f.id), todas = () => lista.flatMap(o => [o, ...(o.obras || [])]);
// o campo volta à posição que tinha na linha da obra, para a lista ficar igual à de antes
const poeEm = (q, k, v, n) => { const E = Object.entries(q); E.splice(n ?? E.length, 0, [k, v]); for (const x in q) delete q[x]; Object.assign(q, Object.fromEntries(E)); };
function desliga(ids) { const L = []; for (const q of todas()) { if (!q.conversa || ids.includes(q.id)) continue; q.conversa.forEach((ref, p) => { if (ids.includes(ref)) L.push({ em: q.id, ref, p, k: Object.keys(q).indexOf('conversa') }); }); q.conversa = q.conversa.filter(r => !ids.includes(r)); if (!q.conversa.length) delete q.conversa; } return L; }
function religa(L) { const T = todas(); for (const { em, ref, p, k } of L || []) { const q = T.find(x => x.id === em) || T.find(x => semCol(x.id) === semCol(em)); if (!q || q.conversa?.includes(ref)) continue; if (!q.conversa) poeEm(q, 'conversa', [], k); q.conversa.splice(p, 0, ref); } }
function tiraObra(o) { const i = lista.indexOf(o); lista.splice(i, 1); lixo.unshift({ o, i, liga: desliga(idsDe(o)) }); sel = sub = null; if (verAberta) { verAberta = false; quadro.fecha(); } muda(); gaveta(); avisa(`${chamada(o)} foi para a lixeira.`); }
function tiraParte(o, id) {
  const P = partes(o), i = P.findIndex(f => f.id === id), f = P[i], parte = o.obras ? 'folha' : 'imagem'; if (o.obras && P.length < 2) return avisa('A última folha não sai sozinha. Tire a coleção da mesa.');
  P.splice(i, 1); const x = { o: f, i, pai: o.id, parte, cat: o.tipo, nome: f.titulo || `${chamada(o)}, ${i + 1}`, liga: desliga([id]) }; if (o.obras && (o.capa || f.id) === id && (o.capa || !i)) { x.capa = 1; o.capa = P[0].id; } if (o.prints && !P.length) { x.k = Object.keys(o).indexOf('prints'); delete o.prints; } lixo.unshift(x);
  if (sub === id) { sub = null; if (verAberta) abreVista(); } muda(); gaveta(); avisa(`${x.nome} foi para a lixeira.`);
}
// a folha volta para a coleção dela; se a coleção virou obra única, vira coleção de novo; se não existe mais, a folha vira obra
const paiDe = x => acha(x.pai), paiNoLixo = x => lixo.some(y => y.o.id === x.pai);
function trazDeVolta(x) {
  const { o, i, capa } = x, pai = x.pai && paiDe(x); lixo.splice(lixo.indexOf(x), 1); verAberta = false; tela = 'ficha'; sub = null;
  if (!x.pai) { lista.splice(Math.min(i, lista.length), 0, o); sel = o.id; }
  else if (!pai) { lista.unshift({ ...o, tipo: x.cat, titulo: o.titulo || x.nome, tam: 3 }); sel = o.id; }
  else if (x.parte === 'imagem') { if (!pai.prints) poeEm(pai, 'prints', [], x.k); pai.prints.splice(Math.min(i, pai.prints.length), 0, o); sel = pai.id; }
  else if (pai.obras) { pai.obras.splice(Math.min(i, pai.obras.length), 0, o); if (capa) pai.capa = o.id; sel = pai.id; }
  else { religa(x.liga); viraColecao(pai, [o]); const c = acha(sel); if (!i) c.obras.reverse(); if (capa) c.capa = o.id; muda(); return gaveta(); }
  religa(x.liga); muda(); gaveta(); avisa(`${x.nome || chamada(o)} voltou.`);
}
function esvazia() { const ids = lixo.flatMap(x => idsDe(x.o)); apagados = [...new Set([...apagados, ...ids])]; lixo = []; muda(); gaveta(); avisa('A lixeira fica vazia de verdade quando você guardar. Até lá, dá para desfazer.'); }
function telaLixo() {
  if (!lixo.length) return [h('div', { class: 'ficha' }, h('h2', {}, 'Lixeira'), h('p', {}, 'Vazia. O que você tirar da mesa fica aqui até ser trazido de volta.'))];
  const certeza = h('div', { class: 'mais', hidden: true }, h('p', { style: 'width:100%;margin:0' }, h('b', {}, lixo.length === 1 ? 'Apagar este item de vez? ' : `Apagar estes ${lixo.length} itens de vez? `), 'Depois de guardar, não dá para trazer de volta por aqui.'), bt('apagar de vez', esvazia, { c: 'forte' }), bt('cancelar', () => { certeza.hidden = true; pede.hidden = false; pede.focus(); })), pede = h('button', { type: 'button', class: 'tirar', onclick: () => { pede.hidden = true; certeza.hidden = false; certeza.querySelector('.bt:last-child').focus(); } }, 'esvaziar a lixeira');
  return [h('div', { class: 'ficha' }, h('h2', {}, 'Lixeira'), h('ul', { class: 'lista' }, lixo.map(x => { const preso = x.pai && !paiDe(x) && paiNoLixo(x), pai = x.pai && (paiDe(x) || lixo.find(y => y.o.id === x.pai)?.o); return h('li', {}, mini({ tipo: x.cat, ...x.o }, 'mi'), h('div', {}, x.nome || chamada(x.o), h('small', {}, x.pai ? `${x.parte} de ${pai ? chamada(pai) : 'uma obra que não existe mais'}` : TIPOS[x.o.tipo][0] + (x.o.obras ? ', coleção' : '')), preso && h('small', {}, `Traga antes ${chamada(pai)}.`)), bt('trazer', () => trazDeVolta(x), { off: preso, nome: `Trazer de volta: ${x.nome || chamada(x.o)}` })); })), pede, certeza)];
}
/* ---------- a imagem que aparece quando o link é compartilhado ---------- */
// só é refeita quando muda algo que aparece nela: as folhas da frente, ou o título, o grifo e o começo do texto
const folhasDoLink = o => o.tipo === 'texto' ? [] : o.obras ? [o.obras.find(f => f.id === o.capa) || o.obras[0], ...o.obras.filter(f => f.id !== (o.capa || o.obras[0].id))].slice(0, 3) : [o];
const retrato = f => JSON.stringify([f.id, f.tipo, folhasDoLink(f).map(x => [x.id, x.versao || 0, x.proporcao]), ...(f.tipo === 'texto' ? [f.titulo, f.grifo, (f.trecho || '').slice(0, 900), Math.min(3, f.obras?.length || 1)] : [])]);
const fichasDe = (L, textos) => Paginas.fichas(L, textos);
async function desenhaLink(o) { // o: uma das fichas de Paginas.fichas
  await Promise.all(['700 56px Fraunces', "400 25px 'Courier Prime'"].map(f => document.fonts.load(f))); const F = folhasDoLink(o), I = await Promise.all(F.map(f => createImageBitmap(FONTE.get(src(f.id))?.grande || dados.discos.grande[f.id] || dados.discos.mesa[f.id])));
  const c = await desenhaCartao({ ...o, obras: null, folhas: o.tipo === 'texto' && o.obras?.length, r: F[0]?.proporcao }, I); I.forEach(i => i.close()); return new Promise((k, n) => c.toBlob(b => b ? k(b) : n(Error('sem memória')), 'image/jpeg', .84));
}
const textosDaMesa = () => Object.fromEntries(lista.flatMap(o => o.obras || [o]).filter(f => mds[f.id] != null).map(f => [f.id, mds[f.id]]));
function previa(o) { // na ficha: como o link fica numa conversa
  const v = h('div', { class: 'previa', 'aria-live': 'polite' }), b = bt('ver como o link aparece', async () => {
    b.disabled = true; try { const porId = f => ({ ...f, arquivo: f.id }), q = o.obras ? { ...o, obras: o.obras.map(porId) } : porId(o), [x] = fichasDe([q], textosDaMesa()), u = URL.createObjectURL(await desenhaLink(x)); v.replaceChildren(h('img', { src: u, alt: 'A imagem do link', onload: () => URL.revokeObjectURL(u) }), h('b', {}, chamada(o)), x.descricao && h('small', {}, x.descricao.slice(0, 110).trim() + (x.descricao.length > 110 ? '…' : '')), h('small', {}, 'stiuideo.com')); b.hidden = true; } catch (e) { console.error(e); b.disabled = false; avisa('Não consegui desenhar a imagem do link.', 1); }
  }); return h('div', {}, b, v);
}
/* ---------- guardar ---------- */
function guardar() {
  const L = mudancas(), sem = lista.filter(o => !o.titulo?.trim());
  return [h('div', { class: 'ficha' }, h('h2', {}, 'O que mudou'), h('ul', { class: 'lista' }, L.map(([o, t, quem]) => h('li', {}, o ? mini(o, 'mi') : '', h('div', {}, o ? chamada(o) : quem || 'Mesa', h('small', {}, t))))), sem.length ? h('p', {}, h('b', {}, `${sem.length === 1 ? 'Uma obra está' : sem.length + ' obras estão'} sem título. `), 'É o único campo obrigatório.') : '', bt('guardar na pasta', guardaMesmo, { c: 'forte', off: !L.length || sem.length }))];
}
let ultimaCopia = '', ultimaConta = '';
const linguaDe = t => { const n = r => (` ${(t || '').toLowerCase().replace(/[^a-zà-ú']+/g, '  ')} `.match(r) || []).length; return n(/ (the|and|of|to|is|with|it|that) /g) > n(/ (de|que|não|uma?|é|com|os?|em) /g) ? 'en' : 'pt-BR'; };
async function guardaMesmo(ev) {
  const b = ev.currentTarget; b.disabled = true; b.querySelector('span').textContent = 'guardando...'; const antes = foto(), textos = { ...dados.textos }, L = copia(lista);
  // o que nasce ao guardar: o endereço e a língua de cada texto novo
  L.forEach((o, i) => { if (!o.endereco) { const { id, ...x } = o; L[i] = { id, endereco: enderecoNovo(o, L), ...x }; } });
  const T = L.flatMap(o => o.obras || [o]).filter(f => f.arquivo), nomes = new Set([...Object.keys(textos), ...Object.values(ARQUIVOS), ...lixo.flatMap(x => x.o.obras || [x.o]).map(f => f.arquivo).filter(Boolean)].map(n => apelido(n.replace(/\.\w+$/, ''))));
  for (const f of T) { if (f.arquivo === 'novo.md') f.arquivo = ARQUIVOS[f.id] ||= livre(f.titulo || f.id, nomes) + '.md'; textos[f.arquivo] = mds[f.id]; if (!f.lingua) f.lingua = linguaDe(mds[f.id]); }
  // o que a lista de antes tinha e a de agora não cita mais. As imagens são copiadas para a memória antes de sair da pasta
  const era = JSON.parse(inicio), fotosDe = Q => Q.flatMap(o => o.tipo === 'texto' ? [] : o.obras ? o.obras : [o, ...(o.prints || [])]).map(f => f.id), arqs = Q => Q.flatMap(o => o.obras || [o]).map(f => f.arquivo).filter(Boolean), menos = (A, B) => { B = new Set(B); return [...new Set(A)].filter(x => !B.has(x)); }, ends = Q => Q.map(o => o.endereco).filter(Boolean);
  // texto novo que foi direto para a lixeira também ganha nome de arquivo
  const itens = copia(lixo); for (const f of itens.flatMap(x => x.o.obras || [x.o])) if (f.arquivo === 'novo.md') f.arquivo = ARQUIVOS[f.id] ||= livre(f.titulo || f.id, nomes) + '.md';
  const fotosLixo = fotosDe(itens.map(x => ({ tipo: x.cat, ...x.o }))), saem = { imagens: menos(fotosDe(era.lista), fotosDe(L)).filter(id => noDisco[id]), textos: menos(arqs(era.lista), arqs(L)), enderecos: menos(ends(era.lista), ends(L)) }; for (const n of saem.textos) delete textos[n];
  const voltam = menos(ends(L), ends(era.lista)); try { for (const id of new Set([...saem.imagens, ...fotosLixo, ...fotosDe(L).filter(id => !noDisco[id])])) await segura(id); } catch (e) { console.error(e); return falhou(Error('Não consegui ler uma das imagens da pasta. Não guardei nada. Recarregue a página (F5).')); }
  // imagens de link: as de antes, na mesa e na lixeira, dizem quais ainda servem
  const eraLink = new Map(fichasDe([...era.lista, ...era.lixo.filter(x => !x.pai).map(x => x.o)], dados.textosTodos).map(f => [f.id, retrato(f)])), agoraLink = Q => fichasDe(Q, { ...dados.textosTodos, ...textos, ...Object.fromEntries(itens.flatMap(x => x.o.obras || [x.o]).filter(f => f.arquivo).map(f => [f.arquivo, mds[f.id] || ''])) }), cartoes = {}, semLink = [];
  for (const f of agoraLink(L)) { const temos = dados.linksSite.has(f.endereco) || voltam.includes(f.endereco) && dados.linksLixo.has(f.endereco); if (temos && eraLink.get(f.id) === retrato(f)) continue; try { cartoes[f.endereco] = await desenhaLink(f); } catch (e) { console.error(e); semLink.push(f.endereco); } }
  saem.links = agoraLink(itens.filter(x => !x.pai && saem.enderecos.includes(x.o.endereco)).map(x => x.o)).filter(f => dados.linksSite.has(f.endereco) && eraLink.get(f.id) === retrato(f)).map(f => f.endereco);
  const paraLixo = fotosLixo.filter(id => FONTE.has(src(id)) && src(id) !== noLixo[id]).map(id => [id, src(id)]), blobs = Q => Object.fromEntries(Q.map(([id, u]) => [id, FONTE.get(u)]));
  const fichasLixo = itens.map(x => ({ ...x, ...((q => Object.keys(q).length && { textos: q })(Object.fromEntries((x.o.obras || [x.o]).filter(f => f.arquivo).map(f => [f.id, mds[f.id] || ''])))) }));
  const trocadas = L.flatMap(o => [...(o.obras || [o]), ...(o.prints || [])]).filter(f => FONTE.has(src(f.id)) && src(f.id) !== noDisco[f.id]).map(f => [f.id, src(f.id)]);
  try { const r = await Pasta.guarda({ lista: L, textos, imagens: blobs(trocadas), cartoes, saem, voltam, lixo: { itens: fichasLixo, imagens: blobs(paraLixo), ids: fotosLixo } }, n => { b.querySelector('span').textContent = `guardando, ${n}...`; }); dados.textos = textos; dados.textosTodos = { ...dados.textosTodos, ...textos, ...Object.fromEntries(fichasLixo.flatMap(x => (x.o.obras || [x.o]).filter(f => f.arquivo).map(f => [f.arquivo, x.textos[f.id]]))) };
    for (const e of saem.links) dados.linksLixo.add(e); for (const e of saem.enderecos) dados.linksSite.delete(e); for (const e of [...Object.keys(cartoes), ...voltam.filter(e => dados.linksLixo.has(e))]) dados.linksSite.add(e); const noLixoAgora = new Set(itens.map(x => x.o.endereco)); for (const e of dados.linksLixo) if (!noLixoAgora.has(e)) dados.linksLixo.delete(e);
    if (semLink.length) { semLink.forEach(e => dados.linksSite.delete(e)); avisa('Guardei tudo, menos a imagem de um link. Tento de novo na próxima vez que você guardar.', 1); } for (const [id, u] of trocadas) noDisco[id] = u; for (const id of saem.imagens) delete noDisco[id]; for (const [id, u] of paraLixo) noLixo[id] = u; for (const id in noLixo) if (!fotosLixo.includes(id)) delete noLixo[id]; for (const o of L) NASCIDOS[semCol(o.id)] = o.endereco; 
    // guardar demora alguns segundos: o que foi editado enquanto isso continua como mudança por guardar
    lista = lista.map(o => { const g = L.find(x => x.id === o.id); if (!g) return o; const F = new Map((g.obras || [g]).map(f => [f.id, f])); for (const f of o.obras || [o]) if (f.arquivo && F.has(f.id)) for (const k of ['arquivo', 'lingua']) f[k] = F.get(f.id)[k]; const { id, endereco, ...x } = o; return { id, endereco: g.endereco, ...x }; });
    for (const x of lixo) for (const f of x.o.obras || [x.o]) if (f.arquivo) f.arquivo = itens.flatMap(y => y.o.obras || [y.o]).find(g => g.id === f.id)?.arquivo || f.arquivo;
    const devez = JSON.parse(antes).apagados; apagados = apagados.filter(id => !devez.includes(id)); inicio = JSON.stringify({ ...JSON.parse(antes), lista: L, lixo: itens, apagados: [] });
    // o que foi apagado de vez não volta pelo desfazer
    if (devez.length) { passado = [inicio]; futuro = []; if (mudancas().length) passado.push(foto()); } else passado[passado.length - 1] = foto();  ultimaCopia = r.copia; ultimaConta = `${r.arquivos} ${r.arquivos === 1 ? 'arquivo' : 'arquivos'} do site${r.tirados ? ` e ${r.tirados} ${r.tirados === 1 ? 'retirado' : 'retirados'},` : ''} em ${r.segundos.toFixed(1).replace('.', ',')} s.`; ultimo = ''; barra(); vaiTela('guardado'); }
  catch (e) { console.error(e); falhou(e); }
}
function falhou(e) { gaveta(); $('gaveta').firstChild.append(h('p', { class: 'erro', role: 'alert' }, h('b', {}, 'Não consegui guardar. '), e.name === 'NotAllowedError' ? 'O Chrome perdeu a permissão da pasta. Suas mudanças continuam aqui: clique em guardar de novo e aceite.' : e.message)); }
const guardado = () => { const noAr = dados.ramo === 'main'; return [h('div', { class: 'ficha' }, h('h2', {}, 'Guardado na pasta'), h('p', {}, h('b', {}, ultimaConta)), h('p', {}, noAr ? 'Para ir ao ar, no GitHub Desktop:' : 'Para enviar ao GitHub, no GitHub Desktop:'), h('ol', { class: 'passos' }, h('li', {}, 'Escreva uma frase curta em Summary, como "Título do Zé corrigido".'), h('li', {}, `Clique em Commit to ${dados.ramo || 'main'}.`), h('li', {}, 'Clique em Push origin.')), noAr ? '' : h('p', {}, h('b', {}, 'Isso ainda não muda o site no ar'), dados.ramo ? `, porque a branch é a ${dados.ramo}.` : '.'), h('small', { class: 'nota' }, 'Cópia da versão anterior: ' + ultimaCopia))]; };

/* ---------- conversa com a mesa e com a pasta ---------- */
window.OFICINA = {
  desfaz, refaz, dados: null, confere() { if (mudancas().length) { document.activeElement?.blur(); vaiTela('guardar'); } },
  // voltar de um texto de coleção leva à coleção
  fechaAberta() { if (sub && quadro.aberta === sub) return vaiParte(null); verAberta = false; quadro.fecha(); marcaJa(); gaveta(); },
  escolheFolha: id => vaiParte(id),
  escolhe(id) { if (!id) return; ultimo = ''; sel = id; sub = null; tela = 'ficha'; if (verAberta) quadro.abre(id); marcaJa(); gaveta(); },
  leva(id, alvo) { const o = acha(id), a = lista.findIndex(x => x.id === alvo); if (!o || a < 0) return; lista.splice(lista.indexOf(o), 1); lista.splice(a, 0, o); sel = id; sub = null; tela = 'ficha'; muda(); gaveta(); }
};
async function abrePasta(h_) {
  const E = $('entrada'); E.querySelectorAll('button').forEach(b => { b.disabled = true; });
  try {
    dados = await Pasta.abre(h_); lista = copia(dados.lista); lixo = dados.lixeira.map(({ textos, ...x }) => { Object.assign(mds, textos); return x; }); dados.textosTodos = { ...dados.textos, ...Object.fromEntries(lixo.flatMap(x => x.o.obras || [x.o]).filter(f => f.arquivo).map(f => [f.arquivo, mds[f.id] || ''])) }; for (const o of lista.flatMap(o => o.obras || [o])) if (o.arquivo) mds[o.id] = dados.textos[o.arquivo] || '';
    noLixo = dados.naLixeira; noDisco = Object.fromEntries(Object.entries(dados.imagens.mesa).filter(([id]) => !noLixo[id])); usados = new Set([...Object.keys(noDisco), ...[...lista, ...lixo.map(x => x.o)].flatMap(idsDe), ...lixo.map(x => x.pai).filter(Boolean)].flatMap(i => [i, i.toLowerCase(), semCol(i)]));
    OFICINA.dados = { lista: copia(lista), textos: { ...mds }, imagem: (p, id) => imgs[id] ? p === 'grande' ? FONTE.get(imgs[id]).url : imgs[id] : dados.imagens[p][id] || dados.imagens.mesa[id] || '', entra(w, S) { globalThis.Texturas = S.Texturas; quadro = ponte(w, S, OFICINA); inicio = foto(); passado = [inicio]; futuro = []; document.body.classList.remove('fechada'); E.hidden = true; $('pasta').textContent = `pasta: ${dados.nome}${dados.ramo ? `, branch ${dados.ramo}` : ''}`; barra(); gaveta(); S.Texturas.madeira({ cor: '#4a3122', tipo: 'macica', forca: 49, escala: 50, nos: 5, semente: 7 }).then(u => document.documentElement.style.setProperty('--madeira', u)); } };
    const q = h('iframe', { id: 'mesa', title: 'A mesa do site' }); q.srcdoc = montaQuadro(dados); $('lugar').prepend(q);
  } catch (e) { if (e.name !== 'AbortError') console.error(e); entrada(e.name === 'AbortError' ? '' : e.message); }
}
async function entrada(erro) {
  const E = $('entrada'); if (!Pasta.pode()) return E.replaceChildren(h('div', { class: 'ficha' }, h('h2', {}, 'Abra no Chrome'), h('p', {}, 'Este navegador não deixa uma página gravar numa pasta do computador. A Oficina funciona no Chrome e no Edge.')));
  const velha = await Pasta.lembrada();
  E.replaceChildren(h('div', { class: 'ficha' }, h('h2', {}, 'Abra a pasta do site'), h('p', {}, velha ? 'É a mesma da última vez?' : 'É a pasta stiuideo.github.io, a que o GitHub Desktop baixou. O Chrome vai pedir permissão para editar os arquivos dela.'), erro && h('p', { class: 'erro', role: 'alert' }, erro), h('div', { class: 'mais' }, velha && bt('abrir ' + velha.name, () => abrePasta(velha), { c: 'forte' }), bt(velha ? 'escolher outra' : 'escolher a pasta', () => abrePasta(), { c: velha ? '' : 'forte' }))));
}
entrada();
