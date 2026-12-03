# Melhorias e falhas pedidas pelo usuário

Registrado em 02/12/2026, sobre a versão 1.9.1. Cada item é uma tarefa para uma sessão própria. A lista do usuário está copiada como ele escreveu; as notas abaixo de cada item são do Claude, lidas no código da 1.9.1.

## Princípio geral (dito pelo usuário)
O robô precisa entender, de forma inteligente, o que cada anúncio realmente é. Os exemplos da lista (127V, 5m…) são só exemplos: existem inúmeras outras triagens erradas por falta dessa compreensão. A solução não pode ser uma lista fixa de casos.

## Lista do usuário

1. Deve haver um campo de preferência, se tenho intenção de comprar kits, volume/quantidade etc que seja mais custo benefício (mais quantidade pra pagar mais barato/valor unitário), ou se tenho intenção de comprar só 1 (ou menor etc) pra gastar menos dinheiro possível, aí nesse caso deve haver duas abas no Excel (muito bem funcionais), uma pra lista custo benefício e outra lista de mais baratos (decrescente). Incluir esses detalhes também no resumo do resultado do robô (faça uma geral nesse painel de resultado do robô pra ficar tudo bem organizado, mostrando tudo o que mais importa);
2. Fiz teste buscando 'Bateria Dewalt 20v 5Ah DCB205-B3', e retornou uma lista de R$ por kg e outra R$ por 100ml (que nada a ver! O robô não sabe do que tipo de unidade se trata?) e outra por R$ por unidade, incluindo vários produtos nada a ver como peças de jogo de chave catraca, etc;
3. No menu do exemple.com deve haver um campo para que, caso haja mais de uma variação no anúncio, eu possa deixar escrito nesse campo de obrigatório ter uma variação "X", e esse texto que eu inserir deve ser considerado compatível com qualquer outro formato que o vendedor tenha escrito (pois nem sempre o formato q escrevi será o formato q o vendedor escreveu, então o robô tem que saber entender isso, e ser coerente);
4. Insira um botão de reset que limpa todos os campos que por padrão são vazios;
5. Conferir se todos os campos estão levando em consideração a necessidade de tornar compatível o modo como escrevo com modo como o anunciante escreve, por exemplo: escrevo 127V, mas ele pode escrever 127 V, 110V, 110 V, Bivolt, ou até escrever 110/220, ou 127/220, 110v/220v, etc... Ou quando há mais variações, eu solicitar 5m, mas ele pode pôr nas variações '5 metros, 5 m', ou junto com outras variações '5/8/10/; 5|8|10; 5, 8, 10', enfim, são puramente exemplos pra vc entender, que o robô tem que ser inteligente e acertivo pra não deixar passar anúncios batidos;
6. Gostaria de implementar atualização automática do script dentro da extensão violentmonkey sempre que a versão do robô for atualizada no github;
7. Tbm desejo implementar a avaliação dos itens recolhidos na raspagem do catálogo das páginas (uma avaliação em cada plataforma marketplace), e verificar, de acordo com meus campos do usuário o que realmente estou buscando, se os itens recolhidos pelo robô estão realmente de acordo (os que não estão, nem precisam aparecer na lista de eliminados).

## Notas do Claude (código da 1.9.1)

- **Item 1:** hoje o ranking é só por custo-benefício (preço por unidade de medida). A planilha `.xlsx` tem uma aba só (`gerarXLSX`). Não existe ordenação "mais barato no total".
- **Item 2:** `calcularRanking` não exige que o anúncio tenha as palavras da busca; só os não abertos da Shopee (`naoAbertosShopee`) e as ofertas do Google passam por esse filtro. Isso deixa entrar peças de catraca numa busca de bateria. O robô também não sabe a "unidade natural" do produto (bateria se compara por unidade, não por kg nem ml): os grupos saem de qualquer medida achada no título. Por que apareceram "R$ por kg" e "R$ por 100 ml" nessa busca: [não confirmado], precisa do resumo e do `.csv` daquela varredura.
- **Item 3:** não existe filtro de variação. Os termos de título valem para "título + nome da variação" juntos.
- **Item 4:** o formulário não tem botão de limpar; a configuração é salva em `robo_compras_cfg`.
- **Item 5:** a comparação de termos (`contemTermo`) só junta número e unidade ("12 v" = "12v") e aceita plural. Não há equivalências (127V ≈ 110V ≈ Bivolt ≈ 110/220), nem leitura de listas de variação nos termos (a leitura de listas existe só para medida, em `medidasDoTexto`).
- **Item 6:** feito na reorganização de 02/12/2026 (`@updateURL` e `@downloadURL`). Funcionamento no Violentmonkey do Android [não confirmado] até o teste no celular.
- **Item 7:** junta com o item 2. Hoje não há uma etapa de "este anúncio é o produto buscado?" por loja; os anúncios fora do assunto aparecem no ranking ou em "Eliminados".

## Plano em partes (uma parte por sessão, no tamanho do plano Pro)

Os itens estão agrupados pelo que têm em comum. Cada parte é uma sessão nova do Claude Code: pedir "Faça a parte X.Y da MELHORIAS.md", aprovar o plano, testar no celular e só então seguir para a próxima. Ao terminar uma parte, marcar [feito] e a versão ao lado dela.

### Grupo 1: entender o que é o produto (itens 2 e 7)
- **1.1** Tirar do ranking os anúncios que não são o produto buscado (ex.: peças de catraca numa busca de bateria), loja por loja, usando as palavras e o código de modelo da busca. Quem sai por isso não aparece em "Eliminados". Evidência: arquivos da busca "Bateria Dewalt 20v 5Ah DCB205-B3".
- **1.2** Usar a unidade certa de comparação: não criar grupos "R$ por kg" ou "R$ por 100 ml" quando o produto não se vende por peso nem volume (bateria se compara por unidade).

### Grupo 2: entender como o vendedor escreve (itens 5 e 3)
- **2.1** Comparador de formatos para todos os campos de termos: "127V" = "127 V", "5m" = "5 m" = "5 metros", listas "5/8/10", "5|8|10", "5, 8, 10".
- **2.2** Equivalências que mudam de nome: 127V ≈ 110V ≈ Bivolt ≈ 110/220 e casos parecidos. Regras para os comuns; os difíceis ficam para o Grupo 4.
- **2.3** Campo novo "Variação obrigatória" no formulário, usando o comparador das partes 2.1 e 2.2.

### Grupo 3: formulário e resultado (itens 4 e 1)
- **3.1** Botão para limpar os campos que por padrão ficam vazios. Parte pequena.
- **3.2** Campo de preferência (custo-benefício × gastar menos) e planilha com duas abas: custo-benefício e mais baratos.
- **3.3** Painel de resultado e resumo reorganizados, mostrando o que mais importa, inclusive a preferência escolhida.

### Grupo 4: decisões inteligentes (itens 2, 5 e 7, o que as regras não resolverem)
- **4.1** Chave de API, conforme o plano do HANDOFF: IA só para os casos duvidosos, com plano B pelas regras. Só depois dos Grupos 1 e 2 testados no celular, para saber o que ainda falta.
