# Melhorias e falhas pedidas pelo usuário

Criado em 02/12/2026 (versão 1.9.1). Cada parte do plano (abaixo) é uma sessão; uma parte pode juntar vários itens. A lista do usuário está copiada como ele escreveu; as notas são do Claude, com a versão do código em que foram lidas. Os números dos itens não são reaproveitados: item que falta na sequência foi entregue (ver CHANGELOG.md).

Em 03/12/2026 o usuário aprovou o plano "funil com garantia" (`docs/PLANO_FUNIL.md`), e o plano em partes abaixo foi reescrito por ele. As partes antigas 1.2, 1.3, 2.2, 2.3, 3.2, 3.3, 4.1 e 5.1, 5.3 a 5.7 foram substituídas pelas partes F; 3.1 e 5.2 continuam, agora com os nomes A1 e A2. Ainda em 03/12/2026 o usuário decidiu que **a única IA é o Hydrogen usado por ele no app do Gemini, pela ponte manual**: sem chave, sem API de IA e sem modelo leve. As regras da IA e as partes F1 a F3 abaixo já seguem essa decisão (`docs/PLANO_FUNIL.md`, seção 10).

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

Acrescentados em 03/12/2026, sobre a versão 1.10.0 (o usuário disse: "Mesmo usando termo obrigatório em descrição ou ficha técnica em todas as plataformas 'SCY903-02', ele não pegou anúncios mais baratos"; o print é só um exemplo, ele não conferiu tudo à mão). Os itens 12 a 15 são a análise do Claude sobre os arquivos dessa varredura (o 11 foi entregue na 1.11.0; ver CHANGELOG):

12. A escolha de quem abrir ignora o termo obrigatório da descrição, e abre poucos (Shopee: 4 de 197 pela cota); quase todos os outros saem como "descrição não lida".
13. "Duplo Pack" (e parecidos) não conta como 2 unidades na medida.
14. Na página de produto do ML com vários vendedores, o "Melhor preço" (R$ 148,90 no print) é menor que o preço do cartão da busca que o robô usou (R$ 153,90 a R$ 165,90).
15. A regra "é o produto buscado?" da 1.10.0 deixa passar outra linha do mesmo fabricante ("Mamadeira Clássica…" numa busca por "mamadeira petala").

Acrescentado em 03/12/2026 (preocupação do usuário, resumo do que ele disse):

16. O título quase nunca basta para saber se o anúncio serve, porque muitos vendedores não escrevem o que deveriam. O robô escolhe poucos pelo título e só desses lê a descrição e a ficha; os outros do catálogo podem ficar de fora injustamente. Vale tanto para busca de modelo fixo quanto para exploração (sem modelo em mente, procurando o mais custo-benefício).

Acrescentado em 03/12/2026 (pedido do usuário, resumo do que ele disse):

17. Usar de alguma forma a conta Gemini Plus no robô, que tem cota semanal para usar bastante o Hydrogen. Aprovada a ponte manual como única forma de usar IA, com o usuário no meio (partes F1.1 e F2.1).

## Notas do Claude

