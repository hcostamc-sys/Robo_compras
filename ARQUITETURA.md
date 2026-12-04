# Robô de Compras: arquitetura e regras (conhecimento estável)

Consolidado dos handoffs 1.5.1 a 1.9.1 (28 a 30/11/2026). Histórico de versões: CHANGELOG.md. Estado atual e pendências: HANDOFF.md. O que está marcado [não confirmado] depende de teste real no celular.

## 1. Visão geral
- Userscript do Violentmonkey no Firefox do celular. Busca um produto em várias lojas, abre os melhores anúncios, calcula o preço por unidade de medida e ranqueia por custo-benefício.
- Começa em `https://example.com/`, onde o script desenha o formulário. Termina em `https://example.com/#robo-fim`: ranking na tela e downloads.
- Arquivos gerados: `robo_planilha_<data>.xlsx` (baixada primeiro, só para abrir no celular), `robo_planilha_<data>.csv` (700 ms depois; é o que serve para análise), `robo_resumo_<data>.txt` e `robo_diagnostico_<data>.json` (quando há falha, recusa, vigia, pulo ou troca de endereço).
- O usuário manda o resumo (e o CSV e o diagnóstico) ao Claude, que lê as descrições dos 10 primeiros e aponta o nº 1 com justificativa.

## 2. Estrutura do script
- Duas partes: NÚCLEO (funções puras, entre os comentários `NÚCLEO-INÍCIO` e `NÚCLEO-FIM`, testáveis em Node) e a parte do navegador. Rodando sem `window`, o script exporta as funções do NÚCLEO com `module.exports` (a lista completa está no fim do arquivo).
- Estado salvo com `GM_setValue`: `robo_compras_v1` (varredura em andamento), `robo_compras_cfg` (configuração do formulário), `robo_compras_ficha` (ficha do pedido e último pedido gerado, 1.13.0), `robo_compras_ritmo_shopee` (cota da Shopee).
- Constantes de ajuste no topo: `CONF_K = 10`, `CONF_PENAL_MAX = 0.15`, `VENDAS_POR_AVAL = 10`, `LIMITE_DESAFIO`, `ESPERA_CARREGAR` (20 s), `VIGIA_INATIVO` (90 s), `VIGIA_TOTAL` (15 min), `LIMITE_PEDIDO` (30 s).

## 3. Fluxo de uma varredura
1. **Formulário** (`telaInicial`): valida o CEP (8 números), salva a configuração e monta a fila de tarefas. Padrões: Shopee 4 páginas e abrir 15; ML 5 páginas e abrir 20 (limites 6, 8, 40, 40). Quadro "Outras lojas (antes da Shopee)": liga ou desliga cada loja; Magalu e Amazon têm "Páginas" (padrão 2, máx. 5) e "Abrir" (padrão 10, máx. 30); o Google lê 1 página. Configuração antiga sem esses campos usa os padrões.
2. **Lojas antes da Shopee**, em segundo plano a partir de example.com, nesta ordem: Mercado Livre → Magazine Luiza → Amazon → Google Shopping. Se uma loja recusa ou a página precisa de JavaScript, o **plano B** abre a página na tela, sempre antes da Shopee (`posicaoAntesDaShopee`, que reconhece as tarefas `ml_*`, `magalu_*`, `amazon_*` e `google_*`).
3. **Shopee por último**, na tela.
4. **Seleção** (`selecionar`): escolhe os anúncios da Shopee a abrir, limitado pela cota da hora.
5. **Resultado** (`telaFinal`): junta os abertos e os não abertos de preço único da Shopee, calcula ranking, "possíveis joias" e "eliminados só pelo termo obrigatório", e gera os arquivos.
- Parar: o botão salva o estado em memória (`estadoAtual`); o lote da Shopee salva depois de cada pedido. `executar` pula tarefa já feita e `guardarVisitado` substitui em vez de duplicar.

