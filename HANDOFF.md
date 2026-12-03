# Handoff do Robô de Compras

Atualizado em 03/12/2026. Substitui todos os handoffs anteriores (1.5.1 a 1.9.1 e o de 02/12/2026).

## Situação
- Versão na main: 1.10.0 (parte 1.1: tira do ranking quem não é o produto buscado).
- Teste real da 1.10.0 em 03/12/2026, busca "kit 2 mamadeira petala avent Philips 260ml" com obrigatório na descrição "SCY903-02": a varredura foi até o fim, mas anúncios mais baratos ficaram de fora. A análise virou os itens 11 a 15 do `MELHORIAS.md` (evidência em `tests/dados/*_20261203_1326_mamadeira_scy903.*`).
- Versão 1.12.0 (parte 5.0: modo amostra) na branch `parte-5.0`, feita a partir da `plano-cobertura` (que vem da `parte-2.1`, 1.11.0). Nada disso está na main. Decisão do usuário (03/12/2026): subir 1.11.0 e 1.12.0 juntas quando ele disser "pode subir".
- Os testes usam páginas montadas, não as reais.

## Aguardando teste no celular
- Aguardando teste no celular: item 6 (atualização automática pelo endereço raw).
- Aguardando teste no celular: itens 11, 8c e 5 (trecho de formatos), versão 1.11.0.
- Aguardando teste no celular: item 16 (modo amostra, só coleta), versão 1.12.0.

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
1. Quando o usuário disser "pode subir": levar a `parte-5.0` (com a 1.11.0 e o plano de cobertura) para a main. No celular, repetir a busca da mamadeira com "SCY903-02" com o modo amostra ligado (testa a 1.11.0 e traz as amostras) e mandar resumo, csv e diagnóstico; depois, a do purificador com "Classe A".
2. Com o diagnóstico: guardar as amostras reais em `tests/dados/` e seguir a ordem do `MELHORIAS.md`: 5.1 → 1.2 → 1.3 → 5.4 → 5.3 → 5.5 → 5.6 → 5.7 → resto.
