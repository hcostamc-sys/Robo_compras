# Histórico de versões do Robô de Compras

Uma entrada por versão, da mais nova para a mais antiga. Detalhes das regras atuais: ARQUITETURA.md. Não é preciso ler este arquivo para trabalhar no código.

## 1.13.0 (04/12/2026) — parte F1.1 do MELHORIAS
- Novo quadro "Ficha do pedido (Gemini, opcional)" no formulário: o robô gera o pedido com a busca e os termos (sem CEP nem dado do usuário), com botões de copiar e de enviar ao app; o usuário cola a resposta do Gemini, o robô confere, mostra a ficha em campos para corrigir e guarda. Sem ficha, a busca roda como antes. Não muda o ranking nem os filtros; a tela final e o resumo dizem se a ficha foi usada.
- [não confirmado] no celular: colar resposta longa no Firefox do Android, botão "Enviar ao app" abrindo o app do Gemini e constância do formato da resposta do Hydrogen. Conferido só com testes (Node e navegador simulado).
- Item 17 (trecho da ficha do pedido; o julgamento fica para a F2.1): causa: não havia como levar a busca ao Gemini nem trazer a resposta para o robô. Funções novas: `textoPedidoFicha`, `extrairJSON`, `validarFicha`, `listaFicha`, `numFicha`, `fichaParaCampos`, `fichaDeCampos`, `fichaVale`, `resumoFicha`, `chaveBusca` (NÚCLEO) e `htmlFicha`, `ligarFicha`, `lerFicha`, `gravarFicha` (navegador; chamadas em `telaInicial`), chave nova `robo_compras_ficha`, ficha em `est.cfg.ficha` e aviso em `telaFinal`. Correção: pedido com formato JSON fixo; resposta conferida (JSON achado no meio do texto, resposta de outra busca recusada, unidade só entre unidade/volume/massa/comprimento, preço em número, listas limpas e com limite) e corrigível nos campos antes de guardar. Testes com fichas de bateria, purificador, fita LED, ração e óleo. Limite: a ficha ainda não vale no ranking (F1.2); resposta muito fora do formato é recusada em vez de consertada. Evidência: nenhuma em `tests/dados/` (sem resposta real do Gemini ainda).

## 1.12.0 (03/12/2026) — parte 5.0 do MELHORIAS
- Novo "Modo amostra (para o Claude)" no formulário, desligado por padrão e sem ficar salvo. Ligado, o diagnóstico `.json` sempre é baixado e ganha o campo `amostras`, com um trecho de cada página: `ml_busca` (filtros do estado, campos com "catalog", 2 polycards, links `/p/MLB`), `ml_catalogo` (1 página de catálogo baixada em segundo plano: título, JSON-LD e trechos em volta de "Outras opções de compra" e "Melhor preço"), `magalu_filtros` (chaves de filtro do `__NEXT_DATA__`), `amazon_filtros` (listas de `#s-refinements` com texto e link), `shopee_busca` (campos de cada item do `search_items` e 2 itens) e `google_vitrine`/`google_produto` (3 cartões, atributos, links e, se houver link ou `data-cid`, 1 página do produto). Não muda o ranking nem as outras saídas; a tela e o resumo ganham um aviso com as amostras guardadas.
- Item 16 (evidência para as partes 5.3 a 5.7: formato real da busca e do catálogo do ML, dos filtros das lojas e da página do produto no Google): causa: o ML pediu login ao Claude, então só o celular mostra essas páginas. Funções novas: `amostraBuscaML`, `amostraPagina`, `amostraFiltrosMagalu`, `amostraFiltrosAmazon`, `amostraShopeeBusca`, `amostraGoogleBusca`, `limparAmostra`, `montarAmostra` (NÚCLEO) e `guardarAmostra`, `amostrarBusca`, `amostrarPaginaExtra` (navegador), chamadas em `faseMLemSegundoPlano`, `tarefaMLBusca`, `faseFonte`, `faseGoogle`, `tarefaFonteBusca` e `tarefaShopeeBusca`. Correção: coleta por palavras e chaves parecidas (o formato real é desconhecido), com limpeza de apelido, nome, e-mail, endereço, CEP, telefone, CPF, token e id de usuário, sem cabeçalho, menu e rodapé, e com limite de 12 mil caracteres por amostra e 60 mil no total. Limite: não testa como cada loja responde à busca por EAN (parte 5.5); a página do produto do Google só é lida se a vitrine trouxer um link ou `data-cid` numérico; a limpeza é por padrões e pode deixar passar um dado pessoal escrito de outro jeito [não confirmado]. Evidência: nenhuma em `tests/dados/` (páginas montadas nos testes).

