# Handoff detalhado: nova direção do Robô de Compras (plano "funil com garantia")

Escrito em 03/12/2026, no fim de uma sessão longa de discussão (sem código alterado). Versão do script: 1.12.0 (igual na `main`). Este arquivo complementa o `HANDOFF.md` (estado curto) e o `MELHORIAS.md` (lista de itens). **O usuário aprovou o plano em 03/12/2026** e o `MELHORIAS.md` foi reescrito com ele; as partes e as regras da IA que valem são as de lá (seção 7).

**Atenção:** a seção 10 mudou a IA para só a ponte manual. Onde as seções 4 a 9 falam em API de IA, chave de IA, Flash Lite ou cota de pedidos, vale a seção 10.

Pasta certa do projeto: `C:\Users\hcost\OneDrive\Documentos\Claude\Buyer_2\Robo_compras`. A pasta `Buyer\Robo_compras` é uma cópia antiga (1.9.1): não usar.

## 1. Como a conversa chegou aqui (resumo fiel)

1. **Ideia do usuário:** parar de deduzir pelo título quem abrir e abrir anúncio por anúncio, no máximo de velocidade sem levar bloqueio, garantindo que descrição e ficha técnica de todos foram lidas. Números que ele sugeriu: ~100 anúncios no ML, 100 na Shopee, 100 na Magalu, 100 na Amazon, ~70 no Google Shopping (entrando nos anúncios de outras lojas ligados ao mesmo produto, ordenados por menor preço); menos, se o catálogo não tiver tudo isso. Em cada loja, 2 buscas ordenadas do menor para o maior preço, tomando cuidado para não pegar anúncio "nada a ver" (ex.: buscando "bebedouro de água", não considerar "filtro para bebedouro de água"; o exemplo vale para qualquer produto). Aceita usar IA via API.
2. **1ª resposta do Claude:** concordou que abrir é melhor que adivinhar, mas apontou: (a) ordenar por menor preço traz a lista mais suja (acessórios, refil, isca), sugeriu piso de preço tirado da busca por relevância e que as 2 buscas sejam uma por relevância e outra por menor preço com piso; (b) abrir dá os dados, mas alguém tem que entender (IA como juíza); (c) gargalo real é Shopee (cota) e Google (bloqueio). Propôs partes 6.1 a 6.4.
3. **O usuário não se convenceu** ("não parece um robô perfeito, vamos esbarrar em muitos problemas") e pediu: pesquisar se já existem projetos prontos e montar, **sem puxar sardinha para as ideias dele nem para as anteriores**, um plano que funcione de verdade.
4. **2ª resposta (a que vale):** pesquisa + plano "funil com garantia" (seções 2 a 5 abaixo). O "abrir 100 por loja" foi trocado por **regra de parada** (número fixo é arbitrário).
5. **Pergunta sobre IA sem pagar:** dá para usar a cota do Claude Pro ou do plano Gemini Plus na API? Resposta pesquisada na seção 6.

## 2. O que já existe (pesquisa de 03/12/2026)

- **Nenhum projeto faz o que o usuário quer** (várias lojas BR + preço por unidade + kits + conferir se o anúncio é o produto).
- Pedaços: `LXSCA7/gorimpo` (ML, Shopee, Enjoei, histórico de preço); `skymagi-d/marketplace-scraping` (Amazon BR + ML, Selenium, Excel); `GabrielZuany/PriceComparator`; scrapers só do ML (`david-adds/mercadolivre-scraper`, `rafaellaurindo/mercadolivre-scraper`). Todos comparam só preço do anúncio e quebram quando a loja muda.
- Pagos (Apify): atores que buscam em Amazon/ML/Magalu/Casas Bahia ou no Buscapé. Só dados brutos. O usuário já vetou serviço de terceiro (CLAUDE.md).
- Comparadores comerciais (Buscapé, Zoom, Google Shopping) funcionam porque as lojas mandam feed; não calculam preço por unidade nem cobrem bem vendedor pequeno da Shopee/ML.
- **IA não chega a 100%:** em testes acadêmicos de "estes dois anúncios são o mesmo produto?" com casos difíceis (WDC Products), o GPT-4 fica por volta de 86% de F1 médio (AnyMatch, arXiv 2409.04073; Peeters e Bizer, arXiv 2310.11244); um estudo de 2026 (arXiv 2611.19418) achou pior em dados reais.

## 3. APIs oficiais das lojas (o que mais muda o jogo)

