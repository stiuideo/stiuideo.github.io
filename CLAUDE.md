# stiuideo.com: guia para o Claude

Site de artista do stiuideo (Brasil): jogos, textos, artes, fotos, quadrinhos e ferramentas numa só mesa. Site estático no GitHub Pages, servido da `main`, com domínio próprio pelo arquivo `CNAME`. **Nunca apague nem mude o `CNAME`.**

Este repositório é público: não escreva aqui nada pessoal, senha ou chave.

## Premissas do autor
- Leve, intuitivo, fácil de navegar. Poucas palavras, foco nas obras.
- Original e a cara dele. Não pode parecer site feito por IA: nada de fontes, paletas, espaçamentos, termos ou animações de praxe.
- Fácil de manter: adicionar, editar e tirar obras sem programar.
- Clima de bancada de trabalho que também é galeria: mesa de corte verde sobre madeira, obras alinhadas em *knolling*.

## Como trabalhamos
- O autor programa pouco e é leigo em Git: linguagem simples, em português, respostas curtas, trabalho grande em partes.
- **Fatias pequenas**: plano curto → construir → testes automáticos → link para ele testar → correções → próxima fatia. Não emende fatias sem a aprovação dele.
- Decisão visual nova: ofereça opções para ele testar e escolher, com recomendação. O que está em "Receitas" já foi decidido: não mude sem ele pedir.
- Peça permissão antes de mudança grande ou difícil de desfazer e **antes de qualquer envio à `main`**, que vai ao ar na hora.
- Commits pequenos, em português.

### Branches
- `main`: o que está no ar.
- `site-antigo`: cópia de segurança do site anterior. Não mexer.
- `novo-site`: o trabalho. O site novo mora na pasta `novo/`. Para o autor testar em stiuideo.com/novo, leva-se só essa pasta para a `main`, com o ok dele. Ela tem `noindex` e nenhum link apontando para ela até a troca.

## Fatias
- [x] **0. Preparo**: `site-antigo`, este guia e o protótipo aprovado em `novo/`.
- [x] **1. Mesa**: obras reais a partir de uma lista única, com imagens leves em arquivos (sem base64); filtros; coleções; claro e escuro; no ar em `/novo`.
- [x] **2a. Endereços**: um endereço próprio por obra e por coleção, com título, descrição e imagem ao compartilhar.
- [x] **2b. Obra aberta**: revisão de obra única, coleção (com descrição), texto, vitrine de jogo e ferramenta (trailer, prints), "conversa com" e lupa.
- [x] **3. Acabamento**: página 404, desvios dos endereços antigos (prontos, entram na troca), marca de versão nos arquivos, revisão das fitas e do celular.
- [x] **4a. Oficina: abrir e editar**: abre a pasta no Chrome, edita campos, textos, ordem, tamanho, capa e "conversa com", e guarda.
- [x] **4b. Adicionar**: obras novas, trocar imagem ou capa, prints, obra única que vira coleção (e volta), coleções de textos, ficha de cada folha.
- [x] **4c. Tirar**: tirar obras, folhas e prints, lixeira que dura entre uma sessão e outra, página, imagens e texto de quem saiu deixam o site.
- [x] **4d. Fechar o pacote**: a Oficina desenha a imagem do link de cada obra (`cartao.js`), com prévia na ficha.
- [ ] **5. Troca**: checklist manual do autor, o novo vai para a raiz, com volta fácil ao antigo. Rodar `gera.mjs` com `--antigos` (isso também refaz `compartilhar/mesa.jpg`, a imagem do link da home, que a Oficina não faz), tirar o `noindex` (menos da 404) e deixar `/social/` sumir.
- Depois: "Sobre Mim" (fotos, textos e um grafo navegável de referências; a porta é a máquina de escrever Hermes Baby laranja avermelhada) e o grafo das obras ligadas por "conversa com".

