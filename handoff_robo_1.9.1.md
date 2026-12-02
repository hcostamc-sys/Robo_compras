# Handoff — Robô de Compras 1.9.1

30/11/2026 · Heric Costa

Este handoff substitui o da 1.9.0. O que estava nos handoffs 1.9.0, 1.8.1, 1.8.0, 1.7.0, 1.6.0 e 1.5.1 e não aparece aqui continua valendo (lojas, ranking, termos de título × descrição, ficha técnica, ritmo da Shopee, travamentos, rastro).

## Prompt para colar na nova conversa

Arquivos a anexar: `robo_compras_1.9.1.user.js`, este handoff e, se já tiver rodado a 1.9.1, `robo_resumo_<data>.txt`, `robo_planilha_<data>.csv` e `robo_diagnostico_<data>.json` (se existir). A `.xlsx` é só para o Heric abrir no celular; para análise, o `.csv` basta.

```text
Estou continuando o projeto "Robô de Compras" (userscript do Violentmonkey no Firefox do celular que busca no Mercado Livre, Magazine Luiza, Amazon, Google Shopping e, por último, na Shopee, e ranqueia por custo-benefício). Anexei o script na versão 1.9.1 e o handoff. Leia o handoff inteiro antes de responder.

Tarefa agora: [descreva aqui].

Regras: não mude o que não for pedido; antes de entregar, rode teste_nucleo_1.9.1.js e teste_csv_real_1.9.1.js (Node), teste_parsers_1.9.1.js e, se mexer na parte do navegador, teste_fluxo_navegador_1.9.1.js e teste_travamento_1.9.1.js (Playwright); suba a versão no cabeçalho e na constante VERSAO; mantenha todos os acentos nos textos, no CSV e na XLSX.
```

## Situação

- **Versão atual:** 1.9.1, entregue em 30/11/2026.
- **Teste real da 1.9.0 (30/11/2026, 07:16):** a varredura foi até o fim. A Magalu respondeu com o desafio da Akamai em segundo plano, e os 10 anúncios abriram na tela sem problema (a correção da 1.8.1 funcionou). Amazon leu 10, Google trouxe 44 ofertas e a Shopee rodou normal.
- **Dois problemas relatados pelo Heric nesse teste** (corrigidos na 1.9.1):
  1. **Aviso de "divergente" na variação de 5 m** do anúncio da Shopee "KIT 5 10 20 metros de Fita Led 5050 Rgb Fonte Controle 44 Tecla…" (item 1099815630.22493246242). Ao abrir o anúncio, estava tudo certo.
  2. **Links da planilha não clicáveis.** Ele abre a planilha no **app Excel do Android**.

## Causas (fato do código da 1.9.0)

1. **"KIT 5 10 20 metros":** a lista de medidas separada só por espaço não era reconhecida como lista. A regra de kit lia "KIT 5" como "kit com 5 unidades" e só "20 metros" como medida. Com isso, a variação "5 metros 44 teclas c/FONTE" conflitava com o "kit de 5" do título e virava "medida ambígua" (o aviso que ele viu). A variação "20 metros 2 controles" saía como 100 m (5 × 20).
2. **Links:** a 1.9.0 escrevia `=HIPERLINK("url";"Abrir")` no CSV. O app Excel do Android abriu o CSV mas não transformou a fórmula em link. O motivo exato (fórmula tratada como texto ao importar CSV, ou o nome da função) não foi isolado \[não confirmado\]. Por isso a solução foi não depender de fórmula.

## O que mudou na 1.9.1

### Medida (NÚCLEO)

- `RE_QTD` (kit): novo lookahead negativo `(?!(?:\s+\d{1,3}){2,}\s*UN_MEDIDA)`. "KIT 5" não é quantidade quando vem seguido de mais dois ou mais números e uma unidade.
- `medidasDoTexto`: nova passada para listas separadas por espaço, por unidade. Exige 3 ou mais números, em ordem estritamente crescente, com primeiro × 40 ≥ último, e acrescenta os números anteriores como medidas possíveis.
- Resultados conferidos: título "KIT 5 10 20 metros…" + variação "5 metros 44 teclas c/FONTE" dá 5 m; + "20 metros 2 controles" dá 20 m (antes 100 m); título sozinho dá ambíguo (não escolhe medida). "Kit 3 5m" continua 15 m (3 × 5).

### Planilha .xlsx com links de verdade