| Loja | Caminho oficial | Situação |
|---|---|---|
| Shopee | API de afiliados (GraphQL, `https://open-api.affiliate.shopee.com.br/graphql`), `productOfferV2`, busca por palavra; uma ferramenta de terceiro lista ordenação 1=relevância, 2=vendas, 3=maior preço, 4=menor preço, 5=comissão | **Maior virada**: acaba com cota e bloqueio da Shopee. Precisa de cadastro grátis de afiliado em affiliate.shopee.com.br e aprovação (App ID + Secret). [não confirmado] nomes exatos dos parâmetros e se traz descrição e ficha (provavelmente não; só nome, preço, vendas, nota, loja, link) |
| Mercado Livre | API de busca `sites/MLB/search` com token de desenvolvedor (cadastro grátis em developers.mercadolivre.com.br) | Em 03/12 respondeu 403/401 sem login. Com token: [não confirmado] |
| Amazon | PA-API 5 acabou (30/04/2026); a Creators API exige 10 vendas como afiliado em 30 dias | Inviável. Continua lendo a página |
| Magalu | Sem API pública; Lomadee tem ofertas com 10 pedidos/min e dados limitados | Continua lendo a página |
| Google Shopping | Só por serviço pago (vetado) | Continua lendo a página |

Regra do CLAUDE.md que vale para todas as chaves: digitadas só no formulário, guardadas com `GM_setValue`, nunca no repositório, CSV, resumo, diagnóstico, rastro ou log.

## 4. O plano: funil com garantia

**Garantia que dá para prometer (substitui o "100%"):** todo anúncio do topo é conferido com prova, e nenhum anúncio mais barato que o nº 1 some sem aviso; ele aparece em "mais baratos não confirmados", com o motivo.

1. **Entender o pedido (IA, uma vez por busca).** A IA transforma a busca do usuário numa "ficha do que eu quero": unidade natural (bateria por unidade, nunca kg), nomes que o vendedor usa (ex.: "purificador" além de "filtro bebedouro"), equivalências (127V ≈ bivolt ≈ 110/220), o que é acessório/peça (refil, vela, capa, "para …"), faixa de preço plausível, palavras de busca por loja. **O usuário vê e corrige a ficha em ~10 s** antes da varredura. Ataca a raiz dos itens 2, 5, 7, 8d, 13, 15 do MELHORIAS.
2. **Coleta larga e barata.** Página de busca ≈ 50 anúncios por pedido. Em cada loja: busca por relevância + busca por menor preço **com piso** (piso tirado da mediana dos anúncios "é o produto" da busca por relevância, algo como 35%; usar filtro de faixa de preço da própria loja). Shopee e ML pela API, se aprovadas. Parâmetros de ordenação e faixa de preço de cada loja: [não confirmado], conferir nas amostras do modo amostra (1.12.0).
3. **Triagem dos títulos (IA barata + regras).** Cada título vira "serve", "não serve" ou "dúvida". Só sai quem é certeza de não servir (e quem tem termo de "Eliminam"). "Dúvida" vai para a fila de abrir.
4. **Abrir com regra de parada (peça central).** Abrir em ordem de preço por unidade estimado e **parar quando o próximo da fila não pode mais passar o 10º confirmado** (o topo não muda abrindo mais). Quem não pôde ser aberto (bloqueio, captcha, cota) vai para "não confirmados". Substitui o número fixo de abertos (`escolherParaAbrir`) e a parte 5.1.
5. **Juíza com prova (IA).** Para cada anúncio aberto, JSON com: é o produto (sim/não/não sei), atende cada termo do usuário, quantidade, medida por unidade e **um trecho copiado do anúncio que prova**. O robô confere se o trecho existe no texto (título + variação + descrição + ficha); se não existir, resposta tratada como inventada, anúncio com ⚠. As regras atuais (`medidaDaOferta`, `contemTermo`, `ehDoAssunto`…) ficam como segunda opinião e como plano B sem chave/sem internet; discordância entre IA e regra na medida → ⚠. Texto do anúncio é dado, não instrução (cuidado com injeção no prompt).
6. **Expandir os vencedores.** Para os primeiros: outros vendedores da mesma página (catálogo do ML `/p/MLB…`, "Outras opções de compra"; Google "Todas as lojas" ordenado por menor preço, sem "Esgotado" e "Usado"; Magalu com vários vendedores) e busca pelo código do modelo/EAN em cada loja. Lojas de fora vindas do Google: leitor genérico do JSON-LD `Product` (descrição e `additionalProperty`), abrir só as mais baratas que o líder. Absorve as partes 5.3, 5.4 e 5.5.
7. **Resultado.** Duas listas: "gastar menos" (total) e "custo-benefício" (por unidade) — atende o item 1 — cada item com a prova; mais a lista "mais baratos não confirmados" com o motivo.

