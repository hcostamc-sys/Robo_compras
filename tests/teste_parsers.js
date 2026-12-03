// Testa no Chromium (Playwright) os leitores que precisam de página (DOM): Amazon, Magalu pelo texto dos cartões e Google Shopping.
// As páginas abaixo foram montadas à mão no formato descrito por serviços de raspagem (2021–2026); NÃO são cópias de páginas reais.
// Rodar (na raiz do repositório): node tests/teste_parsers.js ./robo-compras.user.js
const { chromium } = require('playwright');
const fs = require('fs');
const SCRIPT = fs.readFileSync(process.argv[2], 'utf8');
const amzBusca = `<html><body><div class="s-main-slot">
  <div data-component-type="s-search-result" data-asin="B0SILIC001" class="s-result-item"><span class="puis-sponsored-label-text">Patrocinado</span>
    <h2 aria-label="Anúncio patrocinado – Silicone Spray Lubrificante Mp10 300ml Mundial Prime"><span>Silicone Spray Lubrificante Mp10 300ml</span></h2>
    <span class="a-icon-alt">4,6 de 5 estrelas</span><a href="/dp/B0SILIC001#customerReviews" aria-label="1.234 avaliações"><span class="s-underline-text">1.234</span></a>
    <span>Mais de 1 mil compras no mês passado</span>
    <span class="a-price"><span class="a-offscreen">R$ 21,50</span><span aria-hidden="true">R$21<span class="a-price-fraction">50</span></span></span>
    <span class="a-price a-text-price"><span class="a-offscreen">R$ 29,90</span></span><span>Entrega GRÁTIS sexta-feira</span></div>
  <div data-component-type="s-search-result" data-asin="B0SILIC002"><h2><a href="/dp/B0SILIC002"><span>Kit 6 Silicone Spray Lubrificante 300ml Wurth</span></a></h2>
    <span class="a-price"><span class="a-price-whole">89,</span><span class="a-price-fraction">90</span></span><span class="a-icon-alt">4,8 de 5 estrelas</span><span class="s-underline-text">(57)</span></div>
  <div data-component-type="s-search-result" data-asin=""><h2>banner</h2></div>
  <div data-component-type="s-search-result" data-asin="B0SILIC001"><h2>repetido</h2></div>
</div></body></html>`;
const amzProd = `<html><head><link rel="canonical" href="https://www.amazon.com.br/Silicone/dp/B0SILIC001"></head><body>
  <div id="nav"><span id="glow-ingress-line2">Campinas 13053‌-244</span></div>
  <span id="productTitle"> Silicone Spray Lubrificante Mp10 300ml Mundial Prime </span>
  <span id="acrPopover" title="4,6 de 5 estrelas"></span><span id="acrCustomerReviewText">1.234 avaliações de clientes</span>
  <span id="social-proofing-faceout-title-tk_bought">Mais de 1 mil compras no mês passado</span>
  <div id="corePriceDisplay_desktop_feature_div"><span class="a-price priceToPay"><span class="a-offscreen">R$ 21,50</span></span><span class="basisPrice">De: <span class="a-price a-text-price"><span class="a-offscreen">R$ 29,90</span></span></span></div>
  <div id="mir-layout-DELIVERY_BLOCK"><span data-csa-c-delivery-price="R$ 9,90">Entrega R$ 9,90: terça-feira, 9 de dezembro</span></div>
  <div id="availability"><span>Em estoque</span></div>
  <div id="feature-bullets"><ul><li>Lubrifica esteiras</li><li>300 ml</li></ul></div>
  <div id="productDescription"><p>Silicone lubrificante não mancha.</p></div>
  <script>var data = {"currentAsin":"B0SILIC001","dimensionValuesDisplayData" : {"B0SILIC001":["300 ml","Neutro"],"B0SILIC003":["500 ml","Neutro"]}};</script>
</body></html>`;
const amzProdMobile = `<html><body><h1 id="title">Kit 6 Silicone Spray Lubrificante 300ml Wurth</h1>
  <div id="corePriceDisplay_mobile_feature_div"><span class="a-price priceToPay"><span class="a-price-whole">89,</span><span class="a-price-fraction">90</span></span></div>
  <div id="averageCustomerReviews"><i class="a-icon-star"><span class="a-icon-alt">4,8 de 5 estrelas</span></i></div><span id="acrCustomerReviewText">(57)</span>
  <div id="deliveryBlockMessage">Entrega GRÁTIS em pedidos acima de R$ 99,00 enviados pela Amazon</div>
  <div id="availability">Não disponível.</div></body></html>`;