## 4. Lojas

### Mercado Livre
- Segundo plano: `GM_xmlhttpRequest` nas páginas da busca. `lerBuscaMLdaPagina` lê o JSON "polycard", depois os cartões do HTML, depois os links. `escolherParaAbrir` escolhe quem abrir; `lerMLemSegundoPlano` lê 4 anúncios por vez. Preço, frete, nota e vendidos vêm do estado JSON da página (`lerEstadoML`). Falhou: plano B na tela.
- Escolha de quem abrir: 60% das vagas pela pré-pontuação; 40% para os mais bem avaliados e mais vendidos que ficaram de fora, pela conta `(nota ajustada − 3) × log10(2 + vendidos)`. Vale para todas as lojas.
- O frete do ML entra no total. Muitos anúncios vêm com frete R$ 0 e a marca "pode ser frete grátis de 1ª compra" (ver seção 6, item "Frete de 1ª compra").
- Preço antes do desconto: `original_price` do estado da página, só quando o preço junto bate com o preço lido. Lê só a variação que a página abre.
- Link de propaganda (`click1…/mclics/…`) vira `https://produto.mercadolivre.com.br/MLB-<nº>` pelo `item_id`.
- Ficha técnica: tabelas de "Características" (`.ui-vpp-highlighted-specs`, `.ui-vpp-striped-specs`, `.ui-pdp-specs`…).

### Shopee
- `tarefaShopeeBusca` abre a busca e captura a resposta de `/api/v4/search/search_items` com um gancho em `fetch` e `XMLHttpRequest` (`instalarGancho`, só no modo `page`). As outras páginas repetem o pedido com `newest`, `page` e `limit` trocados (tenta 60 por pedido; se a Shopee recusar, volta ao tamanho da página).
- `tarefaShopeeProduto` abre o primeiro anúncio na tela e captura `/api/v4/pdp/get`; os outros são lidos em lote repetindo o pedido com `item_id` e `shop_id` trocados, um por vez, com pausa.
- Preço antes do desconto e estoque: `price_before_discount` e `stock` (ou `normal_stock`) de cada modelo do `pdp/get`. O estoque só aparece quando é maior que 0.
- Anúncios não abertos de preço único entram sem descrição (`naoAbertosShopee`; `precoUnico` depende de `price_min`, `price_max` ou `tier_variations`; `amostraFormato` guarda amostra no diagnóstico quando o formato é outro). Termos da descrição não são conferidos neles.
- O frete da Shopee não é lido (entra 0), porque o usuário o considera irrelevante. Ficha técnica: `attributes` do `pdp/get`.
- **Ritmo** (contra o bloqueio antirrobô), cota por hora em `robo_compras_ritmo_shopee`: começa em 30 pedidos e pausa de 3 s; fica entre 10 e 150 pedidos e entre 1,5 e 8 s. Recusa (HTTP 403/429 ou erro 90309999): para de pedir à Shopee, cota × 0,6, pausa × 1,5 e descanso de 1 hora. Varredura sem recusa que usou 60% ou mais da cota: cota × 1,2 e pausa × 0,9. Página aberta na tela custa 2 da cota; pedido em lote custa 1. Teto de 80 pedidos em lote por varredura.

