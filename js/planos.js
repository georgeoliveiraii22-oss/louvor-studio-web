// Louvor Studio (web) — os planos: valores, links de assinatura e a seção que mostra tudo.
// Um lugar só: a página de entrada (landing.js) e a página louvorstudio.app.br/planos/ usam este arquivo.
// O app Android mostra o mesmo (data/Planos.kt): mudou um valor aqui, mude lá também.
// Não depende do resto do site (funciona sozinho na página /planos/).
(function () {
  'use strict';

  var CONTATO = 'contato@louvorstudio.app.br';
  var GB = 1073741824;
  var MUSICAS_POR_GB = 10; // estimativa: uma multitrack completa ocupa em média 100 MB

  // id = o valor de organizations.plan no banco.
  var PLANOS = [
    { id: 'free', nome: 'Grátis', para: 'Para conhecer e começar.', pessoas: 8, gb: 1, mensal: 0 },
    { id: 'banda', nome: 'Banda', para: 'Para a banda da igreja.', pessoas: 20, gb: 20, mensal: 29.90 },
    { id: 'ministerio', nome: 'Ministério', para: 'Para o ministério com várias equipes.', pessoas: 40, gb: 60, mensal: 49.90, destaque: true },
    { id: 'igreja', nome: 'Igreja', para: 'Para a igreja inteira, sem limite de gente.', pessoas: 0, gb: 150, mensal: 89.90, lsLive: true }
  ];
  var EXTRA = { id: 'extra', nome: 'Espaço extra', gb: 50, mensal: 14.90 };
  // LS Live (Louvor Studio Live, a extensão do REAPER): adicional por banda, só em plano pago; já vem no Igreja.
  // O valor que vale é o da função `assinar` (migração 0045); este só mostra.
  var LS_LIVE = { id: 'ls_live', nome: 'LS Live', mensal: 19.90 };
  var MESES_PAGOS_NO_ANO = 10; // no anual, paga 10 meses e usa 12

  // Assinar: a Edge Function `assinar` cria a assinatura no Asaas e devolve o link da cobrança.
  // Sem a biblioteca do Supabase na página, o botão cai no e-mail pronto para o contato@.
  var CHECKOUT = {};
  // Endereço da função `assinar` no Supabase (o painel escolheu o nome do endereço ao criar).
  var FN_ASSINAR = 'smart-processor';

  function reais(v) {
    return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.');
  }
  function preco(p, ciclo) {
    if (!p.mensal) return { valor: 'R$ 0', nota: 'Para sempre, sem cartão.' };
    if (ciclo === 'anual') {
      var ano = p.mensal * MESES_PAGOS_NO_ANO;
      return { valor: reais(Math.round(ano / 12 * 100) / 100), nota: reais(ano) + ' por ano. Paga 10 meses, usa 12.' };
    }
    return { valor: reais(p.mensal), nota: 'Cobrado todo mês.' };
  }
  function pessoas(p) { return p.pessoas ? 'Até ' + p.pessoas + ' pessoas' : 'Pessoas sem limite'; }
  // O Louvor Studio não vende multitrack avulsa: o espaço guarda as da banda e as da Biblioteca que ela adicionar (contam no espaço).
  function musicas(p) {
    return 'Cabem cerca de ' + (p.gb * MUSICAS_POR_GB).toLocaleString('pt-BR') + ' músicas';
  }
  /** Ministério comparado ao Banda (o plano de baixo): ajuda a ver quanto se ganha por pouco a mais. */
  function ancora(p, ciclo) {
    var i = PLANOS.indexOf(p), base = PLANOS[i - 1];
    if (!base || !base.mensal) return '';
    var meses = ciclo === 'anual' ? MESES_PAGOS_NO_ANO / 12 : 1;
    var dif = Math.round((p.mensal - base.mensal) * meses * 100) / 100;
    var vezes = function (a, b) { var r = a / b; return r === 2 ? 'o dobro' : r === 3 ? 'o triplo' : r + ' vezes'; };
    return vezes(p.pessoas, base.pessoas).replace(/^o/, 'O') + ' de pessoas e ' + vezes(p.gb, base.gb) + ' de espaço do ' + base.nome + ', por ' + reais(dif) + ' a mais por mês.';
  }
  function link(p, ciclo) {
    var url = CHECKOUT[p.id] && CHECKOUT[p.id][ciclo];
    if (url) return url;
    var qual = p.id === 'extra' ? 'o Espaço extra (+50 GB)' : p.id === 'ls_live' ? 'o LS Live' : 'o plano ' + p.nome;
    var assunto = 'Quero assinar ' + qual + (ciclo === 'anual' ? ' (anual)' : ' (mensal)');
    var corpo = ['Olá! Quero assinar ' + qual + ', pagando ' + (ciclo === 'anual' ? 'por ano' : 'por mês') + '.', '',
      'Nome da banda:', 'E-mail da minha conta no Louvor Studio:', ''].join('\n');
    return 'mailto:' + CONTATO + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo);
  }

  // ------------------------------------------------------------------ Desenho
  var PATHS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };
  function svg(name, size) {
    var s = size || 18;
    return '<svg class="i" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PATHS[name] + '</svg>';
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /**
   * A seção de planos, pronta para pôr na página.
   * o.comecar: o que o botão "Começar grátis" faz (função) ou para onde leva (endereço).
   * o.atual: id do plano da banda (vem do app), para marcar "Seu plano".
   */
  function secao(o) {
    o = o || {};
    var ciclo = 'mensal';
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var sec = el('section', 'planos');
    sec.id = 'planos';
    var wrap = el('div', 'wrap');
    sec.appendChild(wrap);

    var head = el('div', 'phead');
    head.appendChild(el('h2', null, 'Planos que crescem com a banda'));
    head.appendChild(el('p', null, 'Todos os recursos do app estão em todos os planos. O que muda é quanta gente cabe na banda e o espaço para subir as multitracks que vocês já usam. Tem plano grátis.'));
    wrap.appendChild(head);

    // Mensal ou anual
    var seg = el('div', 'ciclo');
    seg.setAttribute('role', 'radiogroup');
    seg.setAttribute('aria-label', 'Como pagar');
    var thumb = el('span', 'thumb');
    thumb.setAttribute('aria-hidden', 'true');
    seg.appendChild(thumb);
    var bMensal = el('button', 'on', 'Mensal');
    var bAnual = el('button', null, 'Anual <span class="off">2 meses grátis</span>');
    [bMensal, bAnual].forEach(function (b, i) {
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', i ? 'false' : 'true');
      b.onclick = function () { mudar(i ? 'anual' : 'mensal'); };
      seg.appendChild(b);
    });
    wrap.appendChild(seg);

    var grid = el('div', 'pgrid');
    var vivos = [];
    var maxGb = PLANOS[PLANOS.length - 1].gb;
    PLANOS.forEach(function (p) {
      // Hierarquia: o recomendado acende; os de baixo ficam mais apagados; o Igreja fica no meio-termo.
      var nivel = p.destaque ? ' destaque' : PLANOS.indexOf(p) < PLANOS.indexOf(PLANOS.filter(function (x) { return x.destaque; })[0]) ? ' quieto' : '';
      var card = el('article', 'plano' + nivel + (o.atual === p.id ? ' atual' : ''));
      var topo = el('div', 'ptop');
      topo.appendChild(el('h3', null, esc(p.nome)));
      if (o.atual === p.id) topo.appendChild(el('span', 'chip seu', 'Seu plano'));
      else if (p.destaque) topo.appendChild(el('span', 'chip', 'Recomendado'));
      card.appendChild(topo);
      card.appendChild(el('p', 'para', esc(p.para)));

      var pr = el('div', 'preco');
      var valor = el('span', 'v');
      var unid = el('span', 'u', p.mensal ? '/mês' : '');
      pr.appendChild(valor); pr.appendChild(unid);
      card.appendChild(pr);
      var nota = el('p', 'pnota');
      card.appendChild(nota);
      var anc = null;
      if (p.destaque) { anc = el('p', 'ancora'); card.appendChild(anc); }

      var specs = el('ul', 'specs');
      specs.appendChild(el('li', null, svg('users') + '<span>' + pessoas(p) + '</span>'));
      specs.appendChild(el('li', null, svg('cloud') + '<span><b>' + p.gb + ' GB</b> para subir as multitracks da banda</span>'));
      specs.appendChild(el('li', null, svg('music') + '<span>' + musicas(p) + '</span>'));
      if (p.lsLive) specs.appendChild(el('li', 'live', svg('monitor') + '<span><b>LS Live incluso</b> para tocar no REAPER</span>'));
      card.appendChild(specs);

      // Medidor do espaço: compara os planos entre si (raiz quadrada, para o Grátis não sumir).
      var meter = el('div', 'meter');
      meter.setAttribute('aria-hidden', 'true');
      var fill = el('i');
      fill.style.transform = 'scaleX(' + Math.max(0.04, Math.sqrt(p.gb / maxGb)).toFixed(3) + ')';
      meter.appendChild(fill);
      card.appendChild(meter);

      var cta;
      if (o.atual === p.id) {
        cta = el('span', 'btn2 full pcta is-current', 'É o plano da sua banda');
      } else if (!p.mensal) {
        cta = el(typeof o.comecar === 'function' ? 'button' : 'a', 'btn2 full pcta', 'Começar grátis');
        if (typeof o.comecar === 'function') { cta.type = 'button'; cta.onclick = o.comecar; }
        else cta.href = o.comecar || '/';
      } else {
        cta = el('a', (p.destaque ? 'btn' : 'btn2') + ' full pcta', (p.destaque ? 'Assinar o ' + esc(p.nome) : 'Assinar') + svg('arrow', 18));
        cta.setAttribute('aria-label', 'Assinar o plano ' + p.nome);
        (function (plano) {
          cta.addEventListener('click', function (ev) { if (cliente()) { ev.preventDefault(); assinar(plano.id, ciclo, 0, false); } });
        })(p);
      }
      card.appendChild(cta);
      grid.appendChild(card);
      vivos.push({ p: p, valor: valor, nota: nota, cta: cta, unid: unid, anc: anc });
    });
    wrap.appendChild(grid);

    // Espaço extra
    var extra = el('div', 'pextra');
    extra.appendChild(el('span', 'xi', svg('plus', 22)));
    var xt = el('div', 'xt');
    xt.appendChild(el('h3', null, 'Espaço extra'));
    xt.appendChild(el('p', null, 'Mais 50 GB para subir multitracks (cabem cerca de 500 músicas a mais), em qualquer plano pago. Some quantos precisar.'));
    extra.appendChild(xt);
    var xp = el('div', 'xp');
    var xValor = el('span', 'v');
    xp.appendChild(xValor);
    xp.appendChild(el('span', 'u', '/mês'));
    var xNota = el('p', 'pnota');
    var xpw = el('div', 'xpw');
    xpw.appendChild(xp); xpw.appendChild(xNota);
    extra.appendChild(xpw);
    var xCta = el('a', 'btn2 pcta', 'Pedir espaço extra');
    xCta.addEventListener('click', function (ev) { if (cliente()) { ev.preventDefault(); assinar(null, ciclo, 1, false); } });
    extra.appendChild(xCta);
    wrap.appendChild(extra);

    // LS Live (adicional)
    var live = el('div', 'pextra plive');
    live.appendChild(el('span', 'xi', svg('monitor', 22)));
    var lt = el('div', 'xt');
    lt.appendChild(el('h3', null, 'LS Live <span class="chip">Para o REAPER</span>'));
    lt.appendChild(el('p', null, 'O Louvor Studio no REAPER: a escala do culto baixada e montada sozinha, as partes em quadradinhos para tocar ao vivo (teclado, mouse ou controlador), o click e o VS nas saídas certas da mesa. Para qualquer plano pago; já vem no Igreja. Vale para a banda toda, em qualquer computador. Experimente 7 dias grátis no próprio REAPER.'));
    lt.appendChild(el('p', null, '<a class="lsl-saiba" href="/ls-live/">Conhecer o LS Live e baixar</a>'));
    live.appendChild(lt);
    var lp = el('div', 'xp');
    var lValor = el('span', 'v');
    lp.appendChild(lValor);
    lp.appendChild(el('span', 'u', '/mês'));
    var lNota = el('p', 'pnota');
    var lpw = el('div', 'xpw');
    lpw.appendChild(lp); lpw.appendChild(lNota);
    live.appendChild(lpw);
    var lCta = el('a', 'btn2 pcta', 'Adicionar o LS Live');
    lCta.addEventListener('click', function (ev) { if (cliente()) { ev.preventDefault(); assinar(null, ciclo, 0, true); } });
    live.appendChild(lCta);
    wrap.appendChild(live);

    // Tudo incluído
    var tudo = el('div', 'ptudo');
    tudo.appendChild(el('h3', null, 'Em todos os planos'));
    var lista = el('ul');
    ['Escalas, agenda do mês e Confirmar ou Não posso', 'Repertório com tom, BPM, letra e partes', 'Estúdio com a multitrack: volume, mudo, solo e repetir parte',
      'Gravar a sua voz por cima (app Android)', 'Vozes separadas por naipe, liberadas pelo líder', 'Conversa da banda, de cada escala e mural de avisos',
      'No celular e no computador'].forEach(function (t) { lista.appendChild(el('li', null, svg('check', 16) + '<span>' + t + '</span>')); });
    tudo.appendChild(lista);
    wrap.appendChild(tudo);

    var fino = el('div', 'pfino');
    fino.appendChild(el('p', null, 'Se um pagamento atrasar, a banda continua usando por mais 7 dias. Depois disso, fica só para ouvir e consultar até acertar. Nada é apagado.'));
    fino.appendChild(el('p', null, 'O Louvor Studio não vende multitracks avulsas: o espaço guarda as multitracks da banda e as da Biblioteca que vocês adicionarem. A quantidade de músicas é uma estimativa, porque uma multitrack completa ocupa, em média, uns 100 MB.'));
    fino.appendChild(el('p', null, 'Dúvidas sobre os planos: <a href="mailto:' + CONTATO + '">' + CONTATO + '</a>'));
    wrap.appendChild(fino);

    function pintar(animar) {
      vivos.forEach(function (x) {
        var pc = preco(x.p, ciclo);
        x.valor.textContent = pc.valor;
        x.nota.textContent = pc.nota;
        if (x.anc) x.anc.textContent = ancora(x.p, ciclo);
        if (x.p.mensal && x.cta.tagName === 'A') x.cta.href = link(x.p, ciclo);
        if (animar && x.p.mensal && !reduce) {
          x.valor.animate([{ opacity: 0.35, filter: 'blur(3px)', transform: 'translateY(4px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
            { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        }
      });
      var xpc = preco(EXTRA, ciclo);
      xValor.textContent = xpc.valor;
      xNota.textContent = xpc.nota;
      xCta.href = link(EXTRA, ciclo);
      var lpc = preco(LS_LIVE, ciclo);
      lValor.textContent = lpc.valor;
      lNota.textContent = lpc.nota;
      lCta.href = link(LS_LIVE, ciclo);
    }
    function mudar(c) {
      if (c === ciclo) return;
      ciclo = c;
      bMensal.className = c === 'mensal' ? 'on' : '';
      bAnual.className = c === 'anual' ? 'on' : '';
      bMensal.setAttribute('aria-checked', String(c === 'mensal'));
      bAnual.setAttribute('aria-checked', String(c === 'anual'));
      seg.classList.toggle('anual', c === 'anual');
      pintar(true);
    }
    pintar(false);
    return sec;
  }

  // ------------------------------------------------------------------ Cupons (migração 0069)
  // O link louvorstudio.app.br/planos/?cupom=CODIGO guarda o código por 7 dias neste navegador (vale também depois de
  // entrar na conta). Quem decide o preço é a função `assinar`; aqui só mostra.
  var CUPOM_KEY = 'ls_cupom', MINIMO = 5;
  function guardarCupom(c) {
    try { if (c) localStorage.setItem(CUPOM_KEY, JSON.stringify({ c: String(c).trim().toUpperCase(), t: Date.now() })); else localStorage.removeItem(CUPOM_KEY); } catch (e) { /* sem armazenamento */ }
  }
  function cupomGuardado() {
    try {
      var x = JSON.parse(localStorage.getItem(CUPOM_KEY) || 'null');
      return x && x.c && Date.now() - x.t < 7 * 86400000 ? x.c : '';
    } catch (e) { return ''; }
  }
  function textoCupom(c) {
    var d = c.tipo === 'pct' ? String(Number(c.valor)).replace('.', ',') + '% de desconto' : reais(Number(c.valor)) + ' de desconto';
    var n = Number(c.pagamentos);
    return d + (n === 0 ? ' em todos os pagamentos' : n === 1 ? ' no primeiro pagamento' : ' nos ' + n + ' primeiros pagamentos');
  }
  function comCupom(v, c) {
    var r = c.tipo === 'pct' ? v * (1 - Number(c.valor) / 100) : v - Number(c.valor);
    return Math.round(Math.max(0, r) * 100) / 100;
  }

  // ------------------------------------------------------------------ Assinar (Asaas)
  function cliente() {
    if (window.L && window.L.sb) return window.L.sb;
    if (!window.supabase || !window.LOUVOR_CONFIG) return null;
    if (!window.__lsPlanosSb) {
      var cfg = window.LOUVOR_CONFIG;
      window.__lsPlanosSb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'louvor-web-auth' } });
    }
    return window.__lsPlanosSb;
  }

  /** Janela de assinatura. planoId null = manter o plano pago da banda (Espaço extra / LS Live).
   *  opts.simples (pop-up do plano Banda): só nome e CPF/CNPJ, com plano e ciclo já escolhidos; opts.org = a banda. */
  async function assinar(planoId, ciclo, extrasIni, liveIni, opts) {
    opts = opts || {};
    var sb = cliente();
    var scrim = el('div', 'scrim');
    var box = el('div', 'dialog assinar');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    scrim.appendChild(box);
    function fechar() { scrim.remove(); document.removeEventListener('keydown', tecla); }
    function tecla(e) { if (e.key === 'Escape') fechar(); }
    scrim.addEventListener('click', function (e) { if (e.target === scrim) fechar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(scrim);
    function tela(titulo, corpo, acoes) {
      box.innerHTML = '';
      box.appendChild(el('div', 'dt', esc(titulo)));
      var db = el('div', 'db');
      corpo.forEach(function (n) { db.appendChild(typeof n === 'string' ? el('p', 'muted', esc(n)) : n); });
      box.appendChild(db);
      var da = el('div', 'da');
      (acoes || []).forEach(function (a) { da.appendChild(a); });
      var fx = el('button', 'btn2', 'Fechar'); fx.type = 'button'; fx.onclick = fechar;
      da.appendChild(fx);
      box.appendChild(da);
    }
    tela('Assinar', ['Carregando…']);

    var sess = (await sb.auth.getSession()).data.session;
    if (!sess) {
      var entrar = el('a', 'btn', 'Entrar no Louvor Studio'); entrar.href = '/';
      tela('Entre na sua conta', ['Para assinar, entre no Louvor Studio com a conta do líder da banda. Depois volte aqui pelo Eu › Plano da banda.'], [entrar]);
      return;
    }
    var r = await sb.from('memberships').select('org_id, role, org:organizations(id,name,plan)').eq('user_id', sess.user.id).eq('role', 'leader');
    var bandas = (r.data || []).filter(function (m) { return m.org; }).map(function (m) { return m.org; });
    if (!bandas.length) {
      tela('Só o líder assina', ['Quem assina o plano é o líder da banda. Peça para ele entrar aqui e escolher o plano.']);
      return;
    }
    // Bandas assinadas pelo iPhone (Apple, 0042) ou pela Google Play (0063) mudam e cancelam lá: aqui não entram,
    // para não cobrar duas vezes.
    var pelaApple = {}, pelaGoogle = {};
    await Promise.all(bandas.map(async function (b) {
      try {
        var a = await sb.rpc('apple_assinatura', { _org: b.id });
        if (Array.isArray(a.data) && a.data.some(function (x) { return x && x.status === 'ativo'; })) pelaApple[b.id] = true;
      } catch (e) { /* sem a migração */ }
      try {
        var g = await sb.rpc('google_assinatura', { _org: b.id });
        if (Array.isArray(g.data) && g.data.some(function (x) { return x && (x.status === 'ativo' || x.status === 'cancelado'); })) pelaGoogle[b.id] = true;
      } catch (e) { /* sem a migração */ }
    }));
    var tinha = bandas.length, soGoogle = bandas.every(function (b) { return pelaGoogle[b.id]; });
    bandas = bandas.filter(function (b) { return !pelaApple[b.id] && !pelaGoogle[b.id]; });
    if (!bandas.length && tinha) {
      if (soGoogle) tela('Assinado pela Google Play', ['O plano da sua banda foi assinado no Android, pela Google Play. Para trocar de plano ou cancelar: na Play Store › Pagamentos e assinaturas › Assinaturas.']);
      else tela('Assinado pelo iPhone', ['O plano da sua banda foi assinado pelo iPhone, com a conta da Apple. Para trocar de plano ou cancelar: no iPhone, Ajustes › seu nome › Assinaturas.']);
      return;
    }

    var form = el('form');
    form.style.cssText = 'display:flex;flex-direction:column;gap:12px';
    function campo(rotulo, input) { var f = el('label', 'field'); f.appendChild(input); f.appendChild(el('span', null, esc(rotulo))); return f; }
    function opcao(sel, valor, texto) { var o = document.createElement('option'); o.value = valor; o.textContent = texto; sel.appendChild(o); }
    var selBanda = document.createElement('select');
    bandas.forEach(function (b) { opcao(selBanda, b.id, b.name); });
    var selPlano = document.createElement('select');
    PLANOS.filter(function (p) { return p.mensal; }).forEach(function (p) { opcao(selPlano, p.id, p.nome + ' (' + reais(p.mensal) + '/mês)'); });
    var selCiclo = document.createElement('select');
    opcao(selCiclo, 'mensal', 'Por mês');
    opcao(selCiclo, 'anual', 'Por ano (paga 10 meses, usa 12)');
    selCiclo.value = ciclo;
    var inExtras = document.createElement('input'); inExtras.type = 'number'; inExtras.min = '0'; inExtras.max = '20'; inExtras.value = String(extrasIni || 0); inExtras.inputMode = 'numeric';
    // LS Live: caixinha; no Igreja fica marcada e travada (já vem incluso)
    var cxLive = document.createElement('input'); cxLive.type = 'checkbox'; cxLive.className = 'switch'; cxLive.checked = !!liveIni;
    cxLive.setAttribute('aria-label', 'LS Live');
    var lbLive = el('label', 'switchrow');
    var colLive = el('div', 'grow col'); colLive.style.gap = '2px';
    colLive.appendChild(el('div', 't', '<b>LS Live</b> · para tocar no REAPER'));
    var txLive = el('div', 'muted small', '');
    colLive.appendChild(txLive);
    lbLive.appendChild(colLive); lbLive.appendChild(cxLive);
    var inNome = document.createElement('input'); inNome.placeholder = ' '; inNome.autocomplete = 'name'; inNome.maxLength = 100; inNome.required = true;
    var inDoc = document.createElement('input'); inDoc.placeholder = ' '; inDoc.inputMode = 'numeric'; inDoc.maxLength = 18; inDoc.required = true;
    var total = el('p', 'hi semi');
    // Cupom: começa escondido atrás de "Tenho um cupom", a não ser que já venha um código (link ou opts.cupom).
    var cupomIni = opts.cupom || cupomGuardado();
    var cupom = null;   // o que o banco confirmou (cupom_conferir)
    var inCupom = document.createElement('input'); inCupom.placeholder = ' '; inCupom.maxLength = 30; inCupom.autocomplete = 'off';
    inCupom.style.textTransform = 'uppercase'; inCupom.value = cupomIni;
    var btCupom = el('button', 'btn2', 'Aplicar'); btCupom.type = 'button';
    var cupomMsg = el('p', 'small'); cupomMsg.setAttribute('aria-live', 'polite');
    var cupomLinha = el('div', 'row'); cupomLinha.style.cssText = 'gap:8px;align-items:stretch';
    var cupomCampo = campo('Cupom de desconto', inCupom); cupomCampo.style.flex = '1';
    cupomLinha.appendChild(cupomCampo); cupomLinha.appendChild(btCupom);
    var cupomBox = el('div'); cupomBox.style.cssText = 'display:flex;flex-direction:column;gap:6px';
    cupomBox.appendChild(cupomLinha); cupomBox.appendChild(cupomMsg);
    var abreCupom = el('button', 'textbtn', 'Tenho um cupom'); abreCupom.type = 'button';
    abreCupom.style.cssText = 'align-self:flex-start;padding:0';
    abreCupom.onclick = function () { abreCupom.remove(); cupomBox.style.display = 'flex'; inCupom.focus(); };
    if (!cupomIni) cupomBox.style.display = 'none';
    async function conferirCupom() {
      var cod = inCupom.value.trim().toUpperCase();
      cupom = null; cupomMsg.textContent = ''; cupomMsg.style.color = '';
      if (!cod) { guardarCupom(''); conta(); return true; }
      btCupom.disabled = true; btCupom.textContent = 'Conferindo…';
      var r = await sb.rpc('cupom_conferir', { _codigo: cod, _org: selBanda.value, _plan: selPlano.value, _ciclo: selCiclo.value });
      btCupom.disabled = false; btCupom.textContent = 'Aplicar';
      var d = r.data || {};
      if (r.error || !d.ok) {
        cupomMsg.style.color = 'var(--bad)';
        cupomMsg.textContent = r.error ? (/cupom_conferir/.test(r.error.message) ? 'Os cupons ainda não estão ligados.' : r.error.message) : (d.erro || 'Cupom não encontrado.');
        conta(); return false;
      }
      cupom = d; guardarCupom(cod);
      cupomMsg.style.color = 'var(--good, #34d399)';
      cupomMsg.textContent = 'Cupom ' + d.codigo + ': ' + textoCupom(d) + '.';
      conta(); return true;
    }
    btCupom.onclick = conferirCupom;
    inCupom.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); conferirCupom(); } });
    inCupom.oninput = function () { if (cupom) { cupom = null; cupomMsg.textContent = ''; conta(); } };
    var erro = el('p', null); erro.style.color = 'var(--bad)'; erro.setAttribute('role', 'alert');

    function bandaAtual() { return bandas.filter(function (b) { return b.id === selBanda.value; })[0]; }
    function ajustarPlano() {
      var b = bandaAtual();
      selPlano.value = planoId || (b && b.plan !== 'free' ? b.plan : 'banda');
    }
    function conta() {
      var p = achar(selPlano.value), ex = Math.max(0, Math.min(20, parseInt(inExtras.value, 10) || 0));
      if (p.lsLive) { cxLive.checked = true; cxLive.disabled = true; txLive.textContent = 'Já vem incluso no ' + p.nome + '.'; }
      else { cxLive.disabled = false; txLive.textContent = '+ ' + reais(LS_LIVE.mensal) + ' por mês. Vale para a banda toda.'; }
      var comLive = cxLive.checked && !p.lsLive;
      var mes = p.mensal + EXTRA.mensal * ex + (comLive ? LS_LIVE.mensal : 0);
      var anual = selCiclo.value === 'anual', unid = anual ? ' por ano' : ' por mês';
      var cheio = Math.round((anual ? mes * MESES_PAGOS_NO_ANO : mes) * 100) / 100;
      if (!cupom) { total.textContent = 'Total: ' + reais(cheio) + unid; return; }
      var com = comCupom(cheio, cupom), n = Number(cupom.pagamentos);
      if (com < MINIMO) { total.textContent = 'Total: ' + reais(cheio) + unid + ' (com este cupom ficaria abaixo de R$ 5,00, o mínimo para cobrar)'; return; }
      total.textContent = n === 0 ? 'Total com o cupom: ' + reais(com) + unid
        : 'Total com o cupom: ' + reais(com) + (n === 1 ? (anual ? ' no primeiro ano' : ' no primeiro mês') : (anual ? ' por ano nos ' + n + ' primeiros anos' : ' por mês nos ' + n + ' primeiros meses')) +
          '. Depois, ' + reais(cheio) + unid + '.';
    }
    ajustarPlano(); conta();
    // mudou banda, plano ou forma de pagar: o cupom precisa ser conferido de novo (pode não valer mais)
    function reconferir() { if (inCupom.value.trim() && cupomBox.style.display !== 'none') conferirCupom(); else conta(); }
    selBanda.onchange = function () { ajustarPlano(); reconferir(); };
    selPlano.onchange = function () { if (!achar(selPlano.value).lsLive && cxLive.disabled) cxLive.checked = !!liveIni; reconferir(); };
    selCiclo.onchange = reconferir; inExtras.oninput = conta; cxLive.onchange = conta;

    if (opts.org && bandas.some(function (b) { return b.id === opts.org; })) { selBanda.value = opts.org; ajustarPlano(); conta(); }
    if (bandas.length > 1) form.appendChild(campo('Banda', selBanda));
    if (!opts.simples) {
      form.appendChild(campo('Plano', selPlano));
      form.appendChild(campo('Como pagar', selCiclo));
      form.appendChild(campo('Espaço extra (+50 GB cada, ' + reais(EXTRA.mensal) + '/mês)', inExtras));
      form.appendChild(lbLive);
    }
    form.appendChild(campo('Nome de quem paga', inNome));
    form.appendChild(campo('CPF ou CNPJ de quem paga', inDoc));
    if (!cupomIni) form.appendChild(abreCupom);
    form.appendChild(cupomBox);
    form.appendChild(total);
    form.appendChild(el('p', 'muted small', 'Na próxima tela, no ambiente seguro do Asaas, você escolhe Pix, boleto ou cartão. O plano da banda muda sozinho quando o pagamento for confirmado. Dá para cancelar quando quiser.'));
    form.appendChild(erro);
    var ir = el('button', 'btn full', 'Ir para o pagamento'); ir.type = 'submit';
    form.appendChild(ir);
    if (opts.previa) { ir.disabled = true; ir.textContent = 'Só visualização: pagamento desligado'; }
    form.onsubmit = async function (ev) {
      ev.preventDefault();
      if (opts.previa) return;   // conferência do pop-up: nunca gera nem troca cobrança
      erro.textContent = '';
      // código digitado e ainda não conferido: confere antes; inválido não segue (para não cobrar o preço cheio sem querer)
      if (inCupom.value.trim() && !cupom && cupomBox.style.display !== 'none') {
        if (!(await conferirCupom())) { erro.textContent = 'Confira o cupom ou apague o código para assinar sem ele.'; return; }
      }
      ir.disabled = true; ir.textContent = 'Abrindo a cobrança…';
      try {
        var res = await sb.functions.invoke(FN_ASSINAR, { body: {
          org_id: selBanda.value, plan: selPlano.value, cycle: selCiclo.value,
          extras: parseInt(inExtras.value, 10) || 0, ls_live: cxLive.checked && !achar(selPlano.value).lsLive,
          name: inNome.value, cpf_cnpj: inDoc.value, cupom: cupom ? cupom.codigo : ''
        } });
        var msg = null;
        if (res.error) {
          msg = res.error.message;
          try { var j = await res.error.context.json(); if (j && j.error) msg = j.error; } catch (e) { /* sem corpo */ }
        }
        if (msg || !res.data || !/^https:\/\//.test(res.data.url || '')) throw new Error(msg || 'Não foi possível abrir a cobrança.');
        // quem pediu para saber (pop-up) registra antes de sair da página; no máximo 1,5 s de espera
        if (opts.aoCriarCobranca) await Promise.race([opts.aoCriarCobranca(selBanda.value), new Promise(function (ok) { setTimeout(ok, 1500); })]);
        location.href = res.data.url;
      } catch (e) {
        erro.textContent = e.message;
        ir.disabled = false; ir.textContent = 'Ir para o pagamento';
      }
    };
    tela(planoId ? 'Assinar o ' + (opts.simples ? 'plano ' : '') + achar(planoId).nome : liveIni ? 'Adicionar o LS Live' : 'Espaço extra', [form]);
    setTimeout(function () { inNome.focus(); }, 50);
    if (cupomIni) conferirCupom();
  }

  function achar(id) {
    return PLANOS.filter(function (p) { return p.id === id; })[0] || PLANOS[0];
  }

  window.LSPlanos = { guardarCupom: guardarCupom, cupomGuardado: cupomGuardado, textoCupom: textoCupom, FN_ASSINAR: FN_ASSINAR, PLANOS: PLANOS, EXTRA: EXTRA, LS_LIVE: LS_LIVE, CHECKOUT: CHECKOUT, GB: GB, secao: secao, achar: achar, reais: reais, assinar: assinar };
})();
