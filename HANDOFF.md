# Handoff do Robô de Compras

Atualizado em 03/12/2026. Substitui todos os handoffs anteriores (1.5.1 a 1.9.1 e o de 02/12/2026).

## Situação
- Versão na main: 1.10.0 (parte 1.1: tira do ranking quem não é o produto buscado).
- Teste real da 1.10.0 em 03/12/2026, busca "kit 2 mamadeira petala avent Philips 260ml" com obrigatório na descrição "SCY903-02": a varredura foi até o fim, mas anúncios mais baratos ficaram de fora. A análise virou os itens 11 a 15 do `MELHORIAS.md` (evidência em `tests/dados/*_20261203_1326_mamadeira_scy903.*`).
- Documentos (CLAUDE.md, MELHORIAS.md, CHANGELOG.md, HANDOFF.md) reorganizados na branch `registro-problemas-mamadeira`, sem mudar o script. Levar para a main quando o usuário disser "pode subir".
- Os testes usam páginas montadas, não as reais.

## Aguardando teste no celular
- Aguardando teste no celular: item 6 (atualização automática pelo endereço raw).

## Pendências e pontos não confirmados
- [não confirmado] `.xlsx` no app Excel do Android. Se acusar arquivo corrompido ou o link não abrir: pedir print da mensagem; conferir o ZIP sem compressão e o `[Content_Types].xml`.
- [não confirmado] Por que o HIPERLINK do CSV falhou no Excel do Android. O CSV mantém a fórmula para o computador; o seletor "Links no arquivo .csv" permite trocar para HYPERLINK ou só o endereço.
- [não confirmado] Comportamento do desafio da Akamai no celular e se a Magalu continuará liberando o robô.
- [não confirmado] Formato real da ficha técnica em cada loja; link curto da Shopee e do ML.
- [não confirmado] Calibragem do fator de confiança (`CONF_PENAL_MAX` é o 1º a rever se o top parecer errado).
- Frete da Magalu não é lido. Frete do ML de 1ª compra é só estimado.
- Se o Firefox abrir o app da Magalu ou da Amazon ao trocar de página ("Abrir links em apps"), o script não roda lá. Convém deixar essa opção desligada.
- Instalação para a atualização automática: uma vez, pelo Firefox do celular, em `https://raw.githubusercontent.com/hcostamc-sys/Robo_compras/main/robo-compras.user.js`, conferindo que substitui o script antigo, sem duplicar.

## Próximos passos
1. Parte 2.1 do `MELHORIAS.md` (comparador de formatos: "SCY903-02" = "SCY903/02", `Classe "A"`), partindo da branch `registro-problemas-mamadeira` ou da main depois de subir os documentos.
2. Depois, pela ordem sugerida no `MELHORIAS.md`: 5.1 → 1.2 → 1.3 → resto.