### Magazine Luiza
- Busca: `magazineluiza.com.br/busca/<termo>/` e `?page=N`. Leitura, nesta ordem: (1) JSON `__NEXT_DATA__`, procurando qualquer objeto com título, preço e link ou id; (2) JSON-LD `ItemList`; (3) texto dos cartões ("4.8 (26)", "R$ 8,61 no Pix", "Ou R$ 9,90 em 1x", "42% OFF").
- Preço: o menor (Pix, `bestPrice`); o do cartão vai para "Obs.". Preço "de" = `fullPrice` ou `originalPrice`. Chave: id do `/p/<id>/` + vendedor (`seller_id`).
- Anúncio: JSON-LD `Product` e `__NEXT_DATA__`. Ficha: `factsheet` do `__NEXT_DATA__`, `additionalProperty` do JSON-LD e, na tela, a ficha montada na página.
- Frete: **não é lido** (a Magalu calcula na página). Entra 0 com ⚠ "frete não lido (a Magalu calcula pelo CEP)"; se o cartão ou o JSON diz "frete grátis", entra como grátis. Vendidos: vazio (todos ficam com 0 nesse item, que pesa 10%).
- Antirrobô (Akamai): recusa = HTTP 403/429/503 ou página "Access Denied" sem dados; depois da 1ª recusa o robô não insiste em segundo plano. **Desafio** (`ehDesafioAkamai`): HTTP 200 sem dados, com `#sec-if-cpt-container`, botão "behavioral" e "Powered and protected by Akamai". Em segundo plano vira recusa "desafio antirrobô (Akamai) da Magazine Luiza". Na tela, a faixa avisa e o robô espera até 2 min (`LIMITE_DESAFIO`, contados entre recargas); se o desafio sumir, segue; se não liberar, pula o resto da Magalu e vai para a Amazon.
- 3 pedidos ao mesmo tempo, com pausa sorteada de 0,3 a 0,9 s.

### Amazon (amazon.com.br)
- Busca: `/s?k=<termo>&page=N`. Cartões `[data-component-type="s-search-result"]` com `data-asin`: título (h2 ou `aria-label`), preço (`.a-offscreen` ou inteiro + centavos), preço "de", nota, avaliações, "compras no mês passado", patrocinado. Link `/dp/<ASIN>`; repetido (patrocinado + normal) vira um só pelo ASIN.
- Anúncio: `#productTitle`/`#title`, preço (vários seletores, inclusive o de celular), `#acrPopover`, `#acrCustomerReviewText`, `#feature-bullets` + `#productDescription` (e `#aplus`), `#availability`, variação aberta por `dimensionValuesDisplayData` (o preço das outras variações não vem na página).
- Frete: `data-csa-c-delivery-price` ("GRÁTIS" ou "R$ 9,90") ou texto do bloco de entrega. "Grátis em pedidos acima de R$ 99" com produto mais barato vira "frete não lido (grátis só acima de R$ 99,00)". Menção a Prime vira "pode ser grátis só para Prime". O CEP vem do endereço da Amazon no Firefox (`#glow-ingress-line2`); se for outro, aviso no topo.
- Vendidos: só "compras no mês passado" (mínimo), que vai para "Obs.".
- Antirrobô: captcha (`validateCaptcha`, "Digite os caracteres") ou HTTP 503/403/429. Plano B na tela: o usuário resolve o captcha e toca em Continuar. 2 pedidos ao mesmo tempo, pausa sorteada de 0,8 a 2 s.
- Ficha: "Detalhes técnicos", "Informações do produto", visão geral e "Detalhes do produto" (`#productDetails_techSpec_section_1`, `#detailBullets_feature_div`, `#productOverview_feature_div`, `#prodDetails`, `#tech`…).

### Google Shopping
- URL: `google.com/search?q=<termo>&udm=28&hl=pt-BR&gl=br`. O HTML simples vem sem os cartões: tenta em segundo plano e, sem cartões, abre na tela e espera a vitrine montar (até 25 s, rola uma vez). Lê 1 página.
- Cartões `div[data-cid]` (e `data-docid`, `data-gid`); título pelo atributo `title`; preço pelo `aria-label` ou texto; loja pela classe `.WJMUdc` ou pela linha depois do preço. Sem esses atributos, um plano B acha os blocos pelo texto. **As classes do Google mudam: é a parte mais frágil.**
- Não há link da loja: o link do robô é uma busca no Google Shopping pelo título. A nota é do produto (várias lojas), então **não** vale como nota do vendedor. Não tem ficha técnica.
- Deduplicação: tira ofertas de lojas já varridas direto (só as que trouxeram resultado), repetidas (mesmo título e preço de um anúncio direto) e as que não têm as palavras da busca ou têm termo que elimina.
- Aparece só em "Possíveis joias" (nunca no ranking principal), quando entraria no top 10 ou custa menos por unidade que o nº 1 (`joiasGoogleBaratas`). Aviso no topo diz quantas foram lidas e descartadas.

