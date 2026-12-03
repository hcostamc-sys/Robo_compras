# Melhorias e falhas pedidas pelo usuário

Criado em 02/12/2026 (versão 1.9.1). Cada parte do plano (abaixo) é uma sessão; uma parte pode juntar vários itens. A lista do usuário está copiada como ele escreveu; as notas são do Claude, com a versão do código em que foram lidas. Os números dos itens não são reaproveitados: item que falta na sequência foi entregue (ver CHANGELOG.md).

## Princípio geral (dito pelo usuário)
O robô precisa entender, de forma inteligente, o que cada anúncio realmente é. Os exemplos da lista (127V, 5m…) são só exemplos: existem inúmeras outras triagens erradas por falta dessa compreensão. A solução não pode ser uma lista fixa de casos.

## Lista do usuário

1. Deve haver um campo de preferência, se tenho intenção de comprar kits, volume/quantidade etc que seja mais custo benefício (mais quantidade pra pagar mais barato/valor unitário), ou se tenho intenção de comprar só 1 (ou menor etc) pra gastar menos dinheiro possível, aí nesse caso deve haver duas abas no Excel (muito bem funcionais), uma pra lista custo benefício e outra lista de mais baratos (decrescente). Incluir esses detalhes também no resumo do resultado do robô (faça uma geral nesse painel de resultado do robô pra ficar tudo bem organizado, mostrando tudo o que mais importa);
2. Fiz teste buscando 'Bateria Dewalt 20v 5Ah DCB205-B3', e retornou uma lista de R$ por kg e outra R$ por 100ml (que nada a ver! O robô não sabe do que tipo de unidade se trata?) e outra por R$ por unidade, incluindo vários produtos nada a ver como peças de jogo de chave catraca, etc;
3. No menu do exemple.com deve haver um campo para que, caso haja mais de uma variação no anúncio, eu possa deixar escrito nesse campo de obrigatório ter uma variação "X", e esse texto que eu inserir deve ser considerado compatível com qualquer outro formato que o vendedor tenha escrito (pois nem sempre o formato q escrevi será o formato q o vendedor escreveu, então o robô tem que saber entender isso, e ser coerente);
4. Insira um botão de reset que limpa todos os campos que por padrão são vazios;
5. Conferir se todos os campos estão levando em consideração a necessidade de tornar compatível o modo como escrevo com modo como o anunciante escreve, por exemplo: escrevo 127V, mas ele pode escrever 127 V, 110V, 110 V, Bivolt, ou até escrever 110/220, ou 127/220, 110v/220v, etc... Ou quando há mais variações, eu solicitar 5m, mas ele pode pôr nas variações '5 metros, 5 m', ou junto com outras variações '5/8/10/; 5|8|10; 5, 8, 10', enfim, são puramente exemplos pra vc entender, que o robô tem que ser inteligente e acertivo pra não deixar passar anúncios batidos;
7. Tbm desejo implementar a avaliação dos itens recolhidos na raspagem do catálogo das páginas (uma avaliação em cada plataforma marketplace), e verificar, de acordo com meus campos do usuário o que realmente estou buscando, se os itens recolhidos pelo robô estão realmente de acordo (os que não estão, nem precisam aparecer na lista de eliminados).

Acrescentados em 02/12/2026 (resumo do que o usuário disse e mostrou em prints):

8. Encontrei vários bebedouros/purificadores Classe A nas lojas que não estavam nos resultados do robô (busca "Filtro bebedouro purificador de água", obrigatório na descrição "Classe A"; só 2 ficaram no ranking).
9. No Google Shopping, ao entrar num produto, aparece a lista "Todas as lojas" com outros anúncios do mesmo produto, que pode ser ordenada por "Preço: do menor para o maior" e mostra outros sites (Leroy Merlin, eFácil, loja oficial, Compra Certa…). Usar isso como recurso a mais na parte do Google Shopping.
10. Dúvida do usuário sobre a regra da parte 1.1: talvez ter 2 modos, um quando já tenho o modelo exato fixado e outro quando estou aberto a pesquisar e decidir qual modelo é o melhor.

Acrescentados em 03/12/2026, sobre a versão 1.10.0 (o usuário disse: "Mesmo usando termo obrigatório em descrição ou ficha técnica em todas as plataformas 'SCY903-02', ele não pegou anúncios mais baratos"; o print é só um exemplo, ele não conferiu tudo à mão). Os itens 11 a 15 são a análise do Claude sobre os arquivos dessa varredura:

