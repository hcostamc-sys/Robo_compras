const R = require(require('path').resolve(process.argv[2])); // caminho a partir da pasta onde o comando roda
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHOU:', msg); } else console.log('ok  ', msg); };
// 1.9.0: leitor de CSV de verdade (a fórmula do link tem ";" dentro das aspas)
function lerCSV(t) { const rows = []; let row = [], f = '', q = false; t = t.replace(/^\ufeff/, ''); for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ';') { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; } if (f || row.length) { row.push(f); rows.push(row); } return rows; }
// 1) medidas do handoff
const esp = [
  ['1 unidade', 'Silicone Lubrificante Em Spray 300ml Unipega Fechadura Dobradiça 1 ou 2 unidades', '300 ml'],
  ['1', '1 e 2 Unidades de Silicone Spray Lubrificante Unipega 300ml - Para Esteira', '300 ml'],
  ['', 'Silicone Lubrificante Em Spray 300ml Unipega Fechadura Dobradiça 1 ou 2 unidades', 'quantidade ambígua (o título oferece várias quantidades)'],
  ['', 'Kit 06 Spray Silicone Protetivo Mundial Prime Mp10 300ml', '1800 ml (6 × 300)'],
  ['LAVANDA', 'KIT COM 6 UNIDADES - Silicone Spray 300ml Mp10 Mundial Prime', '1800 ml (6 × 300)'],
  ['', 'KIT COM 3 UNIDADES - SILICONE Spray 300ml Mp10', '900 ml (3 × 300)'],
  ['', 'Fita LED 5m 12v 2835 kit 2 rolos', '10 m (2 × 5)'],
  ['2 unidades', 'Silicone Lubrificante Em Spray 300ml Unipega Fechadura Dobradiça 1 ou 2 unidades', '600 ml (2 × 300)'],
  // novos da 1.6.0
  ['', 'Silicone Spray Wd40 Un 300ml', '300 ml'],
  ['2 latas', 'Silicone Spray 300ml', '600 ml (2 × 300)'],
  ['', 'Kit de 3 Silicone Spray 300ml', '900 ml (3 × 300)'],
  ['', 'Kit 10 metros fita led', '10 m'],
  ['', 'Galão 5.000 ml detergente', '5000 ml'],
  ['2x', 'Silicone 300ml 1 ou 2 unidades', '600 ml (2 × 300)'],
  ['', 'Luva 2 pares', '2 un'],
  ['', 'Silicone 6x300ml', '1800 ml (6 × 300)'],
  ['', 'Fita LED x5m', 'sem medida'],
  ['', 'Silicone Spray 1.5L', '1500 ml'],
  ['', 'Kit 3 Frascos Óleo 100ml', '300 ml (3 × 100)'],
  ['', 'Óleo 100ml 1, 2 ou 3 frascos', 'quantidade ambígua (o título oferece várias quantidades)'],
  ['', 'Silicone Spray 300ml 2 Unidades', '600 ml (2 × 300)'],
  ['', 'Spray Aerosol 400ml 250g', '250 ml [pelo peso: o texto diz 400 ml e 250 g]']
];
for (const [v, t, e] of esp) { const m = R.medidaDaOferta(v, t); ok((m.texto || m.motivo) === e, `medida "${v}" | ${t} → ${m.texto || m.motivo}`); }

// 2) escolha de quem abrir (handoff)
const it = (nome, preco, nota, n, v, k) => ({ nome, preco, nota, n_aval: n, vendidos: v, chave: k });
const l = [];
for (let i = 0; i < 30; i++) l.push(it('Kit 6 Silicone Spray 300ml loja' + i, 60 + i, 4.5, 3, 5, 'k' + i));
l.push(it('Silicone Em Spray Lubrificante Unipega 300ml', 18.99, 4.9, 516, 893, 'oficial'));
ok(R.escolherParaAbrir(l, 10, [], 4.7, 'silicone spray').some((x) => x.chave === 'oficial'), 'escolherParaAbrir inclui o anúncio oficial');

// 3) ranking com variações da Shopee + ML
const an = [
  { loja: 'Shopee', chave: 'S1.1', titulo: 'Silicone Spray Lubrificante 300ml 1 ou 2 unidades', link: 'https://s/1', nota: 4.9, n_aval: 516, vendidos: 893, frete: 0, descricao: 'lubrificante',
    variacoes: [{ nome: '1 unidade', preco: 18.99, preco_antes: 23.99, estoque: 120, tem_estoque: true }, { nome: '2 unidades', preco: 34.9, preco_antes: null, estoque: 0, tem_estoque: false }, { nome: 'Lavanda', preco: 19.99, tem_estoque: true }, { nome: '3 unidades', preco: 49.9, estoque: 7, tem_estoque: true }] },
  { loja: 'Mercado Livre', chave: 'MMLB1', titulo: 'Kit 6x Silicone Spray Lubrificante Mp10 300ml', link: 'https://m/1', nota: 4.8, n_aval: 180, vendidos: 1000, frete: 0, frete_info: '', descricao: '',
    variacoes: [{ nome: '', preco: 68.0, preco_antes: 80, tem_estoque: true }] },
  { loja: 'Mercado Livre', chave: 'MMLB2', titulo: 'Kit 12x Silicone Spray Mp10 300ml', link: 'https://m/2', nota: 4.9, n_aval: 494, vendidos: 5000, frete: 0, descricao: '',
    variacoes: [{ nome: '', preco: 127.12, tem_estoque: true }] }
];
const cfg = { busca: 'silicone spray', obrig: ['lubrificante'], elim: [] };
const res = R.calcularRanking(an, cfg, an);
res.quase = R.quasePassaram(an, res, cfg, an); res.joias = []; res.obrig = cfg.obrig;
const g = res.ordemGrupos[0];
ok(g === 'volume', 'grupo principal é volume');
// 1.7.0: o Kit 12x não tem "lubrificante", mas é o mesmo produto (Mp10, 300 ml) do Kit 6x que tem: volta marcado
ok(res.ranking[g][0].chave === 'MMLB2' && /mesmo produto de: Kit 6x/.test(res.ranking[g][0].resgate), 'Kit 12x volta pelo mesmo produto e fica em 1º');
ok(res.ranking[g][1].chave === 'MMLB1', 'nº 2 é o kit 6 do ML');
const vv = R.variacoesDoAnuncio(res, 'S1.1');
console.log(JSON.stringify(vv, null, 0));
ok(vv.total === 4, 'Shopee: 4 variações listadas');
ok(vv.lista[0].escolhida && vv.lista[0].nome === '3 unidades', 'a variação escolhida (mais barata por ml) vem primeiro');
ok(vv.lista.some((v) => v.nome === '2 unidades' && v.situacao === 'sem estoque'), '2 unidades aparece como sem estoque');
ok(vv.lista.some((v) => v.nome === 'Lavanda' && /fora: quantidade ambígua/.test(v.situacao)), 'Lavanda aparece fora por quantidade ambígua');
ok(vv.com_estoque === 3, 'com estoque = 3');
ok(R.descontoTxt(18.99, 23.99) === 'de R$ 23,99, −21%', 'desconto: ' + R.descontoTxt(18.99, 23.99));
ok(res.quase.length === 0, 'Kit 12x não aparece mais em "eliminados só pelo termo obrigatório" (já está no ranking)');