## 5. Travamentos, vigia e rastro (1.8.1)
- A faixa azul do robô aparece desde o começo do carregamento das páginas das lojas, com "Pular esta etapa", "Pular a <loja> inteira" (quando há mais etapas da mesma loja) e "Parar". A cada 1,5 s o robô confere se a faixa ainda está na página e visível; se foi apagada ou coberta, põe de volta.
- A etapa começa no máximo 20 s (`ESPERA_CARREGAR`) depois de a página abrir, mesmo sem terminar de carregar.
- `comVigia`: etapa com 90 s sem sinal de vida (`VIGIA_INATIVO`) ou acima de 15 min (`VIGIA_TOTAL`, fora da Shopee) é anotada como "travou", guarda o que já leu e segue. Vale também para as fases em segundo plano. Se o Firefox segurar os relógios (tela apagada), a volta atrasada não conta como travamento.
- Cada pedido em segundo plano tem limite próprio de 30 s (`pedirGM`, `LIMITE_PEDIDO`). Página que recarrega sozinha mais de 5 vezes na mesma etapa (`t.cargas`) é pulada.
- Botão Voltar: a página que volta do cache é recarregada; em example.com, com varredura no meio, aparece "Varredura em andamento: etapa X de Y", com Tentar de novo, Pular esta etapa, Pular a <loja> inteira e Parar. Loja que leva para outro endereço (até 2 min depois de o robô abrir a página) também gera faixa com opções.
- `@match`: `https://*.magazineluiza.com.br/*`, `https://*.amazon.com.br/*` e `https://consent.google.com/*`, além do que já havia.
- **Rastro** no diagnóstico: as últimas 40 entradas (hora, etapa, evento, página, estado do carregamento).

## 6. Ranking (`calcularRanking`)
- Cada variação vira uma oferta. Sai se não tem preço, está sem estoque, falta termo obrigatório, tem termo que elimina, ou é só o acessório (ver seção 8). No ranking entra só a melhor variação de cada anúncio.
- **Grupos por medida:** R$ por 100 ml, R$ por kg, R$ por metro, R$ por unidade. Se menos de 30% das ofertas têm medida, tudo vira "R$ por item". O **grupo principal** é o que tem mais anúncios diferentes.
- **Pontos dentro do grupo:** 60% preço, 30% nota ajustada, 10% vendidos (escala logarítmica). Preço: menor preço por unidade do grupo ÷ preço por unidade da oferta. Nota ajustada (bayesiana): `(n × nota + 20 × C) / (n + 20)`, com C = média das notas da busca e 20 avaliações fictícias; de 3 a 5 vira 0 a 1.
- **Fator de confiança** (multiplica os pontos): `fator = 1 − 0,15 × (1 − provas / (provas + 10))`. Provas = nº de avaliações; sem avaliações, cada 10 vendidos contam como 1. Satura de propósito, para não cair no viés de popularidade. Cartão mostra "confiança 0,99".
- **Preço suspeito:** com 8 anúncios ou mais no grupo, calcula o melhor preço por unidade de cada anúncio e aplica o z modificado de Iglewicz e Hoaglin sobre o log do preço: `z = 0,6745 × (ln(x) − mediana) / MAD`. Com z < −3,5 o preço é suspeito. A referência passa a ser o menor preço não suspeito; o suspeito fica com nota de preço 1, continua no ranking com ⚠ ("confira a medida, o kit e se não é anúncio-isca"). A escolha de quem abrir usa a mesma referência.
- **Repetidos:** no ranking, ignora ofertas com a mesma loja, título, variação, total e nº de avaliações (o mesmo produto com preço diferente aparece duas vezes, de propósito). Na escolha de quem abrir, o anúncio repetido (loja, título, preço e avaliações iguais) ocupa uma vaga só. "Gêmeo" (mesmo anúncio com outro link) pulado leva junto as outras variações.
- **Frete de 1ª compra do ML:** o ranking principal não muda. Para cada anúncio do ML com frete R$ 0 e a marca de 1ª compra, o robô refaz o ranking cobrando um frete estimado (mediana dos fretes cobrados pelos outros anúncios do ML na mesma varredura, só com pelo menos 2 fretes). Se o nº 1 mudar nesse cenário, aparece aviso no topo e a linha "ATENÇÃO, frete do ML" no resumo. A estimativa ignora peso e tamanho: serve só para dizer se o nº 1 é frágil.
- **Possíveis joias** (`joiasPossiveis`) e **Eliminados só pelo termo obrigatório** (`quasePassaram`: refaz o ranking sem os termos obrigatórios e lista quem entraria no top 10 do grupo principal).