11. O termo obrigatório só é achado quando escrito igual ao digitado: "SCY903-02" não acha "SCY903/02", "SCY 903-02", "SCY903 02" nem "scy90302".
12. A escolha de quem abrir ignora o termo obrigatório da descrição, e abre poucos (Shopee: 4 de 197 pela cota); quase todos os outros saem como "descrição não lida".
13. "Duplo Pack" (e parecidos) não conta como 2 unidades na medida.
14. Na página de produto do ML com vários vendedores, o "Melhor preço" (R$ 148,90 no print) é menor que o preço do cartão da busca que o robô usou (R$ 153,90 a R$ 165,90).
15. A regra "é o produto buscado?" da 1.10.0 deixa passar outra linha do mesmo fabricante ("Mamadeira Clássica…" numa busca por "mamadeira petala").

## Notas do Claude

- **Item 1** (1.9.1)**:** hoje o ranking é só por custo-benefício (preço por unidade de medida). A planilha `.xlsx` tem uma aba só (`gerarXLSX`). Não existe ordenação "mais barato no total".
- **Item 2** (1.9.1)**:** a parte "peças de catraca numa busca de bateria" foi entregue na 1.10.0 (ver CHANGELOG, parte 1.1). Falta: o robô não sabe a "unidade natural" do produto (bateria se compara por unidade, não por kg nem ml): os grupos saem de qualquer medida achada no título. Por que apareceram "R$ por kg" e "R$ por 100 ml" nessa busca: [não confirmado], precisa do resumo e do `.csv` daquela varredura.
- **Item 3** (1.9.1)**:** não existe filtro de variação. Os termos de título valem para "título + nome da variação" juntos.
- **Item 4** (1.9.1)**:** o formulário não tem botão de limpar; a configuração é salva em `robo_compras_cfg`.
- **Item 5** (1.9.1)**:** a comparação de termos (`contemTermo`) só junta número e unidade ("12 v" = "12v") e aceita plural. Não há equivalências (127V ≈ 110V ≈ Bivolt ≈ 110/220), nem leitura de listas de variação nos termos (a leitura de listas existe só para medida, em `medidasDoTexto`).
- **Item 7:** junta com o item 2. A etapa "este anúncio é o produto buscado?" por regras foi entregue na 1.10.0 (ver CHANGELOG, parte 1.1); o ajuste que falta está na 1.3 (item 15) e o que as regras não resolverem fica para a 4.1.
- **Item 8** (evidência: `tests/dados/planilha_real_20261202_1221_filtro_classeA.xlsx` e `tests/dados/diagnostico_real_20261202_1221_filtro_classeA.json`, versão 1.9.1). Busca "Filtro bebedouro purificador de água", obrigatório na descrição "Classe A". Resultado: 2 no ranking (os dois da Magalu com "Classe A" no título), 32 eliminados por "falta: Classe A". Causas achadas no código e nos arquivos:
  - **a) Poucos anúncios abertos.** O log diz 4 abertos no ML, 4 na Magalu, 4 na Amazon e 10 na Shopee (o padrão é 20/10/10/15; o formulário estava com menos). O termo "Classe A" só é conferido depois de abrir, então quem não foi aberto não tinha como entrar.
  - **b) A escolha de quem abrir ignora o termo da descrição.** `escolherParaAbrir` usa só os obrigatórios do título. Um anúncio que já diz "Classe A" no título da busca não ganha prioridade para ser aberto.
  - **c) Bug de formato:** a descrição real de um anúncio do ML diz `Filtragem Classe "A"` (print do usuário). `contemTermo` não ignora aspas, então "Classe A" não acha `Classe "A"`. Outros formatos vistos nos prints: "Filtragem Classe A (INMETRO)", "certificação do Inmetro Classe A", "Possui filtragem classe A". Encaixa na parte 2.1 (comparador de formatos).
  - **d) O vendedor usa outro nome para o produto.** Os produtos certos se chamam quase sempre "Purificador de Água Consul CPB33AF / CPB34AS / CPC31AB", "Purificador de Água IBBL E-Due", "Purificador Speciale IBBL 127V", sem "filtro" e sem "bebedouro" no título. A busca do usuário mistura três nomes (filtro, bebedouro, purificador) e as lojas devolvem também refil, vela de barro, mangueira e filtro de torneira.
  - **e) A busca das lojas não leva o termo obrigatório.** O usuário, buscando à mão "filtro bebedouro classe A", achou mais purificadores Classe A, porque a loja já filtra por "classe a". O robô busca só o texto do campo "busca". [não confirmado] se vale mandar o obrigatório junto na busca da loja (pode reduzir demais a lista).
  - **f) Google Shopping:** o log diz 47 ofertas lidas, mas nenhuma está no ranking nem nos eliminados da planilha. Motivo [não confirmado]: provavelmente o filtro de todas as palavras da busca ou "Classe A" não conferível sem abrir.
  - **g) Variação de voltagem nas lojas:** os prints mostram "127/220V | 127V | 220V" (ML) e "110V | 220V | bivolt" (filtro da Magalu). Vai para as partes 2.2 e 2.3.