- **Item 1** (1.9.1)**:** hoje o ranking é só por custo-benefício (preço por unidade de medida). A planilha `.xlsx` tem uma aba só (`gerarXLSX`). Não existe ordenação "mais barato no total".
- **Item 2** (1.9.1)**:** a parte "peças de catraca numa busca de bateria" foi entregue na 1.10.0 (ver CHANGELOG, parte 1.1). Falta: o robô não sabe a "unidade natural" do produto (bateria se compara por unidade, não por kg nem ml): os grupos saem de qualquer medida achada no título. Por que apareceram "R$ por kg" e "R$ por 100 ml" nessa busca: [não confirmado], precisa do resumo e do `.csv` daquela varredura.
- **Item 3** (1.9.1)**:** não existe filtro de variação. Os termos de título valem para "título + nome da variação" juntos.
- **Item 4** (1.9.1)**:** o formulário não tem botão de limpar; a configuração é salva em `robo_compras_cfg`.
- **Item 5** (1.11.0)**:** o trecho de formatos ("127V" = "127 V", "5m" = "5 metros", listas "5/8/10", "5|8|10", "5, 8, 10") foi entregue na 1.11.0 (ver CHANGELOG, parte 2.1). Falta: equivalências que mudam de nome (127V ≈ 110V ≈ Bivolt ≈ 110/220), partes F1.2 e F2.1.
- **Item 7:** junta com o item 2. A etapa "este anúncio é o produto buscado?" por regras foi entregue na 1.10.0 (ver CHANGELOG, parte 1.1); o que falta fica com a ficha do pedido, a juíza e a triagem (partes F1.2, F2.1 e F3.1).
- **Item 8** (evidência: `tests/dados/planilha_real_20261202_1221_filtro_classeA.xlsx` e `tests/dados/diagnostico_real_20261202_1221_filtro_classeA.json`, versão 1.9.1). Busca "Filtro bebedouro purificador de água", obrigatório na descrição "Classe A". Resultado: 2 no ranking (os dois da Magalu com "Classe A" no título), 32 eliminados por "falta: Classe A". Causas achadas no código e nos arquivos:
  - **a) Poucos anúncios abertos.** O log diz 4 abertos no ML, 4 na Magalu, 4 na Amazon e 10 na Shopee (o padrão é 20/10/10/15; o formulário estava com menos). O termo "Classe A" só é conferido depois de abrir, então quem não foi aberto não tinha como entrar.
  - **b) A escolha de quem abrir ignora o termo da descrição.** `escolherParaAbrir` usa só os obrigatórios do título. Um anúncio que já diz "Classe A" no título da busca não ganha prioridade para ser aberto.
  - **d) O vendedor usa outro nome para o produto.** Os produtos certos se chamam quase sempre "Purificador de Água Consul CPB33AF / CPB34AS / CPC31AB", "Purificador de Água IBBL E-Due", "Purificador Speciale IBBL 127V", sem "filtro" e sem "bebedouro" no título. A busca do usuário mistura três nomes (filtro, bebedouro, purificador) e as lojas devolvem também refil, vela de barro, mangueira e filtro de torneira.
  - **e) A busca das lojas não leva o termo obrigatório.** O usuário, buscando à mão "filtro bebedouro classe A", achou mais purificadores Classe A, porque a loja já filtra por "classe a". O robô busca só o texto do campo "busca". [não confirmado] se vale mandar o obrigatório junto na busca da loja (pode reduzir demais a lista).
  - **f) Google Shopping:** o log diz 47 ofertas lidas, mas nenhuma está no ranking nem nos eliminados da planilha. Motivo [não confirmado]: provavelmente o filtro de todas as palavras da busca ou "Classe A" não conferível sem abrir.
  - **g) Variação de voltagem nas lojas:** os prints mostram "127/220V | 127V | 220V" (ML) e "110V | 220V | bivolt" (filtro da Magalu). Vai para as partes F1.2 e F2.3.