**Tempo:** a regra de parada costuma abrir bem menos de 100 por loja. Com a API da Shopee, varredura estimada em 10 a 20 min [não confirmado]. Tela do celular ligada (Firefox segura os relógios com a tela apagada).

**Reescrever ou aproveitar:** aproveitar os leitores das lojas (gancho da Shopee, leitores de ML/Magalu/Amazon/Google, `.xlsx`, vigia e rastro) e os testes; trocar a camada que decide (etapas 1, 3, 4, 5). Não começar do zero.

**Riscos que continuam:** aprovação de afiliado não depende de nós; lojas mudam o site (modo amostra ajuda a consertar); IA erra às vezes (a prova e a lista de não confirmados deixam o erro visível, não o eliminam).

### Relação com o MELHORIAS.md (proposta, ainda não aplicada)
- Substituídas ou absorvidas pelo funil: 5.1 (etapa 4), 5.3/5.4/5.5 (etapa 6), 5.6 e 5.7 (praticamente desnecessárias com abrir até a parada), 4.1 (IA = etapas 1, 3, 5), boa parte de 1.2, 1.3, 2.2 e 2.3 (resolvidas pela ficha da etapa 1 e pela juíza), item 1 e 3.2 (etapa 7).
- Continuam como estão: 3.1 (botão limpar), 3.3 (painel), 5.2 (Google 47 ofertas sumidas, precisa de resumo novo), item 6 aguardando teste.
- Regras do CLAUDE.md continuam valendo: uma parte por sessão, correção geral (testes com títulos de 3+ tipos de produto), CHANGELOG/MELHORIAS/HANDOFF ao entregar, branch separada, main só com "pode subir", teste em loja real é do usuário ([não confirmado] até ele testar).

## 5. Ordem de implementação sugerida (cada item = uma sessão; detalhar no MELHORIAS após o ok)
1. **F1** Camada de IA genérica (aceita mais de um provedor: Gemini e Claude), chave no formulário, chamada com `GM_xmlhttpRequest`, saída em JSON validada, plano B pelas regras quando a IA falhar ou estourar limite. Começar pela etapa 1 (ficha do pedido, com tela para o usuário corrigir).
2. **F2** Etapa 5 (juíza com prova conferida) nos anúncios que já são abertos hoje.
3. **F3** Etapa 3 (triagem de títulos) + etapa 4 (regra de parada) + lista "não confirmados".
4. **F4** Etapa 2 (2 buscas por loja, piso de preço). Precisa das amostras reais do modo amostra.
5. **F5** Shopee pela API de afiliados (se aprovada); ML pela API com token (se der).
6. **F6** Etapa 6 (expandir vencedores: catálogo ML, Google "Todas as lojas", busca por código, JSON-LD).
7. **F7** Etapa 7 (duas listas e duas abas no .xlsx, resumo reorganizado).

## 6. IA: qual usar (pesquisa nas páginas oficiais, 03/12/2026)

- **Claude Pro: não serve sem pagar.** Ajuda da Anthropic (30/10/2026): a API é cobrada à parte da assinatura; só Max, Ultra e Team trazem créditos mensais de API. O botão "Obter chaves de API" do claude.ai leva ao Console, com créditos pré-pagos por token. Custo estimado se usar: Claude Haiku 5.5 (US$ 0,10 entrada / US$ 0,50 saída por milhão de tokens) ≈ US$ 0,05 a 0,10 por busca (~470 anúncios × ~800 tokens). Sonnet 5.5 ≈ US$ 1 a 1,50; Opus 5.5 ≈ US$ 2 a 3.
- **Gemini Plus: o plano não vale na API**, mas a API tem **camada gratuita própria**. Página "Google AI plans": a cota do plano vale só dentro do site do AI Studio; Google AI Plus não tem direito aos créditos mensais de API (só Pro, US$ 10/mês, e Ultra). Página de preços: **Gemini 4 Hydrogen (`gemini-4-hydrogen`) é "Free of charge" na camada gratuita** (entrada, saída e cache); pago custa US$ 1,50 / US$ 7,50 por milhão. Cuidados: (1) na camada gratuita o Google usa os dados para melhorar produtos: mandar só título, descrição e ficha de anúncios públicos, nunca CEP nem dado do usuário; (2) limites por projeto, sem tabela fixa: ver no AI Studio (uma busca ≈ 25 chamadas em lotes de 20 anúncios; se cabe no limite diário: [não confirmado]); (3) **não ligar conta de cobrança ao projeto** (fonte não oficial: a partir daí tudo é cobrado). Busca com Google Search não está disponível no gratuito (não precisamos).
- **Decisão proposta:** IA principal = Gemini 4 Hydrogen gratuito; código preparado para trocar por Claude Haiku com créditos sem reescrever; plano B = regras atuais com ⚠.