## 7. Termos (formulário, quadro "Termos")
- Quatro campos: **Obrigatórios no título** (título ou nome da variação tem todos; quem não tem nem é aberto; não volta pelo "mesmo produto"); **Eliminam no título**; **Obrigatórios na descrição ou ficha técnica** (vale também se estiver no título; tem o resgate "mesmo produto"); **Eliminam na descrição ou ficha técnica** (sai se aparecer na descrição, na ficha ou no título). Os dois campos "eliminam" também filtram os títulos da busca antes de abrir.
- Configuração antiga (um campo de obrigatórios e um de eliminam) vai para os campos da descrição, com o mesmo efeito de antes.
- **Como casa:** obrigatórios começam no início de uma palavra ("lubrificante" acha "lubrificantes"; "24v" não acha "124v"). Eliminam valem para a palavra inteira, com plural ("pro" não elimina "produto"; "rgb" não elimina "rgbw"). Com `*` no fim, vale qualquer palavra que comece assim (`rgb*` elimina rgb e rgbw).
- **Comparador de formatos (1.11.0, `contemTermo`, `reDoTermo`, `normTexto`):** o termo é dividido em pedaços de letras e de números; entre eles o anúncio pode ter nada, espaço, hífen, barra, aspas, parênteses, dois-pontos ou ponto sem espaço depois ("SCY903-02" = "SCY903/02" = "SCY 903 02" = "scy90302"; "Classe A" = `Classe "A"` = "Classe-A"). Vírgula ou ponto entre números no termo é decimal ("1,5m" = "1.5 m", não acha "15m"). Termo que começa com número exige separador entre os números ("1/2 pol" não acha "12 pol").
  - Fim: obrigatório que termina em número não pode ser seguido de número ("SCY903-02" não acha "SCY903-021"); que termina em uma letra só não pode ser seguido de letra ou número ("5m" não acha "5mm"; "Classe A" não acha "Classe Alta"). Número não começa depois de "1." , "1," ou "1/" ("5m" não acha "1.5m").
  - Unidade por extenso depois de número vira a curta (metros/mts → m, litros → l, quilos → kg, gramas/gr → g, volts → v, watts → w, amperes → a, polegadas → pol…); "12vdc" vira "12v dc".
  - Lista de números com unidade no fim ("5/8/10 m", "5|8|10m", "5, 8, 10 metros", "5,8,10m", "5 e 10 m", "127/220v") também é lida como cada número com a unidade. "1,5m" é decimal; "1/2 pol" é fração.
  - Resgate "mesmo produto": código com barra, hífen ou ponto fica inteiro na assinatura ("SCY903/01" ≠ "SCY903/02").
  - Não faz: equivalências que mudam de nome (127V ≈ 110V ≈ Bivolt), parte 2.2.
