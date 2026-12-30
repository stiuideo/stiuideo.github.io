// O endereço de cada obra: uma página pequena, igual à da mesa, com título, descrição e imagem próprios para quem compartilha.
// Funções puras, usadas pelo gera.mjs e pela Oficina. É um script comum, sem import, porque o Chrome não carrega módulos de uma página aberta do disco.
{
const limpa = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const apelido = titulo => titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// pastas que já existem no site (ou existirão) e não podem virar endereço de obra
const RESERVADOS = ['obras', 'textos', 'fontes', 'compartilhar', 'oficina', 'novo', 'assets', 'games', 'texts', 'photos', 'illustrations', 'social', 'sobre'];
const resumo = (t, max = 180) => { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…'; };
// molde: o index.html. site: endereço completo da pasta, com barra no fim
function pagina(molde, site, o) {
  const L = limpa, url = `${site}${o.endereco}/`, img = `${site}compartilhar/${o.endereco}.jpg`, d = resumo(o.descricao);
  const cabeca = `<title>${L(o.titulo)} | stiuideo</title>
<link rel="canonical" href="${url}">${d ? `\n<meta name="description" content="${L(d)}">` : ''}
${cartaoDe({ titulo: o.titulo, url, img, d })}`;
  return molde.replace('<base href="./">', '<base href="../">').replace(/<!-- cabeca -->[\s\S]*<!-- \/cabeca -->/, () => cabeca)
    .replace('</main>', () => `</main>\n<noscript><h1>${L(o.titulo)}</h1>${d ? `<p>${L(d)}</p>` : ''}<img src="compartilhar/${o.endereco}.jpg" alt="${L(o.titulo)}" width="1200" height="630"></noscript>`);
}
const cartaoDe = ({ titulo, url, img, d }) => [['og:site_name', 'stiuideo'], ['og:type', 'website'], ['og:title', titulo], ...(d ? [['og:description', d]] : []), ['og:url', url], ['og:image', img], ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', titulo]].map(([p, c]) => `<meta property="${p}" content="${limpa(c)}">`).join('\n') + '\n<meta name="twitter:card" content="summary_large_image">';

// 404: a mesa sem a folha procurada. O caminho é absoluto porque ela aparece em qualquer endereço errado
const perdida = (molde, site) => molde.replace('<base href="./">', `<base href="${new URL(site).pathname}">`).replace('<html ', '<html data-perdida ')
  .replace(/<!-- cabeca -->[\s\S]*<!-- \/cabeca -->/, '<title>Só ficou o alfinete | stiuideo</title>').replace(/<meta name="robots"[^>]*>\n/, '').replace('<title>', '<meta name="robots" content="noindex">\n<title>')
  .replace('</main>', `</main>\n<noscript><h1>Só ficou o alfinete.</h1><p>A folha que você procura não está nesta mesa.</p><a href="${new URL(site).pathname}">ver a mesa</a></noscript>`);
// endereços do site antigo: levam à mesa já filtrada. /social/ saiu por decisão do autor
const ANTIGOS = { games: 'jogos', texts: 'textos', photos: 'fotos', illustrations: 'artes' };
const leva = (site, cat) => `<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>stiuideo</title>
<link rel="canonical" href="${site}">
<meta http-equiv="refresh" content="0; url=${new URL(site).pathname}#${cat}">
<script>location.replace('${new URL(site).pathname}#${cat}')</script>
<a href="${new URL(site).pathname}#${cat}">${cat}</a>
</html>
`;
// marca de versão do código: só muda quando um .js ou .css muda. A lista e os textos não têm marca, para que editar uma obra só mexa na página dela
const versiona = (molde, marcas) => Object.entries(marcas).reduce((h, [f, v]) => h.replace(new RegExp(`((?:src|href)="${f.replace('.', '\\.')})(?:\\?v=\\w*)?"`), `$1?v=${v}"`), molde);
// o jeito de escrever obras.json: uma obra por linha, e as folhas de coleção uma por linha dentro dela
const linha = v => Array.isArray(v) ? '[' + v.map(linha).join(', ') + ']' : v && typeof v === 'object' ? '{' + Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => JSON.stringify(k) + ': ' + linha(x)).join(', ') + '}' : JSON.stringify(v);
const escreve = lista => '[\n  ' + lista.map(o => { if (!o.obras) return linha(o); const { obras, ...c } = o; return linha(c).slice(0, -1) + ', "obras": [\n    ' + obras.map(linha).join(',\n    ') + '\n  ]}'; }).join(',\n  ') + '\n]\n';
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 8);
const comeco = (md, de) => { const x = md.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^(#|-{3,}|\*{3,})/.test(l)).map(l => l.replace(/^(?:[-*]|\d+\.)\s+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '')).join(' '); return x.slice(Math.max(0, de ? x.indexOf(de) : 0)); };
const CODIGO = ['site.css', 'fontes.css', 'mesa.js', 'lupa.js', 'fitas.js', 'texturas.js'];
// coleção de textos é apresentada pelo texto da capa
const fichas = (lista, textos) => lista.map(o => { if (o.tipo !== 'texto') return { ...o, trecho: '' }; const c = o.obras ? o.obras.find(f => f.id === o.capa) || o.obras[0] : o; return { ...o, grifo: c.grifo, trecho: comeco(textos[c.arquivo] || '', c.trecho_de) }; }).map(o => ({ ...o, descricao: o.descricao || o.trecho }));
// tudo o que é gerado a partir da lista: { caminho: conteúdo }. codigo e textos: { arquivo: conteúdo }, com quebras de linha \n
async function monta({ lista, molde, codigo, textos, site }) {
  const vistos = new Set(); for (const o of lista) { if (!o.endereco) throw Error(`${o.id}: falta endereco (sugestão: ${apelido(o.titulo)})`); if (o.endereco !== apelido(o.endereco) || RESERVADOS.includes(o.endereco) || vistos.has(o.endereco)) throw Error(`${o.id}: endereço inválido ou repetido, ${o.endereco}`); vistos.add(o.endereco); }
  const marcas = {}; for (const f of CODIGO) marcas[f] = await sha(codigo[f]); const m = versiona(molde, marcas);
  return { 'index.html': m, '404.html': perdida(m, site), ...Object.fromEntries(fichas(lista, textos).map(o => [o.endereco + '/index.html', pagina(m, site, o)])) };
}
globalThis.Paginas = { apelido, RESERVADOS, ANTIGOS, CODIGO, leva, escreve, fichas, monta };
}
