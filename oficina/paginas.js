// O endereço de cada obra: uma página pequena, igual à da mesa, com título, descrição e imagem próprios para quem compartilha.
// Funções puras, para rodarem tanto no gera.mjs quanto na Oficina das obras (fatia 4).
export const limpa = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const apelido = titulo => titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// pastas que já existem no site (ou existirão) e não podem virar endereço de obra
export const RESERVADOS = ['obras', 'textos', 'fontes', 'compartilhar', 'oficina', 'novo', 'assets', 'games', 'texts', 'photos', 'illustrations', 'social', 'sobre'];
export const resumo = (t, max = 180) => { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…'; };
// molde: o index.html. site: endereço completo da pasta, com barra no fim
export function pagina(molde, site, o) {
  const L = limpa, url = `${site}${o.endereco}/`, img = `${site}compartilhar/${o.endereco}.jpg`, d = resumo(o.descricao);
  const cabeca = `<title>${L(o.titulo)} | stiuideo</title>
<link rel="canonical" href="${url}">${d ? `\n<meta name="description" content="${L(d)}">` : ''}
${cartaoDe({ titulo: o.titulo, url, img, d })}`;
  return molde.replace('<base href="./">', '<base href="../">').replace(/<!-- cabeca -->[\s\S]*<!-- \/cabeca -->/, () => cabeca)
    .replace('</main>', () => `</main>\n<noscript><h1>${L(o.titulo)}</h1>${d ? `<p>${L(d)}</p>` : ''}<img src="compartilhar/${o.endereco}.jpg" alt="${L(o.titulo)}" width="1200" height="630"></noscript>`);
}
export const cartaoDe = ({ titulo, url, img, d }) => [['og:site_name', 'stiuideo'], ['og:type', 'website'], ['og:title', titulo], ...(d ? [['og:description', d]] : []), ['og:url', url], ['og:image', img], ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', titulo]].map(([p, c]) => `<meta property="${p}" content="${limpa(c)}">`).join('\n') + '\n<meta name="twitter:card" content="summary_large_image">';

// 404: a mesa sem a folha procurada. O caminho é absoluto porque ela aparece em qualquer endereço errado
export const perdida = (molde, site) => molde.replace('<base href="./">', `<base href="${new URL(site).pathname}">`).replace('<html ', '<html data-perdida ')
  .replace(/<!-- cabeca -->[\s\S]*<!-- \/cabeca -->/, '<title>Só ficou o alfinete | stiuideo</title>').replace(/<meta name="robots"[^>]*>\n/, '').replace('<title>', '<meta name="robots" content="noindex">\n<title>')
  .replace('</main>', `</main>\n<noscript><h1>Só ficou o alfinete.</h1><p>A folha que você procura não está nesta mesa.</p><a href="${new URL(site).pathname}">ver a mesa</a></noscript>`);
// endereços do site antigo: levam à mesa já filtrada. /social/ saiu por decisão do autor
export const ANTIGOS = { games: 'jogos', texts: 'textos', photos: 'fotos', illustrations: 'artes' };
export const leva = (site, cat) => `<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>stiuideo</title>
<link rel="canonical" href="${site}">
<meta http-equiv="refresh" content="0; url=${new URL(site).pathname}#${cat}">
<script>location.replace('${new URL(site).pathname}#${cat}')</script>
<a href="${new URL(site).pathname}#${cat}">${cat}</a>
</html>
`;
// marca de versão: muda sozinha quando o arquivo muda, e o navegador busca o novo
export const versiona = (molde, marcas, dados) => Object.entries(marcas).reduce((h, [f, v]) => h.replace(new RegExp(`((?:src|href)="${f.replace('.', '\\.')})(?:\\?v=\\w*)?"`), `$1?v=${v}"`), molde).replace(/<html lang="pt-BR"(?: data-v="\w*")?>/, `<html lang="pt-BR" data-v="${dados}">`);