- **Resgate "mesmo produto":** quem só falta o termo obrigatório da descrição (e não tem termo que elimina) volta ao ranking se for o mesmo produto de um anúncio que passou. Mesmo produto: tirando do título as palavras da busca, números, medidas, quantidades e palavras genéricas, todas as palavras de um estão no outro; sobra um código de modelo (letra + número, como "mp10") ou pelo menos 2 palavras de 4 letras; e o tamanho por unidade é o mesmo (até 2% de diferença). Entra marcado com ⚠.
- Anúncio não aberto ou com descrição e ficha vazias: os termos da descrição não são conferidos; fica com ⚠ "descrição não lida…" e há aviso no topo com a contagem no top 10.
- Motivos na planilha: `tem "neon" no título`, `tem "usb" (na descrição/ficha)`, `falta no título: rgb`, `falta: 12v`.

## 7a. Produto buscado (1.10.0, `montarAssunto`, `ehDoAssunto`, `filtrarAssunto`)
- Cabeça do título = o que vem antes de "para", "pra", "p/", "compatível", "serve". Na busca, as palavras depois do "para" ("Suporte para TV") valem no título inteiro.
- Nome do produto: a 1ª palavra da busca e as que abrem pelo menos 2 títulos da busca e (metade sem a 1ª palavra, ou 30% dos títulos em que aparecem com pelo menos 1 sem a 1ª palavra).
- Com código de modelo na busca (letra + número, 4+ caracteres, aceita "DCB 205"/"DCB-205"): entra quem tem o código na cabeça ou todas as palavras e medidas da busca. Sem código: nome na cabeça e as outras palavras, faltando no máximo 1 quando são 3 ou mais; título que abre com o nome ganha +1 de folga, a não ser que a palavra que falta esteja depois do "para".
- Quem sai não vai para "Eliminados" (`res.foraAssunto` por loja; Google em `descartes.assunto`). Loja em que todos sairiam fica sem a regra (`res.assuntoIgnorado`, aviso no topo).
- Limitação: refil ou peça que repete as palavras da busca sem "para" ("Refil Filtro Purificador Água…") ainda passa; use "Eliminam no título" ou a parte 4.1.

## 7b. Ficha do pedido (1.13.0, parte F1.1; ponte manual com o app do Gemini)
- **Formulário:** quadro "Ficha do pedido (Gemini, opcional)", fechado por padrão (abre sozinho se já houver pedido ou ficha guardados). 1) "Gerar o pedido" (`textoPedidoFicha`): só a busca e os quatro campos de termos, sem CEP nem dado do usuário; botões "Copiar" (área de transferência, com recurso antigo `execCommand`) e "Enviar ao app" (`navigator.share`, só aparece se o navegador tiver). Ao gerar, a busca e os termos também vão para `robo_compras_cfg`, para voltarem se o Firefox recarregar a página. 2) Campo para colar a resposta e "Conferir" (`validarFicha`). 3) Ficha em campos (`fichaParaCampos`), corrigível, e "Guardar a ficha" (`fichaDeCampos`, que confere de novo). "Apagar a ficha guardada".
- **Formato** (`validarFicha` devolve `{ ok, ficha, erros, avisos }`): `busca` (a do formulário), `produto`, `unidade_natural` (`unidade`, `volume`, `massa` ou `comprimento`, os grupos de `DIM_INFO`; aceita sinônimos como "peso", "metros", "ml"), `outros_nomes`, `acessorios`, `linha_modelo` (listas), `equivalencias` (lista de grupos com 2 ou mais termos), `preco_min`/`preco_max` (R$ de 1 unidade; aceita "R$ 1.200,00"; trocados se vierem invertidos), `busca_por_loja` (`ml`, `shopee`, `magalu`, `amazon`, `google`; aceita nomes por extenso), `observacoes`.
- **Conferência:** `extrairJSON` acha o JSON com cercas de código, texto em volta, vírgula sobrando e aspas curvas (serve também para a F2.1). Recusa: resposta de outra busca (`chaveBusca`: sem acento, maiúscula e pontuação), unidade fora das 4, preço que não é número, lista que veio como objeto. Avisa e segue: busca não repetida, produto ou faixa de preço faltando, campo ou loja desconhecidos, grupo de equivalência de 1 termo. Limites: 20 itens por lista, 10 grupos, 80 caracteres por item, 300 nas observações; caracteres de controle saem.
- **Uso:** ao tocar em "Começar", a ficha só vai para `est.cfg.ficha` se `fichaVale` (mesma busca); senão `est.ficha_outra` guarda a busca dela e a tela final avisa. Nesta versão a ficha não muda o ranking nem os filtros (isso é a F1.2); a tela final e o resumo mostram `resumoFicha`.

