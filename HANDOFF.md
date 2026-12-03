# Handoff do Robô de Compras

Atualizado em 02/12/2026. Substitui todos os handoffs anteriores (1.5.1 a 1.9.1).

## Situação
- Versão entregue: 1.9.1 (30/11/2026). Ela ainda não foi testada no celular.
- Último teste real: 1.9.0, em 30/11/2026. A varredura foi até o fim: Magalu respondeu com o desafio da Akamai em segundo plano e os 10 anúncios abriram na tela; Amazon leu 10; Google trouxe 44 ofertas; Shopee rodou normal.
- A 1.9.1 corrigiu o aviso "divergente" no "KIT 5 10 20 metros" e trocou a planilha do celular para `.xlsx` com links.
- Os testes usam páginas montadas, não as reais.

## Pendências e pontos não confirmados
- [não confirmado] `.xlsx` no app Excel do Android. Se acusar arquivo corrompido ou o link não abrir: pedir print da mensagem; conferir o ZIP sem compressão e o `[Content_Types].xml`.
- [não confirmado] Por que o HIPERLINK do CSV falhou no Excel do Android. O CSV mantém a fórmula para o computador; o seletor "Links no arquivo .csv" permite trocar para HYPERLINK ou só o endereço.
- [não confirmado] Comportamento do desafio da Akamai no celular e se a Magalu continuará liberando o robô.
- [não confirmado] Formato real da ficha técnica em cada loja; link curto da Shopee e do ML.
- [não confirmado] Calibragem do fator de confiança (`CONF_PENAL_MAX` é o 1º a rever se o top parecer errado).
- Frete da Magalu não é lido. Frete do ML de 1ª compra é só estimado.
- Se o Firefox abrir o app da Magalu ou da Amazon ao trocar de página ("Abrir links em apps"), o script não roda lá. Convém deixar essa opção desligada.

## Feito em 02/12/2026
- Repositório reorganizado (nomes fixos, `tests/`, documentos) e atualização automática no cabeçalho (`@updateURL`/`@downloadURL` na main). Script sem outra mudança; testes iguais aos de antes.
- [não confirmado] Atualização automática no Violentmonkey do Android: depende da instalação pelo endereço raw (passo 1).

## Próximos passos
1. Instalar uma vez pelo Firefox do celular: `https://raw.githubusercontent.com/hcostamc-sys/Robo_compras/main/robo-compras.user.js`. Conferir que substitui o script antigo, sem duplicar.
2. Testar a 1.9.1 no celular com a busca "Fita led 5m rgb": abrir a `.xlsx` e tocar em "Abrir"; conferir o "KIT 5 10 20 metros" (5 m e 20 m, sem divergência). Mandar resumo, `.csv` e diagnóstico.
3. Melhorias pelas partes do `MELHORIAS.md` (1.1, 1.2, 2.1…), uma parte por sessão do Claude Code, testando no celular entre uma e outra.
4. Chave de API para decisões inteligentes (ligada aos itens 2, 5 e 7 do `MELHORIAS.md`), em sessão própria.
