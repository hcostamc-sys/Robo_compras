// 1.8.1 — simula os travamentos da etapa Magalu (e o mesmo nas outras lojas) no Chromium.
// Cenário "semrobo": a busca da Magalu em segundo plano é recusada (403), a busca abre na tela e ali o script NÃO roda
//   (como se o endereço tivesse mudado ou o Violentmonkey não tivesse injetado). O teste volta com o Voltar, confere a faixa
//   de "varredura em andamento" em example.com, toca em "Pular a Magazine Luiza inteira" e confere que o robô segue até o fim.
// Cenário "apaga": a busca da Magalu abre na tela, a página apaga o corpo (como um site que remonta a página) e põe um aviso
//   por cima; a faixa tem de voltar e ficar visível. Um anúncio da Magalu nunca responde em segundo plano (limite do pedido)
//   e um pedido da Shopee em lote nunca responde (vigia). O robô tem de seguir até o fim.
// Cenário "akamai": a Magalu responde com o desafio antirrobô da Akamai (como no diagnóstico real de 29/11/2026) em segundo plano
//   e na tela; na tela ele se resolve sozinho e recarrega a página. Cenário "akamai_preso": o desafio recarrega sem parar;
//   o robô tem de pular a Magalu depois do limite (encurtado no teste para 15 s) e seguir.
// Rodar (na raiz do repositório): node tests/teste_travamento.js ./robo-compras.user.js semrobo|apaga|akamai|akamai_preso
const { chromium } = require('playwright');
const fs = require('fs');
const CEN = process.argv[3] || 'apaga';
const SCRIPT = fs.readFileSync(process.argv[2], 'utf8').replace('const VIGIA_INATIVO = 90;', 'const VIGIA_INATIVO = 12;').replace('const LIMITE_PEDIDO = 30;', 'const LIMITE_PEDIDO = 6;').replace('const LIMITE_DESAFIO = 120;', 'const LIMITE_DESAFIO = 15;');
if (!/VIGIA_INATIVO = 12;/.test(SCRIPT) || !/LIMITE_PEDIDO = 6;/.test(SCRIPT)) { console.log('constantes não encontradas'); process.exit(1); }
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
  description: 'Silicone lubrificante para esteira', models: item === 1000 ? [
    { name: '1 unidade', price: 1899000, price_before_discount: 2399000, stock: 120, has_stock: true },
    { name: '2 unidades', price: 3490000, stock: 0, normal_stock: 0, has_stock: false },
    { name: 'Lavanda', price: 1999000, stock: 5 }] : [{ name: '2 latas', price: 3000000, stock: 9 }, { name: '3 latas', price: 4200000, stock: 4 }] },
  product_review: { rating_star: 4.9, total_rating_count: 516, historical_sold: 893 } } });
const polycard = (i) => ({ polycard: { metadata: { id: 'MLB10' + i, url: 'produto.mercadolivre.com.br/MLB-10' + i + '-silicone' }, components: [
  { type: 'title', title: { text: `Kit ${3 + i} Silicone Spray Lubrificante Mp10 300ml` } }, { type: 'price', price: { current_price: { value: 40 + i * 10 } } },
  { type: 'reviews', reviews: { rating_average: 4.8, total: 100 + i } }] } });