## 8. Medida e quantidade (`medidaDaOferta`, `medidasDoTexto`)
- A **variação manda**, o título completa, a descrição só entra para volume ou peso com valor único. Se o texto traz ml e g que não batem (lata de spray), usa o menor e marca "[pelo peso]".
- **Quantidade:** `qtdExplicita` (a 1ª quantidade escrita, inclusive 1) e `qtdAmbigua` (o texto oferece várias quantidades: "1 ou 2 unidades", "1 e 2 un", "1/2/3 unidades", "kit 1, 2 ou 3"). Variação com quantidade escrita vale a dela. Variação só com número e título com várias quantidades: o número é a quantidade. Título com várias quantidades e variação sem nenhuma: fora do ranking ("quantidade ambígua").
- Número colado em letra não vale como quantidade ("Wd40 Un 300ml"). Palavras de quantidade em `UN_QTD` (latas, frascos, pacotes, par…) e "kit de", jogo, conjunto, combo. Medida por extenso não vira quantidade ("Kit 10 metros"; `UN_MEDIDA`). "6x300ml" = 1800 ml. Ponto de milhar em ml e g ("5.000 ml"). Variação "2x" ou "x2" vale como quantidade.
- **Listas de tamanhos** ("5 e 10 metros", "5/10/15 m", "5, 10 ou 15 m", "3 a 5 metros"): cada número é um tamanho oferecido, então o título fica ambíguo e quem manda é a variação. Número mais de 40× diferente do tamanho ("5050/5m") não entra na lista. Vírgula sem espaço é decimal ("1,5 m"). Lista **separada por espaço** ("KIT 5 10 20 metros"): exige 3 ou mais números, em ordem estritamente crescente, com primeiro × 40 ≥ último; lista fora de ordem não é reconhecida. Kit seguido de lista de medidas não é kit de N (`RE_QTD` com lookahead negativo).
- Número colado numa palavra de 3 letras ou mais ("Fita5m", "Rolo10m") conta como medida; "ip68", "x5m" e "mp10" ficam fora.
- **"Total"** ("3 Unidades 15m total", "15 m no total"): a medida já é o total, não multiplica pela quantidade. Só vale com unidade de medida antes ou depois de "total".
- **Kit do título × medida da variação:** "Kit 3 fitas 5m" + variação "5m" → 3 × 5; "Kit 2 fita" + variação "5m" → 2 × 5; "Kit 2 fitas 5m" + variação "10m" → fora ("medida ambígua").
- **Variação só acessório** (`variacaoSoAcessorio`): nome só com palavras de acessório (fonte, controle, controladora, carregador, adaptador, conector, cabo, suporte…) e números elétricos (12V, 2A), sem "fita", "led", "com", "sem", medida etc. Sai quando o nome diz "apenas/apena/só/somente/avulsa" ou quando é mais barata que todas as variações do mesmo anúncio com o produto. Palavra de acessório presente na busca não conta.