## Arquitetura das obras
- Categorias: jogos, textos, artes, fotos, quadrinhos, ferramentas. Todas aceitam obra única ou conjunto.
- Uma lista única de obras, na ordem da mesa. Só o título é obrigatório; ano, técnica, descrição, capa e "conversa com" são opcionais.
- **Regra base: o que não está preenchido não aparece.** Vale para cada coisa em si (descrição, status, link, trailer, categoria sem obra nos filtros, fita sem endereço), nunca para a obra: ela continua na mesa.
- Conjunto aparece como pilha com capa. Obra única abre pelo mesmo caminho da coleção. Quadrinhos em conjunto têm ordem de leitura.
- Jogos: só os que estão em fase avançada. A página é a vitrine, como na Steam: capa, descrição, imagens, trailer, status e link para Itch ou Steam. Status e link podem existir juntos. Não se joga no site.
- Diário de desenvolvimento, concept art e personagens são outras obras, ligadas por "conversa com".
- Ferramentas: mesmo molde dos jogos, com link para baixar. A primeira é o Palquinho (https://github.com/stiuideo/palquinho).
- "Conversa com" abre na própria mesa. Nova guia só para link externo.
- Voltar do navegador: fecha a lupa, depois a obra, e volta ao mesmo ponto da mesa.
- Clicar em "stiuideo" leva à home de qualquer lugar: fecha tudo, filtro em "todos", topo da página.

## Receitas (decididas pelo autor)
Os valores valem como estão em `novo/mesa.js`, `novo/fitas.js` e `novo/site.css`; aqui fica o resumo.

- **Grade**: tamanho 94, folga 28, alinhada às linhas da mesa. Ordem em `obras.json`.
- **Cores**, claro: mesa #dcb891, base #2f8265, linha #cfe6cf, papel #f6f2e8, tinta #1d2622, destaque #e4532d. Escuro: mesa #241a15, base #143b30, linha #6fae95, papel #1c2622, tinta #efe9dc, destaque #f0683f.
- **Letras**: marca em Cutive Mono 400, maiúsculas, 25,5px. Menus em Courier Prime 700, 17px. Títulos em Fraunces 700. Leitura em Courier Prime 400, 18px, entrelinha 1,6.
- **Matéria**: `MAT`. Obras com altura 7, espessura 5, quina cor de tinta, cantos levantados, giro 0,7; madeira maciça; cortes, desgaste e respingos de tinta. Sem contorno, fita ou marca de copo nas obras.
- **Categoria**: alfinete no canto superior direito. Jogos #4b7bec, textos #e4532d, artes #efb92f, fotos #d6336c no claro e #f0a3b5 no escuro, quadrinhos #9b5de5, ferramentas #cfd4d6.
- **Movimento "A mão"**: a folha é erguida, arrastada e pousada; ritmo, força e fila 100. Nada que balance ou trema: deu tontura no autor. Respeitar `prefers-reduced-motion`.
- **Pilha**: `PILHA`. Solta, 2 folhas, imagens atrás, sem contagem, espia ao passar o mouse, abre limpando a mesa, com cartão.
- **Filtros**: `FILTRO`. Fechado: só a pilha com a categoria atual, sem "todos" ao lado, sem "+6", sem contagem. Ao passar o mouse, a mesa de corte desce e as etiquetas se espalham sobre a madeira, próximas entre si mesmo em tela larga. Fica aberto até o mouse sair. Círculo a lápis na cor da categoria, fraquinho ao passar o mouse.
- **Obra aberta**: `OBRA`. Obra à direita, tamanho 105, informações em cartão, "conversa com" ao lado e bem perto das obras ligadas, prints em grade, status em carimbo, frase grifada.
- **Texto "Folha larga"**: `TEXTO`. Até 76 letras por linha, letra 18, entrelinha 160%, título 42, "conversa com" no fim.
- **Fitas** (redes): três fitas crepe na beirada direita, embaixo, sempre visíveis, só ícone até passar o mouse. Instagram https://www.instagram.com/stiuideo.art/ , YouTube https://www.youtube.com/@stiuideo.content , Apoia.se com coração: "Apoie meu trabalho" / "sua doação mantém um artista independente criando".
- **Celular**: `CEL`. Grade em ritmo misto (textos e obras deitadas ocupam a linha, as de pé vão em par), uma fita só que solta as três, filtros abertos em duas linhas. Lupa com pinça, toque duplo e arrastar.
- **Página 404**: "Só ficou o alfinete." / "A folha que você procura não está nesta mesa." Canto rasgado preso no alfinete, marca clara da folha na mesa, teclas "ver a mesa" e "uma ao acaso".
- **Respiro no topo**: 18px em cima, 14px embaixo.

## Protótipo em `novo/`
HTML, CSS e JavaScript puros, sem etapa de build e sem dependências. Rodar: `python3 -m http.server -d novo`.
- `mesa.js` (grade, filtros, coleções, obra aberta), `fitas.js`, `lupa.js`, `texturas.js`, `site.css`, `fontes.css` com os arquivos em `fontes/`.
- `obras.json`: a lista única, uma obra por linha, na ordem da mesa. Coleção é um item com `obras` dentro.
  - Todas: `id`, `endereco`, `tipo`, `titulo`, `tam` (colunas na mesa), `conversa` (ids), `original` (caminho no repositório). Opcionais: `data`, `tecnica`, `descricao`, `status`, `link` (`texto`, `url`), `lingua`.
  - Vitrine (jogo ou ferramenta): `trailer` (endereço do YouTube ou de um arquivo de vídeo; só carrega no clique), `trailer_capa` (sem ela, usa a capa da obra) e `prints`, cada um com `id`, `proporcao`, `cor` e `titulo` opcional, com imagens em `obras/mesa` e `obras/grande` como as outras. Convenção do id: `ID-1`, `ID-2`.
  - Com imagem: `proporcao` (largura ÷ altura) e `cor` (média, aparece enquanto a imagem carrega).
  - `data`, em qualquer obra: `1998-12-22`, `1998-12` ou `1998`. O site mostra `22 dez 1998`, `dez 1998` ou `1998`; na Oficina, digita-se `22/12/1998`, `12/1998` ou `1998`.
  - Texto: `arquivo` (em `textos/`), `grifo`, `trecho_de` (palavras em que o trecho da mesa começa).
  - Coleção: `capa` (id); também aceita `data`, `tecnica`, `descricao`, `lingua` e `conversa`. O "conversa com" dela junta o que as folhas citam fora dela (até três).
  - Quadrinho em conjunto: a ordem de `obras` é a ordem de leitura; o cartão ganha a tecla "ler".
  - Coleção de textos: cada folha tem `titulo`, `arquivo`, `data`, `grifo`, `trecho_de` e `lingua`. Clicar abre o texto inteiro, com o endereço da coleção; voltar leva à coleção.
  - `versao`: sobe quando a imagem é trocada com o mesmo `id`; o site pede a imagem com `?v=`, para não mostrar a antiga.
  - Folha sem `titulo` se chama "Coleção, número".
- Os `id` sorteiam a leve inclinação de cada folha e o monte das pilhas: mudar um `id` muda o arranjo aprovado.
- Imagens em `obras/mesa/ID.webp` (lado maior 1100, qualidade 80) e `obras/grande/ID.webp` (2000, 84), em sRGB. A grande só carrega ao abrir a obra ou a lupa.

## Endereços e compartilhamento
- `stiuideo.com/endereco/`, sem a categoria. O campo `endereco` nasce do título e **não muda depois**, para não quebrar links. Folha de coleção não tem endereço próprio.
- Cada endereço é uma pasta com um `index.html` gerado: cópia de `novo/index.html` com `<base href="../">` e a cabeça própria. **Não editar à mão.**
- Mexeu em `obras.json`, nos textos ou em `novo/index.html`: rodar `node oficina/gera.mjs` da raiz (`--paginas` pula as imagens). Ele recusa endereço repetido ou com nome de pasta do site.
- `oficina/` não precisa ir para o ar. `cartao.js` desenha a imagem dos links: obra inteira sobre a mesa de corte, escolha do autor.
- Na troca (fatia 5), mudar `PASTA` e `SITE` em `oficina/gera.mjs` e os endereços da cabeça de `index.html`, e gerar de novo.
- `404.html` também é gerado, com caminho absoluto: o GitHub Pages só o usa quando está na raiz, então até a troca ele é visto em `/novo/404.html`.
- `/#jogos`, `/#fotos` etc. abrem a mesa filtrada. Endereços antigos: `/games/`, `/texts/`, `/photos/` e `/illustrations/` levam a esses filtros (`ANTIGOS` em `paginas.js`). `/social/` não tem desvio, por decisão do autor.
- **Marca de versão**: o `gera.mjs` põe `?v=...` nos `.js` e `.css`, para o navegador não misturar versão velha com nova. A lista e os textos não têm marca: são pedidos com `no-cache`. Assim, editar uma obra só muda a lista e a página dela (cada gravação do Chrome no Windows custa mais de um segundo). Mexeu em `.js` ou `.css`: rodar o gerador antes do commit. As imagens usam o campo `versao` da obra.
- No `mesa.js`, caminhos usam `RAIZ`, porque o endereço da página muda quando uma obra abre.

## Oficina das obras (`oficina/`)
- O autor abre `oficina/index.html` com dois cliques, no Chrome (o navegador dele do dia a dia, o Zen, não grava em pastas). Endereço `file://`: nada de `import`, `fetch` ou módulos; só scripts comuns.
- `pasta.js` abre, lê e guarda; `ponte.js` monta o site da pasta num quadro (`srcdoc`) e liga cliques e arrastos; `oficina.js` é a ficha, o desfazer e o guardar; `paginas.js` é o mesmo gerador usado por `gera.mjs`.
- `mesa.js` só muda de comportamento se existir `window.OFICINA_DADOS`; o que a Oficina usa por dentro sai por `entra`.
- Guardar: recusa se os arquivos mudaram por fora, faz cópia em `oficina/copias/` (fora do Git, as 40 últimas), grava imagens, textos, lista e páginas, nessa ordem e só o que mudou. Endereço, nome do arquivo de texto e `lingua` nascem ao guardar.
- Imagens novas vivem na memória em dois tamanhos (`FONTE`, em `oficina.js`); `segura(id)` copia a da pasta para a memória antes de trocá-la, para o desfazer funcionar depois de guardar.
- Os `id` nascem do nome do arquivo (`livre`), sem repetir nem usar nomes que o Windows recusa. Coleção que nasce de obra única ganha `-col`.
- Imagem do link: refeita ao guardar só quando muda o que aparece nela (`retrato`, em `oficina.js`) ou quando falta em `compartilhar/`. Se falhar, o resto é guardado e ela é tentada de novo depois.
- **Lixeira**: `oficina/lixeira/` (fora do Git): `lixeira.json` com as fichas, os textos e o lugar de cada item, e as imagens ao lado. Ordem ao guardar: a lixeira recebe, o site muda, e só então os arquivos saem; o que volta só deixa a lixeira no fim. Uma queda no meio não perde nada: manter assim. Endereço de obra na lixeira fica reservado. Esvaziar vale ao guardar, e aí não há desfazer.
- Sem "versões anteriores": o autor usa o Git para isso. Arquivos do Windows podem vir com CRLF: comparar sempre com `\n`.

## Conteúdo
- O autor só vai atualizar o conteúdo no fim, com a Oficina das obras pronta. Até lá, não trocar nada; os cinco jogos ficam.
- Os provisórios saíram (Lorem ipsum, descrição de exemplo, prints, trailers e links falsos, página de exemplo dos quadrinhos). Não inventar outros.
- Alguns dos `conversa` foram sugeridos pelo Claude: o autor confirma.
- Apoia.se: preencher `PAGINA_DE_APOIO` em `fitas.js` quando a campanha existir; vazio, a fita não aparece.

## Qualidade
- Testar com Playwright em 1400, 390, 360 e 320 px, claro e escuro, movimento reduzido, sem erro no console e sem rolagem lateral.
- Teclado funciona em tudo; alvos de toque com pelo menos 44px.
- Imagens leves (WebP) e carregadas conforme aparecem. O site antigo pesa 25 MB.
- Sem framework e sem dependência nova sem motivo forte.