- **Item 9:** hoje o Google entra só pelos cartões da busca (`lerCartoesGoogle`, `ofertasGoogle`). A página do produto no Google (prints de 02/12/2026, "Purificador de Água Consul CPB33AF") tem "Lojas patrocinadas" e "Todas as lojas", com preço, loja, frete ("Frete grátis", "Até 7 dia(s)"), estoque ("Em estoque on-line", "Esgotado on-line"), nota da loja e "Usado" (Compra Certa – Outlet). Também mostra "O preço normalmente é de R$ 828". Ordenada por menor preço, achou o mesmo produto a R$ 515,90 (ML) contra R$ 643,91 no cartão patrocinado. Cuidados: tirar "Esgotado" e "Usado"; o título de cada loja pode ser de outro modelo ("Purificador de Água Natural Consul Exclusive" apareceu na lista do CPB33AF), então cada oferta passa pelo filtro "é o produto buscado?" (`ehDoAssunto`, 1.10.0); abrir só os produtos do top, para não gastar tempo nem chamar bloqueio.
- **Itens 12 a 15** (evidência: `tests/dados/planilha_real_20261203_1326_mamadeira_scy903.xlsx` e `tests/dados/diagnostico_real_20261203_1326_mamadeira_scy903.json`, versão 1.10.0; print do ML enviado pelo usuário, não guardado). Busca "kit 2 mamadeira petala avent Philips 260ml", obrigatório na descrição "SCY903-02". Resultado: 1º lugar Magalu a R$ 175,90; 4 "possíveis joias" do ML de R$ 153,90 a R$ 165,90; o resto eliminado.
    - **Item 12:** abertos 20 de 214 no ML, 10 na Magalu, 10 na Amazon, 4 de 197 na Shopee (cota). `escolherParaAbrir` usa só os obrigatórios do título; abriu mamadeiras avulsas e "Mamadeira Clássica ANTI-COLIC 330ML" na Shopee. "Kit 02 Mamadeiras Philips Avent Petala 260ml" (Shopee, R$ 157,77) saiu como "descrição não lida". Mesmo problema do item 8b.
  - **Item 13:** `medidaDaOferta` lê "Kit Mamadeiras Pétala 3.0 Transp Duplo Pack 260ml" como 260 ml (o certo é 2 × 260); "Kit 2…" e "2 unidades" já saem certos. Preço por unidade sai dobrado e o anúncio perde posição.
  - **Item 14:** o print mostra "Melhor preço R$ 148,90" (malvinaonline), "R$ 161" e "R$ 157" na mesma página, e "Ver outras opções de compra". Se o robô lê esse preço ao abrir a página: [não confirmado]. Precisa de amostra real da página em `tests/dados/`.
  - **Item 15:** "Mamadeira Clássica ANTI-COLIC 330ML…" e "Mamadeira Philips Avent Classic 260ml…" passam em `ehDoAssunto` (conferido em Node), porque com 3 palavras além do nome pode faltar 1, e faltou "petala". A palavra que diz a linha ou o modelo ("petala") pesa mais que a marca ("avent", "philips"). Na Shopee, a "Clássica" foi um dos 4 anúncios abertos.
- **Item 16** (1.11.0, análise e pesquisa de 03/12/2026)**:** a causa não é falta de inteligência, é falta de leitura: nenhuma regra nem IA lê a descrição de quem não foi aberto, e o limite de abrir é a cota da Shopee, o bloqueio da Magalu, o captcha da Amazon e o tempo. Hoje se perde em dois pontos: o filtro pelo título antes de abrir (obrigatórios no título e `ehDoAssunto`) e o número fixo de abertos numa passada só (`escolherParaAbrir`: preço pesa 30%, nota 45%, vendidos 25%; o anúncio barato, novo e de título ruim fica no fim da fila). Ideia central: **perguntar às lojas, que já leram a ficha de todos os anúncios**, em vez de ler um por um:
  - **a) Página do produto que junta vendedores:** catálogo do ML (`/p/MLB…`, "Outras opções de compra"), ASIN da Amazon com outros vendedores, produto da Magalu com vários vendedores, Google Shopping "Todas as lojas" (agrupa pelo GTIN/EAN). Confirmado o produto uma vez, todos os vendedores daquela página vêm confirmados pela loja. Inclui os itens 9 e 14.
  - **b) Busca pelo código:** do anúncio confirmado, tirar o EAN (ficha) e o código do modelo e buscar por eles em cada loja (1 pedido, ~50 anúncios). Quem aparece na busca pelo código sem ter o código no título foi achado pela ficha: prova parcial sem abrir. Generaliza o item 8e.
  - c, d e f (filtros da lateral, exploração por modelo e API do ML como reserva): substituídas pelo funil, ver `docs/PLANO_FUNIL.md`, seções 3 e 4. Com a regra de parada (F3.2), filtros e exploração por modelo ficam praticamente desnecessários; a API do ML virou a F5.2.
  - **e) Rede de segurança** (a regra de parada que vale é a da F3.2)**:** abrir pela ordem do preço por unidade, parar quando o próximo custa mais que o líder confirmado (anúncio mais caro não muda o resultado), título duvidoso vai para o fim da fila em vez de sair (só "Eliminam" tira de vez), e o resumo lista, com link, os mais baratos que o nº 1 que não deu para conferir.
  - **f) Reserva:** a API do ML lê a ficha de 20 anúncios por pedido (`/items?ids=`), mas em 03/12/2026 respondeu 403/401 sem login (testado pelo Claude); usar exigiria cadastro de desenvolvedor do ML e token. A IA entra por último, só como juíza dos casos que as lojas não resolverem.
  - Não chega a 100%: se o vendedor não escreve a informação em lugar nenhum, ninguém sabe. A meta é: nenhum anúncio que poderia ganhar fica de fora sem aviso.
  - [não confirmado] Se a página de busca do ML traz os filtros e o id de catálogo no JSON, como cada loja trata a busca por EAN e código, e o formato da página do produto no Google: o ML pediu login ao Claude (verificação de conta), então só o celular mostra. O modo amostra da 1.12.0 (ver CHANGELOG, parte 5.0) guarda essas páginas no diagnóstico; falta o usuário rodar uma busca com ele ligado.