## 9. Ficha técnica
Campo `ficha`, separado de `descricao`. Origem por loja nas seções 4. O resumo mostra "Ficha: …" (até 800 caracteres) nos 10 primeiros do grupo principal.

## 10. Saídas
- **CSV:** 23 colunas, com BOM e acentos. Colunas novas sempre no fim, para não deslocar as antigas: "Preço antes do desconto (R$)" e "Estoque" (1.6.0), "Fator de confiança" e "Alertas" (1.7.0), "Endereço do anúncio" (1.9.0). Coluna Link: `=HIPERLINK("endereço";"Abrir")` (padrão), `=HYPERLINK("endereço","Abrir")` ou só o endereço (seletor "Links no arquivo .csv"). Fórmula tem limite de 255 caracteres: link de propaganda do ML vira o link curto; Shopee vira `shopee.com.br/product/<loja>/<item>`; Magalu e Amazon perdem os parâmetros; se ainda passar, vai só o endereço. Texto que começa com `=`, `+`, `-` ou `@` ganha um espaço na frente.
- **XLSX** (1.9.1): gerada no próprio script, sem biblioteca (`zipArmazenado`, `crc32`, textos inline), a partir do texto do CSV (mesmas 23 colunas). Coluna Link com hiperlink externo de verdade (sem fórmula). Números em formato brasileiro viram números; colunas "(R$)" com 2 casas; cabeçalho congelado, filtro automático, largura ajustada. Se a geração der erro, o `try/catch` registra e o CSV sai igual.
- **Resumo .txt:** explica a fórmula e traz confiança e linhas ⚠ nos anúncios do top (conferir primeiro), contagem por loja no cabeçalho, linha "Obs." e "Variações lidas".
- **Diagnóstico .json:** campo `fontes` (por loja: quantos na busca, abertos, plano B, recusa, estratégia de leitura), amostra de HTML quando uma página vem sem dados, `rastro`.
- **Modo amostra** (1.12.0, caixa no formulário, não fica salva): o diagnóstico sempre é baixado e traz `amostras`, um texto JSON por página (a 1ª de cada tipo): `ml_busca`, `ml_catalogo` (1 página `/p/MLB` baixada em segundo plano), `magalu_filtros`, `amazon_filtros`, `shopee_busca`, `google_vitrine` e `google_produto` (só se a vitrine trouxer link ou `data-cid` numérico). Antes de guardar, `montarAmostra`/`limparAmostra` tiram valores de chaves pessoais (apelido, nome, e-mail, endereço, CEP, telefone, CPF, token, id de usuário), e-mails, os CEPs do formulário e os vistos, "Olá, Fulano" e "Enviar para …"; os trechos de página saem sem cabeçalho, menu e rodapé. Limite: 12 mil caracteres por amostra (`AMOSTRA_MAX`) e 60 mil no total (`AMOSTRA_TOTAL`); a amostra cortada termina em "[cortado]".
- **Tela:** selo de cor por loja (Magalu azul, Amazon escuro, Google cinza); "Ver as N variações (M com estoque)" com preço, desconto, medida, R$ por unidade e estoque, e "★ a melhor deste anúncio".

## 11. Limitações conhecidas (de projeto)
- Os testes usam páginas e respostas montadas, não as reais; o ambiente de desenvolvimento não alcança Magalu, Amazon nem Google.
- A pontuação favorece preço (60%); o fator de confiança atenua, mas os números 10, 15% e 3,5 não foram calibrados com varreduras reais.
- Frete: Shopee e Magalu não são lidos; ML de 1ª compra é só um cenário estimado.
- A regra de variação-acessório é heurística: uma variação "Controle" (versão com controle remoto) mais barata pode sair por engano; o motivo fica na planilha.
- Google Shopping e Amazon (versão móvel) dependem de seletores que mudam sem aviso.
