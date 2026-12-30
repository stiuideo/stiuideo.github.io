// Liga a Oficina à mesa, que é o site de verdade rodando dentro de um quadro: clicar escolhe, arrastar muda de lugar.
'use strict';
const ESTILO_PONTE = '.rede-fixo{display:none!important}.ob:not(.extra){cursor:grab!important}.ob.escolhida{z-index:200!important}.ob.escolhida>.gira{outline:3px dashed var(--dest);outline-offset:8px}.ob.levando{cursor:grabbing!important;z-index:300!important;opacity:.92;pointer-events:none}.ob.alvo>.gira{outline:4px solid var(--dest);outline-offset:5px}';
// o site montado só com os arquivos da pasta, sem depender de endereço nenhum
function montaQuadro({ molde, codigo, fontes }) {
  const estilo = codigo['fontes.css'].replace(/url\(fontes\/([^)]+)\)/g, (_, n) => `url(${fontes[n]})`) + codigo['site.css'] + ESTILO_PONTE;
  const script = t => `<script>${t.replace(/<\/script/gi, '<\\/script')}<\/script>`;
  return molde.replace(/<base [^>]*>\n?/, '').replace(/<link rel="(?:preload|stylesheet|canonical)"[^>]*>\n?/g, '').replace(/<html[^>]*>/, '<html lang="pt-BR">').replace('</head>', () => `<style>${estilo}</style></head>`)
    .replace(/<script src="([\w.]+?)(?:\?[^"]*)?"><\/script>/g, (_, f) => (f === 'lupa.js' ? script('window.OFICINA_DADOS = parent.OFICINA.dados;') : '') + script(codigo[f]));
}
function ponte(w, S, of) {
  const doc = w.document, t = S.t, { COL, DONO, PILHA, PECAS, ONDE, ENDERECO, obras, MD, IMG, GR } = S;
  // a Oficina manda a lista inteira; só as folhas que mudaram são refeitas, e a mesa anda até o arranjo novo
  const marcas = {}, assina = id => JSON.stringify([obras[id], MD[id], IMG[id], DONO[id] && [COL[DONO[id]].nome, COL[DONO[id]].folhas.length, COL[DONO[id]].folhas.indexOf(id)]]);
  for (const id in obras) marcas[id] = assina(id); for (const k in COL) marcas['T-' + k] = JSON.stringify(COL[k]);
  const refolha = (id, o, m) => { if (t.els[id] && marcas[id] === m) return; marcas[id] = m; t.els[id]?.ob.remove(); delete t.els[id]; S.folha(t, id, o); };
  const sinc = (lista, mds) => {
    for (const q of [COL, DONO, PILHA.capas, obras, ONDE, ENDERECO]) for (const k in q) delete q[k]; PECAS.length = 0; S.recebe(lista); Object.assign(MD, mds);
    for (const id in obras) if (obras[id].tipo !== 'print') refolha(id, obras[id], assina(id)); for (const k in COL) refolha('T-' + k, { ...COL[k], titulo_: 1 }, JSON.stringify(COL[k]));
    for (const k in t.els) if (t.els[k].extra && t.els[k].ob.matches('.print')) { t.els[k].ob.remove(); delete t.els[k]; }
    if (S.aberta && !obras[S.aberta] && !COL[S.aberta]) S.aberta = null; if (S.filtro !== 'todos' && !S.quantasObras(S.filtro)) S.filtro = 'todos'; S.vai(w.scrollY);
  };
  const folhaDe = ob => { for (const k in t.els) if (t.els[k].ob === ob) return k; }, idDe = ob => { const k = folhaDe(ob); return DONO[k] || (k?.startsWith('T-') ? k.slice(2) : k); };
  const abre = k => { if (DONO[k] && obras[k].tipo !== 'texto') k = DONO[k]; if (k !== S.aberta) COL[k] ? S.abreCol(k) : S.abreObra(k); };
  // sub: a folha de coleção cuja ficha está aberta
  const marca = (id, sub) => doc.querySelectorAll('.ob').forEach(o => o.classList.toggle('escolhida', !!id && !o.classList.contains('fundo') && (sub && S.aberta === id ? folhaDe(o) === sub : idDe(o) === id && (S.aberta ? o.matches('.aberta,.titulo') : true))));
  const achar = e => e.target.closest?.('.ob:not(.extra)'), limpaAlvo = () => doc.querySelectorAll('.alvo').forEach(x => x.classList.remove('alvo')); let p = null;
  // na coleção aberta, clicar numa folha abre a ficha dela; no texto que está sendo lido, não muda nada
  const clica = o => { const f = folhaDe(o); if (f === S.aberta) return; if (DONO[f] && DONO[f] === S.aberta) return of.escolheFolha(f); of.escolhe(idDe(o)); };
  w.addEventListener('click', e => {
    const volta = e.target.closest?.('.ob.extra .bt:not(a), .titulo .bt:not(.forte), .cabeca .bt'); if (volta && S.aberta && !e.target.closest('.print')) { e.stopPropagation(); e.preventDefault(); return of.fechaAberta(); }
    if (e.target.closest?.('.topo b a')) { e.stopPropagation(); e.preventDefault(); return S.aberta ? of.fechaAberta() : w.scrollTo(0, 0); }
    const o = achar(e); if (!o) return; if (e.target.closest('.titulo .forte')) return; e.stopPropagation(); e.preventDefault(); if (!p?.andou) clica(o);
  }, true);
  w.addEventListener('keydown', e => { const o = doc.activeElement?.closest?.('.ob:not(.extra)'); if (o && e.target === o && e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); clica(o); } if (e.key === 'Escape' && S.aberta && !w.LUPA?.aberta) { e.stopPropagation(); of.fechaAberta(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? of.refaz() : of.desfaz(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); of.confere(); } }, true);
  for (const ev of ['dragover', 'drop']) w.addEventListener(ev, e => e.preventDefault());
  w.addEventListener('pointerdown', e => { p = null; const o = achar(e); if (!o || S.aberta || e.button || e.pointerType === 'touch') return; p = { o, id: idDe(o), x: e.clientX, y: e.clientY + w.scrollY }; }, true);
  w.addEventListener('pointermove', e => { if (!p || !e.buttons) return; const dx = e.clientX - p.x, dy = e.clientY + w.scrollY - p.y; if (!p.andou && Math.hypot(dx, dy) < 9) return; p.andou = true; p.o.classList.add('levando'); p.o.style.translate = dx + 'px ' + dy + 'px'; const a = doc.elementFromPoint(e.clientX, e.clientY)?.closest('.ob:not(.extra)'), id = a && idDe(a); limpaAlvo(); p.alvo = id && id !== p.id ? id : null; if (p.alvo) a.classList.add('alvo'); if (e.clientY > w.innerHeight - 60) w.scrollBy(0, 14); if (e.clientY < 130) w.scrollBy(0, -14); }, true);
  w.addEventListener('pointerup', () => { if (!p?.andou) return; const q = p; limpaAlvo(); q.o.classList.remove('levando'); q.o.style.translate = ''; if (q.alvo) of.leva(q.id, q.alvo); setTimeout(() => { p = null; }, 0); }, true);
  // conversa com: na obra aberta, clicar na vizinha abre a ficha dela também
  return { w, sinc, abre, fecha: S.fecha, marca, dataDe: S.dataDe, topo: () => w.scrollTo(0, 0), get aberta() { return S.aberta; } };
}