const amzCaptcha = `<html><body><form method="get" action="/errors/validateCaptcha"><h4>Digite os caracteres que você vê abaixo</h4><input id="captchacharacters"></form></body></html>`;
const magaluCartoes = `<html><body><ul>
  <li><a href="/silicone-spray-mp10/p/eaab1hkdj6/au/siau/?seller_id=mbc-ferramentas&ads=patrocinado"><span>Patrocinado</span><h2>Silicone Spray Lubrificante Mp10 300ml Mundial Prime</h2><div><span>4.8</span><span>(26)</span></div><p>R$ 14,90 <span>42% OFF</span></p><p>Preço</p><p>R$ 8,61</p><p><span>R$ 8,61</span> no Pix</p><p>Ou R$ 9,90 em 1x de R$ 9,90 sem juros</p></a></li>
  <li><a href="/kit-3-silicone/p/240354400/au/siau/"><h2>Kit 3 Silicone Spray Lubrificante 300ml</h2><p>R$ 45,00 no Pix</p><p>Frete grátis</p></a></li>
  <li><a href="/ajuda/p/"><span>Ajuda</span></a></li>
</ul></body></html>`;
const googleCid = `<html><body><div id="rso">
  <div data-cid="111" data-ved="x"><div role="button" aria-label="Silicone Spray"><div class="gkQHve" title="Silicone Spray Lubrificante Mp10 300ml Mundial Prime">Silicone Spray Lubrificante Mp10 300ml…</div>
    <span aria-label="Preço atual: R$ 15,90">R$ 15,90</span><span>R$ 19,90</span><span class="WJMUdc rw5ecc">Leroy Merlin</span><span>4,6</span><span>(1,2 mil)</span><span>Frete grátis</span></div></div>
  <div data-cid="222"><div title="Kit 6 Silicone Spray Lubrificante 300ml Mp10"></div><span>R$ 68,00</span><span class="WJMUdc">Mercado Livre</span></div>
  <div data-cid="333"><div title="Silicone Spray Lubrificante Wurth 300ml"></div><span>R$ 31,90</span><span class="WJMUdc">Casas Bahia</span><span>+R$ 12,90 de frete</span></div>
</div></body></html>`;
const googleTexto = `<html><body><div class="a"><div class="b"><div class="c"><span>Silicone Spray Lubrificante Mp10 300ml Mundial Prime</span><span>R$ 16,49</span><span>Ferramentas Kennedy</span></div></div>
  <div class="b"><div class="c"><span>Silicone Lubrificante Spray Unipega 300ml</span><span>R$ 18,99</span><span>Shopee</span></div></div>
  <div class="b"><div class="c"><span>Silicone Spray Automotivo Proauto 300ml Neutro</span><span>R$ 14,00</span><span>Americanas</span><span>4,1</span><span>(88)</span></div></div></div></body></html>`;

// 1.9.1: fichas técnicas (montadas à mão no formato conhecido de cada loja; NÃO são cópias de páginas reais)
const amzFicha = `<html><body><span id="productTitle">Fita LED RGB 5050 5m</span><span class="a-price priceToPay"><span class="a-offscreen">R$ 25,90</span></span>
  <div id="productOverview_feature_div"><table><tr><td><span class="a-text-bold">Marca</span></td><td><span>Genérica</span></td></tr></table></div>
  <table id="productDetails_techSpec_section_1"><tr><th>Tensão</th><td>&lrm;12 Volts</td></tr><tr><th>Grau de proteção</th><td>&lrm;IP65</td></tr></table>
  <div id="detailBullets_feature_div"><ul><li><span><span class="a-text-bold">Fabricante &rlm; : &lrm;</span><span>LedCo</span></span></li></ul></div>
  <div id="feature-bullets"><ul><li>Fita com controle</li></ul></div></body></html>`;