- **Item 10:** recomendação do Claude: não criar os 2 modos já. O modo "modelo fixo" já existe pondo o código (ex.: `dcb205`) em "Obrigatórios no título". O teste da 1.10.0 (03/12/2026) mostrou que o modo aberto ainda deixa passar outra linha (item 15). O funil atende os dois modos sem seletor (no modelo fixo, a ficha da F1.2 já traz o código). Seletor de modo no formulário: decisão do usuário pendente; não criar sem ele pedir.
- **Item 17** (1.12.0, 03/12/2026)**:** a cota do plano não vale na API (`docs/PLANO_FUNIL.md`, seções 6 e 10). Controlar o site do Gemini ou a ferramenta de linha de comando do Google pela assinatura ficou descartado: risco para a conta (há relatos, de fontes não oficiais, de suspensão por uso da assinatura em ferramentas de terceiros). A saída é o usuário levar o arquivo ao app e trazer a resposta. As varreduras guardadas em `tests/dados/` não têm descrição nem ficha, então não servem para testar o julgamento completo.

## Plano em partes (uma parte por sessão, no tamanho do plano Pro)

Cada parte é uma sessão nova do Claude Code: pedir "Faça a parte F1.1 da MELHORIAS.md" e aprovar o plano. Ler antes só as seções de `docs/PLANO_FUNIL.md` que a parte cita. Não é preciso testar no celular antes da próxima parte; exceção: antes de começar uma parte que depende de outra ou de algo do usuário, o Claude avisa se ainda falta. Ao entregar, seguir o CLAUDE.md, seção "Como as correções são feitas" (CHANGELOG, apagar a parte e os itens, linha no HANDOFF).

**Ordem:** F1.1 → F1.2 → F2.1 → F2.2 → F2.3 → F2.4 → F3.1 → F3.2 → F3.3 → F4 → F5 → F6 → F7. Parte que ainda espera algo do usuário (amostras, cadastro) é pulada e feita quando chegar. As partes A1 e A2 são independentes e entram quando o usuário quiser.

**Garantia do funil:** todo anúncio do topo é conferido com prova, e nenhum anúncio mais barato que o nº 1 some sem aviso. Não existe 100%.

### Regras da IA (valem para todas as partes F)
- **Só a ponte manual.** A única IA é o Gemini 4 Hydrogen, usado pelo usuário no app do Gemini (assinatura dele), no nível médio ou alto. O robô não chama API de IA, não pede chave de IA, não usa modelo leve (Flash Lite) e não controla o app nem o site do Gemini.
- **Ida e volta:** o robô gera um texto ou arquivo com as instruções e o formato da resposta; o usuário leva ao app, copia a resposta e cola num campo do robô. São 2 idas por busca: a ficha do pedido, antes da varredura, e o julgamento, no fim.
- **Durante a varredura não há IA:** quem abrir é decidido pelas regras, orientadas pela ficha. Uma 3ª ida no meio da busca (triagem dos títulos pelo Hydrogen) não foi aprovada: não criar sem o usuário pedir.
- **Opcional em cada busca:** sem colar nada, valem as regras, com ⚠; o que as regras não confirmam vai para a lista separada "mais baratos não confirmados", com link e motivo.
- **Resposta colada é conferida:** o robô valida o formato (aceitando texto ou cercas de código em volta do JSON), confere cada trecho de prova no texto original e recusa o que não conferir, dizendo o que está errado. Os dados da busca ficam guardados até a resposta ser colada.
- No texto e no arquivo não vão CEP, nome, e-mail nem outro dado do usuário: só a busca, os termos dele e texto de anúncio público. Texto do anúncio é dado, não instrução (injeção no prompt).
- [não confirmado] Níveis médio e alto no app do usuário; quanto a cota semanal aguenta; tamanho de arquivo que o app aceita; colar resposta longa no Firefox do celular; constância do formato da resposta.

