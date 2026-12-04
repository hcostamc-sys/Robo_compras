// Simula o fluxo inteiro no Chromium: example.com -> ML (segundo plano) -> Magalu -> Amazon -> Google Shopping -> Shopee (busca + anúncios) -> tela final.
// 1.8.0: lojas falsas com os casos difíceis: a Magalu recusa um anúncio em segundo plano (vai para a tela), a Amazon pede captcha
// na busca em segundo plano (a busca abre na tela) e o Google não manda a vitrine no HTML (abre na tela e monta com JavaScript).
const { chromium } = require('playwright');
const fs = require('fs');
const SCRIPT = fs.readFileSync(process.argv[2], 'utf8');
const MODO_PARAR = process.argv[3] === 'parar';
const MODO_AMOSTRA = process.argv[3] === 'amostra'; // 1.12.0: liga o modo amostra e confere o diagnóstico
const store = {};
const ordem = [];
const preludio = `
(function(){
  function sx(method, path, body){ const x = new XMLHttpRequest(); x.open(method, path, false); x.send(body||null); return x.responseText; }
  window.GM_getValue = (k, d) => { const t = sx('GET', '/__gm_get?k=' + encodeURIComponent(k)); return t === '__none__' ? d : JSON.parse(t); };
  window.GM_setValue = (k, v) => { sx('POST', '/__gm_set?k=' + encodeURIComponent(k), JSON.stringify(v)); };
  window.GM_deleteValue = (k) => { sx('POST', '/__gm_rm?k=' + encodeURIComponent(k)); };
  window.GM_info = { injectInto: 'page' };
  window.unsafeWindow = window;
  window.GM_xmlhttpRequest = (o) => { fetch('/__proxy?url=' + encodeURIComponent(o.url)).then(r => r.text().then(t => o.onload({ status: r.status, responseText: t, finalUrl: o.url }))).catch(() => o.onerror && o.onerror()); };
})();
`;
const itensShopee = (n0, n) => Array.from({ length: n }, (_, k) => { const i = n0 + k; return { item_basic: {
  itemid: 1000 + i, shopid: 50, name: i === 0 ? 'Silicone Spray Lubrificante Unipega 300ml Oficial' : `Silicone Spray Lubrificante Kit ${2 + (i % 4)} 300ml Loja ${i}`,
  price: (18.99 + i * 3) * 100000, price_min: (18.99 + i * 3) * 100000, price_max: (i % 3 === 0 ? 30 + i * 3 : 18.99 + i * 3) * 100000,
  historical_sold: 100 + i, item_rating: { rating_star: 4.8, rating_count: [50 + i] } } }; });
const pdp = (item) => ({ error: 0, data: { item: { item_id: item, shop_id: 50, title: item === 1000 ? 'Silicone Spray Lubrificante Unipega 300ml Oficial 1 ou 2 unidades' : 'Silicone Spray Lubrificante Kit 300ml',
  description: 'Silicone lubrificante para esteira', attributes: [{ name: 'Marca', value: 'Unipega' }, { name: 'Volume', value: '300 ml' }], models: item === 1000 ? [
    { name: '1 unidade', price: 1899000, price_before_discount: 2399000, stock: 120, has_stock: true },
    { name: '2 unidades', price: 3490000, stock: 0, normal_stock: 0, has_stock: false },
    { name: 'Lavanda', price: 1999000, stock: 5 }] : [{ name: '2 latas', price: 3000000, stock: 9 }, { name: '3 latas', price: 4200000, stock: 4 }] },
  product_review: { rating_star: 4.9, total_rating_count: 516, historical_sold: 893 } } });
const polycard = (i) => ({ polycard: { metadata: { id: 'MLB10' + i, url: 'produto.mercadolivre.com.br/MLB-10' + i + '-silicone' }, components: [
  { type: 'title', title: { text: `Kit ${3 + i} Silicone Spray Lubrificante Mp10 300ml` } }, { type: 'price', price: { current_price: { value: 40 + i * 10 } } },
  { type: 'reviews', reviews: { rating_average: 4.8, total: 100 + i } }] } });