const mlFicha = `<html><body><h1>Fita Led Rgb 5050 5m</h1><div class="ui-vpp-highlighted-specs"><div class="ui-vpp-striped-specs"><div class="ui-vpp-striped-specs__table"><h3>Características principais</h3>
  <table class="andes-table"><tbody class="andes-table__body"><tr class="andes-table__row"><th class="andes-table__header">Marca</th><td class="andes-table__column"><span class="andes-table__column--value">Genérica</span></td></tr>
  <tr class="andes-table__row"><th class="andes-table__header">Voltagem</th><td class="andes-table__column"><span class="andes-table__column--value">12V</span></td></tr></tbody></table></div></div></div>
  <table class="andes-table"><tr><th>Parcelas</th><td>6x R$ 5,00</td></tr></table></body></html>`;
const magaluFichaDOM = `<html><body><div data-testid="factsheet-container"><table><tr><td>Tensão</td><td>Bivolt</td></tr><tr><td>Cor</td><td>RGB</td></tr></table></div></body></html>`;
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHOU:', m); } else console.log('ok  ', m); };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  // carrega só o NÚCLEO: "window" e "document" indefinidos fazem o script exportar as funções em "module"
  await page.evaluate((src) => { const module = { exports: {} }; (new Function('window', 'document', 'module', src))(undefined, undefined, module); window.R = module.exports; }, SCRIPT);
  const run = (fn, ...args) => page.evaluate(fn, ...args);
  const ab = await run((h) => R.lerBuscaAmazon(new DOMParser().parseFromString(h, 'text/html')), amzBusca);
  ok(ab.itens.length === 2, `Amazon busca: 2 anúncios (sem o banner sem ASIN e sem o repetido): ${ab.itens.length}`);
  const a1 = ab.itens[0], a2 = ab.itens[1] || {};
  ok(a1.nome === 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime' && a1.preco === 21.5 && a1.preco_antes === 29.9 && a1.nota === 4.6 && a1.n_aval === 1234 && a1.vendidos === 1000 && a1.anuncio_pago && a1.frete_gratis_card && a1.link === 'https://www.amazon.com.br/dp/B0SILIC001' && a1.chave === 'AB0SILIC001', 'Amazon busca: título do aria-label, preço, de, nota, avaliações, compras no mês, patrocinado, link limpo: ' + JSON.stringify(a1));
  ok(a2.preco === 89.9 && a2.nota === 4.8 && a2.n_aval === 57 && !a2.anuncio_pago, 'Amazon busca: preço em partes (89, + 90) e "(57)": ' + JSON.stringify(a2));
  const ap = await run((h) => R.lerProdutoAmazon(new DOMParser().parseFromString(h, 'text/html'), h), amzProd);
  ok(ap.titulo === 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime' && ap.preco === 21.5 && ap.preco_antes === 29.9 && ap.nota === 4.6 && ap.n_aval === 1234 && ap.vendidos === 1000, 'Amazon produto: título, preço, de, nota, avaliações, compras: ' + JSON.stringify(ap).slice(0, 300));
  ok(ap.frete.frete === 9.9 && ap.cep === '13053244' && ap.variacao === '300 ml / Neutro' && ap.n_variacoes === 2 && /esteiras/.test(ap.descricao) && /não mancha/.test(ap.descricao) && ap.disponivel === null, 'Amazon produto: frete R$ 9,90, CEP, variação aberta, descrição');
  const am = await run((h) => R.lerProdutoAmazon(new DOMParser().parseFromString(h, 'text/html'), h), amzProdMobile);
  ok(am.titulo && am.preco === 89.9 && am.nota === 4.8 && am.n_aval === 57 && am.frete.acima === 99 && am.disponivel === false, 'Amazon produto (layout de celular): preço em partes, frete grátis só acima de R$ 99, indisponível: ' + JSON.stringify(am).slice(0, 300));
  const vm = await run((p) => R.montarVisitaAmazon({ chave: 'A2', nome: 'x', u: 'u', c: {} }, p, '13053244'), am);
  ok(vm.visita && /grátis só acima de R\$ 99,00/.test(vm.visita.frete_info) && vm.visita.variacoes[0].tem_estoque === false, 'Amazon: visita sem estoque e com frete não lido abaixo de R$ 99');
  ok(await run((h) => R.ehCaptchaAmazon(h) && R.bloqueioDaResposta('amazon', 200, h, ''), amzCaptcha), 'Amazon: captcha reconhecido');
  const mz = await run((h) => R.lerBuscaMagaluTudo(h, new DOMParser().parseFromString(h, 'text/html')), magaluCartoes);
  ok(mz.itens.length === 2 && mz.estrategia === 'cartões', `Magalu pelo texto dos cartões: 2 anúncios (${mz.itens.length}, ${mz.estrategia})`);
  ok(mz.itens[0].preco === 8.61 && mz.itens[0].preco_cartao === 9.9 && mz.itens[0].nota === 4.8 && mz.itens[0].n_aval === 26 && mz.itens[0].chave === 'Zeaab1hkdj6.mbc-ferramentas' && mz.itens[1].preco === 45 && mz.itens[1].frete_gratis_card, 'Magalu cartões: Pix, cartão, nota, vendedor e frete grátis: ' + JSON.stringify(mz.itens));
  const g1 = await run((h) => R.lerCartoesGoogle(new DOMParser().parseFromString(h, 'text/html')), googleCid);
  ok(g1.itens.length === 3 && g1.estrategia === 'atributos', `Google (data-cid): 3 ofertas (${g1.itens.length})`);
  const gl = g1.itens[0] || {};
  ok(gl.titulo === 'Silicone Spray Lubrificante Mp10 300ml Mundial Prime' && gl.preco === 15.9 && gl.preco_antes === 19.9 && gl.loja === 'Leroy Merlin' && gl.nota === 4.6 && gl.n_aval === 1200 && gl.frete === 0 && /udm=28/.test(gl.link), 'Google (data-cid): título do atributo, preço, loja, nota do produto, frete grátis: ' + JSON.stringify(gl));
  ok(g1.itens[2] && g1.itens[2].frete === 12.9 && g1.itens[2].loja === 'Casas Bahia' && g1.itens[2].preco === 31.9, 'Google: frete cobrado não vira preço');
  const g2 = await run((h) => R.lerCartoesGoogle(new DOMParser().parseFromString(h, 'text/html')), googleTexto);
  ok(g2.itens.length === 3 && g2.estrategia === 'texto' && g2.itens[0].loja === 'Ferramentas Kennedy' && g2.itens[0].preco === 16.49 && g2.itens[2].nota === 4.1, `Google (só texto, sem atributos): 3 ofertas: ${JSON.stringify(g2.itens.map((x) => [x.titulo, x.preco, x.loja]))}`);
  const og = await run((it) => R.ofertasGoogle(it, ['Mercado Livre', 'Shopee'], [], 'silicone spray', []), g1.itens.concat(g2.itens));
  ok(og.ofertas.length === 4 && og.descartes.loja_varrida === 2, `Google: tira Mercado Livre e Shopee (já varridos): ${og.ofertas.map((o) => o.loja).join(' | ')}`);
  const fa = await run((h) => R.lerProdutoAmazon(new DOMParser().parseFromString(h, 'text/html'), h), amzFicha);
  ok(fa.ficha === 'Marca: Genérica; Tensão: 12 Volts; Grau de proteção: IP65; Fabricante: LedCo' && /Fita com controle/.test(fa.descricao), '1.9.1 Amazon: ficha técnica (tabela, visão geral e detalhes) → ' + fa.ficha);
  const vf = await run((p) => R.montarVisitaAmazon({ chave: 'A9', nome: 'x', u: 'u', c: {} }, p, '13053244'), fa);
  ok(vf.visita.ficha === fa.ficha, '1.9.1 Amazon: ficha vai para a visita');
  const fm = await run((h) => R.fichaML(new DOMParser().parseFromString(h, 'text/html')), mlFicha);
  ok(fm === 'Marca: Genérica; Voltagem: 12V', '1.9.1 ML: características principais (e não a tabela de parcelas) → ' + fm);
  const fz = await run((h) => R.juntarFicha([R.fichaDeDoc(new DOMParser().parseFromString(h, 'text/html'), '[data-testid*="factsheet"]')]), magaluFichaDOM);
  ok(fz === 'Tensão: Bivolt; Cor: RGB', '1.9.1 Magalu na tela: ficha técnica da página → ' + fz);
  // 1.12.0 (parte 5.0): modo amostra — filtros da Amazon e vitrine do Google (páginas montadas)
  const amzFiltros = `<html><body><div id="nav"><span id="glow-ingress-line1">Enviar para Carlos</span></div><div id="s-refinements">
    <div id="p_n_feature_voltage"><div><span class="a-text-bold">Voltagem</span></div><ul><li><a href="/s?k=bateria&rh=n%3A1%2Cp_n_feature%3A127"><span>127V</span></a></li><li><a href="/s?k=bateria&rh=p_n%3Abiv"><span>Bivolt</span></a></li></ul></div>
    <div id="brandsRefinements"><span class="a-text-bold">Marca</span><ul><li><a href="/s?k=bateria&rh=p_89%3ADewalt">Dewalt</a></li></ul></div></div></body></html>`;
  const af = await run((h) => R.amostraFiltrosAmazon(new DOMParser().parseFromString(h, 'text/html'), h), amzFiltros);
  ok(af.refinamentos && af.grupos.length === 2 && af.grupos[0].titulo === 'Voltagem' && af.grupos[0].opcoes[1].texto === 'Bivolt' && /rh=p_n%3Abiv/.test(af.grupos[0].opcoes[1].link) && af.grupos[1].titulo === 'Marca' && af.grupos[1].id === 'brandsRefinements', '1.12.0 amostra Amazon: grupos de filtro com nome, opções e links → ' + JSON.stringify(af).slice(0, 200));
  ok(!/Carlos/.test(JSON.stringify(af)), '1.12.0 amostra Amazon: o endereço de entrega não entra');
  const af2 = await run((h) => R.amostraFiltrosAmazon(new DOMParser().parseFromString(h, 'text/html'), h), amzBusca);
  ok(af2.refinamentos === false && Array.isArray(af2.trechos), '1.12.0 amostra Amazon: sem a lateral de filtros não quebra');
  const gVit = `<html><body><a href="https://accounts.google.com/x">Conta do Google: Ana (ana@gmail.com)</a><div id="rso">
    <div data-cid="1234567890123"><div title="Purificador de Água Consul CPB33AF Branco"></div><img src="data:image/png;base64,AAAA"><span>R$ 515,90</span><span class="WJMUdc">Mercado Livre</span><a href="/shopping/product/1234567890123?prds=pid:1">Comparar preços</a><script>var x=1</script></div>
    <div data-cid="2223334445556"><div title="Mamadeira Philips Avent Pétala 260ml Kit 2"></div><span>R$ 148,90</span></div>
    <div data-cid="9998887776665"><div title="Bateria Dewalt 20v 5ah DCB205"></div><span>R$ 450,00</span></div></div></body></html>`;
  const ag = await run((h) => R.amostraGoogleBusca(new DOMParser().parseFromString(h, 'text/html'), 'https://www.google.com/search?q=x&udm=28'), gVit);
  ok(ag.n_cartoes === 3 && ag.ids[0] === 'data-cid=1234567890123' && ag.links_produto[0] === 'https://www.google.com/shopping/product/1234567890123?prds=pid:1' && ag.atributos.includes('data-cid'), '1.12.0 amostra Google: cartões, ids e link da página do produto → ' + JSON.stringify([ag.ids, ag.links_produto]));
  ok(ag.cartoes.length === 3 && !/<script|base64,AAAA/.test(ag.cartoes.join('')) && /CPB33AF/.test(ag.cartoes[0]) && !/ana@gmail/.test(JSON.stringify(ag)), '1.12.0 amostra Google: cartões sem script, sem imagem embutida e sem a conta do usuário');
  await browser.close();
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('ERRO NO TESTE', e); process.exit(1); });
