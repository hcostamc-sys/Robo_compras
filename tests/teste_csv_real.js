// 1.9.1: refaz o ranking com os anúncios da planilha real de 30/11/2026 ("Fita led 5m rgb", versão 1.8.1).
// Sem descrição (a planilha não traz), mas com títulos, variações, preços, notas e vendidos reais.
// Rodar (na raiz do repositório): node tests/teste_csv_real.js ./robo-compras.user.js ./tests/dados/planilha_real_20261130_0622.csv
const fs = require('fs');
const R = require(require('path').resolve(process.argv[2]));
const txt = fs.readFileSync(process.argv[3], 'utf8').replace(/^﻿/, '');
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHOU:', m); } else console.log('ok  ', m); };
function lerCSV(t) { const rows = []; let row = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ';') { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; } if (f || row.length) { row.push(f); rows.push(row); } return rows; }
const rows = lerCSV(txt); rows.shift();
const num = (s) => (s === '' || s == null ? null : parseFloat(String(s).replace(',', '.')));
const an = new Map();
for (const r of rows) {
  const k = r[2] + '|' + r[3] + '|' + r[17];
  if (!an.has(k)) an.set(k, { loja: r[2], chave: k, titulo: r[3], link: r[17], nota: num(r[11]), n_aval: num(r[12]), vendidos: num(r[14]), frete: num(r[6]) || 0, frete_info: '', descricao: '', nao_aberto: /não aberto/.test(r[16]), variacoes: [] });
  const a = an.get(k);
  if (!a.variacoes.some((v) => v.nome === r[4] && v.preco === num(r[5]))) a.variacoes.push({ nome: r[4], preco: num(r[5]), preco_antes: num(r[18]), tem_estoque: true });
}
const lista = [...an.values()];
const res = R.calcularRanking(lista, { busca: 'Fita led 5m rgb', obrigT: [], elimT: [], obrigD: [], elimD: [] }, lista);
const g = res.ordemGrupos[0], top = res.ranking[g];
console.log(`grupo ${g}: ${top.length} anúncios; fora ${res.semMedida.length}; eliminados ${res.eliminados.length}`);
top.slice(0, 10).forEach((o) => console.log(`  #${o.posicao} [${o.loja}] ${o.titulo.slice(0, 60)} | ${o.variacao} | ${o.medida_texto} | ${o.preco_unidade.toFixed(2)}/m | ${o.pontos}`));
const kit = res.todas.filter((o) => /^KIT 5 e 10 metros/.test(o.titulo));
ok(g === 'comprimento', 'grupo principal: R$ por metro');
ok(!/^KIT 5 e 10 metros/.test(top[0].titulo), 'o nº 1 não é mais o "KIT 5 e 10 metros" (era 50 m por R$ 27,50)');
ok(kit.length === 5 && kit.every((o) => /^(5|10) m$/.test(o.medida_texto)), 'KIT 5 e 10 metros: todas as variações com 5 m ou 10 m: ' + kit.map((o) => o.variacao + ' = ' + o.medida_texto).join(' | '));
ok(kit.find((o) => /^Fita5m/.test(o.variacao)).medida_texto === '5 m', '"Fita5m (sem fonte e controle)" = 5 m');
const aces = res.eliminados.filter((o) => /só o acessório/.test(o.motivo)).map((o) => o.variacao);
ok(aces.length === 5 && ['Fonte', 'APENA FONTE', 'Apena Fonte'].every((v) => aces.includes(v)), 'variações "Fonte"/"Apena Fonte" (eram #2, #4, #5, #6 e #7) saem: ' + aces.join(', '));
ok(top.slice(0, 10).every((o) => !R.variacaoSoAcessorio(o.variacao, 'fita led')), 'nenhuma variação de acessório no top 10');
const varFonte515 = lista.find((a) => /^5\/10\/15 Metros/.test(a.titulo));
ok(res.todas.filter((o) => o.chave === varFonte515.chave).every((o) => /^1?[05] m$/.test(o.medida_texto)), '5/10/15 Metros: cada variação com o próprio tamanho');
res.joias = []; res.quase = []; res.links = 'pt';
const csv = lerCSV(R.gerarCSV(res).replace(/^﻿/, ''));
ok(csv.every((l) => l.length === 23), 'planilha nova: 23 colunas em todas as linhas');
ok(csv.slice(1).every((l) => /^=HIPERLINK\("https:\/\/[^"]{10,250}";"Abrir"\)$/.test(l[17])), 'planilha nova: todos os links com HIPERLINK de até 255 caracteres');
ok(csv.some((l) => l[22] === 'https://produto.mercadolivre.com.br/MLB-6741206700'), 'planilha nova: link de propaganda do ML (1.242 caracteres) virou o do anúncio');
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
process.exit(falhas ? 1 : 0);
