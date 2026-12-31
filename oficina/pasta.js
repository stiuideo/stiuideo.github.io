// A pasta do site no computador: abrir, ler e guardar. Só o Chrome e o Edge deixam uma página gravar numa pasta.
'use strict';
const Pasta = (() => {
  let raiz, site, onde, lido = {}; // lido: como cada arquivo estava quando a Oficina abriu, para notar mudança feita por fora
  const lf = t => t.replace(/\r\n/g, '\n');
  const dir = async (d, partes, criar) => { for (const p of partes) d = await d.getDirectoryHandle(p, { create: !!criar }); return d; };
  const arquivo = async (d, caminho, criar) => { const P = caminho.split('/'), n = P.pop(); return (await dir(d, P, criar)).getFileHandle(n, { create: !!criar }); };
  const le = async (d, caminho) => lf(await (await (await arquivo(d, caminho)).getFile()).text());
  const tenta = async (d, caminho) => { try { return await le(d, caminho); } catch (e) { if (e.name === 'NotFoundError') return null; throw e; } };
  let feitos = [], conta = () => {}; const grava = async (d, caminho, conteudo) => { const t = performance.now(), w = await (await arquivo(d, caminho, true)).createWritable(); await w.write(conteudo); await w.close(); feitos.push([caminho, Math.round(performance.now() - t)]); conta(feitos.length); };
  // o código da Oficina quando ela abriu: se um Pull trocar os arquivos com a aba aberta, ela avisa em vez de gravar do jeito antigo
  const MEU = ['index.html', 'oficina.js', 'pasta.js', 'ponte.js', 'cartao.js', 'paginas.js'].map(f => 'oficina/' + f); let meu = ''; const leMeu = async () => (await Promise.all(MEU.map(f => tenta(raiz, f)))).join('\n');
  // a lixeira mora em oficina/lixeira, fora do Git: lixeira.json com as fichas e os textos, e as imagens ao lado
  const LIXO = 'oficina/lixeira', FICHAS = LIXO + '/lixeira.json', escreveLixo = L => JSON.stringify(L, null, 1) + '\n';
  const existe = async (d, caminho) => { try { return await (await arquivo(d, caminho)).getFile(); } catch (e) { if (e.name === 'NotFoundError' || e.name === 'TypeMismatchError') return null; throw e; } };
  const apaga = async (d, caminho) => { const P = caminho.split('/'), n = P.pop(); try { await (await dir(d, P)).removeEntry(n); tirados++; } catch (e) { if (e.name !== 'NotFoundError') throw e; } }; let tirados = 0;
  // a página de uma obra que saiu: só apaga a pasta se nela não houver mais nada
  const apagaPagina = async e => { if (!e || Paginas.RESERVADOS.includes(e)) return; let d; try { d = await site.getDirectoryHandle(e); } catch (x) { if (x.name === 'NotFoundError') return; throw x; } const L = []; for await (const [n] of d.entries()) L.push(n); if (L.join() === 'index.html') { await site.removeEntry(e, { recursive: true }); tirados++; } };
  // a última pasta fica lembrada no navegador
  const banco = f => new Promise((k, j) => { const q = indexedDB.open('oficina', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => j(q.error); q.onsuccess = () => { try { const r = f(q.result.transaction('p', 'readwrite').objectStore('p')); r.onsuccess = () => k(r.result); r.onerror = () => j(r.error); } catch (e) { j(e); } }; });
  const lembrada = () => banco(s => s.get('pasta')).catch(() => null), lembra = h => banco(s => s.put(h, 'pasta')).catch(() => {});
  async function abre(h) {
    if (h) { if (await h.requestPermission({ mode: 'readwrite' }) !== 'granted') throw Error('O Chrome precisa da sua permissão para editar a pasta.'); } else h = await showDirectoryPicker({ id: 'stiuideo', mode: 'readwrite' });
    raiz = h; if (await tenta(h, 'novo/obras.json') != null) { site = await h.getDirectoryHandle('novo'); onde = 'https://stiuideo.com/novo/'; } else if (await tenta(h, 'obras.json') != null && await tenta(h, 'oficina/paginas.js') != null) { site = h; onde = 'https://stiuideo.com/'; }
    else throw Error('Esta não parece a pasta do site. Escolha a pasta stiuideo.github.io inteira. Se for ela, confira no GitHub Desktop se a branch é a novo-site.');
    await lembra(h); meu = await leMeu(); lido = { 'obras.json': await le(site, 'obras.json') }; const lista = JSON.parse(lido['obras.json']), textos = {}, imagens = { mesa: {}, grande: {} }, discos = { mesa: {}, grande: {} };
    for await (const [n, f] of (await site.getDirectoryHandle('textos')).entries()) if (f.kind === 'file') textos[n] = lido['textos/' + n] = lf(await (await f.getFile()).text());
    for (const p in imagens) for await (const [n, f] of (await dir(site, ['obras', p])).entries()) if (f.kind === 'file') { const id = n.replace(/\.\w+$/, ''); imagens[p][id] = URL.createObjectURL(discos[p][id] = await f.getFile()); }
    // uma obra que está na mesa não está na lixeira, mesmo que um guardar tenha parado no meio
    const naMesa = new Set(lista.flatMap(o => [o, ...(o.obras || []), ...(o.prints || [])]).map(o => o.id)), lixeira = []; lido[FICHAS] = await tenta(raiz, FICHAS);
    if (lido[FICHAS]) try { lixeira.push(...JSON.parse(lido[FICHAS]).filter(x => ![x.o, ...(x.o.obras || [])].some(o => naMesa.has(o.id)))); } catch { throw Error('A lista da lixeira está estragada (oficina/lixeira/lixeira.json). Não abri nada, para não perder o que está nela.'); }
    // de que obras já existe a imagem do link, no site e na lixeira
    const links = async (d, P) => { const L = new Set(); try { for await (const [n] of (await dir(d, P)).entries()) L.add(n.replace(/\.jpg$/, '')); } catch (e) { if (e.name !== 'NotFoundError') throw e; } return L; }, linksSite = await links(site, ['compartilhar']), linksLixo = await links(raiz, [...LIXO.split('/'), 'compartilhar']);
    const naLixeira = {}; for (const id of lixeira.flatMap(x => [x.o, ...(x.o.obras || []), ...(x.o.prints || [])]).map(o => o.id)) for (const p in imagens) { const g = await existe(raiz, `${LIXO}/${p}/${id}.webp`); if (!g) continue; imagens[p][id] = URL.createObjectURL(discos[p][id] = g); if (p === 'mesa') naLixeira[id] = imagens[p][id]; }
    const codigo = {}; for (const f of Paginas.CODIGO) codigo[f] = await le(site, f); const fontes = {}; for await (const [n, f] of (await site.getDirectoryHandle('fontes')).entries()) if (f.kind === 'file') fontes[n] = URL.createObjectURL(await f.getFile());
    const ramo = ((await tenta(raiz, '.git/HEAD').catch(() => '') || '').match(/refs\/heads\/(.+)/) || [])[1]?.trim() || '';
    return { nome: h.name, ramo, lista, lixeira, naLixeira, linksSite, linksLixo, textos, imagens, discos, codigo, fontes, molde: await le(site, 'index.html') };
  }
  // várias gravações ao mesmo tempo: no Windows o Chrome confere cada arquivo gravado, e isso demora
  const emFila = async (L, f, n = 8) => { L = [...L]; await Promise.all(Array.from({ length: n }, async () => { while (L.length) await f(L.shift()); })); };
  // guarda: primeiro uma cópia do que será trocado, depois as imagens, os textos, a lista e as páginas. A lista vem depois do que ela cita: se algo falhar no meio, o site continua inteiro
  // imagens: { id: { mesa, grande } }, só as novas e as trocadas. saem: { imagens, textos, enderecos } que a lista não cita mais. voltam: endereços que a lista não tinha
  // cartoes: { endereco: jpg }, as imagens de link que mudaram. saem.links: as que ainda servem e vão para a lixeira com a obra
  // lixo: { itens, imagens, ids }: o que a lixeira passa a ter, as imagens que faltam nela e todas as que ela usa
  async function guarda({ lista, textos, imagens, cartoes, saem, voltam, lixo }, aviso) {
    const t0 = performance.now(); feitos = []; tirados = 0; conta = aviso || (() => {}); if (await leMeu() !== meu) throw Error('A Oficina foi atualizada enquanto esta aba estava aberta. Não guardei nada. Recarregue a página (F5) e refaça a mudança.');
    const nova = Paginas.escreve(lista), mudou = Object.keys(textos).filter(n => textos[n] !== lido['textos/' + n]), T = [...mudou, ...saem.textos];
    for (const f of ['obras.json', ...T.map(n => 'textos/' + n)]) if (await tenta(site, f) !== (lido[f] ?? null)) throw Error(`O arquivo ${f} mudou fora da Oficina. Para não apagar essa mudança, não guardei nada.`);
    if (await tenta(raiz, FICHAS) !== lido[FICHAS]) throw Error('A lixeira mudou em outra aba. Não guardei nada. Feche a outra aba e recarregue esta (F5).');
    const codigo = {}; for (const f of Paginas.CODIGO) codigo[f] = await le(site, f); const paginas = await Paginas.monta({ lista, molde: await le(site, 'index.html'), codigo, textos, site: onde });
    const d = new Date(), z = v => String(v).padStart(2, '0'), copia = `oficina/copias/${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}h${z(d.getMinutes())}m${z(d.getSeconds())}`;
    const figuras = (I, pre) => Object.entries(I).flatMap(([id, x]) => ['mesa', 'grande'].map(p => [`${pre}/${p}/${id}.webp`, x[p]])), F = figuras(imagens, 'obras');
    const gravaLixo = async L => { const t = escreveLixo(L); if (t === (lido[FICHAS] ?? escreveLixo([]))) return; await grava(raiz, FICHAS, t); lido[FICHAS] = t; };
    // 1. cópias
    await grava(raiz, `${copia}/obras.json`, lido['obras.json']);
    await emFila(T.filter(n => lido['textos/' + n] != null), n => grava(raiz, `${copia}/textos/${n}`, lido['textos/' + n]));
    await emFila(F, async ([f]) => { const velha = await existe(site, f); if (velha) await grava(raiz, `${copia}/${f}`, await velha.arrayBuffer()); });
    // 2. a lixeira recebe o que vai sair. O que está voltando só deixa a lixeira no fim
    await emFila(figuras(lixo.imagens, LIXO), ([f, b]) => grava(raiz, f, b));
    const links = new Set(lixo.itens.map(x => x.o.endereco)), link = e => `compartilhar/${e}.jpg`; for (const e of saem.links) { const g = await existe(site, link(e)); if (g) await grava(raiz, `${LIXO}/${link(e)}`, await g.arrayBuffer()); }
    const ids = new Set(lixo.itens.map(x => x.o.id)); await gravaLixo([...lixo.itens, ...JSON.parse(lido[FICHAS] || '[]').filter(x => !ids.has(x.o.id))]);
    // 3. o site
    await emFila(F, ([f, b]) => grava(site, f, b));
    await emFila(Object.entries(cartoes), ([e, b]) => grava(site, link(e), b));
    for (const e of voltam) if (!cartoes[e] && !await existe(site, link(e))) { const g = await existe(raiz, `${LIXO}/${link(e)}`); if (g) await grava(site, link(e), await g.arrayBuffer()); }
    await emFila(mudou, async n => { await grava(site, 'textos/' + n, textos[n]); lido['textos/' + n] = textos[n]; });
    if (nova !== lido['obras.json']) { await grava(site, 'obras.json', nova); if (await le(site, 'obras.json') !== nova) throw Error('A lista não foi gravada por inteiro. A anterior está em ' + copia + '.'); lido['obras.json'] = nova; }
    await emFila(Object.keys(paginas), async f => { if (await tenta(site, f) !== paginas[f]) await grava(site, f, paginas[f]); });
    // 4. só agora sai o que ninguém mais cita
    await emFila(saem.imagens.flatMap(id => [`obras/mesa/${id}.webp`, `obras/grande/${id}.webp`]), f => apaga(site, f));
    await emFila(saem.textos, async n => { await apaga(site, 'textos/' + n); delete lido['textos/' + n]; });
    await emFila(saem.enderecos, async e => { await apagaPagina(e); await apaga(site, link(e)); });
    const doSite = tirados; await gravaLixo(lixo.itens);
    for (const [p, fica] of [['mesa', lixo.ids], ['grande', lixo.ids], ['compartilhar', [...links]]]) try { const c = await dir(raiz, [...LIXO.split('/'), p]), L = []; for await (const [n] of c.entries()) if (!fica.includes(n.replace(/\.\w+$/, ''))) L.push(n); for (const n of L) await c.removeEntry(n); } catch (e) { if (e.name !== 'NotFoundError') throw e; }
    // ficam as 40 cópias mais recentes
    try { const c = await dir(raiz, ['oficina', 'copias']), L = []; for await (const [n] of c.entries()) L.push(n); for (const n of L.sort().slice(0, -40)) await c.removeEntry(n, { recursive: true }); } catch {}
    console.table(feitos); return { copia, arquivos: feitos.filter(([f]) => !f.startsWith('oficina/')).length, tirados: doSite, segundos: (performance.now() - t0) / 1000 };
  }
  return { abre, guarda, lembrada, pode: () => 'showDirectoryPicker' in window };
})();