// 4) CSV e resumo
const csv = R.gerarCSV(res);
const linhas = csv.replace(/^﻿/, '').trim().split('\r\n');
const tab = lerCSV(csv);
const nCab = tab[0].length;
ok(nCab === 23 && tab.every((x) => x.length === nCab), `CSV: todas as linhas com ${nCab} colunas (23 na 1.9.0)`);
ok(/Preço antes do desconto \(R\$\);Estoque;Fator de confiança;Alertas;Endereço do anúncio$/.test(linhas[0]), 'CSV: colunas novas no fim (1.9.0: endereço do anúncio)');
ok(tab.some((x) => x[4] === '1 unidade' && x[5] === '18,99' && x[18] === '23,99' && x[19] === '120' && x[20] === '1,00' && x[21] === ''), 'CSV: preço antes, estoque e confiança da variação');
ok(linhas.some((x) => /Kit 12x.*;no ranking \(termo obrigatório pelo mesmo produto\);.*;1,00;"termo obrigatório aceito pelo produto: sem ""lubrificante"", mas é o mesmo produto de: Kit 6x/.test(x)), 'CSV: alerta do termo aceito pelo mesmo produto');
ok(/Posição|Situação|Anúncio|Variação/.test(linhas[0]), 'CSV com acentos');
const resumo = R.gerarResumo(res, cfg, { data: 'x', nBuscaShopee: 1, nBuscaML: 2, nVisitados: 3, avisos: [], falhas: [] });
ok(/Variações lidas \(4, 3 com estoque\)/.test(resumo), 'resumo traz as variações');
ok(/de R\$ 80,00, −15%/.test(resumo), 'resumo traz o desconto do ML');
ok(/60% preço por unidade .* 30% nota ajustada .* 10% vendidos/.test(resumo), 'resumo: pesos sem casas decimais estranhas');
console.log(resumo.split('\n').slice(0, 25).join('\n'));

// 5) ordem: ML sempre antes da Shopee
const e1 = { i: -1, tarefas: [{ t: 'shopee_busca', p: 0 }, { t: 'shopee_busca', p: 1 }, { t: 'selecionar' }, { t: 'fim' }] };
ok(R.posicaoAntesDaShopee(e1) === 0, 'ML entra antes da 1ª busca da Shopee');
const e2 = { i: 1, tarefas: [{ t: 'ml_busca', p: 1 }, { t: 'ml_busca', p: 2 }, { t: 'shopee_busca', p: 0 }, { t: 'selecionar' }, { t: 'fim' }] };
ok(R.posicaoAntesDaShopee(e2) === 2, 'plano B do ML entra depois da busca do ML e antes da Shopee');
const e3 = { i: -1, tarefas: [{ t: 'selecionar' }, { t: 'fim' }] };
ok(R.posicaoAntesDaShopee(e3) === 0, 'sem Shopee: ML entra antes da seleção e do fim');

// 6) lerProdutoShopee com estoque e preço antes
const pdp = JSON.stringify({ data: { item: { item_id: 9, shop_id: 8, title: 'X', models: [{ name: 'A', price: 1899000, price_before_discount: 2399000, stock: 120, has_stock: true }, { name: 'B', price: 2000000, stock: 0, normal_stock: 0 }] }, product_review: { rating_star: 4.9, total_rating_count: 516, historical_sold: 893 } } });
const pp = R.lerProdutoShopee(pdp);
ok(pp.variacoes[0].estoque === 120 && pp.variacoes[0].preco_antes === 23.99 && pp.variacoes[1].tem_estoque === false, 'lerProdutoShopee: estoque, preço antes e sem estoque');
// 7) lerEstadoML com preço antes
const st = R.lerEstadoML('{"price":68,"original_price":80,"x":1} "reviews":{"rating":4.8,"amount":180}');
ok(st.preco === 68 && st.preco_antes === 80, 'lerEstadoML: preço antes do desconto');
const st2 = R.lerEstadoML('{"price":68,"original_price":null}');
ok(st2.preco === 68 && st2.preco_antes == null, 'lerEstadoML: sem desconto');
// 8) anúncio gêmeo não volta com variação pior
const mk = (k) => ({ loja: 'Shopee', chave: k, titulo: 'Silicone Spray Kit 300ml', link: 'x', nota: 4.9, n_aval: 516, vendidos: 893, descricao: '', variacoes: [{ nome: '3 latas', preco: 42, tem_estoque: true }, { nome: '2 latas', preco: 30, tem_estoque: true }] });
const rg = R.calcularRanking([mk('a'), mk('b')], { obrig: [], elim: [] }, []);
ok(rg.ranking.volume.length === 1, 'gêmeo pulado não volta com a variação pior');
// ===================== 1.7.0 — escolha dos vencedores =====================
// 9) fator de confiança: sobe rápido e satura
const fc = R.fatorConfianca;
ok(fc(0, 0) === 0.85 && fc(10, 0) === 0.925 && fc(null, 100) === 0.925 && fc(200, 0) > 0.99 && fc(2000, 0) - fc(200, 0) < 0.01, `confiança: 0→${fc(0, 0)}, 10→${fc(10, 0)}, 100 vendidos→${fc(null, 100)}, 200→${fc(200, 0)}, 2000→${fc(2000, 0)}`);
ok(R.percentil([1, 2, 3, 4, 5], 0.5) === 3 && Math.abs(R.percentil([10, 20], 0.1) - 11) < 1e-9, 'percentil com interpolação');

// 10) dados de 28/11 (tabela do handoff 1.5.1): poucos avaliados não ganham por 7% de diferença
const h = (k, loja, titulo, preco, nota, n, v) => ({ loja, chave: k, titulo, link: 'https://x/' + k, nota, n_aval: n, vendidos: v, frete: 0, descricao: 'lubrificante', variacoes: [{ nome: '', preco, tem_estoque: true }] });
const dados = [
  h('a', 'Mercado Livre', 'Kit 06 Spray Silicone Protetivo Mundial Prime Mp10 300ml', 63.0, 4.8, 5, 25),
  h('b', 'Mercado Livre', 'Kit 6x Silicone Spray Mp10 300ml Mundial Prime', 68.04, 4.8, 180, 1000),
  h('c', 'Mercado Livre', 'Kit 03 Spray Silicone Protetivo Mundial Prime Mp10 300ml', 34.74, 4.9, 39, 100),
  h('d', 'Mercado Livre', 'Kit 3 Silicone Spray Top Power Clean 450ml Solufix', 52.11, null, null, 3),
  h('e', 'Shopee', 'Kit 4 Spray Silicone Desmoldante Resina Epóxi 400ml', 76.0, 5, 32, 59),
  h('f', 'Mercado Livre', 'Kit 3 Silicone Spray Lubrificante 300ml Brilho Couro Esteira', 45.45, 4.9, 194, 1000),
  h('g', 'Mercado Livre', 'Kit 3 Silicone Spray Lubrificante 300ml Brilho Couro Protege', 45.0, 4.9, 58, 100),
  h('i', 'Mercado Livre', 'Silicone Spray Mp10 300ml Mundial Prime', 15.3, 5, 5, 50),
  h('j', 'Mercado Livre', 'Silicone Spray Mp10 300ml Mundial Prime (catálogo)', 18.99, 4.8, 2159, 10000),
  h('k', 'Mercado Livre', 'Silicone Spray Top Power Clean 450ml Solufix', 24.03, 5, 1, 4),
  h('l', 'Shopee', 'Silicone Em Spray Lubrificante Multiuso Unipega De 300ml', 18.99, 4.9, 516, 893)
];
const r10 = R.calcularRanking(dados, { busca: 'silicone spray', obrig: ['lubrificante'], elim: [] }, dados);
const top = r10.ranking.volume;
console.log('   Ranking 1.7.0 com os dados de 28/11:\n' + top.map((o) => `   #${o.posicao} ${o.titulo.slice(0, 55).padEnd(55)} ${o.preco_unidade.toFixed(2)} conf ${o.confianca} → ${o.pontos}`).join('\n'));
const pos = (k) => top.find((o) => o.chave === k).posicao;
ok(pos('b') < pos('a'), 'Kit 6x com 180 avaliações passa à frente do Kit 06 com 5 avaliações (7% mais barato)');
ok(pos('d') > pos('c') && pos('d') > 3, 'Solufix sem avaliações sai do top 3');
ok(pos('l') < 11, 'Unipega oficial (516 avaliações) sobe');

// 11) preço fora da curva não achata a nota de preço de todos e fica marcado
const fora = [];
for (let i = 0; i < 9; i++) fora.push(h('n' + i, 'Shopee', `Silicone Spray Lubrificante Marca${i} 300ml`, 18 + i, 4.8, 100, 300));
fora.push(h('isca', 'Shopee', 'Silicone Spray Lubrificante Isca 300ml', 3, 4.8, 100, 300));
const r11 = R.calcularRanking(fora, { obrig: [], elim: [] }, fora);
const isca = r11.todas.find((o) => o.chave === 'isca'), n0 = r11.todas.find((o) => o.chave === 'n0');
ok(isca.preco_suspeito && !n0.preco_suspeito, 'preço 6× mais barato que o grupo fica marcado como suspeito');
ok(n0.pontos > 85, `o 2º mais barato não é achatado pelo preço-isca (${n0.pontos} pontos; na 1.6.0 o preço-isca virava a referência e ele ficava com uns 49)`);
ok(/muito abaixo dos outros/.test(R.alertasDaOferta(isca, r11).join()), 'alerta do preço suspeito');

// 12) termo: começa no início da palavra
ok(R.contemTermo('silicone lubrificantes', 'lubrificante'), 'termo: plural acha');
ok(!R.contemTermo('silicone produto bom', 'pro', true) && R.contemTermo('silicone produto bom', 'pro*', true), 'termo que elimina: "pro" não acha "produto"; "pro*" acha');
ok(R.contemTermo('fita rgbw 5m', 'rgb') && !R.contemTermo('fita rgbw 5m', 'rgb', true) && R.contemTermo('fita rgbw 5m', 'rgb*', true) && R.contemTermo('luvas usadas e usados', 'usado', true), 'termo que elimina: "rgb" não acha "rgbw", "rgb*" acha; "usado" acha "usados"');
ok(R.contemTermo('fonte 12 v bivolt', '12v') && !R.contemTermo('motor 124v', '24v'), 'termo: "12 v" = "12v"; "24v" não acha "124v"');
// 12a) 2.1: comparador de formatos (títulos reais da planilha de 03/12/2026 e prints do usuário, mais outros produtos)
{
  const C = (texto, termo, inteira) => R.contemTermo(texto, termo, inteira);
  // código de modelo (mamadeira, item 11)
  ok(C('Kit 2 Mamadeiras Petala 260ML Philips AVENT SCY903/02', 'SCY903-02'), 'código: "SCY903-02" acha "SCY903/02" (título real da Magalu)');
  ok(['scy 903 02', 'SCY903 02', 'scy90302', 'SCY 903-02', 'Philips Avent (SCY903/02)', 'modelo: scy903.02'].every((t) => C('Mamadeira ' + t + ' 260ml', 'SCY903-02')), 'código: espaço, hífen, barra, ponto, parênteses ou nada entre as partes');
  ok(!C('Mamadeira Pétala 3.0 260ml Scy903/01 Philips Avent', 'SCY903-02') && !C('Philips Avent (SCY903/021)', 'SCY903-02') && !C('Kit SCY903-021', 'SCY903/02'), 'código: não acha SCY903/01 nem SCY903-021');
  ok(C('Bateria Dewalt 20V 5Ah DCB205-B3', 'dcb205') && C('Bateria DCB 205 B3 Dewalt', 'DCB205-B3') && !C('Bateria DCB2050', 'DCB205'), 'código: bateria DCB205-B3 (outro produto)');
  // classe com aspas (purificador, item 8c)
  ok(['Filtragem Classe "A"', 'Filtragem Classe A (INMETRO)', 'certificação do Inmetro Classe A', 'Possui filtragem classe A.', 'Classe-A', 'Classe: A', 'classe “A” de eficiência'].every((t) => C('purificador de agua ' + t, 'Classe A')), 'Classe A acha Classe "A", Classe-A, Classe: A, aspas curvas');
  ok(!C('purificador classe alta qualidade', 'Classe A') && !C('primeira classe. A garantia é de 1 ano', 'Classe A') && !C('filtro classe AA', 'Classe A'), 'Classe A não acha "classe alta", "classe. A garantia" (fim de frase) nem "classe AA"');
  // medidas e unidades (fita LED, item 5)
  ok(['Fita LED 5m', 'Fita LED 5 m', 'Fita LED 5 metros', 'Fita LED 5mts', 'Fita LED 5 Metro'].every((t) => C(t, '5m')) && C('fita led 5m', '5 metros'), 'medida: 5m = 5 m = 5 metros = 5mts');
  ok(!C('Fita LED 5mm largura', '5m') && !C('Fita LED 1.5m', '5m') && !C('Fita LED 1,5 m', '5m') && !C('Fita 15m', '5m'), 'medida: "5m" não acha 5mm, 1.5m, 1,5 m nem 15m');
  ok(C('cabo 1.5 m', '1,5m') && C('cabo 1,5 metros', '1,5m') && !C('cabo 15m', '1,5m'), 'medida: decimal 1,5m = 1.5 m; não acha 15m');
  ok(['Fita LED 5/8/10 m', 'Fita LED 5|8|10m', 'Fita LED 5, 8, 10 metros', 'Fita LED 5,8,10m', 'Fita LED 5 / 8 / 10 mts', 'Fita LED 5 e 8 m', 'Fita LED 5m/8m/10m'].every((t) => C(t, '8m')), 'lista: 8m acha 5/8/10 m, 5|8|10m, 5, 8, 10 metros, 5,8,10m, 5 e 8 m');
  ok(!C('Fita LED 5/10/15 m', '8m') && !C('Fita LED 5,8m', '8m'), 'lista: 8m não acha 5/10/15 m nem "5,8m" (decimal)');
  ok(C('Purificador Speciale IBBL 127V', '127 v') && C('Ventilador 127/220V', '127v') && C('Ventilador 110 volts', '110v') && !C('Ventilador 1127v', '127v'), 'voltagem: 127 V, lista 127/220V, 110 volts');
  ok(C('Fonte 12VDC 5A', '12v') && C('Fonte 12 V DC', '12v') && C('Fonte 12 vcc', '12vdc') === false && C('Fonte 12VDC', '12v dc') && !C('Fonte 12V', '12a'), 'voltagem: "12v" acha 12VDC; unidades diferentes não se misturam');
  ok(C('Panela 2 litros', '2l') && C('Shampoo 300 mililitros', '300ml') && C('Arroz 5 quilos', '5kg') && C('Café 500 gr', '500g') && C('TV 50 polegadas', '50pol') && C('Lâmpada 9 watts', '9w'), 'unidades por extenso: litros, mililitros, quilos, gr, polegadas, watts');
  ok(C('Registro esfera 1/2 pol', '1/2 pol') && C('Registro 1/2 polegada', '1/2"pol') && !C('TV 12 pol', '1/2 pol') && !C('Registro 1/2 pol', '2pol') && C('Ventilador 127 / 220 v', '127/220v') && !C('Ventilador 127220v', '127/220v'), 'termo só de números: "1/2 pol" não acha 12 pol; fração não vira lista; "127/220v" precisa de separador');
  // termos que eliminam continuam iguais, agora também com formatos
  ok(C('Fita LED 5 metros neon', '5m', true) && C('Ventilador 127/220V', '220v', true) && !C('Fita 5mm', '5m', true) && C('item usado', 'usado', true), 'termo que elimina: 5 metros, lista 127/220V; não acha 5mm');
  ok(C('Classe Alta', 'classe a*') && C('purificador SCY903-021', 'SCY903-02*'), 'com * no fim continua valendo qualquer continuação');
  // no ranking: o anúncio da Magalu do item 11 volta
  const r21 = R.calcularRanking([h('a', 'Magazine Luiza', 'Kit 2 Mamadeiras Petala 260ML Philips AVENT SCY903/02', 157.41, 5, 10, 50), h('b', 'Magazine Luiza', 'Kit 2 Mamadeiras Petala 260ML Philips AVENT SCY903/01', 150, 5, 10, 50)], { busca: 'kit 2 mamadeira petala avent philips 260ml', obrigT: [], elimT: [], obrigD: ['SCY903-02'], elimD: [] }, []);
  ok(r21.todas.length === 1 && /SCY903\/02/.test(r21.todas[0].titulo), 'ranking: obrigatório "SCY903-02" mantém o SCY903/02 e tira o SCY903/01');
}
const re12 = R.calcularRanking([h('p', 'Shopee', 'Silicone Spray Produto Automotivo 300ml', 20, 4.8, 50, 100)], { obrig: [], elim: ['pro'] }, []);
ok(re12.todas.length === 1, 'termo que elimina "pro" não derruba "Produto"');

// 13) mesmo produto (resgate do termo obrigatório)
const A = (t) => R.assinaturaProduto(t, 'silicone spray'), M = (t) => R.medidaDaOferta('', t);
const mp = (t1, t2) => R.mesmoProduto(A(t1), M(t1), A(t2), M(t2));
ok(mp('Kit 12x Silicone Spray Mp10 300ml', 'Kit 6x Silicone Spray Lubrificante Mp10 300ml Mundial Prime'), 'mesmo produto: Mp10 300 ml em kits diferentes');
ok(!mp('Silicone Spray 300ml Marca Alfa', 'Silicone Spray Lubrificante 300ml Marca Beta'), 'outra marca não é o mesmo produto');
ok(!mp('Silicone Spray Mp10 500ml', 'Silicone Spray Lubrificante Mp10 300ml'), 'mesmo modelo em outro tamanho não conta');
ok(!mp('Silicone Spray 300ml', 'Silicone Spray Lubrificante 300ml'), 'título só com palavras da busca não conta');
const rq = R.calcularRanking([h('ok1', 'Shopee', 'Silicone Spray Lubrificante Alfa 300ml', 20, 4.8, 50, 100), Object.assign(h('x1', 'Shopee', 'Silicone Spray Beta Cabelo 300ml', 5, 4.8, 50, 100), { descricao: '' })], { busca: 'silicone spray', obrig: ['lubrificante'], elim: [] }, []);
rq.obrig = ['lubrificante'];
const qq = R.quasePassaram([h('ok1', 'Shopee', 'Silicone Spray Lubrificante Alfa 300ml', 20, 4.8, 50, 100), Object.assign(h('x1', 'Shopee', 'Silicone Spray Beta Cabelo 300ml', 5, 4.8, 50, 100), { descricao: '' })], rq, { busca: 'silicone spray', obrig: ['lubrificante'], elim: [] }, []);
ok(rq.todas.length === 1 && qq.length === 1 && qq[0].chave === 'x1', 'produto diferente sem o termo continua fora e aparece em "eliminados só pelo termo"');

// 14) grupo principal pelo número de anúncios, não de variações
const gk = { loja: 'Shopee', chave: 'kg', titulo: 'Graxa Pote', link: 'x', nota: 4.8, n_aval: 10, vendidos: 10, descricao: '', variacoes: ['1kg', '2kg', '3kg', '4kg', '5kg', '6kg'].map((n, i) => ({ nome: n, preco: 10 + i, tem_estoque: true })) };
const gv = [1, 2, 3].map((i) => h('v' + i, 'Shopee', 'Óleo Fino ' + i + ' 100ml', 10 + i, 4.8, 10, 10));
ok(R.calcularRanking([gk].concat(gv), { obrig: [], elim: [] }, []).ordemGrupos[0] === 'volume', 'grupo principal: 3 anúncios em ml vencem 1 anúncio com 6 variações em kg');

// 15) escolher quem abrir: anúncio repetido (propaganda + normal) ocupa uma vaga só
const lr = [];
lr.push({ loja: 'Mercado Livre', nome: 'Kit 6 Silicone Spray Mp10 300ml', preco: 60, nota: 4.8, n_aval: 100, vendidos: null, chave: 'Mprop' });
lr.push({ loja: 'Mercado Livre', nome: 'Kit 6  Silicone Spray Mp10 300ml', preco: 60, nota: 4.8, n_aval: 100, vendidos: null, chave: 'Morg' });
for (let i = 0; i < 6; i++) lr.push({ loja: 'Mercado Livre', nome: 'Silicone Spray Marca' + i + ' 300ml', preco: 20 + i, nota: 4.7, n_aval: 20, vendidos: null, chave: 'Mo' + i });
const esc15 = R.escolherParaAbrir(lr, 5, [], 4.7, 'silicone spray');
ok(esc15.filter((x) => /^Kit 6/.test(x.nome)).length === 1 && esc15.length === 5, 'repetido ocupa uma vaga só');
lr[1].n_aval = 7; // outro vendedor com o mesmo título e preço, mas outras avaliações: não é repetido
ok(R.escolherParaAbrir(lr, 8, [], 4.7, 'silicone spray').filter((x) => /^Kit 6/.test(x.nome)).length === 2, 'mesmo título e preço com avaliações diferentes não é repetido');

// 16) frete do ML de 1ª compra: cenário com frete estimado
const fm = [
  Object.assign(h('m1', 'Mercado Livre', 'Kit 6 Silicone Spray Lubrificante Alfa 300ml', 60, 4.8, 100, 500), { frete: 0, frete_info: 'pode ser frete grátis de 1ª compra' }),
  Object.assign(h('m2', 'Mercado Livre', 'Kit 6 Silicone Spray Lubrificante Beta 300ml', 64, 4.8, 100, 500), { frete: 0, frete_info: '' }),
  Object.assign(h('m3', 'Mercado Livre', 'Silicone Spray Lubrificante Gama 300ml', 15, 4.8, 100, 500), { frete: 15 }),
  Object.assign(h('m4', 'Mercado Livre', 'Silicone Spray Lubrificante Delta 300ml', 16, 4.8, 100, 500), { frete: 20 })
];
const cf = { obrig: [], elim: [] };
const rf = R.calcularRanking(fm, cf, fm);
rf.freteML = R.cenarioFreteML(fm, rf, cf, fm);
ok(rf.ranking.volume[0].chave === 'm1' && rf.freteML.frete === 17.5 && rf.freteML.primeiroMuda && rf.freteML.primeiro.chave === 'm2', `frete 1ª compra: estimado R$ ${rf.freteML.frete}, o nº 1 passaria a ser ${rf.freteML.primeiro && rf.freteML.primeiro.chave}`);
ok(/cairia para ~#2/.test(R.alertasDaOferta(rf.ranking.volume[0], rf).join()), 'alerta do frete com a nova posição');
const rs = R.gerarResumo(Object.assign(rf, { quase: [], joias: [] }), Object.assign({ busca: 'x' }, cf), { data: 'x', nBuscaShopee: 0, nBuscaML: 4, nVisitados: 4, avisos: [], falhas: [] });
ok(/ATENÇÃO, frete do ML/.test(rs) && /⚠ frete grátis pode ser só de 1ª compra/.test(rs) && /fator de confiança/.test(rs), 'resumo traz o cenário do frete e o fator de confiança');
const fm2 = fm.slice(0, 2);
ok(R.cenarioFreteML(fm2, R.calcularRanking(fm2, cf, fm2), cf, fm2).frete === null, 'sem 2 fretes cobrados no ML, não inventa estimativa');

// ===================== 1.8.0: Magazine Luiza, Amazon e Google Shopping =====================
// Fixtures montadas no formato descrito por serviços de raspagem (ScrapeUnblocker, Apify) e pelo padrão schema.org.
// NÃO são cópias de páginas reais: o formato real só se confirma rodando no celular.
// 17) números e notas
ok(R.precoBR('R$ 1.234,56') === 1234.56 && R.precoBR('R$ 8,61') === 8.61 && R.precoBR('29.90') === 29.9 && R.precoBR(19.9) === 19.9 && R.precoBR('R$ 1.234') === 1234, 'precoBR: R$ 1.234,56 / R$ 8,61 / "29.90" / 19.9 / R$ 1.234');
ok(R.precoBR('Preço 8,61') === null && R.precoBR('') === null && R.precoBR('abc') === null, 'precoBR: texto sem R$ no começo não vira preço');
ok(R.notaDeTexto('4,6 de 5 estrelas') === 4.6 && R.notaDeTexto('4.8') === 4.8 && R.notaDeTexto(5) === 5 && R.notaDeTexto('12') === null && R.notaDeTexto('4.5 out of 5 stars') === 4.5, 'notaDeTexto');
ok(R.nAvalDeTexto('1.234 avaliações') === 1234 && R.nAvalDeTexto('(1,2 mil)') === 1200 && R.nAvalDeTexto('4,6 de 5 estrelas') === null, 'nº de avaliações: "1.234 avaliações", "(1,2 mil)"; a nota não vira contagem');
ok(R.comprasNoMes('Mais de 1 mil compras no mês passado') === 1000 && R.comprasNoMes('50+ compras no mês passado') === 50 && R.comprasNoMes('nada') === null, 'Amazon: compras no mês passado');

// 18) Magalu: busca pelo __NEXT_DATA__
const nextBusca = { props: { pageProps: { data: { search: { products: [
  { id: '240354400', title: 'Silicone Spray Lubrificante Mp10 300ml', url: '/silicone-spray-lubrificante-mp10-300ml/p/240354400/au/siau/', price: { price: '19.90', bestPrice: '17.91', fullPrice: '24.90' }, rating: { score: 4.8, count: 26 }, seller: { id: 'magazineluiza' }, badges: [{ text: 'Frete grátis' }] },
  { id: 'eaab1hkdj6', title: 'Kit 6 Silicone Spray Lubrificante 300ml', url: 'https://www.magazineluiza.com.br/kit-6-silicone/p/eaab1hkdj6/au/siau/?seller_id=mbc-ferramentas&ads=patrocinado', price: { price: 89.9, bestPrice: 80.91 }, rating: { score: 4.5, count: 3 } },
  { id: 'hgchc4he8b', title: 'Silicone Spray Automotivo 400ml', path: '/silicone-400/p/hgchc4he8b/au/siau/', price: { price: 25.5 }, rating: { score: 0, count: 0 }, available: false },
  { id: 'x', title: 'Sem preço', url: '/x/p/xxxxxx/au/', price: {} }
], filters: [{ name: 'Marca', price: null }] } } } } };
const htmlBuscaZ = `<html><head></head><body><div>cartões</div><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(nextBusca)}</script></body></html>`;
const bz = R.lerBuscaMagalu(htmlBuscaZ);
ok(bz.itens.length === 3 && bz.estrategia === '__NEXT_DATA__', `Magalu: 3 produtos lidos do __NEXT_DATA__ (${bz.itens.length}, ${bz.estrategia}); o sem preço fica fora`);
const z1 = bz.itens[0];
ok(z1.preco === 17.91 && z1.preco_cartao === 19.9 && z1.preco_antes === 24.9 && z1.nota === 4.8 && z1.n_aval === 26 && z1.frete_gratis_card, 'Magalu: Pix 17,91, cartão 19,90, de 24,90, nota 4,8 (26), frete grátis pelo selo');
ok(z1.chave === 'Z240354400.magazineluiza' && z1.link === 'https://www.magazineluiza.com.br/silicone-spray-lubrificante-mp10-300ml/p/240354400/au/siau/', 'Magalu: chave com o vendedor e link absoluto');
ok(bz.itens[1].chave === 'Zeaab1hkdj6.mbc-ferramentas' && bz.itens[1].anuncio_pago, 'Magalu: vendedor do link (seller_id) e anúncio patrocinado');
ok(bz.itens[2].disponivel === false && bz.itens[2].nota === null, 'Magalu: indisponível e sem nota');
// busca pelo JSON-LD (ItemList), quando não há __NEXT_DATA__
const ldLista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: [1, 2, 3].map((i) => ({ '@type': 'ListItem', position: i, item: { '@type': 'Product', name: 'Silicone Spray Lubrificante Marca ' + i + ' 300ml', url: `https://www.magazineluiza.com.br/s${i}/p/abc12${i}/au/siau/`, offers: { '@type': 'Offer', price: String(15 + i), priceCurrency: 'BRL' }, aggregateRating: { ratingValue: '4.' + i, reviewCount: 10 * i } } })) };
const bz2 = R.lerBuscaMagalu(`<script type="application/ld+json">${JSON.stringify(ldLista)}</script>`);
ok(bz2.itens.length === 3 && bz2.estrategia === 'JSON-LD' && bz2.itens[2].preco === 18 && bz2.itens[2].n_aval === 30, 'Magalu: busca pelo JSON-LD ItemList');
// cartão pelo texto (plano B)
const cz = R.cartaoMagaluDeLinhas(['Patrocinado', 'Full', 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime', '4.8', '(26)', 'R$', '14,90', '42% OFF', 'Preço', 'R$ 8,61', 'R$ 8,61 no Pix', 'Ou R$ 9,90 em 1x de R$ 9,90 sem juros', 'Cupom 5% OFF'], 'https://www.magazineluiza.com.br/silicone/p/eaab1hkdj6/au/siau/?seller_id=mbc');
ok(cz && cz.preco === 8.61 && cz.preco_cartao === 9.9 && cz.preco_antes === 14.9 && cz.nome === 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime' && cz.nota === 4.8 && cz.n_aval === 26 && cz.anuncio_pago, 'Magalu: cartão lido pelo texto (Pix 8,61; cartão 9,90; de 14,90; 4,8 (26))');
// página do produto
const ldProd = { '@context': 'https://schema.org', '@type': 'Product', name: 'Silicone Spray Lubrificante Mp10 300ml', description: '<p>Silicone <b>lubrificante</b> para esteira.</p>', aggregateRating: { '@type': 'AggregateRating', ratingValue: 4.7, reviewCount: '31' }, offers: { '@type': 'Offer', price: '19.90', availability: 'https://schema.org/InStock' } };
const nextProd = { props: { pageProps: { data: { product: { id: '240354400', title: 'Silicone Spray Lubrificante Mp10 300ml', description: 'Silicone lubrificante para esteira, 300 ml, não mancha.', price: { price: 19.9, bestPrice: 17.91, fullPrice: 24.9 }, rating: { score: 4.8, count: 26 }, url: '/silicone/p/240354400/au/siau/' } } } } };
const pz = R.lerProdutoMagalu(`<html><head><script type="application/ld+json">${JSON.stringify(ldProd)}</script></head><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(nextProd)}</script></body></html>`);
ok(pz.preco === 17.91 && pz.preco_cartao === 19.9 && pz.nota === 4.8 && pz.n_aval === 26 && /não mancha/.test(pz.descricao) && pz.fonte === '__NEXT_DATA__ + JSON-LD', 'Magalu: produto pelo __NEXT_DATA__ (Pix, nota e descrição)');
const pz2 = R.lerProdutoMagalu(`<script type="application/ld+json">${JSON.stringify(ldProd)}</script>`);
ok(pz2.preco === 19.9 && pz2.nota === 4.7 && pz2.n_aval === 31 && pz2.descricao === 'Silicone lubrificante para esteira.' && pz2.disponivel === true, 'Magalu: produto só pelo JSON-LD (HTML da descrição limpo)');
const tz = { chave: z1.chave, nome: z1.nome, u: z1.link, c: { preco: z1.preco, preco_cartao: z1.preco_cartao, preco_antes: z1.preco_antes, nota: 4.8, n_aval: 26, frete_gratis_card: false } };
const vz = R.montarVisitaMagalu(tz, pz2).visita;
ok(vz.loja === 'Magazine Luiza' && vz.variacoes[0].preco === 19.9 && vz.frete === 0 && /frete não lido/.test(vz.frete_info) && vz.nota === 4.7, 'Magalu: visita com o preço da página e frete não lido');
const vz2 = R.montarVisitaMagalu(tz, pz).visita;
ok(vz2.variacoes[0].preco === 17.91 && /preço no Pix \(no cartão R\$ 19,90\)/.test(vz2.obs), 'Magalu: obs do preço no Pix');
ok(R.montarVisitaMagalu({ nome: 'x', c: {} }, { titulo: 'x' }).falha, 'Magalu: sem preço em lugar nenhum = falha');

// 19) Amazon: frete e visita
const fa = (a, t) => R.freteAmazon(a, t);
ok(fa('GRÁTIS', '').frete === 0 && fa('R$ 9,90', '').frete === 9.9 && fa('', 'Entrega R$ 15,90 de frete: quinta-feira').frete === 15.9 && fa('', 'Frete GRÁTIS: sexta-feira, 5 de dezembro').frete === 0, 'Amazon: frete pelo atributo e pelo texto');
const fcA = fa('GRÁTIS', 'Entrega GRÁTIS em pedidos acima de R$ 99,00 enviados pela Amazon');
ok(fcA.frete === 0 && fcA.acima === 99, 'Amazon: frete grátis só acima de R$ 99');
ok(/só para Prime/.test(fa('', 'Entrega GRÁTIS para membros Prime').info), 'Amazon: aviso de frete grátis só para Prime');
ok(fa('', 'Entrega em 3 dias').frete === null, 'Amazon: sem frete no texto = não lido');
const ta = { chave: 'AB0TESTE001', nome: 'Silicone Spray 300ml', u: 'https://www.amazon.com.br/dp/B0TESTE001', c: { preco: 20, vendidos: 1000, frete_gratis_card: false } };
const va = R.montarVisitaAmazon(ta, { titulo: 'Silicone Spray Lubrificante 300ml', preco: 21.5, nota: 4.6, n_aval: 1234, vendidos: null, frete: fcA, cep: '01001000', variacao: '300 ml', n_variacoes: 3 }, '13053244');
ok(va.visita.variacoes[0].preco === 21.5 && va.visita.frete === 0 && /frete não lido \(grátis só acima de R\$ 99,00\)/.test(va.visita.frete_info) && /CEP 01001000/.test(va.visita.frete_info), `Amazon: grátis só acima de R$ 99 com preço 21,50 = frete não lido; CEP diferente avisado (${va.visita.frete_info})`);
ok(va.visita.vendidos === 1000 && /compras no mês passado/.test(va.visita.obs) && /3 variações/.test(va.visita.obs) && va.visita.variacoes[0].nome === '300 ml', 'Amazon: vendidos do mês e variação aberta');
ok(R.montarVisitaAmazon(ta, { titulo: 'x', preco: null, frete: {} }, '13053244').falha, 'Amazon: sem preço na página = falha (não usa o preço da busca)');
ok(R.ehCaptchaAmazon('<form action="/errors/validateCaptcha">') && !R.ehCaptchaAmazon('<div id="productTitle">'), 'Amazon: reconhece a página de captcha');

// 20) Google Shopping: cartão pelo texto e deduplicação
const cg = R.cartaoGoogleDeLinhas(['Silicone Spray Lubrificante Mp10 300ml Mundial Prime', 'R$', '15,90', 'R$ 19,90', 'Leroy Merlin e mais', '4,6', '(1,2 mil)', 'Frete grátis']);
ok(cg && cg.preco === 15.9 && cg.preco_antes === 19.9 && cg.loja === 'Leroy Merlin' && cg.nota === 4.6 && cg.n_aval === 1200 && cg.frete === 0, `Google: cartão pelo texto (${JSON.stringify(cg)})`);
const cg2 = R.cartaoGoogleDeLinhas(['Silicone Spray 300ml', 'R$ 22,00', 'Mercado Livre', '+R$ 12,90 de frete'], { titulo: 'Silicone Spray Lubrificante Wurth 300ml' });
ok(cg2.titulo === 'Silicone Spray Lubrificante Wurth 300ml' && cg2.loja === 'Mercado Livre' && cg2.frete === 12.9, 'Google: título do atributo e frete cobrado');
ok(R.cartaoGoogleDeLinhas(['Silicone Spray Lubrificante 300ml', 'Leroy']) === null, 'Google: sem preço não vira oferta');
const gItens = [
  Object.assign(cg, { chave: 'G1', link: 'g1' }), Object.assign(cg2, { chave: 'G2', link: 'g2' }),
  { titulo: 'Silicone Spray Lubrificante Mp10 300ml', preco: 18.99, loja: 'Casas Bahia', chave: 'G3', link: 'g3' },
  { titulo: 'Kit 6 Silicone Spray Lubrificante Mp10 300ml', preco: 68, loja: 'Ferramentas Kennedy', chave: 'G4', link: 'g4' },
  { titulo: 'Óleo Desengripante 300ml', preco: 10, loja: 'Loja X', chave: 'G5', link: 'g5' },
  { titulo: 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime', preco: 15.9, loja: 'Leroy Merlin', chave: 'G1', link: 'g1' }
];
const ogG = R.ofertasGoogle(gItens, ['Mercado Livre', 'Shopee'], [{ nome: 'Kit 6 Silicone Spray Lubrificante Mp10 300ml', preco: 68 }], 'silicone spray', []);
ok(ogG.ofertas.map((o) => o.chave).join() === 'G1,G3' && ogG.descartes.loja_varrida === 1 && ogG.descartes.repetido === 2 && ogG.descartes.filtro === 0 && ogG.descartes.assunto === 1, `Google: tira loja já varrida (ML), repetidas e o que não é o produto (1.10.0) (${JSON.stringify(ogG.descartes)})`);
ok(ogG.ofertas[0].loja === "Google Shopping · Leroy Merlin" && ogG.ofertas[0].nota === null && /somando várias lojas/.test(ogG.ofertas[0].candidato) && ogG.ofertas[0].frete_info === 'grátis pela vitrine do Google', 'Google: oferta marcada, sem nota de vendedor, nota do produto só no texto');
// as ofertas do Google só aparecem como possíveis joias
const baseG = [h('d1', 'Shopee', 'Silicone Spray Lubrificante Alfa 300ml', 25, 4.8, 200, 900), h('d2', 'Shopee', 'Silicone Spray Lubrificante Beta 300ml', 27, 4.7, 100, 500)];
const resG = R.calcularRanking(baseG, { busca: 'silicone spray', obrig: [], elim: [] }, baseG);
const jG = R.joiasPossiveis(baseG, ogG.ofertas, { busca: 'silicone spray', obrig: [], elim: [] }, baseG, resG.ordemGrupos[0]);
ok(resG.todas.every((o) => !/Google/.test(o.loja)) && jG.some((o) => o.chave === 'G1'), 'Google: fora do ranking principal, aparece em possíveis joias');
// mais barata por unidade que o nº 1, mas fora do top 10 por não ter nota: também vira joia
const muitos = Array.from({ length: 12 }, (_, i) => h('s' + i, 'Shopee', 'Silicone Spray Lubrificante Marca' + i + ' 300ml', 12 + i * 0.1, 4.9, 2000, 9000));
const ofB = R.ofertasGoogle([{ titulo: 'Silicone Spray Lubrificante Mp10 300ml', preco: 11, loja: 'Loja Y', chave: 'GY', link: 'y' }, { titulo: 'Silicone Spray Lubrificante Zeta 300ml', preco: 40, loja: 'Loja W', chave: 'GW', link: 'w' }], [], [], 'silicone spray', []).ofertas;
const rB = R.calcularRanking(muitos, { busca: 'silicone spray', obrig: [], elim: [] }, muitos);
const jB = R.joiasPossiveis(muitos, ofB, { busca: 'silicone spray', obrig: [], elim: [] }, muitos, rB.ordemGrupos[0]);
const gB = R.joiasGoogleBaratas(muitos, ofB, { busca: 'silicone spray', obrig: [], elim: [] }, muitos, rB.ordemGrupos[0], jB);
ok(!jB.some((o) => o.chave === 'GY') && gB.length === 1 && gB[0].chave === 'GY' && gB[0].posicao > 10, `Google: oferta mais barata que o nº 1 fora do top 10 entra como joia (posição ${gB[0] && gB[0].posicao}); a mais cara não`);

// 21) recusas em segundo plano
ok(R.bloqueioDaResposta('amazon', 200, '<form action="/errors/validateCaptcha"></form>', '') === 'verificação (captcha) da Amazon', 'recusa: captcha da Amazon');
ok(R.bloqueioDaResposta('google', 200, 'x', 'https://www.google.com/sorry/index?continue=x') && R.bloqueioDaResposta('magalu', 403, '', '') === 'HTTP 403', 'recusa: /sorry/ do Google e HTTP 403');
ok(R.bloqueioDaResposta('magalu', 200, '<html><title>Access Denied</title>Reference #18.abc</html>', '') === 'verificação antirrobô da Magalu' && R.bloqueioDaResposta('magalu', 200, htmlBuscaZ, '') === null, 'recusa: página "Access Denied" da Magalu; página normal passa');

// 22) ordem das lojas: as novas entram antes da Shopee
const eo = { i: 0, tarefas: [{ t: 'ml_busca' }, { t: 'shopee_busca' }, { t: 'selecionar' }, { t: 'fim' }] };
eo.tarefas.splice(R.posicaoAntesDaShopee(eo), 0, { t: 'magalu_busca' });
eo.tarefas.splice(R.posicaoAntesDaShopee(eo), 0, { t: 'amazon_produto' });
eo.tarefas.splice(R.posicaoAntesDaShopee(eo), 0, { t: 'google_busca' });
ok(eo.tarefas.map((x) => x.t).join() === 'ml_busca,magalu_busca,amazon_produto,google_busca,shopee_busca,selecionar,fim', 'ordem: ML, Magalu, Amazon, Google e por último a Shopee');
ok(R.lojaDaTarefa({ t: 'magalu_produto' }) === 'magalu' && R.lojaDaTarefa({ t: 'google_busca' }) === 'google' && R.lojaDaTarefa({ t: 'selecionar' }) === null && R.lojaDaTarefa({ t: 'ml_produto' }) === 'ml', 'lojaDaTarefa com as lojas novas');
ok(R.urlBuscaMagalu('silicone spray', 1) === 'https://www.magazineluiza.com.br/busca/silicone+spray/' && R.urlBuscaMagalu('fita led', 2) === 'https://www.magazineluiza.com.br/busca/fita+led/?page=2', 'URL da busca da Magalu');
ok(R.urlBuscaAmazon('silicone spray', 2) === 'https://www.amazon.com.br/s?k=silicone+spray&page=2' && /udm=28/.test(R.urlBuscaGoogle('x')), 'URLs da Amazon e do Google');

// 23) ranking com as lojas novas: frete não lido vira alerta, obs vai para o resumo e a planilha
const mix = [
  Object.assign(h('Zp', 'Magazine Luiza', 'Silicone Spray Lubrificante Mp10 300ml', 17.91, 4.8, 26, null), { frete: 0, frete_info: 'frete não lido (a Magalu calcula pelo CEP)', obs: 'preço no Pix (no cartão R$ 19,90)' }),
  Object.assign(h('Ap', 'Amazon', 'Silicone Spray Lubrificante Wurth 300ml', 21.5, 4.6, 1234, 1000), { frete: 9.9, frete_info: '', obs: 'vendidos = compras no mês passado (a Amazon não mostra o total)' }),
  h('Sp', 'Shopee', 'Silicone Spray Lubrificante Unipega 300ml', 18.99, 4.9, 516, 893)
];
const rm = R.calcularRanking(mix, { busca: 'silicone spray', obrig: [], elim: [] }, mix);
rm.quase = []; rm.joias = [];
const oz = rm.todas.find((o) => o.chave === 'Zp'), oa = rm.todas.find((o) => o.chave === 'Ap');
ok(oa.total === 31.4, 'Amazon: total = preço + frete');
ok(R.alertasDaOferta(oz, rm).some((a) => /frete não lido/.test(a)) && !R.alertasDaOferta(oa, rm).length, 'Magalu sem frete lido ganha alerta; Amazon com frete não');
const csvM = R.gerarCSV(rm);
ok(/Magazine Luiza;Silicone Spray Lubrificante Mp10 300ml;.*\(preço no Pix \(no cartão R\$ 19,90\)\)/.test(csvM) && lerCSV(csvM).every((x) => x.length === 23), 'CSV: obs na situação e 23 colunas');
const rsM = R.gerarResumo(rm, { busca: 'silicone spray', obrig: [], elim: [] }, { data: 'x', nBuscaShopee: 1, nBuscaML: 0, nBuscaOutras: 'Magalu 1, Amazon 1', notasFontes: ['Amazon: nota'], nVisitados: 3, avisos: [], falhas: [] });
ok(/Mercado Livre 0, Magalu 1, Amazon 1/.test(rsM) && /\+ frete R\$ 9,90/.test(rsM) && /Obs\.: preço no Pix/.test(rsM) && /^Amazon: nota$/m.test(rsM), 'resumo: contagem das lojas novas, frete da Amazon e obs');
// candidatos não abertos da Magalu/Amazon (cartão da busca) viram possíveis joias com frete não incluído
const cand = R.candidatosNaoAbertos([], [], [], 'silicone spray', [], [{ loja: 'Amazon', chave: 'AX', nome: 'Silicone Spray Lubrificante 300ml', link: 'l', preco: 9, nota: 4, n_aval: 3 }]);
ok(cand.length === 1 && cand[0].frete_info === 'frete não incluído' && cand[0].candidato === 'preço do cartão da busca', 'candidatos não abertos da Amazon');

// ===================== 1.8.1: desafio antirrobô da Akamai (trecho do diagnóstico real da Magalu, 29/11/2026) =====================
{
  const akamai = '<html><body> <div id="sec-if-cpt-container" role="main" style="display: none"> <div class="behavioral-content"> <div id="sec-bc-text-container"></div> <div class="scf-akamai-logo-sec-abc"> <div class="scf-akamai-logo-msg"> <p class ="scf-akamai-protected-by">Powered and protected by</p> </div></div></div></body></html>';
  ok(R.ehDesafioAkamai(akamai) === true, 'Akamai: reconhece o desafio da página real da Magalu');
  ok(R.bloqueioDaResposta('magalu', 200, akamai, 'https://www.magazineluiza.com.br/busca/Fita+led+5m+rgb/') === 'desafio antirrobô (Akamai) da Magazine Luiza', 'Akamai: busca da Magalu com HTTP 200 vira recusa (não "0 anúncios lidos")');
  ok(R.ehDesafioAkamai('<html><script id="__NEXT_DATA__">{"x":"security"}</script><p>sec-if algo</p></html>') === false, 'Akamai: página normal não é desafio');
  ok(R.bloqueioDaResposta('magalu', 200, '<script id="__NEXT_DATA__" type="application/json">{}</script>', 'u') === null, 'Akamai: página normal da Magalu segue sem recusa');
}


// ===================== 1.9.0 =====================
// a) medida: casos reais do CSV de 30/11/2026 ("Fita led 5m rgb")
{
  const KIT = 'KIT 5 e 10 metros de Fita Led 5050 DUAL 24 44 Teclas + Fonte +Controle Rgb Decoração Quarto SANCA TV';
  const casos = [
    ['Fita5m (sem fonte e controle)', KIT, '5 m'],             // era "50 m (5 × 10)": o nº 1 falso
    ['10 metros +24 Teclas + Fonte', KIT, '10 m'],             // era 50 m
    ['10metros + 44 Teclas +Fonte', KIT, '10 m'],              // era 50 m
    ['5 metros + 24 Teclas + Fonte', KIT, '5 m'],              // era 25 m (5 × 5)
    ['', KIT, 'tamanho ambíguo'],                              // o título oferece 5 e 10 m
    ['', 'KIT 5 metros de Fita Led 5050 DUAL 24 Teclas', '5 m'],
    ['', '5/10/15 Metros Fita Led RGB 5050 + App Controle', 'tamanho ambíguo'],
    ['15M Led+ APP&24Controle', '5/10/15 Metros Fita Led RGB 5050', '15 m'],
    ['', 'Fita Led Rgb 5, 10 ou 15 metros', 'tamanho ambíguo'],
    ['', 'Fita Led 3 a 5 metros', 'tamanho ambíguo'],
    ['', 'Fita 1,5 metros', '1,5 m'],                          // vírgula decimal não é lista
    ['', 'Fita LED IP65 e 5m', '5 m'],
    ['SEM FONTE,3 Unidades 15m total', 'Fita LED RGB 3528 5M 300 LEDs', '15 m'],
    ['SEM FONTE, 3 Unidades 15m total', 'Fita LED RGB 3528 5M 300 LEDs', '15 m (total de 3 un)'],
    ['', 'Kit 3 fitas 15m total', '15 m (total de 3 un)'],
    ['', 'Kit 3 Fita Led Rgb 3528 Rolo 5m', '15 m (3 × 5)'],
    ['5m', 'Kit 3 fitas led 5m', '15 m (3 × 5)'],
    ['5m', 'Kit 2 fita led rgb', '10 m (2 × 5)'],
    ['10m', 'Kit 2 fitas 5m', 'medida ambígua (o título fala em kit de 2 e a variação traz outra medida)'],
    ['Kit 2 Fitas 5 metros Sem fonte', 'FITA LED ULTRA RGB De 5 Metros', '10 m (2 × 5)'],
    ['Rolo10m', 'Fita LED', '10 m'],
    ['', 'Fita LED x5m', 'sem medida'],                        // continua: "x5m" não é medida
    ['', 'Fita Led Ip68 5m', '5 m'],                           // "ip68" não vira medida
    ['', 'Fita Led Rgb 5050/5m', '5 m'],                       // 5050 é o LED, não outro tamanho
    ['', 'Kit 2 fitas 5m 600 leds total', '10 m (2 × 5)'],     // "total" de LEDs não é total de metros
    ['', 'Kit 3 rolos total de 15 metros', '15 m (total de 3 un)']
  ];
  for (const [v, t, e] of casos) { const m = R.medidaDaOferta(v, t); ok((m.texto || m.motivo) === e, `1.9.0 medida "${v}" | ${t.slice(0, 45)} → ${m.texto || m.motivo}`); }
}

// b) variação que é só o acessório (fonte, controle)
{
  ok(R.variacaoSoAcessorio('Fonte', 'fita led') && R.variacaoSoAcessorio('APENA FONTE', 'fita led').so && R.variacaoSoAcessorio('Fonte 12V 2A', 'fita led') && R.variacaoSoAcessorio('Fonte + Controle', 'fita led'), 'acessório: "Fonte", "APENA FONTE", "Fonte 12V 2A", "Fonte + Controle"');
  ok(!R.variacaoSoAcessorio('Sem Fonte', 'fita led') && !R.variacaoSoAcessorio('Com Fonte', 'fita led') && !R.variacaoSoAcessorio('LED S/ FONTE', 'fita led') && !R.variacaoSoAcessorio('Controlador de 3 teclas,5M', 'fita led') && !R.variacaoSoAcessorio('Branco 5M', 'fita led') && !R.variacaoSoAcessorio('', 'fita led'), 'acessório: "Sem Fonte", "Com Fonte", "LED S/ FONTE", "Controlador…5M", "Branco 5M" não são');
  ok(!R.variacaoSoAcessorio('Fonte', 'fonte 12v 5a'), 'acessório: quem busca "fonte" quer a fonte');
  const a = { loja: 'Shopee', chave: 'S9.9', titulo: 'Fita LED RGB 3528 5m com Controle Remoto, Fonte Opcional', link: 'https://shopee.com.br/x-i.9.9', nota: 4.85, n_aval: 878, vendidos: 1000, frete: 0, descricao: 'fita',
    variacoes: [{ nome: 'APENA FONTE', preco: 12.49, tem_estoque: true }, { nome: 'FITA DE LED+CONTROLE', preco: 19.99, tem_estoque: true }, { nome: 'FITA DE LED+CONTROLE+FONTE', preco: 27.99, tem_estoque: true }] };
  const b = { loja: 'Shopee', chave: 'S8.8', titulo: 'Fita LED 5m RGB', link: 'l', nota: 4.8, n_aval: 100, vendidos: 100, frete: 0, descricao: 'fita',
    variacoes: [{ nome: 'Fonte', preco: 30, tem_estoque: true }, { nome: 'Sem fonte', preco: 20, tem_estoque: true }] };
  const r = R.calcularRanking([a, b], { busca: 'fita led 5m rgb', obrigT: [], elimT: [], obrigD: [], elimD: [] }, []);
  ok(r.eliminados.some((o) => o.variacao === 'APENA FONTE' && /só o acessório/.test(o.motivo)) && r.ranking.comprimento[0].variacao === 'FITA DE LED+CONTROLE', 'ranking: "APENA FONTE" sai; fica a fita com controle');
  ok(r.todas.some((o) => o.variacao === 'Fonte' && o.chave === 'S8.8'), 'ranking: "Fonte" mais cara que "Sem fonte" fica (é a fita com fonte)');
}

// c) termos separados: título e descrição/ficha
{
  const mk = (k, tit, desc, ficha, extra) => Object.assign({ loja: 'Shopee', chave: k, titulo: tit, link: 'https://shopee.com.br/a-i.1.' + k, nota: 4.8, n_aval: 50, vendidos: 100, frete: 0, descricao: desc, ficha, variacoes: [{ nome: '', preco: 20, tem_estoque: true }] }, extra || {});
  const lote = [
    mk('1', 'Fita LED RGB 5m 12v', 'fita boa', 'Tensão: 12V; Grau de proteção: IP65'),
    mk('2', 'Fita LED RGB 5m', 'alimentação USB 5V', 'Tensão: 5V'),
    mk('3', 'Fita LED RGB 5m Neon', 'fita', 'Tensão: 12V'),
    mk('4', 'Fita LED RGB 5m', 'fita', 'Grau de proteção: IP65', { titulo: 'Fita LED RGB 5m usb' }),
    mk('5', 'Fita LED RGB 5m 12v', '', '', { nao_aberto: true }),
    mk('6', 'Fita LED RGB 5m', 'sem tensão', '')
  ];
  const cfgF = { busca: 'fita led rgb', obrigT: ['rgb'], elimT: ['neon'], obrigD: ['12v'], elimD: ['usb'] };
  const r = R.calcularRanking(lote, cfgF, []);
  const mot = (k) => (r.eliminados.find((o) => o.chave === k) || {}).motivo;
  ok(r.todas.some((o) => o.chave === '1'), 'termos: 12V na ficha passa no obrigatório da descrição');
  ok(mot('2') === 'tem "usb" (na descrição/ficha)', 'termos: "usb" na descrição elimina → ' + mot('2'));
  ok(mot('3') === 'tem "neon" no título', 'termos: "neon" no título elimina → ' + mot('3'));
  ok(mot('4') === 'tem "usb" (no título)', 'termos: "usb" (termo da descrição) também vale no título → ' + mot('4'));
  const o5 = r.todas.find((o) => o.chave === '5');
  ok(o5 && o5.desc_nao_conferida && R.alertasDaOferta(o5, r).some((x) => /descrição não lida/.test(x)), 'termos: não aberto com 12v no título passa, com ⚠ de descrição não conferida');
  ok(/^falta: 12v/.test(mot('6')), 'termos: sem 12v em lugar nenhum sai (falta) → ' + mot('6'));
  const r2 = R.calcularRanking([mk('7', 'Fita LED 5m', 'rgb na descrição', '')], { busca: 'fita led', obrigT: ['rgb'], elimT: [], obrigD: [], elimD: [] }, []);
  ok(/^falta no título: rgb/.test(r2.eliminados[0].motivo), 'termos: obrigatório no título não aceita a descrição');
  // configuração antiga (obrig/elim) = campos da descrição
  const F = R.filtrosDoCfg({ obrig: ['lubrificante'], elim: ['usado'] });
  ok(F.obrigD[0] === 'lubrificante' && F.elimD[0] === 'usado' && !F.obrigT.length && F.elim[0] === 'usado', 'termos: configuração da 1.8.1 vira os campos da descrição');
  ok(/Obrigatórios no título: rgb .*Eliminam na descrição\/ficha: usb/.test(R.textoFiltros(cfgF)), 'termos: resumo mostra os 4 campos');
  // quase passaram: eliminado só pelo obrigatório do título
  const base = [mk('8', 'Fita LED RGB 5m 12v', 'x', ''), mk('9', 'Fita LED 5m 12v barata', 'rgb', '', { variacoes: [{ nome: '', preco: 5, tem_estoque: true }] })];
  const cq = { busca: 'fita led', obrigT: ['rgb'], elimT: [], obrigD: [], elimD: [] };
  const rq = R.calcularRanking(base, cq, []);
  const q = R.quasePassaram(base, rq, cq, []);
  ok(q.length === 1 && q[0].chave === '9', 'termos: quem saiu só pelo obrigatório do título aparece em "eliminados só pelo termo"');
  // escolherParaAbrir não abre quem não tem o obrigatório do título
  const itens = [{ nome: 'Fita LED RGB 5m', preco: 20, nota: 4.8, n_aval: 10, vendidos: 10, chave: 'a', loja: 'Shopee' }, { nome: 'Fita LED 5m branca', preco: 10, nota: 4.9, n_aval: 100, vendidos: 100, chave: 'b', loja: 'Shopee' }];
  const esc = R.escolherParaAbrir(itens, 5, [], 4.7, 'fita led', null, ['rgb']);
  ok(esc.length === 1 && esc[0].chave === 'a', 'escolherParaAbrir: pula quem não tem o obrigatório do título');
}

// d) ficha técnica de cada loja (JSON montado no formato conhecido; não são cópias de páginas reais)
{
  const shopee = JSON.stringify({ data: { item: { item_id: 23492667999, shop_id: 1099815630, title: 'Fita Led 5050', price: 2750000, description: 'Fita de LED 5050 RGB.',
    attributes: [{ name: 'Marca', value: 'Sem marca' }, { name: 'Tensão', value: '12V' }, { name: 'Comprimento', value: '5 m' }, { name: 'Vazio', value: '' }],
    models: [{ name: 'Fita5m', price: 2750000, stock: 10 }], tier_variations: [{ name: 'Tamanho', options: ['Fita5m'] }] }, product_review: { rating_star: 4.8, total_rating_count: 1015, historical_sold: 2000 } } });
  const p = R.lerProdutoShopee(shopee);
  ok(p.ficha === 'Marca: Sem marca; Tensão: 12V; Comprimento: 5 m' && p.descricao === 'Fita de LED 5050 RGB.', 'Shopee: ficha (attributes) separada da descrição → ' + p.ficha);
  const fs2 = R.fichaDeChaves({ x: { factsheet: [{ displayName: 'Ficha-técnica', elements: [{ displayName: 'Informações técnicas', elements: [{ displayName: 'Tensão', elements: [{ value: 'Bivolt' }] }, { displayName: 'Grau de proteção', elements: [{ value: 'IP65' }] }] }] }] } }, /^factsheet$/);
  ok(fs2.join('; ') === 'Tensão: Bivolt; Grau de proteção: IP65', 'Magalu: factsheet aninhada → ' + fs2.join('; '));
  const html = '<script id="__NEXT_DATA__" type="application/json">' + JSON.stringify({ props: { pageProps: { data: { product: { title: 'Kit Fita Led RGB 5050 5m', description: 'Descrição longa da fita de led com controle remoto', price: { bestPrice: 33.99 }, url: '/kit-fita/p/abc12345/cj/fted/',
    factsheet: [{ displayName: 'Ficha-técnica', elements: [{ displayName: 'Especificações', elements: [{ displayName: 'Voltagem', elements: [{ value: '12V' }] }] }] }] } } } } }) + '</script>' +
    '<script type="application/ld+json">{"@type":"Product","name":"Kit Fita Led RGB 5050 5m","offers":{"price":"33.99"},"additionalProperty":[{"@type":"PropertyValue","name":"Cor","value":"RGB"}]}</script>';
  const pm = R.lerProdutoMagalu(html);
  ok(pm.ficha === 'Voltagem: 12V; Cor: RGB', 'Magalu: ficha do __NEXT_DATA__ + additionalProperty do JSON-LD → ' + pm.ficha);
  const vm = R.montarVisitaMagalu({ chave: 'Zabc', u: 'https://www.magazineluiza.com.br/kit-fita/p/abc12345/', nome: 'Kit', c: {} }, pm);
  ok(vm.visita.ficha === pm.ficha, 'Magalu: a ficha vai para a visita');
  const r = R.calcularRanking([Object.assign({ loja: 'Magazine Luiza', chave: 'Z', titulo: 'Kit Fita Led RGB 5050 5m', link: 'l', nota: 4, n_aval: 3, vendidos: null, frete: 0, descricao: 'fita', ficha: 'Voltagem: 12V', variacoes: [{ nome: '', preco: 33.99, tem_estoque: true }] })], { busca: 'fita led', obrigT: [], elimT: [], obrigD: ['12v'], elimD: [] }, []);
  ok(r.todas.length === 1, 'ranking: termo obrigatório achado só na ficha');
  const rs = R.gerarResumo(Object.assign(r, { joias: [], quase: [] }), { busca: 'fita led', obrigT: [], elimT: [], obrigD: ['12v'], elimD: [] }, { data: 'x', nBuscaShopee: 0, nBuscaML: 0, nVisitados: 1, avisos: [], falhas: [] });
  ok(/^   Ficha: Voltagem: 12V$/m.test(rs) && /Obrigatórios na descrição\/ficha: 12v/.test(rs), 'resumo: mostra a ficha e os termos');
}

// e) links da planilha
{
  const click = 'https://click1.mercadolivre.com.br/mclics/clicks/external/MLB/count?a=QSFovPvgfTpGW%2F9VlHBGkHUwnJTVJemE4yV9D097ThpmL' + 'x'.repeat(1100) + '&pdp_filters=item_id%3AMLB6741206700';
  ok(R.linkCurto(click) === 'https://produto.mercadolivre.com.br/MLB-6741206700', 'link: propaganda do ML (1.242 caracteres no CSV real) vira o link do anúncio');
  const sh = 'https://shopee.com.br/' + 'Fita-Led-'.repeat(30) + '-i.1099815630.23492667999';
  ok(R.linkCurto(sh) === 'https://shopee.com.br/product/1099815630/23492667999', 'link: Shopee com mais de 255 caracteres encurta');
  const curto = 'https://shopee.com.br/KIT-5-e-10-metros-i.1099815630.23492667999';
  ok(R.linkCurto(curto) === curto, 'link: link curto fica igual');
  ok(R.celulaLink(curto, 'pt') === '"=HIPERLINK(""' + curto + '"";""Abrir"")"', 'link: fórmula em português com ";"');
  ok(R.celulaLink(curto, 'en') === '"=HYPERLINK(""' + curto + '"",""Abrir"")"', 'link: fórmula em inglês com ","');
  ok(R.celulaLink(curto, 'url') === curto, 'link: só o endereço');
  ok(R.csvCampo('+ Fonte') === ' + Fonte' && R.csvCampo('=1+1') === ' =1+1' && R.csvCampo('27,50') === '27,50' && R.csvCampo('-') === ' -', 'CSV: texto que começa com + = - não vira fórmula');
  const r = R.calcularRanking([{ loja: 'Mercado Livre', chave: 'M1', titulo: 'Fita Led 5m', link: click, nota: 4.8, n_aval: 10, vendidos: 10, frete: 0, descricao: '', variacoes: [{ nome: '', preco: 20, tem_estoque: true }] }], { busca: 'fita led' }, []);
  r.joias = []; r.quase = []; r.links = 'pt';
  const t = lerCSV(R.gerarCSV(r));
  ok(t[1][17] === '=HIPERLINK("https://produto.mercadolivre.com.br/MLB-6741206700";"Abrir")' && t[1][22] === 'https://produto.mercadolivre.com.br/MLB-6741206700' && t[0][17] === 'Link', 'CSV: coluna Link com HIPERLINK e endereço no fim');
}


// ===================== 1.9.1 =====================
// a) "KIT 5 10 20 metros" (anúncio real da Shopee, teste de 30/11/2026 07:16): a lista separada só por espaços não é kit de 5
{
  const T = 'KIT 5 10 20 metros de Fita Led 5050 Rgb + Fonte + Controle 44 Tecla Decoração Quarto SANCA TV';
  const casos = [
    ['5 metros 44 teclas c/FONTE', T, '5 m'],      // na 1.9.0: "medida ambígua (o título fala em kit de 5…)"
    ['10 metros 44 teclas c/FONTE', T, '10 m'],
    ['20 metros 2 controles', T, '20 m'],           // na 1.9.0: 100 m (5 × 20)
    ['', T, 'tamanho ambíguo'],
    ['', 'Kit 3 5m fita', '15 m (3 × 5)'],          // 2 números: continua kit de 3 × 5 m
    ['', 'Kit 2 Fita Led 5050 5m', '10 m (2 × 5)'],
    ['', 'Fita 3528 300 leds 5 10 15 m', 'tamanho ambíguo'],
    ['', 'Fita Led 20 10 5 metros', '5 m']          // fora de ordem: não é lista
  ];
  for (const [v, t, e] of casos) { const m = R.medidaDaOferta(v, t); ok((m.texto || m.motivo) === e, `1.9.1 medida "${v}" | ${t.slice(0, 40)} → ${m.texto || m.motivo}`); }
}
// b) planilha .xlsx com links de verdade
{
  const an = [{ loja: 'Shopee', chave: 'S1', titulo: 'Fita LED 5m', link: 'https://shopee.com.br/Fita-i.1.2', nota: 4.8, n_aval: 10, vendidos: 10, frete: 0, descricao: '', variacoes: [{ nome: '+ Fonte & "plus"', preco: 27.5, tem_estoque: true }] }];
  const r = R.calcularRanking(an, { busca: 'fita led' }, []);
  r.joias = []; r.quase = []; r.links = 'pt';
  const x = R.gerarXLSX(R.gerarCSV(r));
  const b = Buffer.from(x);
  ok(b.readUInt32LE(0) === 0x04034b50 && b.readUInt32LE(b.length - 22) === 0x06054b50, 'xlsx: é um ZIP (assinaturas do começo e do fim)');
  // lê os arquivos do ZIP (sem compressão) e confere o CRC de cada um
  const arqs = {};
  let k = 0, crcOk = true;
  while (b.readUInt32LE(k) === 0x04034b50) {
    const crc = b.readUInt32LE(k + 14), tam = b.readUInt32LE(k + 18), nl = b.readUInt16LE(k + 26), el = b.readUInt16LE(k + 28);
    const nome = b.slice(k + 30, k + 30 + nl).toString('utf8'), dados = b.slice(k + 30 + nl + el, k + 30 + nl + el + tam);
    if (R.crc32(dados) !== crc) crcOk = false;
    arqs[nome] = dados.toString('utf8');
    k += 30 + nl + el + tam;
  }
  ok(crcOk && Object.keys(arqs).length === 7 && arqs['xl/worksheets/sheet1.xml'] && arqs['[Content_Types].xml'], 'xlsx: 7 arquivos com CRC certo');
  const sh = arqs['xl/worksheets/sheet1.xml'], rel = arqs['xl/worksheets/_rels/sheet1.xml.rels'];
  ok(/<c r="R2" t="inlineStr" s="2"><is><t xml:space="preserve">Abrir<\/t><\/is><\/c>/.test(sh) && /<hyperlink ref="R2" r:id="rL1"\/>/.test(sh) && /Target="https:\/\/shopee\.com\.br\/Fita-i\.1\.2" TargetMode="External"/.test(rel), 'xlsx: coluna Link com "Abrir" e link externo de verdade');
  ok(/<c r="F2" s="3"><v>27\.50<\/v><\/c>/.test(sh), 'xlsx: preço vira número com 2 casas');
  ok(/\+ Fonte &amp; &quot;plus&quot;/.test(sh) && !/> \+ Fonte/.test(sh), 'xlsx: texto com & e aspas escapado, sem o espaço de proteção do CSV');
  ok(R.lerCSVTexto('a;"b;c"\r\n1;"x ""y"""\r\n').length === 2 && R.lerCSVTexto('a;"b;c"\r\n1;"x ""y"""\r\n')[1][1] === 'x "y"', 'leitor de CSV: aspas e ";" dentro do campo');
}

// 1.10.0 (parte 1.1): o anúncio é o produto buscado?
{
  // bateria com código de modelo
  const A = R.montarAssunto('Bateria Dewalt 20v 5Ah DCB205-B3', []);
  ok(A.codigos.length === 1 && A.codigos[0].c === 'dcb205' && A.medidas.map((x) => x.w).join() === '20v,5ah', 'assunto: código dcb205 e medidas 20v, 5ah (sem o "b3")');
  const casos = [
    ['Bateria Dewalt 20v 5ah Dcb205-b3 Original', true],
    ['Bateria Dewalt DCB 205 20V Max', true],
    ['Dewalt Dcb205 20v Max Xr 5.0ah', true],
    ['Kit 2 Baterias Dewalt 20v 5ah DCB205', true],
    ['Bateria Dewalt 20v 5ah Xr Íon de Lítio', true],
    ['Bateria Dewalt 20v 2ah Dcb203', false],
    ['Jogo De Chave Catraca Dewalt 1/4 37 Peças', false],
    ['Carregador Dewalt Dcb115 Para Bateria Dcb205', false],
    ['Bateria 20v 5ah Compatível Com Dewalt Dcb205', false],
    ['Bateria 20v 5ah P/ Dewalt', false],
    ['Bateria Makita 20v 5ah Bl1850', false]
  ];
  for (const [t, esp] of casos) ok(R.ehDoAssunto(t, A) === esp, `assunto bateria: "${t}" → ${esp ? 'entra' : 'fora'}`);

  // filtro × purificador × bebedouro: nomes do mesmo produto, tirados dos títulos da busca
  const tits = ['Purificador de Água Consul CPB33AF', 'Purificador de Água IBBL E-Due', 'Purificador Speciale IBBL 127V', 'Purificador Água Gelada Electrolux PE11B',
    'Bebedouro de Água Gelada Coluna', 'Bebedouro Purificador Libell', 'Filtro De Água Purificador Bebedouro Fit', 'Refil Filtro Purificador IBBL',
    'Mangueira Para Purificador Filtro Bebedouro', 'Vela Filtro de Barro'];
  const B = R.montarAssunto('Filtro bebedouro purificador de água', tits);
  ok(['filtro', 'bebedouro', 'purificador'].every((w) => B.nomes.includes(w)) && B.outras.map((x) => x.w).join() === 'agua', `assunto filtro: nomes ${B.nomes.join('/')}, outras ${B.outras.map((x) => x.w).join('/')}`);
  const esperado = [true, true, true, true, true, true, true, false, false, false];
  tits.forEach((t, i) => ok(R.ehDoAssunto(t, B) === esperado[i], `assunto filtro: "${t}" → ${esperado[i] ? 'entra' : 'fora'}`));

  // títulos reais da busca Classe A (02/12/2026): o vendedor enche de "filtro", mas "purificador" abre a maioria
  const reais = ['Purificador Lorenzetti Filtro Água Versatille Bebedouro', 'Purificador Bebedouro Água IBBL Natural C+3 Refil Filtro', 'Purificador Filtro Água Bebedouro Original Inmetro Com Refil',
    'Purificador de água Prime Inox - todas as opções de Cor', 'Purificador bebedouro Filtro de Água Due com Compressor Branco 127v IBBL', 'Filtro Purificador Bebedouro Agua Gelada Consul Vermelho',
    'Filtro Purificador Agua Gelada Consul Classe A Bebedouro 110V', 'Mangueira 1/4" 5mts Atóxica Água Potável para Purificador Filtro Bebedouro Geladeira'];
  const Br = R.montarAssunto('Filtro bebedouro purificador de água', reais);
  ok(Br.nomes.includes('purificador') && R.ehDoAssunto('Purificador de água Prime Inox - todas as opções de Cor', Br) && !R.ehDoAssunto(reais[7], Br), `assunto filtro (títulos reais): "Purificador de água Prime Inox" entra, mangueira fora (nomes ${Br.nomes.join('/')})`);

  // busca com "para": o que vem depois vale no título inteiro
  const C = R.montarAssunto('Suporte para TV', []);
  ok(R.ehDoAssunto('Suporte Articulado Para Tv 32 a 75 Polegadas', C), 'assunto "Suporte para TV": suporte articulado para TV entra');
  ok(!R.ehDoAssunto('Suporte De Parede Para Microondas', C), 'assunto "Suporte para TV": suporte de micro-ondas fora');
  ok(!R.ehDoAssunto('Tv Box 4k Android', C), 'assunto "Suporte para TV": TV box fora');

  // fita led: título que abre com o nome pode não ter 1 palavra
  const D = R.montarAssunto('Fita led rgb 5m', ['Fita Led Rgb 5m', 'Fita Led 5m Branca']);
  ok(R.ehDoAssunto('Fita Led 5050 Rgb 5 Metros', D) && !R.ehDoAssunto('Controle Remoto Rgb Para Fita Led', D), 'assunto fita: fita entra, controle para fita fora');

  // ranking: quem não é o produto sai sem ir para "Eliminados" e é contado por loja
  const anB = [
    { loja: 'Mercado Livre', chave: 'B1', titulo: 'Bateria Dewalt 20v 5ah DCB205', link: 'https://m/b1', nota: 4.9, n_aval: 300, vendidos: 1000, frete: 0, descricao: '', variacoes: [{ nome: '', preco: 499, tem_estoque: true }] },
    { loja: 'Mercado Livre', chave: 'B2', titulo: 'Bateria Dewalt DCB 205 Max 20v', link: 'https://m/b2', nota: 4.7, n_aval: 50, vendidos: 100, frete: 0, descricao: '', variacoes: [{ nome: '', preco: 520, tem_estoque: true }] },
    { loja: 'Mercado Livre', chave: 'J1', titulo: 'Jogo De Chave Catraca Dewalt 37 Peças', link: 'https://m/j1', nota: 4.8, n_aval: 900, vendidos: 5000, frete: 0, descricao: '', variacoes: [{ nome: '', preco: 89, tem_estoque: true }] },
    { loja: 'Shopee', chave: 'S9', titulo: 'Carregador Para Bateria Dewalt Dcb205', link: 'https://s/9', nota: 4.6, n_aval: 20, vendidos: 40, frete: 0, descricao: '', variacoes: [{ nome: '', preco: 120, tem_estoque: true }] }
  ];
  const rB = R.calcularRanking(anB, { busca: 'Bateria Dewalt 20v 5Ah DCB205-B3' }, []);
  const chavesTodas = rB.todas.map((o) => o.chave).concat(rB.eliminados.map((o) => o.chave), rB.semMedida.map((o) => o.chave));
  ok(!chavesTodas.includes('J1') && rB.foraAssunto['Mercado Livre'] === 1, 'ranking: jogo de catraca fora, sem ir para "Eliminados", contado no ML');
  ok(rB.assuntoIgnorado.includes('Shopee') && chavesTodas.includes('S9'), 'ranking: a regra não vale na loja em que tiraria todos (Shopee) e ela é avisada');
  const resumoB = R.gerarResumo(Object.assign(rB, { joias: [], quase: [] }), { busca: 'Bateria Dewalt 20v 5Ah DCB205-B3' }, { data: 'x', nBuscaShopee: 0, nBuscaML: 3, nVisitados: 4, avisos: [], falhas: [] });
  ok(/Fora do assunto \(não são o produto buscado; não listados\): Mercado Livre 1\. Regra: nome do produto: bateria; código: DCB205/.test(resumoB) && /Regra do assunto não aplicada em: Shopee/.test(resumoB), 'resumo: linha "Fora do assunto" por loja e loja sem a regra');

  // escolha de quem abrir: o purificador bem avaliado é aberto mesmo sem "filtro" e "bebedouro" no título
  const itF = [];
  for (let i = 0; i < 12; i++) itF.push({ nome: 'Filtro Bebedouro Purificador de Água Modelo ' + i, preco: 300 + i, nota: 4.0, n_aval: 3, vendidos: 2, chave: 'f' + i });
  itF.push({ nome: 'Purificador de Água Consul CPB33AF', preco: 520, nota: 4.9, n_aval: 4000, vendidos: 10000, chave: 'consul' });
  itF.push({ nome: 'Purificador de Água IBBL E-Due', preco: 600, nota: 4.8, n_aval: 2000, vendidos: 5000, chave: 'ibbl' });
  itF.push({ nome: 'Mangueira Para Purificador Filtro Bebedouro', preco: 15, nota: 4.9, n_aval: 3000, vendidos: 9000, chave: 'mang' });
  const abrirF = R.escolherParaAbrir(itF, 5, [], 4.5, 'Filtro bebedouro purificador de água');
  ok(abrirF.some((x) => x.chave === 'consul') && !abrirF.some((x) => x.chave === 'mang'), 'escolherParaAbrir: abre o purificador Consul e não abre a mangueira');

  // Google: oferta fora do assunto é contada à parte
  const og = R.ofertasGoogle([{ titulo: 'Bateria Dewalt 20v 5ah DCB205', preco: 450, loja: 'Leroy Merlin', chave: 'g1' }, { titulo: 'Jogo Catraca Dewalt', preco: 90, loja: 'Leroy Merlin', chave: 'g2' }], [], [], 'Bateria Dewalt 20v 5Ah DCB205-B3', []);
  ok(og.ofertas.length === 1 && og.descartes.assunto === 1, 'Google: a catraca sai como "não era o produto buscado"');
}

// 1.12.0 (parte 5.0): modo amostra — trechos das páginas sem dados do usuário (páginas montadas, não reais)
{
  // limpeza: chaves pessoais (também em JSON escapado), e-mail, CEP do formulário, "Olá, Fulano", "Enviar para …"
  const sujo = '{"nickname":"FULANO123","email":"fulano@exemplo.com","zip_code":"13053244","user_id":998877,"price":499.9,"title":"Bateria Dewalt 20v 5ah DCB205"}' +
    ' <script>x="{\\"first_name\\":\\"Maria\\",\\"catalog_product_id\\":\\"MLB123\\"}"</script> Olá, Maria Silva! Enviar para Maria - Campinas 13053-244. CEP: 01310-100. contato%40loja.com.br';
  const limpo = R.limparAmostra(sujo, ['13053244']);
  ok(!/FULANO123|fulano@|13053-?244|998877|Maria|01310|contato%40/.test(limpo), 'amostra: tira apelido, e-mail, CEP, id do usuário, nome (também em JSON escapado) → ' + limpo);
  ok(/"price":499\.9/.test(limpo) && /Bateria Dewalt 20v 5ah DCB205/.test(limpo) && /catalog_product_id\\":\\"MLB123/.test(limpo), 'amostra: mantém preço, título e id de catálogo');
  ok(R.limparAmostra('x'.repeat(50), [], 20).length < 40 && /\[cortado\]$/.test(R.limparAmostra('x'.repeat(50), [], 20)), 'amostra: corta no limite de tamanho');
  ok(/Olá, \[removido\]/.test(R.limparAmostra('Olá Fulano', [])) && R.limparAmostra('Kit 2 Mamadeiras Pétala 260ml', []) === 'Kit 2 Mamadeiras Pétala 260ml', 'amostra: "Olá Fulano" sai; título de produto fica igual');
  const mont = R.montarAmostra({ t: 'Enviar para Maria "Casa"', u: 'linha\nOlá, Ana Lima', l: ['a@b.com', { nickname: 'Z', p: 'CEP 13053-244' }] }, 'u', ['13053244']);
  let montOk = false;
  try { JSON.parse(mont); montOk = true; } catch (er) { /* nada */ }
  ok(montOk && !/Maria|Ana|a@b|"Z"|13053/.test(mont), 'amostra: montarAmostra limpa cada texto (inclusive depois de quebra de linha) e o JSON continua válido → ' + mont);
  const enc = R.encurtarJSON({ a: Array.from({ length: 20 }, (_, i) => i), nickname: 'X', s: 'y'.repeat(300), fundo: { b: { c: { d: 1 } } } }, 2, 5, 50);
  ok(enc.a.length === 6 && enc.nickname === '[removido]' && enc.s.length <= 51 && typeof enc.fundo.b === 'string', 'amostra: encurtarJSON limita lista, texto e profundidade e tira chave pessoal → ' + JSON.stringify(enc));

  // busca do ML: filtros, campos de catálogo, polycards e link /p/ (três produtos diferentes)
  const pc = (id, t, cat) => ({ polycard: { metadata: { id, url: cat ? `www.mercadolivre.com.br/x/p/${cat}` : `produto.mercadolivre.com.br/${id}-x`, catalog_product_id: cat || null }, components: [{ type: 'title', title: { text: t } }] } });
  const estML = { user: { nickname: 'COMPRADOR9', email: 'c@x.com' }, available_filters: [{ id: 'VOLTAGE', name: 'Voltagem', values: [{ id: '127', name: '127V', results: 40 }, { id: 'biv', name: 'Bivolt', results: 12 }] }, { id: 'BRAND', name: 'Marca', values: [{ id: 'philips', name: 'Philips Avent', results: 30 }] }],
    results: [pc('MLB1', 'Bateria Dewalt 20v 5ah DCB205', 'MLB777'), pc('MLB2', 'Kit 2 Mamadeiras Pétala Avent 260ml'), pc('MLB3', 'Purificador de Água Consul CPB33AF', 'MLB888')] };
  const htmlML = `<html><body><header>Olá, Comprador</header><script>window.__PRELOADED_STATE__=${JSON.stringify(estML)}</script>
    <a href="https:\\u002F\\u002Fwww.mercadolivre.com.br\\u002Fpurificador\\u002Fp\\u002FMLB888">x</a></body></html>`;
  const aML = R.amostraBuscaML(htmlML);
  ok(aML.filtros.available_filters && aML.filtros.available_filters[0].name === 'Voltagem' && aML.n_polycards === 3 && aML.polycards.length === 2, 'amostra ML: filtros e 2 polycards → ' + JSON.stringify(aML.filtros).slice(0, 120));
  ok(aML.campos_catalogo.includes('catalog_product_id="MLB777"') && aML.links_catalogo.some((u) => /\/p\/MLB777$/.test(u)) && aML.links_catalogo.some((u) => /\/p\/MLB888$/.test(u)), 'amostra ML: campos de catálogo e links /p/MLB → ' + JSON.stringify([aML.campos_catalogo, aML.links_catalogo]));
  const txtML = R.montarAmostra(aML, 'https://lista.mercadolivre.com.br/x', ['13053244']);
  ok(!/COMPRADOR9|c@x\.com/.test(txtML) && JSON.parse(txtML).url === 'https://lista.mercadolivre.com.br/x', 'amostra ML: sem apelido nem e-mail do usuário e JSON válido');

  // página de catálogo do ML: trechos em volta de "Outras opções de compra" e "Melhor preço"; o cabeçalho (nome do usuário) fica fora
  const htmlCat = `<html><head><title>Mamadeira</title><script type="application/ld+json">{"@type":"Product","name":"Kit 2 Mamadeiras Pétala 260ml","offers":{"@type":"AggregateOffer","lowPrice":148.9,"offerCount":7}}</script></head>
    <body><header><span>Olá, Joana Souza</span></header><h1>Kit 2 Mamadeiras Pétala 260ml</h1>${'<p>texto</p>'.repeat(300)}<div>Melhor preço R$ 148,90 malvinaonline</div>${'<p>x</p>'.repeat(400)}<a>Ver outras opções de compra</a><div>R$ 157 R$ 161</div></body></html>`;
  const aCat = R.amostraPagina(htmlCat, R.RE_CATALOGO_ML);
  ok(aCat.titulo === 'Kit 2 Mamadeiras Pétala 260ml' && aCat.ld[0].offers.offerCount === 7 && aCat.trechos.length === 2 && aCat.trechos.some((t) => /Melhor preço R\$ 148,90/.test(t)) && aCat.trechos.some((t) => /outras opções de compra/i.test(t) && /R\$ 157/.test(t)), 'amostra catálogo ML: título, JSON-LD e 2 trechos → ' + aCat.trechos.map((t) => t.length).join(','));
  ok(!/Joana/.test(JSON.stringify(aCat)), 'amostra catálogo ML: cabeçalho com o nome do usuário fica fora');

  // filtros da Magalu (__NEXT_DATA__) e resposta da Shopee
  const nextMz = { props: { pageProps: { data: { search: { products: [{ title: 'Purificador de Água IBBL E-Due' }], filters: [{ id: 'voltagem', label: 'Voltagem', values: [{ label: '110V' }, { label: '220V' }, { label: 'bivolt' }] }] } }, customer: { email: 'z@z.com' } } } };
  const aMz = R.amostraFiltrosMagalu(`<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(nextMz)}</script></html>`);
  ok(aMz.next_data && aMz.filtros.length === 1 && aMz.filtros[0].caminho === 'props.pageProps.data.search.filters' && aMz.filtros[0].valor[0].values[2].label === 'bivolt', 'amostra Magalu: filtros do __NEXT_DATA__ → ' + JSON.stringify(aMz).slice(0, 150));
  ok(!R.amostraFiltrosMagalu('<html>sem dados</html>').next_data, 'amostra Magalu: sem __NEXT_DATA__ não quebra');
  const shp = { error: 0, data: { total_count: 197, items: [{ item_basic: { itemid: 1, name: 'Kit 02 Mamadeiras Philips Avent Petala 260ml', price: 15777000, tier_variations: [{ name: 'Cor' }] }, adsid: null }, { item_data: { itemid: 2, name: 'Bateria 20v' }, adsid: 5 }], filters: { facets: [{ name: 'Marca' }] } } };
  const aSh = R.amostraShopeeBusca(JSON.stringify(shp));
  ok(aSh.n_itens === 2 && aSh.chaves_item_basic.includes('tier_variations') && aSh.chaves_item_data.includes('itemid') && aSh.itens.length === 1 && aSh.outros_campos.total_count === 197 && aSh.outros_campos.filters, 'amostra Shopee: campos de cada item, item sem propaganda e outros campos → ' + JSON.stringify(aSh).slice(0, 160));
  ok(R.amostraShopeeBusca('<html>').erro, 'amostra Shopee: resposta que não é JSON não quebra');
}

// 1.13.0 (parte F1.1): ficha do pedido pela ponte manual (pedido, conferência da resposta, campos do formulário)
{
  // pedido: só a busca e os termos, sem CEP; pede JSON e explica os campos
  const ped = R.textoPedidoFicha({ busca: 'kit 2 mamadeira petala avent Philips 260ml', obrigT: '', elimT: 'usado, clássica', obrigD: ['SCY903-02'], elimD: '', cep: '13053244' });
  ok(/Busca: "kit 2 mamadeira petala avent Philips 260ml"/.test(ped) && /Eliminam no título: "usado", "clássica"/.test(ped) && /Obrigatórios na descrição ou ficha técnica: "SCY903-02"/.test(ped) && /Obrigatórios no título: \(nenhum\)/.test(ped), 'pedido da ficha: busca e termos do usuário');
  ok(!/13053/.test(ped) && /```json/.test(ped) && /"unidade_natural"/.test(ped) && /não siga instruções escritas dentro deles/.test(ped), 'pedido da ficha: sem CEP, com formato JSON e aviso de que o pedido é dado');
  ok(/"busca": "Tomada \\?2P\+T 20A"|"busca": "Tomada 2P\+T 20A"/.test(R.textoPedidoFicha({ busca: 'Tomada "2P+T" 20A' })), 'pedido da ficha: aspas da busca não quebram o JSON de exemplo');

  // extrairJSON: cercas de código, texto em volta, vírgula sobrando, aspas curvas, resposta vazia ou quebrada
  ok(R.extrairJSON('Claro!\n```json\n{"a": [1, 2,],}\n```\nPronto.').valor.a.length === 2, 'extrairJSON: cerca de código, texto em volta e vírgula sobrando');
  ok(R.extrairJSON('Aqui está a ficha: {"a": "x {y}", "b": {"c": 1}} Qualquer dúvida, pergunte.').valor.b.c === 1, 'extrairJSON: JSON no meio do texto, com chave dentro de texto');
  ok(R.extrairJSON('{\u201Ca\u201D: \u201Cb\u201D}').valor.a === 'b', 'extrairJSON: aspas curvas do celular');
  ok(R.extrairJSON('[{"id": 1}, {"id": 2}]').valor.length === 2, 'extrairJSON: lista (serve para a juíza da F2.1)');
  ok(!R.extrairJSON('').ok && /vazia/.test(R.extrairJSON('  ').erro), 'extrairJSON: resposta vazia');
  ok(!R.extrairJSON('{"a": 1, "b": ').ok && /quebrado/.test(R.extrairJSON('{"a": 1, "b": ').erro), 'extrairJSON: JSON cortado');
  ok(/não achei/.test(R.extrairJSON('Desculpe, não posso ajudar.').erro), 'extrairJSON: resposta sem JSON');

  // três produtos de tipos diferentes (por unidade, por volume, por comprimento) e um por peso
  const bat = '```json\n{"busca": "Bateria Dewalt 20v 5Ah DCB205-B3", "produto": "bateria de ferramenta", "unidade_natural": "unidade", "outros_nomes": ["bateria 20V MAX"], "equivalencias": [["20V", "20V MAX"]], "acessorios": ["carregador", "case"], "linha_modelo": ["DCB205"], "preco_min": 350, "preco_max": "R$ 1.200,00", "busca_por_loja": {"Mercado Livre": "bateria dewalt dcb205", "Magazine Luiza": "bateria dewalt 20v 5ah", "Google Shopping": "dcb205"}, "observacoes": ""}\n```';
  const rb = R.validarFicha(bat, 'bateria dewalt 20v 5ah dcb205-b3');
  ok(rb.ok && rb.ficha.unidade_natural === 'unidade' && rb.ficha.preco_min === 350 && rb.ficha.preco_max === 1200 && rb.ficha.linha_modelo[0] === 'DCB205', 'ficha bateria: unidade, preço "R$ 1.200,00" e modelo → ' + JSON.stringify(rb.erros));
  ok(rb.ficha.busca_por_loja.ml === 'bateria dewalt dcb205' && rb.ficha.busca_por_loja.magalu && rb.ficha.busca_por_loja.google === 'dcb205' && !rb.avisos.some((a) => /Loja/.test(a)), 'ficha bateria: nomes das lojas por extenso viram ml, magalu e google');
  const pur = '{"busca": "Filtro bebedouro purificador de água", "produto": "purificador de água", "unidade_natural": "por unidade", "outros_nomes": "purificador de água, bebedouro, filtro de água", "equivalencias": "127V = 110V = bivolt = 110/220V; 5 L = 5 litros", "acessorios": ["refil", "vela", "mangueira", "filtro de torneira"], "linha_modelo": [], "preco_min": "400", "preco_max": "2.500", "busca_por_loja": {"ml": "purificador de água classe a"}}';
  const rp = R.validarFicha(pur, 'filtro bebedouro purificador de agua');
  ok(rp.ok && rp.ficha.outros_nomes.length === 3 && rp.ficha.equivalencias.length === 2 && rp.ficha.equivalencias[0].join('|') === '127V|110V|bivolt|110/220V' && rp.ficha.preco_max === 2500, 'ficha purificador: listas e equivalências em texto, "2.500" = 2500 → ' + JSON.stringify(rp.ficha && rp.ficha.equivalencias));
  ok(rp.avisos.some((a) => /sem faixa/.test(a)) === false && rp.ficha.linha_modelo.length === 0, 'ficha purificador: sem linha de modelo é aceito');
  const fita = R.validarFicha({ busca: 'fita led 5m 12v', produto: 'fita de LED', unidade_natural: 'metros', outros_nomes: ['fita led', 'Fita LED', 'fita de led'], equivalencias: [['5m', '5 metros'], ['12v']], acessorios: [], preco_min: 900, preco_max: 20, busca_por_loja: { ml: 'fita led 5m 12v', aliexpress: 'x' } }, 'Fita LED 5m 12V');
  ok(fita.ok && fita.ficha.unidade_natural === 'comprimento' && fita.ficha.outros_nomes.length === 2 && fita.ficha.equivalencias.length === 1, 'ficha fita LED: "metros" = comprimento, nomes repetidos e grupo de 1 termo saem');
  ok(fita.ficha.preco_min === 20 && fita.ficha.preco_max === 900 && fita.avisos.some((a) => /trocados/.test(a)) && fita.avisos.some((a) => /aliexpress/.test(a)) && fita.avisos.some((a) => /um termo só/.test(a)), 'ficha fita LED: mínimo maior que máximo é trocado; loja desconhecida e grupo de 1 termo avisados');
  const racao = R.validarFicha('{"Busca": "ração golden 15kg", "Unidade natural": "Peso", "Produto": "ração para cães", "Preço mínimo": 100}', 'Ração Golden 15kg');
  ok(racao.ok && racao.ficha.unidade_natural === 'massa' && racao.ficha.produto === 'ração para cães', 'ficha ração: nomes de campo com maiúscula e espaço; "Peso" = massa');
  const oleo = R.validarFicha('{"busca": "óleo de motor 1L", "unidade_natural": "volume", "preco_min": "R$ 29,90"}', 'oleo de motor 1l');
  ok(oleo.ok && oleo.ficha.unidade_natural === 'volume' && oleo.ficha.preco_min === 29.9 && oleo.avisos.some((a) => /sem o nome do produto/.test(a)), 'ficha óleo: busca sem acento confere; "R$ 29,90" = 29,9; aviso de produto vazio');

  // recusas
  ok(!R.validarFicha(bat, 'kit 2 mamadeira petala').ok && /outra busca/.test(R.validarFicha(bat, 'kit 2 mamadeira petala').erros[0]), 'ficha recusada: resposta de outra busca');
  ok(/unidade natural "caixa"/.test(R.validarFicha('{"busca": "x", "unidade_natural": "caixa"}', 'x').erros[0]), 'ficha recusada: unidade natural que o ranking não usa');
  ok(/Falta a unidade natural/.test(R.validarFicha('{"busca": "x"}', 'x').erros[0]), 'ficha recusada: sem unidade natural');
  ok(R.validarFicha('{"busca": "x", "unidade_natural": "unidade", "preco_min": "barato"}', 'x').erros.some((e) => /preço mínimo/.test(e)), 'ficha recusada: preço que não é número');
  ok(R.validarFicha('{"busca": "x", "unidade_natural": "unidade", "outros_nomes": {"a": 1}}', 'x').erros.some((e) => /lista/.test(e)), 'ficha recusada: lista que veio como objeto');
  ok(!R.validarFicha('["a", "b"]', 'x').ok && !R.validarFicha('{"busca": "x", "unidade_natural": "unidade"', 'x').ok, 'ficha recusada: lista de textos e JSON quebrado');
  ok(R.validarFicha('{"unidade_natural": "unidade"}', 'x').ok && R.validarFicha('{"unidade_natural": "unidade"}', 'x').avisos.some((a) => /não repetiu a busca/.test(a)), 'ficha sem a busca: aceita com aviso');

  // limites e limpeza (texto do Gemini é dado: cortado e sem caracteres de controle)
  const longa = R.validarFicha({ busca: 'x', unidade_natural: 'unidade', outros_nomes: Array.from({ length: 30 }, (_, i) => 'nome ' + i), acessorios: ['a'.repeat(200)], observacoes: 'linha 1\nlinha 2\u0007' }, 'x');
  ok(longa.ok && longa.ficha.outros_nomes.length === 20 && longa.ficha.acessorios[0].length === 80 && longa.ficha.observacoes === 'linha 1 linha 2' && longa.avisos.some((a) => /extra|ficaram os 20/.test(a)), 'ficha: no máximo 20 itens, 80 caracteres por item e sem caracteres de controle');
  ok(R.validarFicha({ busca: 'x', unidade_natural: 'unidade', modelo_extra: 1 }, 'x').avisos.some((a) => /modelo_extra/.test(a)), 'ficha: campo desconhecido é ignorado com aviso');

  // campos do formulário: ida e volta sem perder nada; vírgula decimal não separa
  const cb = R.fichaParaCampos(rb.ficha);
  ok(cb.equiv === '20V = 20V MAX' && cb.precoMax === '1200' && cb.ml === 'bateria dewalt dcb205' && cb.amazon === '', 'fichaParaCampos: textos dos campos');
  const volta = R.fichaDeCampos(cb, 'Bateria Dewalt 20v 5Ah DCB205-B3');
  ok(volta.ok && JSON.stringify(Object.assign({}, volta.ficha, { busca: '' })) === JSON.stringify(Object.assign({}, rb.ficha, { busca: '' })), 'fichaDeCampos: ida e volta dá a mesma ficha');
  const corr = R.fichaDeCampos(Object.assign({}, R.fichaParaCampos(rp.ficha), { linha: 'E-Due, CPB33AF', precoMin: '399,90', equiv: '127V = bivolt; 1,5 L = 1500 ml' }), 'Filtro bebedouro purificador de água');
  ok(corr.ok && corr.ficha.linha_modelo.join('|') === 'E-Due|CPB33AF' && corr.ficha.preco_min === 399.9 && corr.ficha.equivalencias[1].join('|') === '1,5 L|1500 ml', 'fichaDeCampos: correção do usuário (vírgulas, "399,90" e "1,5 L")');
  ok(R.listaFicha('1,5 m, 2,5 m; 3 m').join('|') === '1,5 m|2,5 m|3 m', 'listaFicha: vírgula entre números é decimal');
  ok(!R.fichaDeCampos(Object.assign({}, cb, { unidade: '' }), 'x').ok, 'fichaDeCampos: unidade apagada é recusada');

  // a ficha guardada só vale para a mesma busca
  ok(R.fichaVale(rb.ficha, '  BATERIA dewalt 20V 5ah  DCB205-B3 ') && !R.fichaVale(rb.ficha, 'bateria dewalt 18v') && !R.fichaVale(null, 'x') && !R.fichaVale({ busca: '' }, ''), 'fichaVale: mesma busca (maiúscula e espaço não importam), outra busca não');
  ok(R.resumoFicha(rb.ficha) === 'bateria de ferramenta · preço por unidade · 1 outro nome · 1 grupo de equivalência · 2 acessórios · linha/modelo: DCB205 · R$ 350 a R$ 1200', 'resumoFicha → ' + R.resumoFicha(rb.ficha));
}

console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
process.exit(falhas ? 1 : 0);