## 7. Aprovação e decisões (03/12/2026, depois dos prints de limites do AI Studio)
1. Plano aprovado. `MELHORIAS.md` reescrito: partes F1.1 a F7.2 (e depois a F2.4), mais A1 e A2 (antigas 3.1 e 5.2). Isso substitui a lista da seção 5 e a "Decisão proposta" da seção 6.
2. Limites do projeto do usuário: Hydrogen 5/min, 250 mil tokens/min, **20/dia**; Gemini 3.1 Flash Lite 15/min, 250 mil/min, 500/dia. Os 25 pedidos por busca não cabem só no Hydrogen: Hydrogen faz ficha e reconferência; Flash Lite faz triagem e julgamento.
3. Cota esgotada: Flash Lite continua; sem IA nenhuma, regras com ⚠ e os duvidosos mais baratos que o nº 1 em "mais baratos não confirmados".
4. Não usar chaves de várias contas Google para somar cota (os termos das APIs proíbem contornar limites).
5. Item 10 (dois modos): sem seletor; só se o usuário pedir.
6. Gemini Plus: aprovada a ponte manual (parte F2.4, item 17 do `MELHORIAS.md`). Sem automatizar o app, o site ou a linha de comando do Google pela assinatura.

## 8. Ações do usuário (grátis, antes do código)
1. Gerar a chave da API do Gemini no AI Studio, num projeto **sem** cobrança (limites já informados, ver seção 7). Guardar para digitar no formulário depois da F1.1.
2. Pedir cadastro de afiliado da Shopee (affiliate.shopee.com.br) e, aprovado, pegar App ID e Secret no painel Open API.
3. Criar app de desenvolvedor no Mercado Livre (developers.mercadolivre.com.br).
4. Rodar no celular uma busca com o **modo amostra** ligado (1.12.0) e mandar resumo, CSV e diagnóstico (passo 2 do `HANDOFF.md`; as amostras servem para a F4 e a F6).

## 9. Como começar a próxima sessão
- Pasta: `Buyer_2\Robo_compras`.
- Pedir: "Faça a parte F1.1 da MELHORIAS.md". Branch: ver o `HANDOFF.md`.

## 10. Decisão de 03/12/2026 (depois da seção 7): só a ponte manual
1. O usuário decidiu: "só a ponte". A única IA é o Gemini 4 Hydrogen usado por ele no app do Gemini, no nível médio ou alto. Sem chave, sem API de IA, sem Flash Lite. A antiga F1.1 (camada de API) não foi implementada; o `MELHORIAS.md` foi reescrito.
2. Continua o funil das seções 2 a 5. Muda quem faz a IA: etapa 1 (ficha) e etapa 5 (juíza) vão pela ponte, 2 idas por busca; etapa 3 (triagem) fica só com as regras, orientadas pela ficha.
3. Perda aceita: sem IA durante a varredura, um anúncio barato com título ruim depende das regras e da regra de parada para ser aberto; o que não for aberto aparece em "mais baratos não confirmados".
4. As chaves das lojas (F5.1 Shopee, F5.2 Mercado Livre) não são chaves de IA e continuam no plano.
5. A conferência da API feita no mesmo dia (modelos `gemini-4-hydrogen` e `gemini-3.1-flash-lite`, Interactions API) fica sem uso.

## Fontes
- GitHub: github.com/LXSCA7/gorimpo · github.com/skymagi-d/marketplace-scraping · github.com/GabrielZuany/PriceComparator · github.com/gregojoao/shopee-affiliate (endpoint BR da Shopee)
- Apify (ordenação da API da Shopee): apify.com/viralanalyzer/shopee-affiliate-products/input-schema
- Mercado Livre: developers.mercadolivre.com.br/pt-br/itens-e-buscas
- Amazon: affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation
- Lomadee: ce-docs.keywordrush.com/modules/affiliate/lomadeeproducts
- IA e matching: arxiv.org/pdf/2310.11244 · arxiv.org/pdf/2409.04073 · arxiv.org/pdf/2611.19418
- Anthropic: support.claude.com/en/articles/9876003
- Google: aistudio.google.com/docs/google-ai-plans · aistudio.google.com/docs/pricing · klymentiev.com/blog/gemini-api-free-tier (não oficial)
