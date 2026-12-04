# Handoff do Robô de Compras

Atualizado em 04/12/2026. Substitui todos os handoffs anteriores (1.5.1 a 1.9.1 e o de 02/12/2026).

## Situação
- Versão na main: 1.12.0 (03/12/2026), que inclui a 1.11.0 (parte 2.1: comparador de formatos dos termos) e a 1.12.0 (parte 5.0: modo amostra). Testes locais antes de subir: Node e Playwright, tudo OK.
- Teste real da 1.10.0 em 03/12/2026, busca "kit 2 mamadeira petala avent Philips 260ml" com obrigatório na descrição "SCY903-02": a varredura foi até o fim, mas anúncios mais baratos ficaram de fora. A análise virou os itens 11 a 15 do `MELHORIAS.md` (evidência em `tests/dados/*_20261203_1326_mamadeira_scy903.*`).
- Versão 1.13.0 (parte F1.1: ficha do pedido pela ponte manual) na branch `parte-f1.1`, ainda não na main. Testes locais: Node e Playwright (com o Edge instalado), tudo OK; o erro "google is not defined" nos testes de navegador já existia e vem da página falsa do Google.
- Os testes usam páginas montadas, não as reais.

## Aguardando teste no celular
- Aguardando teste no celular: item 6 (atualização automática pelo endereço raw).
- Aguardando teste no celular: itens 11, 8c e 5 (trecho de formatos), versão 1.11.0.
- Aguardando teste no celular: item 16 (modo amostra, só coleta), versão 1.12.0.
- Aguardando teste no celular: item 17 (ficha do pedido: copiar, enviar ao app, colar a resposta do Gemini), versão 1.13.0.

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
0. Plano "funil com garantia" aprovado e depois mudado (03/12/2026): **IA só pela ponte manual** (usuário leva ao app do Gemini, Hydrogen médio ou alto), sem chave nem API de IA. F1.1 feita (1.13.0). Próxima parte: **F1.2** (a ficha passa a valer no ranking e no filtro), sessão nova com Opus 5.5 no alto.
1. Branch: a F1.1 está na `parte-f1.1` (sobre a `plano-ponte`, que está sobre a `plano-funil`), nada disso na `main`. Enquanto não forem para a main, criar a branch de cada parte a partir da última ainda fora dela (a F1.2, a partir da `parte-f1.1`). Para levar à main quando o usuário disser "pode subir": juntar a `parte-f1.1` (que já traz as duas de plano).
2. Usuário, quando puder: busca da mamadeira "SCY903-02" com o modo amostra ligado (testa a 1.11.0; amostras para F4 e F6) e depois a do purificador "Classe A" (serve à A2); mandar resumo, csv e diagnóstico. Amostras vão para `tests/dados/`.
3. Usuário, quando puder: testar a ficha do pedido no celular (gerar, levar ao Gemini, colar e guardar) e mandar a resposta do Gemini como veio; ela vira amostra em `tests/dados/`.
4. Usuário, quando puder: cadastro de afiliado da Shopee (F5.1) e app de desenvolvedor do ML (F5.2). A chave do Gemini não é mais necessária.