### Grupo F1: ponte e ficha do pedido (itens 2, 5, 7, 8d, 8e, 8g, 10, 15 e 17; PLANO_FUNIL, seções 4 e 10)
- **F1.1** Ponte e ficha do pedido (item 17): a partir da busca e dos termos, o robô gera o texto que pede a ficha ao Hydrogen (unidade natural, outros nomes do produto, equivalências como 127V ≈ bivolt ≈ 110/220, o que é acessório ou peça, linha ou modelo que não pode faltar, faixa de preço plausível, palavras de busca por loja), com botão de copiar; campo para colar a resposta; validação em funções puras, reaproveitáveis na F2.1; o usuário vê, corrige e guarda a ficha antes de começar. Sem ficha, a busca segue como hoje. Não muda o ranking.
- **F1.2** A ficha passa a valer: a unidade natural manda nos grupos de preço (sem "R$ por kg" em bateria); a linha ou modelo da ficha vale no filtro `montarAssunto`/`ehDoAssunto`: pode faltar a marca, não a linha ("Mamadeira Clássica" numa busca por "mamadeira petala"; item 15). Não pode tirar quem usa outro nome do produto: na busca "Filtro bebedouro purificador de água", manter "Purificador de Água Consul CPB33AF", "Purificador de Água IBBL E-Due" e "Purificador Speciale IBBL 127V" (item 8d). As equivalências valem na comparação dos termos. Itens 2, 5, 8d, 10 e 15. Depende: F1.1.

### Grupo F2: juíza com prova (itens 3, 5, 7, 8g, 13 e 17; PLANO_FUNIL, seção 4, etapa 5, e seção 10)
- **F2.1** Julgamento pela ponte: no fim da busca, um botão gera o arquivo com a ficha, os anúncios abertos do topo e os em dúvida (identificador, título, preço, variação, descrição, ficha) e as instruções; o usuário cola a resposta; para cada anúncio: é o produto (sim, não, não sei), atende cada termo e um trecho copiado que prova; o robô confere se o trecho existe no texto (título, variação, descrição, ficha); trecho inexistente = resposta daquele anúncio descartada, com ⚠. Refaz o ranking e gera os arquivos de novo. Depende: F1.2.
- **F2.2** Quantidade e medida por unidade na resposta da juíza, com prova; as regras ficam como segunda opinião e discordância na medida → ⚠. Nas regras, `medidaDaOferta` passa a ler "duplo/dupla", "duo", "pack com 2", "triplo/tripla" como 2 e 3 unidades (item 13). Depende: F2.1.
- **F2.3** Campo novo "Variação obrigatória" no formulário, conferido pelo comparador (`contemTermo`), pelas equivalências da ficha e pela juíza (itens 3 e 8g). Depende: F2.1.
- **F2.4** Economia da ponte: julgamento guardado e reaproveitado quando o texto, o preço e a ficha não mudaram; arquivo grande demais para o app é dividido em partes. Depende: F2.1.