const paginaBuscaML = `<html><body><script>window.x=${JSON.stringify({ itens: [0, 1, 2, 3].map(polycard) })}</script></body></html>`;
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
const akamaiHTML = (recarregar) => `<html><head><title>silicone spray | Magazine Luiza</title></head><body> <div id="sec-if-cpt-container" role="main" style="display: none"> <div class="behavioral-content"> <div id="sec-bc-text-container"></div> <div class="sec-bc-button-parent"><div class="behavioral-button progress-btn-disabled"><div class="btn" id="progress-button" role="button"></div></div></div> <div class="scf-akamai-logo-sec-abc"><div class="scf-akamai-logo-msg"><p class ="scf-akamai-protected-by">Powered and protected by</p></div></div></div></div>
<script>${recarregar}</script></body></html>`;
const magaluBuscaTela = `<html><head><title>silicone spray | Magazine Luiza</title><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { data: { search: { products: [0, 1, 2, 3].map(magaluProd) } } } } })}</script></head><body><div id="__next">cartões</div>
<script>
  // a página remonta o corpo (apaga o que o robô pôs) e abre um aviso que cobre a parte de baixo da tela
  setTimeout(() => { document.body.innerHTML = '<div id="__next">remontado</div>'; }, 400);
  setTimeout(() => { const d = document.createElement('div'); d.id = 'aviso'; d.textContent = 'Aviso de cookies'; d.setAttribute('style', 'position:fixed;left:0;right:0;bottom:0;height:300px;background:#eee;z-index:2147483647'); document.body.appendChild(d); }, 1200);
</script></body></html>`;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true });
  await ctx.addInitScript(preludio + `\nwindow.__semRobo = ${CEN === 'semrobo' ? 'true' : 'false'} && location.hostname === 'www.magazineluiza.com.br' && location.pathname.startsWith('/busca/');\nif (!window.__semRobo) {\n` + SCRIPT + '\n}');
  const downloads = [];
  let nPdp = 0, pendurados = 0;
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/__gm_get') { const k = u.searchParams.get('k'); return route.fulfill({ body: k in store ? JSON.stringify(store[k]) : '__none__' }); }
    if (u.pathname === '/__gm_set') { store[u.searchParams.get('k')] = JSON.parse(route.request().postData()); return route.fulfill({ body: 'ok' }); }
    if (u.pathname === '/__gm_rm') { store[u.searchParams.get('k')] = undefined; return route.fulfill({ body: 'ok' }); }
    if (u.pathname === '/__proxy') {
      const alvo = new URL(u.searchParams.get('url'));
      ordem.push('segundo plano ' + alvo.hostname + alvo.pathname.slice(0, 30));
      if (alvo.hostname === 'lista.mercadolivre.com.br') return route.fulfill({ contentType: 'text/html', body: paginaBuscaML });
      if (alvo.hostname === 'www.magazineluiza.com.br') {
        if (alvo.pathname.startsWith('/busca/') && /^akamai/.test(CEN)) return route.fulfill({ contentType: 'text/html', body: akamaiHTML('') });
        if (alvo.pathname.startsWith('/busca/')) return route.fulfill({ status: 403, contentType: 'text/html', body: '<html><head><title>Access Denied</title></head><body>Access Denied. Reference #18.x</body></html>' });
        const mz = alvo.pathname.match(/\/p\/zz00(\d)\//);
        if (mz && mz[1] === '1') { pendurados++; return; } // nunca responde: o limite do pedido tem de soltar
        return route.fulfill({ contentType: 'text/html', body: mz ? magaluPagProd(+mz[1]) : 'x', status: mz ? 200 : 404 });
      }
      if (alvo.hostname === 'www.amazon.com.br') {
        if (alvo.pathname === '/s') return route.fulfill({ contentType: 'text/html', body: amzBusca });
        const ma = alvo.pathname.match(/\/dp\/B0AMZ0000(\d)/);
        return route.fulfill({ contentType: 'text/html', body: ma ? amzProd(+ma[1]) : 'x', status: ma ? 200 : 404 });
      }
      if (alvo.hostname === 'www.google.com') return route.fulfill({ contentType: 'text/html', body: googleShell });
      const m = alvo.pathname.match(/MLB-10(\d)/);
      return route.fulfill({ contentType: 'text/html', body: m ? paginaProdutoML(+m[1]) : 'x', status: m ? 200 : 404 });
    }
    if (u.hostname === 'www.magazineluiza.com.br') {
      if (u.pathname.startsWith('/busca/')) {
        const liberado = /liberado=1/.test(route.request().headers().cookie || '');
        if (CEN === 'akamai_preso') return route.fulfill({ contentType: 'text/html', body: akamaiHTML("setTimeout(() => location.reload(), 4000)") });
        if (CEN === 'akamai' && !liberado) return route.fulfill({ contentType: 'text/html', body: akamaiHTML("setTimeout(() => { document.cookie = 'liberado=1; path=/'; location.reload(); }, 3000)") });
        return route.fulfill({ contentType: 'text/html', body: magaluBuscaTela });
      }
      const mz = u.pathname.match(/\/p\/zz00(\d)\//); if (mz) return route.fulfill({ contentType: 'text/html', body: magaluPagProd(+mz[1]) });
    }
    if (u.hostname === 'www.google.com' && u.pathname === '/search') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: googleTela });
    if (u.hostname === 'example.com') return route.fulfill({ contentType: 'text/html', body: '<html><head><title>Example</title></head><body>Example Domain</body></html>' });
    if (u.hostname === 'shopee.com.br') {
      if (u.pathname === '/api/v4/search/search_items') { const nw = +u.searchParams.get('newest'), lim = +u.searchParams.get('limit'); ordem.push('Shopee busca newest=' + nw); return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ items: nw >= 40 ? [] : itensShopee(nw, Math.min(lim, 40 - nw)), total_count: 40 }) }); }
      if (u.pathname === '/api/v4/pdp/get') {
        const it = +u.searchParams.get('item_id'); nPdp++;
        if (CEN === 'apaga' && nPdp === 2) { ordem.push('Shopee anúncio ' + it + ' (pendurado)'); pendurados++; return; } // 1º pedido do lote nunca responde: a vigia tem de soltar
        ordem.push('Shopee anúncio ' + it); return route.fulfill({ contentType: 'application/json', body: JSON.stringify(pdp(it)) });
      }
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
  page.on('download', async (d) => { const p = 'dl_' + CEN + '_' + d.suggestedFilename(); await d.saveAs(p); downloads.push(p); });
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) ordem.push('página ' + f.url().slice(0, 70)); });
  await page.goto('https://example.com/');
  await page.waitForSelector('#rb_busca');
  await page.fill('#rb_busca', 'silicone spray');
  await page.fill('#rb_obrigD', 'lubrificante');
  await page.fill('#rb_ps', '2'); await page.fill('#rb_pm', '1'); await page.fill('#rb_vs', '4'); await page.fill('#rb_vm', '4');
  await page.fill('#rb_pz', '2'); await page.fill('#rb_vz', '4'); await page.fill('#rb_pa', '1'); await page.fill('#rb_va', '2');
  await page.click('#rb_ir');
  const confere = {};
  await page.waitForURL(/magazineluiza\.com\.br\/busca\//, { timeout: 120000 });
  if (CEN === 'semrobo') {
    await page.waitForTimeout(6000);
    confere.sem_faixa_na_magalu = !(await page.$('#robo-painel'));
    await page.goBack();
    await page.waitForFunction(() => /Varredura em andamento/.test((document.getElementById('robo-painel') || {}).textContent || ''), null, { timeout: 20000 });
    const txt = await page.evaluate(() => document.getElementById('robo-painel').textContent);
    confere.faixa_em_andamento = /Varredura em andamento: etapa \d+ de \d+ \(Magazine Luiza/.test(txt);
    confere.diz_que_nao_rodou = /não chegou a rodar na página dessa etapa/.test(txt);
    await page.screenshot({ path: 'shot_semrobo_voltou.png' });
    await page.click('#robo-painel button:has-text("Pular a Magazine Luiza inteira")');
  } else if (/^akamai/.test(CEN)) {
    confere.faixa_fala_do_desafio = await page.waitForFunction(() => /verificação antirrobô dela \(Akamai\)/.test((document.getElementById('robo-painel') || {}).textContent || ''), null, { timeout: 10000 }).then(() => true, () => false);
    await page.screenshot({ path: 'shot_' + CEN + '.png' });
  } else {
    // durante a etapa, a faixa tem "Pular esta etapa" (mesmo depois de a página apagar o corpo)
    confere.faixa_tem_pular = await page.waitForFunction(() => document.getElementById('aviso') && /Pular esta etapa/.test((document.getElementById('robo-painel') || {}).textContent || ''), null, { timeout: 8000 }).then(() => true, () => false);
    await page.screenshot({ path: 'shot_apaga_magalu.png' });
    await page.waitForTimeout(2000);
    confere.faixa_volta_e_fica_visivel = await page.evaluate(() => {
      const p = document.getElementById('robo-painel');
      if (!p || !p.isConnected || !document.getElementById('aviso')) return false;
      const r = p.getBoundingClientRect();
      const x = document.elementFromPoint(r.left + 20, r.top + 20);
      return !!x && p.contains(x);
    });
  }
  await page.waitForFunction(() => location.hash === '#robo-fim' && document.title.includes('resultado') && !!document.querySelector('h2'), null, { timeout: 400000 });
  await page.waitForTimeout(5000);
  const txtFinal = await page.evaluate(() => document.body.innerText);
  const est = store.robo_compras_v1;
  fs.writeFileSync('estado_' + CEN + '.json', JSON.stringify(est, null, 1));
  const iZ = ordem.findIndex((x) => /magazineluiza/.test(x)), iA = ordem.findIndex((x) => /amazon/.test(x)), iS = ordem.findIndex((x) => /shopee/i.test(x));
  confere.chegou_ao_fim = true;
  confere.ordem_magalu_amazon_shopee = iZ >= 0 && iZ < iA && iA < iS;
  confere.amazon_lidos = est.visitados.filter((v) => v.loja === 'Amazon').length;
  confere.shopee_lidos = est.visitados.filter((v) => v.loja === 'Shopee').length;
  confere.magalu_lidos = est.visitados.filter((v) => v.loja === 'Magazine Luiza').length;
  confere.rastro = (est.rastro || []).length;
  const diag = downloads.find((d) => /diagnostico/.test(d));
  confere.diagnostico_com_rastro = !!diag && Array.isArray(JSON.parse(fs.readFileSync(diag, 'utf8')).rastro);
  confere.bloqueio_magalu = (est.fontes.magalu || {}).bloqueio;
  if (CEN === 'akamai') confere.magalu_lidos_4 = confere.magalu_lidos === 4;
  else if (CEN === 'akamai_preso') { confere.falha_desafio = est.falhas.some((f) => /desafio antirrobô \(Akamai\) não liberou a página/.test(f)); confere.magalu_lidos_zero = confere.magalu_lidos === 0; }
  else if (CEN === 'semrobo') {
    confere.falha_pulou_magalu = est.falhas.some((f) => /pulou o resto da loja/.test(f));
    confere.magalu_lidos_zero = confere.magalu_lidos === 0;
  } else {
    confere.vigia_soltou_shopee = est.falhas.some((f) => /Shopee.*travou \(ficou 12 s sem resposta\)/.test(f));
    confere.magalu_pedido_pendurado_foi_para_tela = ordem.some((x) => /^página https:\/\/www\.magazineluiza\.com\.br\/silicone-z1\//.test(x));
    confere.pendurados = pendurados;
  }
  console.log('CONFERE 1.8.1 (' + CEN + '):', JSON.stringify(confere));
  console.log('FALHAS:', est.falhas);
  console.log('ERROS:', erros.length ? erros : 'nenhum');
  console.log('ORDEM:\n  ' + ordem.join('\n  '));
  console.log('RASTRO:', (est.rastro || []).map((x) => `${x.etapa} ${x.ev} [${x.pag}]`).join('\n  '));
  await browser.close();
})().catch((e) => { console.error('ERRO NO TESTE', e); process.exit(1); });