- **Item 9:** hoje o Google entra só pelos cartões da busca (`lerCartoesGoogle`, `ofertasGoogle`). A página do produto no Google (prints de 02/12/2026, "Purificador de Água Consul CPB33AF") tem "Lojas patrocinadas" e "Todas as lojas", com preço, loja, frete ("Frete grátis", "Até 7 dia(s)"), estoque ("Em estoque on-line", "Esgotado on-line"), nota da loja e "Usado" (Compra Certa – Outlet). Também mostra "O preço normalmente é de R$ 828". Ordenada por menor preço, achou o mesmo produto a R$ 515,90 (ML) contra R$ 643,91 no cartão patrocinado. Cuidados: tirar "Esgotado" e "Usado"; o título de cada loja pode ser de outro modelo ("Purificador de Água Natural Consul Exclusive" apareceu na lista do CPB33AF), então cada oferta passa pelo filtro "é o produto buscado?" (`ehDoAssunto`, 1.10.0); abrir só os produtos do top, para não gastar tempo nem chamar bloqueio.
- **Itens 11 a 15** (evidência: `tests/dados/planilha_real_20261203_1326_mamadeira_scy903.xlsx` e `tests/dados/diagnostico_real_20261203_1326_mamadeira_scy903.json`, versão 1.10.0; print do ML enviado pelo usuário, não guardado). Busca "kit 2 mamadeira petala avent Philips 260ml", obrigatório na descrição "SCY903-02". Resultado: 1º lugar Magalu a R$ 175,90; 4 "possíveis joias" do ML de R$ 153,90 a R$ 165,90; o resto eliminado.
  - **Item 11:** "Kit 2 Mamadeiras Petala 260ML Philips AVENT SCY903/02" (Magalu, R$ 157,41, nota 5) saiu por "falta: SCY903-02". Conferido em Node: `contemTermo` só aceita o texto igual. É o mesmo bug do `Classe "A"` (item 8c).
  - **Item 12:** abertos 20 de 214 no ML, 10 na Magalu, 10 na Amazon, 4 de 197 na Shopee (cota). `escolherParaAbrir` usa só os obrigatórios do título; abriu mamadeiras avulsas e "Mamadeira Clássica ANTI-COLIC 330ML" na Shopee. "Kit 02 Mamadeiras Philips Avent Petala 260ml" (Shopee, R$ 157,77) saiu como "descrição não lida". Mesmo problema do item 8b.
  - **Item 13:** `medidaDaOferta` lê "Kit Mamadeiras Pétala 3.0 Transp Duplo Pack 260ml" como 260 ml (o certo é 2 × 260); "Kit 2…" e "2 unidades" já saem certos. Preço por unidade sai dobrado e o anúncio perde posição.
  - **Item 14:** o print mostra "Melhor preço R$ 148,90" (malvinaonline), "R$ 161" e "R$ 157" na mesma página, e "Ver outras opções de compra". Se o robô lê esse preço ao abrir a página: [não confirmado]. Precisa de amostra real da página em `tests/dados/`.
  - **Item 15:** "Mamadeira Clássica ANTI-COLIC 330ML…" e "Mamadeira Philips Avent Classic 260ml…" passam em `ehDoAssunto` (conferido em Node), porque com 3 palavras além do nome pode faltar 1, e faltou "petala". A palavra que diz a linha ou o modelo ("petala") pesa mais que a marca ("avent", "philips"). Na Shopee, a "Clássica" foi um dos 4 anúncios abertos.
- **Item 10:** recomendação do Claude: não criar os 2 modos já. O modo "modelo fixo" já existe pondo o código (ex.: `dcb205`) em "Obrigatórios no título". O teste da 1.10.0 (03/12/2026) mostrou que o modo aberto ainda deixa passar outra linha (item 15). Decidir na parte 1.3: resolver só pela regra (item 15) ou criar um seletor de modo no formulário. Decisão do usuário: pendente.

## Plano em partes (uma parte por sessão, no tamanho do plano Pro)

Cada parte é uma sessão nova do Claude Code: pedir "Faça a parte X.Y da MELHORIAS.md" e aprovar o plano. Não é preciso testar no celular antes da próxima parte; exceção: antes de começar uma parte que depende de outra (ex.: 5.1 depende da 2.1), o Claude avisa se a outra ainda não foi entregue. Ao entregar, seguir o CLAUDE.md, seção "Como as correções são feitas" (CHANGELOG, apagar a parte e os itens, linha no HANDOFF).

Ordem sugerida pelo que mais tira anúncio certo: 2.1 → 5.1 → 1.2 → 1.3 → resto. A 5.1 depende só da 2.1; as outras partes do Grupo 5 vêm depois dos Grupos 1 e 2.