const paginaBuscaML = `<html><body><header>Olá, Comprador Teste</header><script>window.x=${JSON.stringify({ user: { nickname: 'COMPRADOR_TESTE' }, available_filters: [{ id: 'BRAND', name: 'Marca', values: [{ name: 'Mundial Prime' }] }], itens: [0, 1, 2, 3].map(polycard) })}</script><a href="https://www.mercadolivre.com.br/silicone/p/MLB999">catálogo</a></body></html>`;
const paginaCatalogoML = '<html><head><title>Silicone</title></head><body><header>Olá, Comprador Teste</header><h1>Silicone Spray Mp10 300ml</h1><div>Melhor preço R$ 18,90</div><a>Ver outras opções de compra</a></body></html>';
const paginaProdutoML = (i) => `<html><head><title>p</title><script type="application/ld+json">${JSON.stringify({ '@type': 'Product', name: `Kit ${3 + i} Silicone Spray Lubrificante Mp10 300ml`, offers: { price: 40 + i * 10 } })}</script></head><body><h1>t</h1>
<script>window.__s={"shipping_promise":{"destination":"13053244"},"address_options":[{"price":{"amount":${i === 0 ? 0 : 12.5}}}],${i === 0 ? '"showing_promises":["new_buyer_free_shipping"],' : ''}"reviews":{"rating":4.8,"amount":${100 + i}},"sold_quantity":${500 + i},"price":${40 + i * 10},"original_price":${60 + i * 10}} ${'x'.repeat(2100)}</script>
<div class="ui-pdp-description__content">Silicone lubrificante</div></body></html>`;
// ---- lojas novas (falsas)
const magaluProd = (i) => ({ id: 'zz00' + i, title: `Silicone Spray Lubrificante Mp10 300ml Loja Z${i}`, url: `/silicone-z${i}/p/zz00${i}/au/siau/`, price: { price: 22 + i, bestPrice: 19.8 + i }, rating: { score: 4.7, count: 40 + i } });
const magaluBusca = `<html><body>cartões<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { data: { search: { products: [0, 1, 2, 3].map(magaluProd) } } } } })}</script></body></html>`;
const magaluPagProd = (i) => `<html><head><title>Magalu</title><script type="application/ld+json">${JSON.stringify({ '@type': 'Product', name: magaluProd(i).title, description: 'Silicone lubrificante para esteira', offers: { '@type': 'Offer', price: String(22 + i) }, aggregateRating: { ratingValue: 4.7, reviewCount: 40 + i } })}</script></head><body><h1>${magaluProd(i).title}</h1>
<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { data: { product: Object.assign(magaluProd(i), { description: 'Silicone lubrificante para esteira, 300 ml, não mancha.' }) } } } })}</script></body></html>`;
const amzCard = (i) => `<div data-component-type="s-search-result" data-asin="B0AMZ0000${i}"><h2><span>Silicone Spray Lubrificante Amz${i} 300ml</span></h2><span class="a-icon-alt">4,${5 + (i % 3)} de 5 estrelas</span><span class="s-underline-text">${300 + i}</span><span>Mais de ${i + 1} mil compras no mês passado</span><span class="a-price"><span class="a-offscreen">R$ ${20 + i},90</span></span></div>`;
const amzBusca = `<html><head><title>Amazon.com.br : silicone</title></head><body>${[0, 1, 2, 3].map(amzCard).join('')}</body></html>`;
const amzCaptcha = `<html><head><title>Amazon.com.br</title></head><body><form action="/errors/validateCaptcha"><h4>Digite os caracteres que você vê abaixo</h4></form></body></html>`;
const amzProd = (i) => `<html><body><span id="glow-ingress-line2">Campinas 13053-244</span><span id="productTitle">Silicone Spray Lubrificante Amz${i} 300ml</span><span id="acrPopover" title="4,6 de 5 estrelas"></span><span id="acrCustomerReviewText">${300 + i} avaliações de clientes</span>
<div id="corePriceDisplay_desktop_feature_div"><span class="a-price priceToPay"><span class="a-offscreen">R$ ${20 + i},90</span></span></div><div id="mir-layout-DELIVERY_BLOCK"><span data-csa-c-delivery-price="${i % 2 ? 'R$ 7,90' : 'GRÁTIS'}">Entrega</span></div><div id="feature-bullets"><li>Lubrificante para esteira</li></div></body></html>`;
const googleShell = '<html><head><title>Google</title></head><body><div id="search">Please click here if you are not redirected within a few seconds.</div></body></html>';
const googleTela = `<html><head><title>silicone spray - Pesquisa Google</title></head><body><div id="rso"></div><script>setTimeout(() => { document.getElementById('rso').innerHTML = [
  ['Silicone Spray Lubrificante Mp10 300ml Mundial Prime', 'R$ 6,90', 'Ferramentas Kennedy', 'Frete grátis'],
  ['Silicone Spray Lubrificante Kit 3 300ml Loja 1', 'R$ 21,99', 'Mercado Livre', ''],
  ['Silicone Spray Lubrificante 300ml Wurth', 'R$ 35,00', 'Casas Bahia', '+R$ 12,90 de frete']
].map((c, k) => '<div data-cid="' + k + '"><div title="' + c[0] + '"></div><span>' + c[1] + '</span><span class="WJMUdc">' + c[2] + '</span><span>' + c[3] + '</span></div>').join(''); }, 1200);</script></body></html>`;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true });
  await ctx.addInitScript(preludio + '\n' + SCRIPT);
  const downloads = [];
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/__gm_get') { const k = u.searchParams.get('k'); return route.fulfill({ body: k in store ? JSON.stringify(store[k]) : '__none__' }); }
    if (u.pathname === '/__gm_set') { store[u.searchParams.get('k')] = JSON.parse(route.request().postData()); return route.fulfill({ body: 'ok' }); }
    if (u.pathname === '/__gm_rm') { store[u.searchParams.get('k')] = undefined; return route.fulfill({ body: 'ok' }); }
    if (u.pathname === '/__proxy') {
      const alvo = new URL(u.searchParams.get('url'));
      ordem.push('ML segundo plano ' + alvo.hostname + alvo.pathname.slice(0, 20));
      if (alvo.hostname === 'lista.mercadolivre.com.br') return route.fulfill({ contentType: 'text/html', body: paginaBuscaML });
      if (alvo.hostname === 'www.magazineluiza.com.br') {
        if (alvo.pathname.startsWith('/busca/')) return route.fulfill({ contentType: 'text/html', body: magaluBusca });
        const mz = alvo.pathname.match(/\/p\/zz00(\d)\//);
        if (mz && mz[1] === '2') return route.fulfill({ status: 403, contentType: 'text/html', body: '<html><title>Access Denied</title>Reference #18.x</html>' });
        return route.fulfill({ contentType: 'text/html', body: mz ? magaluPagProd(+mz[1]) : 'x', status: mz ? 200 : 404 });
      }
      if (alvo.hostname === 'www.amazon.com.br') {
        if (alvo.pathname === '/s') return route.fulfill({ contentType: 'text/html', body: amzCaptcha });
        const ma = alvo.pathname.match(/\/dp\/B0AMZ0000(\d)/);
        return route.fulfill({ contentType: 'text/html', body: ma ? amzProd(+ma[1]) : 'x', status: ma ? 200 : 404 });
      }
      if (alvo.hostname === 'www.google.com') return route.fulfill({ contentType: 'text/html', body: googleShell });
      if (/\/p\/MLB999/.test(alvo.pathname)) return route.fulfill({ contentType: 'text/html', body: paginaCatalogoML });
      const m = alvo.pathname.match(/MLB-10(\d)/);
      return route.fulfill({ contentType: 'text/html', body: m ? paginaProdutoML(+m[1]) : 'x', status: m ? 200 : 404 });
    }
    if (u.hostname === 'www.magazineluiza.com.br') { const mz = u.pathname.match(/\/p\/zz00(\d)\//); if (mz) return route.fulfill({ contentType: 'text/html', body: magaluPagProd(+mz[1]) }); }
    if (u.hostname === 'www.amazon.com.br' && u.pathname === '/s') return route.fulfill({ contentType: 'text/html', body: amzBusca });
    if (u.hostname === 'www.google.com' && u.pathname === '/search') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: googleTela });
    if (u.hostname === 'example.com') return route.fulfill({ contentType: 'text/html', body: '<html><head><title>Example</title></head><body>Example Domain</body></html>' });
    if (u.hostname === 'shopee.com.br') {
      if (u.pathname === '/api/v4/search/search_items') { const nw = +u.searchParams.get('newest'), lim = +u.searchParams.get('limit'); ordem.push('Shopee busca newest=' + nw + ' limit=' + lim); return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ items: nw >= 40 ? [] : itensShopee(nw, Math.min(lim, 40 - nw)), total_count: 40 }) }); }
      if (u.pathname === '/api/v4/pdp/get') { const it = +u.searchParams.get('item_id'); ordem.push('Shopee anúncio ' + it); return route.fulfill({ contentType: 'application/json', body: JSON.stringify(pdp(it)) }); }
      if (u.pathname === '/search') return route.fulfill({ contentType: 'text/html', body: `<html><head><title>Shopee</title></head><body>busca<script>fetch('/api/v4/search/search_items?by=relevancy&keyword=x&limit=20&newest=${(+u.searchParams.get('page') || 0) * 20}&order=desc&page_type=search').then(r=>r.text())</script></body></html>` });
      const m = u.pathname.match(/-i\.(\d+)\.(\d+)$/);
      if (m) return route.fulfill({ contentType: 'text/html', body: `<html><head><title>Shopee</title></head><body>produto<script>fetch('/api/v4/pdp/get?item_id=${m[2]}&shop_id=${m[1]}').then(r=>r.text())</script></body></html>` });
    }
    return route.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 412, height: 900 });
  const erros = [];
  page.on('pageerror', (e) => erros.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) erros.push('console: ' + m.text()); });
  page.on('dialog', (d) => { erros.push('dialog: ' + d.message()); d.dismiss(); });
  page.on('download', async (d) => { const p = 'dl_' + d.suggestedFilename(); await d.saveAs(p); downloads.push(p); });
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) ordem.push('página ' + f.url().slice(0, 70)); });
  await page.goto('https://example.com/');
  await page.waitForSelector('#rb_busca');
  await page.fill('#rb_busca', 'silicone spray');
  await page.fill('#rb_obrigD', 'lubrificante');
  await page.fill('#rb_ps', '2'); await page.fill('#rb_pm', '1'); await page.fill('#rb_vs', '4'); await page.fill('#rb_vm', '4');
  await page.fill('#rb_pz', '2'); await page.fill('#rb_vz', '4'); await page.fill('#rb_pa', '1'); await page.fill('#rb_va', '2');
  if (MODO_AMOSTRA) await page.check('#rb_amostra');
  // 1.13.0 (parte F1.1): ficha do pedido pela ponte manual: gerar o pedido, colar a resposta, conferir, corrigir e guardar
  const F = {};
  await page.click('#rb_fbox summary');
  await page.click('#rb_f_gerar');
  const pedido = await page.inputValue('#rb_f_texto');
  F.pedido_com_busca_e_termos = /Busca: "silicone spray"/.test(pedido) && /Obrigatórios na descrição ou ficha técnica: "lubrificante"/.test(pedido) && !/13053/.test(pedido);
  F.pedido_guardado = !!(store.robo_compras_ficha && store.robo_compras_ficha.pedido && store.robo_compras_ficha.pedido.busca === 'silicone spray') && store.robo_compras_cfg && store.robo_compras_cfg.busca === 'silicone spray';
  await page.click('#rb_f_copiar');
  await page.waitForTimeout(300);
  F.copiar_responde = /Copiado|copiar sozinho/.test(await page.textContent('#rb_f_copiado'));
  await page.fill('#rb_f_resp', '```json\n{"busca": "fita led 5m", "unidade_natural": "comprimento"}\n```');
  await page.click('#rb_f_conferir');
  F.outra_busca_recusada = /não foi aceita[\s\S]*outra busca/.test(await page.textContent('#rb_f_msg')) && !(await page.isVisible('#rb_f_campos'));
  await page.fill('#rb_f_resp', 'Aqui está a ficha:\n```json\n{"busca": "silicone spray", "produto": "silicone em spray", "unidade_natural": "volume", "outros_nomes": ["lubrificante de silicone"], "equivalencias": [["300ml", "300 mililitros"]], "acessorios": ["válvula", "bico"], "linha_modelo": [], "preco_min": 10, "preco_max": "80,00", "busca_por_loja": {"Mercado Livre": "silicone spray 300ml"}}\n```\nQualquer dúvida, pergunte.');
  await page.click('#rb_f_conferir');
  F.resposta_conferida = /Resposta conferida/.test(await page.textContent('#rb_f_msg')) && (await page.inputValue('#rb_fc_unidade')) === 'volume' && (await page.inputValue('#rb_fc_ml')) === 'silicone spray 300ml' && (await page.inputValue('#rb_fc_pmax')) === '80';
  await page.fill('#rb_fc_linha', 'Mp10');
  await page.click('#rb_f_guardar');
  F.ficha_guardada = /Ficha guardada para esta busca/.test(await page.textContent('#rb_f_estado')) && !!(store.robo_compras_ficha && store.robo_compras_ficha.ficha && store.robo_compras_ficha.ficha.linha_modelo[0] === 'Mp10');
  await page.fill('#rb_busca', 'silicone spray 500ml');
  F.aviso_outra_busca_no_formulario = /não vale para esta/.test(await page.textContent('#rb_f_estado'));
  await page.fill('#rb_busca', 'silicone spray');
  await page.screenshot({ path: 'shot_form.png', fullPage: true });
  await page.click('#rb_ir');
  if (MODO_PARAR) {
    // aperta Parar enquanto a Shopee lê anúncios em lote
    await page.waitForFunction(() => /lidos \(um por vez\)/.test((document.getElementById('robo-painel') || {}).textContent || ''), null, { timeout: 180000 });
    await page.click('#robo-painel button');
  }
  await page.waitForFunction(() => location.hash === '#robo-fim' && document.title.includes('resultado') && !!document.querySelector('h2'), null, { timeout: 300000 });
  await page.waitForTimeout(5000);
  for (const d of await page.$$('details')) await d.evaluate((x) => { x.open = true; });
  await page.screenshot({ path: 'shot_final' + (MODO_PARAR ? '_parar' : '') + '.png', fullPage: true });
  fs.writeFileSync('final' + (MODO_PARAR ? '_parar' : '') + '.txt', await page.evaluate(() => document.body.innerText));
  console.log('ORDEM:\n  ' + ordem.join('\n  '));
  // 1.7.0: confiança, alertas e cenário do frete do ML de 1ª compra na tela e no resumo
  const txtFinal = fs.readFileSync('final' + (MODO_PARAR ? '_parar' : '') + '.txt', 'utf8');
  const resumo = downloads.find((d) => /resumo/.test(d));
  const txtResumo = resumo ? fs.readFileSync(resumo, 'utf8') : '';
  console.log('CONFERE 1.7.0:', JSON.stringify({ confianca_na_tela: /confiança \d,\d\d/.test(txtFinal), frete_1a_compra_na_tela: /frete grátis pode ser só de 1ª compra: com frete de uns R\$ 12,50/.test(txtFinal), fator_no_resumo: /fator de confiança/.test(txtResumo), alerta_no_resumo: /⚠ frete grátis pode ser só de 1ª compra/.test(txtResumo) }));
  const est = store.robo_compras_v1;
  fs.writeFileSync('estado' + (MODO_PARAR ? '_parar' : '') + '.json', JSON.stringify(est));
  const iML = ordem.findIndex((x) => /lista\.mercadolivre/.test(x)), iZ = ordem.findIndex((x) => /magazineluiza/.test(x)), iA = ordem.findIndex((x) => /amazon/.test(x)), iG = ordem.findIndex((x) => /google/.test(x)), iS = ordem.findIndex((x) => /shopee/i.test(x));
  console.log('CONFERE 1.8.0:', JSON.stringify({
    ordem_ML_Magalu_Amazon_Google_Shopee: iML >= 0 && iML < iZ && iZ < iA && iA < iG && (MODO_PARAR || iG < iS),
    magalu_lidos: est.visitados.filter((v) => v.loja === 'Magazine Luiza').length, magalu_na_tela: ordem.some((x) => /^página https:\/\/www\.magazineluiza/.test(x)),
    amazon_busca_na_tela: ordem.some((x) => /^página https:\/\/www\.amazon\.com\.br\/s/.test(x)), amazon_lidos: est.visitados.filter((v) => v.loja === 'Amazon').length,
    google_ofertas: (est.busca_google || []).length, google_joia_na_tela: /Google Shopping · Ferramentas Kennedy/.test(txtFinal), google_frete_gratis_lido: /Ferramentas Kennedy\): preço e frete não conferidos na loja; grátis pela vitrine do Google/.test(txtFinal),
    google_sem_ML: !/Google Shopping · Mercado Livre/.test(txtFinal), aviso_frete_magalu: /Magazine Luiza: o frete não é lido/.test(txtFinal),
    aviso_captcha_amazon: /Amazon: a busca em segundo plano falhou \(verificação \(captcha\) da Amazon\)/.test(txtFinal),
    resumo_lojas: /Magalu 4, Amazon 4, Google Shopping 3/.test(txtResumo), fontes: est.fontes }));
  // 1.9.0: links clicáveis na planilha, ficha no resumo, termos separados no formulário e no resumo
  const csvArq = downloads.find((d) => /planilha.*\.csv$/.test(d));
  const txtCsv = csvArq ? fs.readFileSync(csvArq, 'utf8') : '';
  console.log('CONFERE 1.9.0:', JSON.stringify({
    link_hiperlink: /;"=HIPERLINK\(""https:\/\/[^"]+"";""Abrir""\)";/.test(txtCsv), coluna_endereco: /;Endereço do anúncio\r\n/.test(txtCsv),
    ficha_no_resumo: /Ficha: Marca: Unipega; Volume: 300 ml/.test(txtResumo), termos_no_resumo: /Obrigatórios na descrição\/ficha: lubrificante/.test(txtResumo),
    cfg_salva: !!(store.robo_compras_cfg && store.robo_compras_cfg.obrigD === 'lubrificante' && store.robo_compras_cfg.links === 'pt') }));
  // 1.9.1: planilha .xlsx (ZIP) com links de verdade, baixada junto com o .csv
  const xlsxArq = downloads.find((d) => /planilha.*\.xlsx$/.test(d));
  const bx = xlsxArq ? fs.readFileSync(xlsxArq) : Buffer.alloc(0);
  console.log('CONFERE 1.9.1:', JSON.stringify({ xlsx_baixado: !!xlsxArq, xlsx_zip: bx.length > 30 && bx.readUInt32LE(0) === 0x04034b50, xlsx_com_links: /TargetMode="External"/.test(bx.toString('latin1')), csv_baixado: !!csvArq }));
  if (MODO_AMOSTRA) {
    const dArq = downloads.find((d) => /diagnostico/.test(d));
    const d = dArq ? JSON.parse(fs.readFileSync(dArq, 'utf8')) : {};
    const am = d.amostras || {};
    const tudo = JSON.stringify(am);
    console.log('CONFERE 1.12.0:', JSON.stringify({
      diagnostico_baixado: !!dArq, chaves: Object.keys(am),
      ml_busca_filtros: /available_filters/.test(am.ml_busca || '') && /Mundial Prime/.test(am.ml_busca || ''),
      ml_catalogo_lido: /Melhor preço R\$ 18,90/.test(am.ml_catalogo || '') && /outras opções de compra/i.test(am.ml_catalogo || ''),
      magalu: !!am.magalu_filtros, amazon: !!am.amazon_filtros, google_vitrine: /data-cid/.test(am.google_vitrine || ''), google_produto: !!am.google_produto,
      shopee: /chaves_item_basic/.test(am.shopee_busca || ''),
      sem_dados_do_usuario: !/COMPRADOR_TESTE|Comprador Teste|13053-?244/.test(tudo),
      todas_validas: Object.values(am).every((x) => { try { JSON.parse(x); return true; } catch (er) { return /\[cortado\]$/.test(x); } }),
      aviso_na_tela: /Modo amostra: o diagnóstico/.test(txtFinal) }));
  } else console.log('CONFERE 1.12.0 (modo amostra desligado):', JSON.stringify({ sem_amostras: !store.robo_compras_v1.amostras }));
  F.ficha_na_varredura = !!(est.cfg.ficha && est.cfg.ficha.linha_modelo[0] === 'Mp10' && est.cfg.ficha.unidade_natural === 'volume') && !est.ficha_outra;
  F.aviso_na_tela = /Ficha do pedido \(Gemini\) usada nesta busca: silicone em spray · preço por volume \(ml\)/.test(txtFinal);
  F.aviso_no_resumo = /Ficha do pedido \(Gemini\) usada nesta busca/.test(txtResumo);
  console.log('CONFERE 1.13.0:', JSON.stringify(F));
  console.log('ERROS:', erros.length ? erros : 'nenhum');
  console.log('DOWNLOADS:', downloads);
  console.log('VISITADOS:', store.robo_compras_v1.visitados.map((v) => v.loja + ' ' + v.chave).join(', '));
  console.log('LOG:', store.robo_compras_v1.log);
  await browser.close();
})().catch((e) => { console.error('ERRO NO TESTE', e); process.exit(1); });