### Grupo F3: quem abrir e o que ficou sem conferir (itens 8a, 8b, 12 e 16; PLANO_FUNIL, seção 4, etapas 3 e 4)
- **F3.1** Triagem dos títulos pelas regras, orientadas pela ficha: "serve", "não serve" ou "dúvida"; só sai quem é certeza que não serve e quem tem termo de "Eliminam"; título duvidoso vai para a fila em vez de sair. Depende: F1.2.
- **F3.2** Regra de parada no lugar do número fixo (`escolherParaAbrir`): abrir pela ordem do preço por unidade estimado, com prioridade a quem já mostra no título os termos obrigatórios da descrição, e parar quando nenhum da fila pode mais passar o 10º confirmado. O cálculo usa a pontuação inteira (`pontuar`: preço por unidade, nota, vendidos e confiança), não só o preço. Quem não mostra a medida no título, ou tem variações que o cartão da busca não mostra, não pode ser descartado por essa conta: continua na fila e, se não for aberto, vai para os não confirmados. Importa mais na Shopee (cota). Depende: F3.1.
- **F3.3** Lista "mais baratos não confirmados": no resumo, no CSV e no `.xlsx`, com link e motivo (não aberto, bloqueio, captcha, cota da loja, não julgado pela IA, sem prova); aviso quando os abertos são poucos para os eliminados por termo da descrição. No plano da parte, propor ao usuário se "Possíveis joias" (`joiasPossiveis`, `joiasGoogleBaratas`) entra nessa lista, para não ficarem duas parecidas. Depende: F3.2.

### Grupo F4: coleta larga (itens 8e e 16; PLANO_FUNIL, seção 4, etapa 2)
Depende do diagnóstico de uma busca no celular com o modo amostra ligado (parâmetros de ordenação e de faixa de preço: [não confirmado]).
- **F4.1** Mercado Livre e Magalu: busca por relevância e busca por menor preço com piso (cerca de 35% da mediana de quem "é o produto" na de relevância), com as palavras de busca da ficha. Depende: F3.1.
- **F4.2** O mesmo na Amazon, na Shopee e no Google Shopping. Depende: F4.1.

### Grupo F5: APIs das lojas (PLANO_FUNIL, seção 3)
- **F5.1** Shopee pela API de afiliados. Depende: cadastro aprovado e App ID e Secret do usuário. Se traz descrição e ficha: [não confirmado].
- **F5.2** Mercado Livre pela API com token. Depende: app de desenvolvedor do usuário; se a busca responde com o token: [não confirmado].

### Grupo F6: expandir os vencedores (itens 8e, 9, 14 e 16a, 16b; PLANO_FUNIL, seção 4, etapa 6)
- **F6.1** Google Shopping, página do produto: para o topo, "Todas as lojas" por menor preço, sem "Esgotado" nem "Usado"; cada oferta passa por "é o produto?" (item 9). Precisa de amostra real da página em `tests/dados/`.
- **F6.2** Mercado Livre e Magalu, produto com vários vendedores: usar o "Melhor preço" e as outras opções de compra (itens 14 e 16a); primeiro conferir o que o robô já lê. Precisa de amostra real (`ml_catalogo`).
- **F6.3** Busca pelo código: do anúncio confirmado, tirar EAN e código do modelo e fazer uma busca a mais em cada loja (itens 8e e 16b); como cada loja responde: conferir na própria parte.
- **F6.4** Lojas de fora vindas do Google: leitor genérico do JSON-LD `Product` (descrição e `additionalProperty`), abrindo só as mais baratas que o líder. Depende: F6.1.

### Grupo F7: resultado (item 1; PLANO_FUNIL, seção 4, etapa 7)
- **F7.1** Campo de preferência (custo-benefício × gastar menos) e planilha com duas abas: custo-benefício (por unidade) e mais baratos (total), cada item com a prova. A regra de parada passa a valer para as duas listas: um anúncio de total baixo e preço por unidade alto também tem que ser aberto quando puder entrar nos mais baratos. Depende: F2.1 e F3.2.
- **F7.2** Painel de resultado e resumo reorganizados, mostrando o que mais importa, inclusive a preferência e os não confirmados. Depende: F7.1 e F3.3.

### Avulsas
- **A1** Botão para limpar os campos que por padrão ficam vazios (item 4). Parte pequena.
- **A2** Explicar por que as 47 ofertas do Google não aparecem nem no ranking nem nos eliminados (item 8f): precisa do resumo `.txt` de uma varredura nova.