### Grupo 1: entender o que é o produto (itens 2, 7, 8d, 10, 13 e 15)
- **1.2** Medida e unidade certas: não criar grupos "R$ por kg" ou "R$ por 100 ml" quando o produto não se vende por peso nem volume (bateria se compara por unidade; item 2); e ler "duplo/dupla", "duo", "pack com 2", "triplo/tripla" como 2 e 3 unidades (item 13).
- **1.3** Ajuste da regra "é o produto buscado?" da 1.10.0 (`montarAssunto`/`ehDoAssunto`). Parte pequena.
  - Item 15: a folga de "pode faltar 1 palavra" não vale para a palavra que diz a linha ou o modelo (ex.: "petala"); pode faltar a marca, não a linha.
  - Item 8d: o ajuste não pode tirar quem usa outro nome do produto. Caso de teste: busca "Filtro bebedouro purificador de água" tem que manter "Purificador de Água Consul CPB33AF", "Purificador de Água IBBL E-Due" e "Purificador Speciale IBBL 127V" (a 1.10.0 já tira esses nomes dos títulos da busca).
  - Item 10: decisão do usuário entre resolver só pela regra ou criar um seletor de 2 modos (modelo fixo × aberto).

### Grupo 2: entender como o vendedor escreve (itens 3, 5, 8c, 8g e 11)
- **2.1** Comparador de formatos para todos os campos de termos: "127V" = "127 V", "5m" = "5 m" = "5 metros", listas "5/8/10", "5|8|10", "5, 8, 10". Incluir aspas e pontuação no meio do termo: "Classe A" = `Classe "A"` = "Classe-A" (item 8c) e códigos: "SCY903-02" = "SCY903/02" = "SCY 903 02" = "scy90302", sem achar "SCY903-021" (item 11). Os dois são bugs reais e tiram anúncios certos: é a parte mais urgente.
- **2.2** Equivalências que mudam de nome: 127V ≈ 110V ≈ Bivolt ≈ 110/220 e casos parecidos (itens 5 e 8g). Regras para os comuns; os difíceis ficam para o Grupo 4.
- **2.3** Campo novo "Variação obrigatória" no formulário, usando o comparador das partes 2.1 e 2.2 (itens 3 e 8g).

### Grupo 3: formulário e resultado (itens 1 e 4)
- **3.1** Botão para limpar os campos que por padrão ficam vazios (item 4). Parte pequena.
- **3.2** Campo de preferência (custo-benefício × gastar menos) e planilha com duas abas: custo-benefício e mais baratos (item 1).
- **3.3** Painel de resultado e resumo reorganizados, mostrando o que mais importa, inclusive a preferência escolhida (item 1).

### Grupo 4: decisões inteligentes (itens 2, 5 e 7, o que as regras não resolverem)
- **4.1** Chave de API. O que já está decidido: sessão própria, ligada aos itens 2, 5 e 7; a chave só é digitada no formulário e guardada com `GM_setValue`, nunca no repositório nem nas saídas (CLAUDE.md, "Regras do projeto"). Ideia registrada pelo Claude em 02/12/2026, ainda sem decisão do usuário: a IA decidiria só os casos duvidosos, com plano B pelas regras. Não há plano detalhado no repositório. Fazer depois dos Grupos 1 e 2, quando o retorno dos testes mostrar o que as regras não resolveram.

### Grupo 5: cobertura (itens 8a, 8b, 8e, 8f, 9, 12 e 14)
- **5.1** Escolha de quem abrir dá prioridade a quem já mostra no título da busca os termos obrigatórios da descrição (ex.: "Classe A", "SCY903/02"), usando o comparador da 2.1; importa mais na Shopee, onde a cota deixa abrir poucos (item 12). E o resumo avisa quando o nº de anúncios abertos por loja está baixo para a quantidade de eliminados por termo da descrição (itens 8a e 8b). Testar também mandar o termo obrigatório junto na busca da loja (item 8e) [não confirmado]. Depende da 2.1.
- **5.2** Explicar por que as 47 ofertas do Google não aparecem nem no ranking nem nos eliminados (item 8f): precisa do resumo `.txt` de uma varredura nova.
- **5.3** Google Shopping, página do produto: para os produtos do topo, abrir "Todas as lojas", ordenar por menor preço e trazer as outras lojas como ofertas a mais (item 9). Sem "Esgotado" nem "Usado"; cada oferta passa pelo filtro "é o produto buscado?" (`ehDoAssunto`). Precisa de amostra real da página em `tests/dados/`.
- **5.4** Mercado Livre, página de produto com vários vendedores: usar o "Melhor preço" e as "outras opções de compra" quando forem menores que o preço do cartão (item 14). Primeiro conferir o que o robô já lê; precisa de amostra real da página em `tests/dados/`.