## 1.11.0 (03/12/2026) — parte 2.1 do MELHORIAS
- Comparador de formatos para os quatro campos de termos (título, descrição e ficha; também nos filtros antes de abrir, na Shopee, nas joias e no Google): pontuação, aspas e espaço entre as partes do termo, unidades por extenso e listas de números.
- [não confirmado] em loja real: conferido só com testes, com títulos reais da planilha de 03/12/2026 e com os textos dos prints de 02/12/2026.
- Item 11 ("SCY903-02" não achava "SCY903/02"): causa: `contemTermo` comparava o texto igual ao digitado, só juntando número e unidade. Funções: `contemTermo` (agora com `reDoTermo`, `normTexto`, `unidadesCurtas`, `expandirListas`). Correção: termo dividido em pedaços de letras e números, com qualquer separador ou nada entre eles; obrigatório que termina em número não pode ser seguido de número (não acha "SCY903-021"). Também: o resgate "mesmo produto" (`assinaturaProduto`) jogava fora o "01" de "SCY903/01" e o trazia de volta como se fosse o SCY903/02; agora o código fica inteiro. Limite: código escrito com a parte numérica em outra ordem ou sem a parte final não é achado; código só de números exige separador ("903-02" não acha "90302"). Evidência: `tests/dados/planilha_real_20261203_1326_mamadeira_scy903.xlsx`.
- Item 8c (`Classe "A"`): mesma causa e mesma correção; aspas (retas e curvas), hífen, parênteses e dois-pontos entre as palavras do termo. Ponto seguido de espaço não conta ("classe. A garantia" não passa). Mudança: obrigatório que termina em uma letra só não acha mais a letra seguida de outras ("Classe A" não acha "Classe Alta"; "5m" não acha "5mm"); com `*` no fim volta a achar. Limite: texto da descrição só nos prints, sem amostra em `tests/dados/`.
- Item 5 (trecho de formatos: "127V" = "127 V", "5m" = "5 m" = "5 metros", listas "5/8/10", "5|8|10", "5, 8, 10"): unidade por extenso depois de número vira a curta, e listas de números com unidade são lidas número a número. Limite: lista separada só por espaços ("5 8 10 m") não é lida no termo; "5,8m" é decimal; equivalências 127V ≈ 110V ≈ Bivolt ficam para a parte 2.2. Evidência: nenhuma em `tests/dados/` além das de cima.

## 1.10.0 (03/12/2026) — parte 1.1 do MELHORIAS
- Novo filtro "é o produto buscado?" (`montarAssunto`, `ehDoAssunto`): o título precisa ter o nome do produto antes de "para/p/pra/compatível/serve", e o código de modelo da busca ou as outras palavras. Nomes do mesmo produto (filtro ≈ purificador) saem dos próprios títulos da busca, sem lista fixa.
- Vale no ranking, na escolha de quem abrir, nos não abertos da Shopee, nas joias e no Google. Quem sai não vai para "Eliminados"; o resumo e a tela mostram a contagem por loja e a regra usada. Se tiraria todos de uma loja, não vale nela (aviso).
- Escolha de quem abrir: com a regra valendo, a ordem é só pela pré-pontuação (antes, quem tinha todas as palavras da busca vinha primeiro).
- [não confirmado] em loja real: conferido só com testes e com os títulos das planilhas reais de 30/11 e 02/12.
- Parte 1.1 (itens 2 e 7, trecho "anúncio que não é o produto buscado"; item 8d: nomes do mesmo produto): causa: `calcularRanking` e `escolherParaAbrir` não exigiam que o título fosse o produto da busca. Funções: `montarAssunto`, `ehDoAssunto`, `filtrarAssunto` (usadas em `calcularRanking`, `escolherParaAbrir`, `naoAbertosShopee`, joias e Google). Correção: nome do produto antes de "para/p/pra/compatível/serve" e código de modelo ou as outras palavras, com sinônimos tirados dos títulos da busca. Limite: com 3 ou mais palavras pode faltar 1, o que deixa passar outra linha do produto (item 15, teste de 03/12/2026); sinônimo só é achado se abrir pelo menos 2 títulos; os 2 modos (item 10) não foram feitos. Evidência: `tests/dados/planilha_real_20261202_1221_filtro_classeA.xlsx`; a da bateria (item 2) nunca foi enviada.

