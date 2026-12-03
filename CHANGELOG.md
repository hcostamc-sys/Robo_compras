# Histórico de versões do Robô de Compras

Uma entrada por versão, da mais nova para a mais antiga. Detalhes das regras atuais: ARQUITETURA.md. Não é preciso ler este arquivo para trabalhar no código.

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