- O robô agora baixa **`robo_planilha_<data>.xlsx`** primeiro e, 700 ms depois, o `.csv` de sempre (que continua igual, para análise).
- A XLSX é gerada no próprio script, sem biblioteca: ZIP sem compressão (`zipArmazenado`, com `crc32`), textos inline, planilha "Robô de Compras".
- Coluna **Link**: célula "Abrir" (azul sublinhado) com hiperlink externo de verdade (relação no `sheet1.xml.rels`) apontando para o endereço da última coluna. Não usa fórmula.
- Números em formato brasileiro viram números de verdade; colunas "(R$)" com 2 casas. Cabeçalho congelado, filtro automático (com o nome `_xlnm._FilterDatabase`) e largura das colunas ajustada.
- Funções novas no NÚCLEO, todas exportadas: `lerCSVTexto`, `crc32`, `utf8`, `zipArmazenado`, `xmlEsc`, `colLetra`, `celulaXLSX`, `gerarXLSX(csvTexto)`. A XLSX é montada a partir do próprio texto do CSV, então as duas têm sempre as mesmas 23 colunas.
- Se a geração da XLSX der erro, o `try/catch` registra e o CSV sai do mesmo jeito.
- Formulário: o seletor passou a se chamar "Links no arquivo .csv", com a dica de que no celular a planilha para abrir é a `.xlsx`. A tela final diz para abrir a `.xlsx` e mandar o `.txt` e o `.csv` para o Claude.

## Como foi testado

- Node: `teste_nucleo_1.9.1.js` 191 de 191 (inclui o caso real "KIT 5 10 20 metros" e a XLSX: ZIP íntegro, CRC, hiperlinks, números). `teste_csv_real_1.9.1.js` com a planilha real da 1.8.1: tudo ok.
- Chromium: `teste_parsers_1.9.1.js` tudo ok. Fluxo completo com e sem Parar: `CONFERE 1.7.0`, `1.8.0`, `1.9.0` e `CONFERE 1.9.1` (`xlsx_baixado`, `xlsx_zip`, `xlsx_com_links`, `csv_baixado`) todos `true`, sem erro de JavaScript. Travamentos (`akamai`, `akamai_preso`, `semrobo`, `apaga`): `CONFERE 1.8.1` todos `true`, sem erro, e as falhas registradas são as que cada cenário provoca de propósito.
- XLSX gerada com os dados reais (183 linhas × 23 colunas): o openpyxl leu tudo, com cabeçalho congelado em A2, filtro A1:W183, preços numéricos com formato 0,00 e os endereços certos nos hiperlinks. O LibreOffice abriu a XLSX e exportou 182 links "Abrir" funcionando.
- **Limite dos testes:** páginas e respostas montadas por mim, não as reais. A XLSX **não foi aberta no app Excel do Android** aqui.

## Pendências e pontos não confirmados

- **\[não confirmado\] XLSX no app Excel do Android.** Validada com openpyxl e LibreOffice, que seguem o mesmo formato Office Open XML, mas não no app do Heric. Se o app disser que o arquivo está corrompido ou os links não abrirem, pedir print da mensagem e conferir primeiro o ZIP sem compressão e o `[Content_Types].xml`.
- **\[não confirmado\] Por que o HIPERLINK no CSV não funcionou** no Excel do Android (ver Causas, item 2). A XLSX contorna o problema; o CSV continua com a fórmula para quem abrir no computador.
- Continuam valendo as pendências da 1.9.0: link curto da Shopee e do ML não aberto daqui; formato real da ficha em cada loja; heurística de acessório. E as da 1.8.1 (Akamai no celular), 1.8.0 (frete da Magalu) e 1.7.0 (calibragem da confiança).
- A regra de lista por espaço exige ordem crescente. Uma lista fora de ordem ("KIT 20 5 10 metros") não é reconhecida e cai na regra antiga.

## Próximos passos

1. Instalar a 1.9.1 no Violentmonkey, substituindo o script inteiro. Conferir "Robô de Compras 1.9.1" na tela.
2. Rodar a mesma busca ("Fita led 5m rgb").
3. Abrir `robo_planilha_<data>.xlsx` no app Excel e tocar em "Abrir" na coluna Link.
4. Conferir que as variações do "KIT 5 10 20 metros" saíram cada uma com a própria medida (5 m, 20 m…), sem aviso de divergência.
5. Mandar o resumo, o `.csv` e o diagnóstico (se houver), e dizer se a `.xlsx` abriu e se os links funcionaram.
