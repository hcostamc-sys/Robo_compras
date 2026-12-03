# Robô de Compras (userscript)

## O que é
Userscript do Violentmonkey no Firefox do celular (Android). Busca no Mercado Livre, Magazine Luiza, Amazon, Google Shopping e, por último, na Shopee, e ranqueia por custo-benefício. Gera resumo (.txt), planilha (.xlsx e .csv) e, quando há problema, diagnóstico (.json).

## Arquivos (nomes fixos, sem versão)
- `robo-compras.user.js`: o script. A versão fica no cabeçalho (`@version`) e na constante `VERSAO`: os dois sobem juntos. Dividido em NÚCLEO (funções puras, testáveis em Node) e parte do navegador.
- `tests/`: `teste_nucleo.js`, `teste_csv_real.js`, `teste_parsers.js` (Node), `teste_fluxo_navegador.js` e `teste_travamento.js` (Playwright).
- `ARQUITETURA.md`: lojas, ranking, termos, medida, travamentos, saídas. Leia só a seção da parte em que vai mexer.
- `CHANGELOG.md`: histórico. Não leia sem eu pedir. Ao entregar uma versão, acrescente uma entrada curta.
- `HANDOFF.md`: estado atual e pendências.
- `MELHORIAS.md`: lista de falhas e melhorias pedidas pelo usuário, dividida em partes (uma por sessão). Leia só a parte da tarefa da sessão e os itens da lista que ela cita.

## O que o usuário exige (não mude sem eu pedir)
- Ranking por custo-benefício: preço por unidade de medida, nota ajustada, vendidos, descrição, e o frete do Mercado Livre. O frete da Shopee é irrelevante. Reputação do vendedor é dispensada.
- Resultado confiável, sem eu conferir anúncio por anúncio. Nada de serviço de terceiro (sem Apify).
- Rápido e com muita cobertura de anúncios.
- Texto, CSV e XLSX sempre com acentos.

## Regras do projeto
- Não mude o que não foi pedido. Uma tarefa por sessão.
- Não altere `@name` nem `@namespace` do cabeçalho: o Violentmonkey perderia a configuração salva. As linhas `@updateURL` e `@downloadURL` ficam como estão.
- A branch main é o que o celular baixa (atualização automática). Trabalhe em branch separada e só leve para a main quando eu disser "pode subir". Antes de pedir, rode os testes e diga o resultado real.
- Antes de entregar, rode `node tests/teste_nucleo.js ./robo-compras.user.js` e os testes de Node. Mexeu na parte do navegador: rode também os de Playwright. Se algum não puder rodar no ambiente, diga qual e por quê.
- Rode os testes mostrando só as falhas e o resultado final (filtre por `FALHOU`, `TUDO OK` e erros), para gastar menos.
- Antes de finalizar, faça uma checagem do trabalho: releia o diff (`git diff`) procurando erros (sintaxe, nome trocado, caso esquecido, chamada sem o parâmetro novo, texto sem acento) e corrija o que achar antes de entregar. Releia só o diff, não o arquivo inteiro.
- Os testes usam páginas montadas. Nunca diga que algo funciona numa loja real sem eu ter testado no celular: marque [não confirmado].
- Evidência real vem dos arquivos que eu mando (resumo, csv, diagnóstico). Amostra de anúncio real vai em `tests/dados/`.
- Chave de API (se existir): só digitada no formulário e guardada com `GM_setValue`. Nunca no repositório e nunca no CSV, no resumo, no diagnóstico, no rastro nem em log.

## Regras gerais (uso pelo celular, onde o meu CLAUDE.md global não vale)
- Português do Brasil com acentuação completa. Omitir acentos é erro grave.
- Código: respostas curtas. Quando eu perguntar o porquê, explique passo a passo.
- Seja honesto e direto. Se houver jeito melhor, diga em 1 a 3 linhas. Não invente comandos, arquivos nem fatos.
- Mudança grande: mostre o plano e espere meu ok.
- Ao iniciar, leia o HANDOFF.md e resuma em 3 linhas.
- Quando eu disser "encerrar", atualize o HANDOFF.md (máx. 30 linhas): situação, pendências com [não confirmado], próximos passos.