## Reorganização (02/12/2026), sem mudar o comportamento do robô
- Item 6 (atualização automática no Violentmonkey): causa: o cabeçalho não tinha endereço de atualização. Função: cabeçalho do script (`@updateURL` e `@downloadURL` apontando para o arquivo raw da main). Correção: as duas linhas no cabeçalho; nomes de arquivo fixos, sem versão. Limite: só vale se o script for instalado pelo endereço raw; funcionamento no Violentmonkey do Android [não confirmado]. Evidência: nenhuma em `tests/dados/`.

## 1.9.1 (30/11/2026)
- Corrige lista de medidas separada por espaço ("KIT 5 10 20 metros"), que gerava aviso de "divergente" e 100 m no lugar de 20 m.
- Planilha `.xlsx` com hiperlinks reais, gerada no próprio script (o app Excel do Android não abriu o HIPERLINK do CSV). O `.csv` continua igual.

## 1.9.0 (30/11/2026)
- Medida e quantidade: listas de tamanhos ("5 e 10 metros"), "Fita5m", "total", kit do título × medida da variação. Corrige o nº 1 falso de 50 m.
- Variação que é só o acessório (fonte, controle…) sai do ranking.
- Termos separados para título e para descrição ou ficha técnica.
- Ficha técnica de cada loja (campo `ficha`).
- Planilha: coluna Link com HIPERLINK (ou HYPERLINK, ou só o endereço) e coluna "Endereço do anúncio" (23 colunas); links curtos.

## 1.8.1 (30/11/2026)
- Desafio antirrobô da Akamai (Magalu) reconhecido; espera até 2 min.
- Correções de travamento: faixa desde o começo do carregamento e que volta sozinha, vigia por etapa, limite por pedido, botão Voltar, loja em outro endereço.
- `rastro` no diagnóstico; `@match` ampliado (`*.magazineluiza.com.br`, `*.amazon.com.br`, `consent.google.com`).

## 1.8.0 (29/11/2026)
- Magazine Luiza, Amazon e Google Shopping antes da Shopee, com quadro "Outras lojas" no formulário.
- Linha "Obs." e selo de cor por loja; diagnóstico com campo `fontes`.

## 1.7.0 (29/11/2026)
- Fator de confiança; preço de referência sem preço fora da curva (z modificado); termo obrigatório aceito pelo mesmo produto.
- Termos por começo de palavra (obrigatórios) e palavra inteira (eliminam), com `*`.
- Anúncio repetido ocupa uma vaga só na escolha de quem abrir; grupo principal pelo nº de anúncios.
- Cenário sem o frete grátis de 1ª compra do ML. CSV com 22 colunas.

## 1.6.0 (29/11/2026)
- Shopee sempre por último (`posicaoAntesDaShopee`).
- Mais dados das variações na tela (preço antes do desconto, estoque); 2 colunas novas no CSV.
- 12 correções (parar sem perder dados, quantidade e medida de vários formatos de título, gêmeos).

## 1.5.1 (28/11/2026)
- Corrige o bug de quantidade ("1 ou 2 unidades" contava como 2, dobrando o volume).
- Escolha de quem abrir: 40% das vagas por reputação.
- Seção "Eliminados só pelo termo obrigatório"; anúncio repetido não entra duas vezes.
- A 1.5.0 tinha o bug de quantidade e não deve ser usada.
