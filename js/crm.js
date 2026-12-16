// Louvor Studio — CRM (louvorstudio.app.br/admin/crm): acompanhar as pessoas e as bandas que usam o app.
// Só abre para o administrador (as funções admin_crm_* da migração 0051 conferem o login). Cinco abas (02/12/2026):
// Hoje (o que pede ação: testes acabando, pagamento com problema, contatos), Bandas (a banda é o cliente; a ficha
// dela mostra os testes grátis, o pagamento e as pessoas), Funil (quadro: em teste, grátis, pagando, cortesia,
// atenção), Números (visão geral e o pop-up do plano Banda) e Comunicar. A situação de cada banda vem da 0061.
// "Último uso" junta tudo o que o banco registra (abertura do app, leitura, mensagem, gravação, "Ensaiei",
// resposta à escala, música criada, celular registrado, login).
(function () {
  'use strict';
  var cfg = window.LOUVOR_CONFIG;
  var sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'louvor-web-auth' } });
  var Planos = window.LSPlanos;
  var root = document.getElementById('crm');
  var DIA = 86400000, GB = 1073741824;
  var C = { me: null, aba: 'hoje', resumo: null, pessoas: null, bandas: null, erro: null,
            q: '', sit: 'todas', plat: 'todas', ordemB: 'prazo', ficha: null, fichaBanda: null,
            semEmail: {}, emails: null, avisos: null };
  var FN_EMAILS = 'quick-function';   // função `emails` (mesmo endereço do e-mail de opinião)

  // ------------------------------------------------------------------ Ajudantes
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  var ICONS = {
    lines: '<path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'
  };
  function icon(n, s) { return '<svg class="i" width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>'; }
  function ic(n, s) { return h('span', { class: 'crm-ic', html: icon(n, s) }); }
  function toast(t) { var el = h('div', { class: 'toast show' }, t); document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600); }
  function num(n) { return Number(n || 0).toLocaleString('pt-BR'); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function bytes(n) { n = Number(n || 0); return n >= GB ? (n / GB).toFixed(1).replace('.', ',') + ' GB' : Math.round(n / 1048576) + ' MB'; }
  function dias(t) { return t ? Math.max(0, Math.floor((Date.now() - new Date(t).getTime()) / DIA)) : null; }
  function haDias(t) {
    var d = dias(t);
    if (d === null) return 'nunca';
    if (d === 0) { var hs = Math.floor((Date.now() - new Date(t).getTime()) / 3600000); return hs < 1 ? 'agora há pouco' : 'há ' + hs + ' h'; }
    return d === 1 ? 'ontem' : 'há ' + d + ' dias';
  }
  function data(t) { return t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—'; }
  function dataHora(t) { return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'; }
  function planoNome(p) { return p ? (Planos && Planos.achar ? Planos.achar(p).nome : p) : 'Sem banda'; }

  // Saúde pelo último uso (igual para pessoas e bandas)
  var SAUDE = [['ativa', 'Ativa', 'até 7 dias'], ['esfriando', 'Esfriando', '8 a 21 dias'], ['risco', 'Em risco', '22 a 45 dias'],
               ['parada', 'Parada', 'mais de 45 dias'], ['nunca', 'Nunca usou', 'sem uso registrado']];
  function saudeDe(t) { var d = dias(t); return d === null ? 'nunca' : d <= 7 ? 'ativa' : d <= 21 ? 'esfriando' : d <= 45 ? 'risco' : 'parada'; }
  function saudeChip(t) { var s = saudeDe(t); return h('span', { class: 'crm-saude s-' + s }, (SAUDE.find(function (x) { return x[0] === s; }) || [])[1]); }
  var ETAPAS = [['novo', 'Novo'], ['conhecendo', 'Conhecendo'], ['usando', 'Usando'], ['em_risco', 'Em risco'], ['cliente', 'Cliente'], ['perdido', 'Perdido']];
  function etapaNome(e) { return (ETAPAS.find(function (x) { return x[0] === e; }) || [0, e])[1]; }
  var TIPOS = [['nota', 'Anotação'], ['whatsapp', 'WhatsApp'], ['ligacao', 'Ligação'], ['email', 'E-mail'], ['reuniao', 'Reunião'], ['mensagem', 'Mensagem no app']];
  function tipoNome(t) { return (TIPOS.find(function (x) { return x[0] === t; }) || [0, t])[1]; }

  function msg(title, text, link) {
    root.replaceChildren(h('div', { class: 'adm-msg' }, h('span', { class: 'logo', html: icon('lines', 22) }),
      h('h1', null, title), h('p', null, text), link ? h('a', { class: 'btn', href: link[1] }, link[0]) : null));
  }

  // ------------------------------------------------------------------ Carregar
  var deHash = (location.hash || '').replace('#', '');
  // Endereços antigos (#geral, #pessoas, #acompanhar, #popup) caem na aba nova equivalente.
  C.aba = { hoje: 'hoje', mensagens: 'mensagens', bandas: 'bandas', funil: 'funil', numeros: 'numeros', comunicar: 'comunicar', cupons: 'cupons',
            geral: 'numeros', popup: 'numeros', pessoas: 'bandas', acompanhar: 'hoje' }[deHash] || 'hoje';
  async function load() {
    var s = await sb.auth.getSession();
    if (!s.data.session) { msg('Entre no site primeiro', 'O CRM usa o mesmo login do Louvor Studio. Entre com a sua conta e volte para esta página.', ['Abrir o Louvor Studio', '../../']); return; }
    C.me = s.data.session.user;
    var ok = await sb.rpc('admin_is');
    if (ok.error || ok.data !== true) { msg('Sem acesso', 'O CRM é só para a equipe do Louvor Studio.', ['Voltar ao app', '../../']); return; }
    await recarregar();
  }
  async function recarregar() {
    C.erro = null;
    if (C.aba === 'cupons') carregarCupons().then(render);
    var r = await Promise.all([sb.rpc('admin_crm_resumo'), sb.rpc('admin_crm_pessoas'), sb.rpc('admin_crm_bandas')]);
    var falha = r.find(function (x) { return x.error; });
    if (falha) {
      C.erro = /admin_crm_/.test(falha.error.message) ? 'Falta rodar a migração 0051 (CRM) no Supabase, no SQL Editor.' : falha.error.message;
    } else { C.resumo = r[0].data; C.pessoas = r[1].data || []; C.bandas = r[2].data || []; }
    // E-mails (0052): sem a migração, o resto do CRM funciona e a aba avisa.
    var se = await sb.rpc('admin_crm_sem_email_ids');
    C.semEmail = {}; (se.data || []).forEach(function (x) { C.semEmail[typeof x === 'string' ? x : x.admin_crm_sem_email_ids] = true; });
    C.emailsErro = se.error ? (/admin_crm_/.test(se.error.message) ? 'Falta rodar a migração 0052 (e-mails do CRM) no Supabase.' : se.error.message) : null;
    var hl = await sb.rpc('admin_crm_emails_lista');
    C.emails = hl.error ? [] : (hl.data || []);
    await carregarConversas();
    var av = await sb.rpc('admin_avisos_lista');
    C.avisos = av.error ? [] : (av.data || []);
    var of = await sb.rpc('admin_oferta');
    C.oferta = of.error ? null : of.data;
    C.ofertaErro = of.error ? (/admin_oferta/.test(of.error.message) ? 'Falta rodar a migração 0060 (números do pop-up) no Supabase, no SQL Editor.' : of.error.message) : null;
    render();
  }

  // ------------------------------------------------------------------ Tela
  // Cinco abas (02/12/2026, com HubSpot, Pipedrive e Close como referência): Hoje (só o que pede ação), Bandas (a banda
  // é o cliente e as pessoas ficam dentro dela), Funil (quadro pela situação de cada banda), Números e Comunicar.
  var ABAS = [['hoje', 'Hoje'], ['mensagens', 'Mensagens'], ['bandas', 'Bandas'], ['funil', 'Funil'], ['numeros', 'Números'], ['comunicar', 'Comunicar'], ['cupons', 'Cupons']];
  function render() {
    var urg = C.pessoas && !C.erro ? urgentes() : 0;
    var corpo = C.erro ? h('div', { class: 'crm-vazio' }, h('div', { class: 'semi hi' }, 'Não deu para carregar o CRM'), h('div', { class: 'muted' }, C.erro))
      : !C.pessoas ? h('div', { class: 'crm-esqueleto' }, [1, 2, 3, 4].map(function () { return h('div'); }))
      : C.aba === 'hoje' ? hojeView() : C.aba === 'mensagens' ? mensagensView() : C.aba === 'bandas' ? bandasView() : C.aba === 'funil' ? funilView() : C.aba === 'numeros' ? numerosView() : C.aba === 'cupons' ? cuponsView() : comunicarView();
    // replaceChildren escreveria "null" na página: só entra o que existe.
    root.replaceChildren.apply(root, [
      h('header', { class: 'adm-top' }, h('div', { class: 'wrap' },
        h('span', { class: 'logo', html: icon('lines', 20) }),
        h('div', { class: 'grow' }, h('div', { class: 'brand' }, 'CRM'), h('div', { class: 'muted small' }, C.me.email)),
        h('button', { class: 'btn2 crm-btn', title: 'Atualizar', onclick: function () { C.pessoas = null; render(); recarregar(); } }, ic('refresh', 16), h('span', { class: 'crm-hide-sm' }, 'Atualizar')),
        h('a', { class: 'btn2 crm-btn', href: '../' }, 'Administração'))),
      h('nav', { class: 'crm-abas wrap', role: 'tablist' }, ABAS.map(function (a) {
        return h('button', { role: 'tab', 'aria-selected': String(C.aba === a[0]), class: 'crm-aba' + (C.aba === a[0] ? ' on' : ''),
          onclick: function () { irAba(a[0]); } }, a[1], a[0] === 'hoje' && urg ? h('span', { class: 'crm-badge', title: 'Pedem ação hoje' }, String(urg)) : null,
          a[0] === 'mensagens' && naoLidas() ? h('span', { class: 'crm-badge', title: 'Conversas com mensagem nova' }, String(naoLidas())) : null);
      })),
      h('main', { class: 'wrap crm-main' },
        C.bandas && C.bandas.length && !('interna' in C.bandas[0]) && ['hoje', 'bandas', 'funil'].indexOf(C.aba) >= 0
          ? h('div', { class: 'crm-aviso' }, 'Falta rodar a migração 0061 no Supabase (SQL Editor). Sem ela, o CRM não sabe quem está em teste, quem paga e quem é cortesia.') : null,
        corpo),
      C.fichaBanda ? bandaFichaView() : null,
      C.ficha ? fichaView() : null].filter(Boolean));
  }
  function irAba(a) {
    C.aba = a; C.ficha = null; C.fichaBanda = null; render(); window.scrollTo(0, 0);
    if (a === 'mensagens') carregarConversas().then(render);
    if (a === 'cupons') carregarCupons().then(render);
    try { history.replaceState(null, '', '#' + a); } catch (e) { /* sem histórico: tudo bem */ }
  }
  // Esc fecha a ficha de cima (a da pessoa fica por cima da ficha da banda).
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (C.ficha) { C.ficha = null; render(); } else if (C.fichaBanda) { C.fichaBanda = null; render(); }
  });

  // ------------------------------------------------------------------ Pop-up do plano Banda (0060)
  var OF_FILTROS = [['todos', 'Todos'], ['quis', 'Quiseram assinar'], ['cobranca', 'Cobrança sem pagar'], ['pagou', 'Pagaram'], ['nao', 'Só "Agora não"']];
  function ofCasa(x, f) {
    if (f === 'quis') return x.assinar > 0 && !x.pagou;
    if (f === 'cobranca') return x.cobranca > 0 && !x.pagou;
    if (f === 'pagou') return !!x.pagou;
    if (f === 'nao') return x.agora_nao > 0 && !x.assinar;
    return true;
  }
  function popupView() {
    if (C.ofertaErro || !C.oferta) return [h('div', { class: 'crm-aviso' }, C.ofertaErro || 'Sem dados do pop-up.')];
    var L2 = C.oferta.pessoas || [];
    function conta(f) { return L2.filter(f).length; }
    var viram = L2.filter(function (x) { return x.viu > 0 || x.assinar > 0 || x.agora_nao > 0; }).length;
    var quis = conta(function (x) { return x.assinar > 0; }), cob = conta(function (x) { return x.cobranca > 0; });
    var pagou = conta(function (x) { return x.pagou; }), nao = conta(function (x) { return x.agora_nao > 0 && !x.assinar; });
    var vezes = L2.reduce(function (a, x) { return a + x.viu; }, 0);
    function kpi(k, v, sub) { return h('div', { class: 'crm-kpi' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), h('div', { class: 'muted small' }, sub)); }
    var passos = [['Viram o pop-up', viram], ['Tocaram em Assinar agora', quis], ['Geraram a cobrança', cob], ['Pagaram', pagou]];
    var filtro = C.ofFiltro || 'todos';
    var lista = L2.filter(function (x) { return ofCasa(x, filtro); });
    return [
      h('div', { class: 'muted small' }, C.oferta.desde ? 'Contando desde ' + data(C.oferta.desde) + '. O que aconteceu antes não foi registrado. Cada líder conta uma vez em cada banda.'
        : 'Ainda não há registros. Os números aparecem quando um líder vir o pop-up.'),
      h('section', { class: 'crm-kpis' },
        kpi('Viram', num(viram), num(vezes) + (vezes === 1 ? ' vez no total' : ' vezes no total')),
        kpi('Tocaram em Assinar', num(quis), pct(quis, viram) + '% de quem viu'),
        kpi('Geraram cobrança', num(cob), pct(cob, quis) + '% de quem tocou em Assinar'),
        kpi('Pagaram', num(pagou), pct(pagou, viram) + '% de quem viu'),
        kpi('Só "Agora não"', num(nao), pct(nao, viram) + '% de quem viu')),
      h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Do pop-up ao pagamento'), h('span', { class: 'muted small' }, '"Pagou" = a banda viu o pop-up e hoje está paga e em dia')),
        h('div', { class: 'crm-funil' }, passos.map(function (p, i) {
          return h('div', { class: 'crm-passo' },
            h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, h('span', null, p[0]),
              h('span', { class: 'tab' }, h('b', { class: 'hi' }, num(p[1])), h('span', { class: 'muted' }, ' · ' + pct(p[1], viram) + '%' + (i ? ' · ' + pct(p[1], passos[i - 1][1]) + '% do passo anterior' : '')))),
            h('div', { class: 'crm-trilho' }, h('i', { style: { width: Math.max(p[1] ? 1.5 : 0, pct(p[1], viram)) + '%' } })));
        }))),
      h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, OF_FILTROS.map(function (f) {
        return h('button', { class: 'chiptog' + (filtro === f[0] ? ' on' : ''), 'aria-pressed': String(filtro === f[0]), onclick: function () { C.ofFiltro = f[0]; render(); } },
          f[1] + ' (' + conta(function (x) { return ofCasa(x, f[0]); }) + ')');
      })),
      lista.length ? h('div', { class: 'crm-tabela crm-oferta' },
        h('div', { class: 'crm-th' }, h('span', null, 'Líder e banda'), h('span', null, 'Até onde foi'), h('span', null, 'Viu'), h('span', null, 'Última vez')),
        lista.map(function (x) {
          var ate = x.pagou ? ['Pagou', 'var(--ok)'] : x.cobranca ? ['Gerou cobrança, falta pagar', 'var(--warn)'] : x.assinar ? ['Tocou em Assinar', 'var(--accent-text)']
            : x.agora_nao ? ['Agora não', 'var(--muted)'] : ['Só viu', 'var(--muted)'];
          function abrir() { if (C.pessoas.some(function (p) { return p.id === x.user_id; })) abrirFicha(x.user_id); }
          return h('div', { class: 'crm-tr crm-click', tabindex: '0', role: 'button', onclick: abrir, onkeydown: function (e) { if (e.key === 'Enter') abrir(); } },
            h('span', { class: 'crm-quem' }, h('span', { class: 'semi hi ell' }, x.nome), h('span', { class: 'muted small ell' }, x.banda + ' · ' + x.email)),
            h('span', { class: 'semi small', style: { color: ate[1] } }, ate[0]),
            h('span', { class: 'tab' }, x.viu + (x.viu === 1 ? ' vez' : ' vezes')),
            h('span', { class: 'muted small' }, haDias(x.ultimo)));
        })) : h('div', { class: 'crm-vazio' }, h('div', { class: 'muted' }, 'Ninguém neste filtro ainda.'))
    ];
  }

  function visaoGeral() {
    var r = C.resumo, P = C.pessoas;
    var cont = {}; SAUDE.forEach(function (s) { cont[s[0]] = 0; });
    P.forEach(function (p) { cont[saudeDe(p.ultimo_uso)]++; });
    var f = r.funil || {};
    var passos = [['Criaram a conta', f.contas], ['Entraram numa banda', f.com_banda], ['Banda com música', f.banda_com_musica],
                  ['Foram escalados', f.escalados], ['Responderam a uma escala', f.responderam], ['Marcaram "Ensaiei"', f.ensaiaram], ['Gravaram a voz', f.gravaram]];
    var maxDia = Math.max.apply(null, (r.dias || []).map(function (d) { return d.pessoas; }).concat([1]));
    var semAberturas = !(r.dias || []).some(function (d) { return d.pessoas > 0; });
    return [
      h('section', { class: 'crm-kpis' },
        kpi('Pessoas', num(r.pessoas), '+' + num(r.novas_7) + ' na semana · +' + num(r.novas_30) + ' no mês'),
        kpi('Usaram hoje', num(r.ativas_1), pct(r.ativas_1, r.pessoas) + '% das contas'),
        kpi('Usaram na semana', num(r.ativas_7), pct(r.ativas_7, r.pessoas) + '% das contas'),
        kpi('Usaram no mês', num(r.ativas_30), pct(r.ativas_30, r.pessoas) + '% das contas'),
        kpi('Bandas', num(r.bandas), num(r.bandas_pagas) + ' em plano pago'),
        kpi('Bandas ativas na semana', num(r.bandas_ativas_7), pct(r.bandas_ativas_7, r.bandas) + '% das bandas')),
      h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Saúde das contas'), h('span', { class: 'muted small' }, 'pelo último uso · toque para falar com o grupo')),
        h('div', { class: 'crm-barra' }, SAUDE.map(function (s) {
          var n = cont[s[0]]; if (!n) return null;
          return h('button', { class: 'crm-seg s-' + s[0], style: { flexGrow: String(n) }, title: s[1] + ': ' + n,
            onclick: function () { grupoTemp(s[0]); } });
        })),
        h('div', { class: 'crm-legenda' }, SAUDE.map(function (s) {
          return h('button', { class: 'crm-leg', onclick: function () { grupoTemp(s[0]); } },
            h('span', { class: 'crm-dot s-' + s[0] }), h('span', { class: 'semi hi' }, num(cont[s[0]])), ' ', s[1], h('span', { class: 'muted' }, ' · ' + s[2]));
        }))),
      h('div', { class: 'crm-duas' },
        h('section', { class: 'crm-painel' },
          h('div', { class: 'crm-tit' }, h('h2', null, 'Funil'), h('span', { class: 'muted small' }, 'quantas contas chegaram a cada passo')),
          h('div', { class: 'crm-funil' }, passos.map(function (p, i) {
            var v = Number(p[1] || 0), base = Number(f.contas || 0), ant = i ? Number(passos[i - 1][1] || 0) : v;
            return h('div', { class: 'crm-passo' },
              h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, h('span', null, p[0]),
                h('span', { class: 'tab' }, h('b', { class: 'hi' }, num(v)), h('span', { class: 'muted' }, ' · ' + pct(v, base) + '%' + (i ? ' · ' + pct(v, ant) + '% do passo anterior' : '')))),
              h('div', { class: 'crm-trilho' }, h('i', { style: { width: Math.max(1.5, pct(v, base)) + '%' } })));
          }))),
        h('section', { class: 'crm-painel' },
          h('div', { class: 'crm-tit' }, h('h2', null, 'Pessoas que abriram o app'), h('span', { class: 'muted small' }, 'por dia, últimos 30 dias')),
          semAberturas ? h('div', { class: 'crm-aviso' }, 'O registro de aberturas começa quando as versões novas do site e dos apps chegarem às pessoas. O "último uso" das outras telas já funciona com o que o banco registra.') : null,
          h('div', { class: 'crm-grafico', role: 'img', 'aria-label': 'Pessoas por dia nos últimos 30 dias' }, (r.dias || []).map(function (d) {
            var dt = new Date(d.dia + 'T12:00:00');
            return h('div', { class: 'crm-col', title: dt.toLocaleDateString('pt-BR') + ': ' + d.pessoas + (d.pessoas === 1 ? ' pessoa' : ' pessoas') },
              h('i', { style: { height: Math.max(d.pessoas ? 4 : 1, 100 * d.pessoas / maxDia) + '%' } }));
          })),
          h('div', { class: 'row muted tiny', style: { justifyContent: 'space-between' } }, h('span', null, 'há 30 dias'), h('span', null, 'hoje')),
          h('div', { class: 'crm-plats' }, [['site', 'Site', 'globe'], ['android', 'Android', 'phone'], ['ios', 'iPhone', 'phone']].map(function (p) {
            return h('span', { class: 'crm-plat' }, ic(p[2], 14), p[1] + ': ', h('b', { class: 'hi' }, num((r.plataformas || {})[p[0]] || 0)));
          })))),
      h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Quem continua usando'), h('span', { class: 'muted small' }, 'contas criadas em cada semana e quantas ainda usam')),
        h('div', { class: 'crm-tabela crm-coortes' },
          h('div', { class: 'crm-th' }, h('span', null, 'Semana'), h('span', null, 'Contas novas'), h('span', null, 'Usaram na semana'), h('span', null, 'Usaram no mês')),
          (r.coortes || []).map(function (c) {
            return h('div', { class: 'crm-tr' }, h('span', null, 'de ' + data(c.semana)), h('span', { class: 'tab' }, num(c.novas)),
              celulaPct(c.ativas_7, c.novas), celulaPct(c.ativas_30, c.novas));
          })))];
    function kpi(k, v, sub) { return h('div', { class: 'crm-kpi' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), h('div', { class: 'muted small' }, sub)); }
    function celulaPct(a, b) {
      var p = pct(a, b);
      return h('span', { class: 'tab crm-pct', style: { '--p': p + '%' } }, num(a) + ' · ' + p + '%');
    }
  }

  // ------------------------------------------------------------------ Situação de cada banda (0061)
  // Pagando (Asaas ou Apple), Cortesia (plano pago que nunca passou por cobrança: liberado no painel), Atenção (atrasou
  // ou cancelou), Em teste (7 dias da Biblioteca ou do LS Live), Teste acabou (voltou ao Grátis) e Grátis (nunca testou).
  var SIT = [['teste', 'Em teste'], ['acabou', 'Teste acabou'], ['gratis', 'Grátis'], ['pagando', 'Pagando'], ['cortesia', 'Cortesia'], ['atencao', 'Atenção']];
  var PAGTO = { gratis: 'Sem cobrança', aguardando: 'Aguardando o 1º pagamento', em_dia: 'Em dia', atrasado: 'Atrasado', cancelado: 'Cancelado', vencido: 'Vencido' };
  function sitNome(k) { return (SIT.find(function (x) { return x[0] === k; }) || [0, k])[1]; }
  function ms(t) { return t ? new Date(t).getTime() : 0; }
  function dataDia(d) { return d ? data(String(d).length <= 10 ? d + 'T12:00:00' : d) : '—'; }
  function prazo(t) {
    var r = ms(t) - Date.now();
    if (r <= 0) { var d = Math.floor(-r / DIA); return d === 0 ? 'acabou hoje' : d === 1 ? 'acabou ontem' : 'acabou há ' + d + ' dias'; }
    if (r < DIA) return 'acaba em ' + Math.max(1, Math.round(r / 3600000)) + ' h';
    var n = Math.ceil(r / DIA); return n === 1 ? 'falta 1 dia' : 'faltam ' + n + ' dias';
  }
  function pago(b) { return !!b.plano && b.plano !== 'free'; }
  /** LS Live de cortesia (0072): liberado no painel, vale em qualquer plano (até no Grátis). */
  function lsLiveCortesia(b) { return b.ls_live_fonte === 'cortesia' && (!b.ls_live_ate || ms(b.ls_live_ate) > Date.now()); }
  function lsLiveComprado(b) { return lsLiveCortesia(b) || (pago(b) && (!!b.ls_live_incluso || (!!b.ls_live_fonte && (!b.ls_live_ate || ms(b.ls_live_ate) > Date.now())))); }
  /** Os testes que importam: a Biblioteca só no Grátis (no plano pago ela já vem) e o LS Live enquanto não foi comprado. */
  function testesDe(b) {
    var l = [];
    if (b.biblioteca_teste_ate && !pago(b)) l.push({ nome: 'Biblioteca', ate: b.biblioteca_teste_ate });
    if (b.ls_live_teste_ate && !lsLiveComprado(b)) l.push({ nome: 'LS Live', ate: b.ls_live_teste_ate });
    l.forEach(function (t) { t.ativo = ms(t.ate) > Date.now(); });
    return l;
  }
  function situacao(b) {
    var t = testesDe(b), at = t.filter(function (x) { return x.ativo; }).sort(function (x, y) { return ms(x.ate) - ms(y.ate); });
    if (pago(b)) {
      var pl = planoNome(b.plano), ls = at.find(function (x) { return x.nome === 'LS Live'; });
      var extra = ls ? ' · LS Live em teste, ' + prazo(ls.ate) : '';
      var ate = b.pago_ate ? ' · vale até ' + dataDia(b.pago_ate) : '';
      if (b.cortesia) return { k: 'cortesia', det: 'Plano ' + pl + ' liberado sem cobrança' + extra, ate: ls && ls.ate };
      if (b.situacao_pagamento === 'atrasado') return { k: 'atencao', rot: 'Pagamento atrasado', det: pl + ate + extra };
      if (b.situacao_pagamento === 'cancelado' || b.situacao_pagamento === 'vencido') return { k: 'atencao', rot: 'Cancelou', det: pl + ate + extra };
      return { k: 'pagando', det: pl + (b.pago_por === 'apple' ? ' pela Apple' : b.pago_por === 'google' ? ' pela Google Play' : b.pago_por === 'asaas' ? ' pelo site' : '') + (b.pago_ate ? ' · renova ' + dataDia(b.pago_ate) : '') + extra, ate: ls && ls.ate };
    }
    if (lsLiveCortesia(b)) return { k: 'cortesia', det: 'Plano Grátis com o LS Live liberado sem cobrança' + (b.ls_live_ate ? ' até ' + dataDia(b.ls_live_ate) : '') };
    if (at.length) return { k: 'teste', det: at.map(function (x) { return x.nome + ': ' + prazo(x.ate); }).join(' · '), ate: at[0].ate };
    var fim = t.slice().sort(function (x, y) { return ms(y.ate) - ms(x.ate); })[0];
    if (fim) return { k: 'acabou', det: fim.nome + ' ' + prazo(fim.ate), fim: fim.ate };
    return { k: 'gratis', det: 'Nunca testou' };
  }
  function sitChip(b) { var s = situacao(b); return h('span', { class: 'crm-sit k-' + s.k }, s.rot || sitNome(s.k)); }
  /** Barra do tempo que ainda resta (7 dias = cheia). Fica amarela nos últimos 2 dias. */
  function barraPrazo(ate) {
    var r = ms(ate) - Date.now(), p = Math.max(0, Math.min(100, 100 * r / (7 * DIA)));
    return h('span', { class: 'crm-prazo' + (r < 2 * DIA ? ' curto' : ''), role: 'img', 'aria-label': prazo(ate) }, h('i', { style: { width: Math.max(r > 0 ? 3 : 0, p) + '%' } }));
  }
  // Espaço usado da banda: "1,2 GB de 20 GB" e uma barra (amarela acima de 75%, vermelha acima de 90%).
  function espacoPct(b) { var lim = Number(b.espaco_limite || 0); return lim ? Math.min(100, 100 * Number(b.espaco_usado || 0) / lim) : 0; }
  function barraEspaco(b) {
    var p = espacoPct(b);
    return h('span', { class: 'crm-esp' + (p >= 90 ? ' cheio' : p >= 75 ? ' quase' : ''), role: 'img', 'aria-label': Math.round(p) + '% do espaço usado' },
      h('i', { style: { width: Math.max(Number(b.espaco_usado || 0) > 0 ? 2 : 0, p) + '%' } }));
  }
  function bandasReais() { return (C.bandas || []).filter(function (b) { return !b.interna; }); }
  /** A banda já ocupou espaço (multitrack, gravação ou música da Biblioteca, que conta no espaço do plano). */
  function usouEspaco(b) { return Number(b.espaco_usado || 0) > 0; }
  /** Pessoa sem entrar no app há 2 dias ou mais (ou que nunca usou). */
  function semEntrar(p) { var d = dias(p.ultimo_uso); return d === null || d >= 2; }
  /** Banda em que ninguém entrou há 2 dias ou mais. */
  function bandaParada(b) { var d = dias(b.ultimo_uso); return d === null || d >= 2; }
  function semBanda() { return C.pessoas.filter(function (p) { return !(p.bandas || []).length; }); }
  function membrosDe(id) { return C.pessoas.filter(function (p) { return (p.bandas || []).some(function (b) { return b.id === id; }); }); }
  function liderDe(b) { return C.pessoas.find(function (p) { return p.id === b.lider_id; }); }
  function achaTexto(q, l) { return l.some(function (x) { return (x || '').toLowerCase().indexOf(q) >= 0; }); }
  var RANK = { atencao: 0, teste: 1, acabou: 2, cortesia: 3, pagando: 4, gratis: 5 };
  var ORDENS = [['prazo', 'O que pede atenção primeiro'], ['uso', 'Usou mais recente'], ['pessoas', 'Mais pessoas'], ['espaco', 'Mais espaço usado'], ['novas', 'Mais novas'], ['nome', 'Nome']];
  function ordemBandas(o) {
    return {
      prazo: function (a, b) {
        var x = situacao(a), y = situacao(b);
        if (RANK[x.k] !== RANK[y.k]) return RANK[x.k] - RANK[y.k];
        if (x.k === 'teste') return ms(x.ate) - ms(y.ate);
        if (x.k === 'acabou') return ms(y.fim) - ms(x.fim);
        return ms(b.ultimo_uso) - ms(a.ultimo_uso);
      },
      uso: function (a, b) { return ms(b.ultimo_uso) - ms(a.ultimo_uso); },
      pessoas: function (a, b) { return (b.pessoas || 0) - (a.pessoas || 0); },
      espaco: function (a, b) { return Number(b.espaco_usado || 0) - Number(a.espaco_usado || 0); },
      novas: function (a, b) { return ms(b.criada_em) - ms(a.criada_em); },
      nome: function (a, b) { return (a.nome || '').localeCompare(b.nome || ''); }
    }[o] || function () { return 0; };
  }

  // ------------------------------------------------------------------ Bandas (o cliente; as pessoas ficam dentro)
  // Onde a pessoa usa: 'site' (web), 'android' ou 'ios' (pelas aberturas do app e pelo celular registrado).
  function usaEm(p, plat) { return (p.plataformas || []).indexOf(plat) >= 0 || (plat !== 'site' && (p.celulares || []).indexOf(plat) >= 0); }
  function bandasView() {
    var q = C.q.trim().toLowerCase(), filtro = C.sit || 'todas', plat = C.plat || 'todas', todas = bandasReais();
    var esp = C.esp || 'todas', ina = (C.ina || 'todas') === 'ina2';
    var naPlat = plat === 'todas' ? null : {};
    if (naPlat) C.pessoas.forEach(function (p) { if (usaEm(p, plat)) (p.bandas || []).forEach(function (b) { naPlat[b.id] = true; }); });
    var contEsp = { todas: todas.length, usou: todas.filter(usouEspaco).length };
    contEsp.nao = contEsp.todas - contEsp.usou;
    var contIna = { todas: todas.length, ina2: todas.filter(bandaParada).length };
    var contPlat = { todas: C.pessoas.length };
    DISP.forEach(function (d) { contPlat[d[0]] = C.pessoas.filter(function (p) { return usaEm(p, d[0]); }).length; });
    var pessoasPlat = naPlat || ina ? C.pessoas.filter(function (p) {
      return (!naPlat || usaEm(p, plat)) && (!ina || semEntrar(p)) && (!q || achaTexto(q, [p.nome, p.email]));
    }).sort(function (a, b) { return ms(a.ultimo_uso) - ms(b.ultimo_uso); }) : [];
    var contPessoasIna = C.pessoas.filter(semEntrar).length;
    var cont = { todas: todas.length, sembanda: semBanda().length };
    SIT.forEach(function (s) { cont[s[0]] = todas.filter(function (b) { return situacao(b).k === s[0]; }).length; });
    var textoMembros = {};
    if (q) C.pessoas.forEach(function (p) { (p.bandas || []).forEach(function (b) { textoMembros[b.id] = (textoMembros[b.id] || '') + ' ' + p.nome + ' ' + p.email; }); });
    var B = todas.filter(function (b) {
      if (filtro !== 'todas' && situacao(b).k !== filtro) return false;
      if (naPlat && !naPlat[b.id]) return false;
      if (esp === 'usou' && !usouEspaco(b)) return false;
      if (esp === 'nao' && usouEspaco(b)) return false;
      if (ina && !bandaParada(b)) return false;
      return !q || achaTexto(q, [b.nome, b.lider_nome, b.lider_email, textoMembros[b.id]]);
    }).sort(ordemBandas(C.ordemB || 'prazo'));
    var soltas = semBanda().filter(function (p) { return (!q || achaTexto(q, [p.nome, p.email])) && (!naPlat || usaEm(p, plat)) && (!ina || semEntrar(p)); });
    var achadas = q && filtro !== 'sembanda' ? C.pessoas.filter(function (p) { return achaTexto(q, [p.nome, p.email]); }) : [];
    var busca = h('input', { type: 'search', value: C.q, placeholder: 'Buscar banda, pessoa ou e-mail', 'aria-label': 'Buscar bandas e pessoas',
      oninput: function (e) { C.q = e.target.value; var pos = e.target.selectionStart; render(); var i = root.querySelector('.crm-busca input'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
    var chips = [['todas', 'Todas']].concat(SIT).concat([['sembanda', 'Contas sem banda']]);
    var n = filtro === 'sembanda' ? soltas.length : B.length;
    return [
      h('div', { class: 'crm-filtros' },
        h('label', { class: 'adm-search crm-busca' }, h('span', { html: icon('search', 18) }), busca),
        h('div', { class: 'crm-chips', role: 'group', 'aria-label': 'Situação' }, chips.map(function (c) {
          return h('button', { class: 'chiptog' + (filtro === c[0] ? ' on' : ''), 'aria-pressed': String(filtro === c[0]), onclick: function () { C.sit = c[0]; render(); } },
            c[1] + ' (' + num(cont[c[0]]) + ')');
        })),
        h('div', { class: 'crm-chips', role: 'group', 'aria-label': 'Onde usa' },
          h('span', { class: 'muted small crm-chips-rot' }, 'Onde usa'),
          [['todas', 'Todas', null]].concat(DISP).map(function (d) {
            return h('button', { class: 'chiptog' + (plat === d[0] ? ' on' : ''), 'aria-pressed': String(plat === d[0]), title: d[0] === 'todas' ? 'Todas as pessoas' : 'Pessoas que usam no ' + d[1],
              onclick: function () { C.plat = d[0]; render(); } },
              d[2] ? ic(d[2], 13) : null, d[1] + ' (' + num(contPlat[d[0]]) + ')');
          })),
        h('div', { class: 'crm-chips', role: 'group', 'aria-label': 'Espaço' },
          h('span', { class: 'muted small crm-chips-rot' }, 'Espaço'),
          [['todas', 'Todas', 'Todas as bandas'], ['usou', 'Usou espaço', 'Subiram multitrack ou gravação, ou adicionaram música da Biblioteca'],
           ['nao', 'Não usou espaço', 'Nada no espaço da banda ainda']].map(function (d) {
            return h('button', { class: 'chiptog' + (esp === d[0] ? ' on' : ''), 'aria-pressed': String(esp === d[0]), title: d[2],
              onclick: function () { C.esp = d[0]; render(); } }, d[1] + ' (' + num(contEsp[d[0]]) + ')');
          })),
        h('div', { class: 'crm-chips', role: 'group', 'aria-label': 'Uso' },
          h('span', { class: 'muted small crm-chips-rot' }, 'Uso'),
          [['todas', 'Todas', 'Todas as bandas'], ['ina2', 'Sem entrar há 2 dias ou mais', 'Bandas em que ninguém entrou há 2 dias ou mais; embaixo, as pessoas sem entrar']].map(function (d) {
            return h('button', { class: 'chiptog' + ((C.ina || 'todas') === d[0] ? ' on' : ''), 'aria-pressed': String((C.ina || 'todas') === d[0]), title: d[2],
              onclick: function () { C.ina = d[0]; render(); } }, d[1] + ' (' + num(contIna[d[0]]) + (d[0] === 'ina2' ? (contIna.ina2 === 1 ? ' banda · ' : ' bandas · ') + num(contPessoasIna) + (contPessoasIna === 1 ? ' pessoa' : ' pessoas') : '') + ')');
          }))),
      h('div', { class: 'crm-acoes' },
        h('span', { class: 'muted small' }, filtro === 'sembanda' ? n + (n === 1 ? ' conta sem banda' : ' contas sem banda') : n + (n === 1 ? ' banda' : ' bandas')),
        h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
          filtro === 'sembanda' ? null : h('label', { class: 'crm-ordem' }, h('span', { class: 'muted small' }, 'Ordem'),
            h('select', { onchange: function (e) { C.ordemB = e.target.value; render(); } }, ORDENS.map(function (o) { return h('option', { value: o[0], selected: o[0] === (C.ordemB || 'prazo') }, o[1]); }))),
          h('button', { class: 'btn2 crm-btn', onclick: function () { exportarBandas(B); } }, ic('download', 15), 'Planilha das bandas'),
          h('button', { class: 'btn2 crm-btn', onclick: function () { exportar(C.pessoas); } }, ic('download', 15), 'Planilha das pessoas'))),
      filtro === 'sembanda'
        ? (soltas.length ? h('div', { class: 'crm-painel' }, h('div', { class: 'muted small' }, 'Criaram a conta e ainda não entraram nem criaram uma banda.'), listaPessoas(soltas))
          : h('div', { class: 'crm-vazio' }, h('div', { class: 'muted' }, 'Todo mundo já está numa banda.')))
        : B.length ? h('div', { class: 'crm-tabela crm-bandas2' },
            h('div', { class: 'crm-th' }, h('span', null, 'Banda'), h('span', null, 'Situação'), h('span', null, 'Uso'), h('span', null, 'Pessoas'), h('span', null, 'Repertório'), h('span', null, 'Espaço')),
            B.slice(0, 300).map(linhaBanda))
          : h('div', { class: 'crm-vazio' }, h('div', { class: 'semi hi' }, 'Nenhuma banda com esses filtros'),
              h('button', { class: 'btn2', onclick: function () { C.q = ''; C.sit = 'todas'; C.plat = 'todas'; C.esp = 'todas'; C.ina = 'todas'; render(); } }, 'Limpar os filtros')),
      (naPlat || ina) && filtro !== 'sembanda' ? h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, (ina ? 'Pessoas sem entrar há 2 dias ou mais' : 'Pessoas')
            + (naPlat ? (ina ? ', no ' : ' que usam no ') + (DISP.find(function (d) { return d[0] === plat; }) || [0, plat])[1] : ''),
          h('span', { class: 'crm-cont' }, String(pessoasPlat.length))),
          h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
            ina && pessoasPlat.length ? h('button', { class: 'btn2 crm-btn', onclick: function () { irComunicar(pessoasPlat); } }, ic('send', 15), 'Falar com todos') : null,
            h('button', { class: 'btn2 crm-btn', onclick: function () { exportar(pessoasPlat); } }, ic('download', 15), 'Planilha'))),
        ina ? h('div', { class: 'muted small' }, 'Quem está há 2 dias ou mais sem usar o app (inclui quem nunca usou), de qualquer banda. Quem está parado há mais tempo vem primeiro.') : null,
        pessoasPlat.length ? listaPessoas(pessoasPlat.slice(0, 200)) : h('div', { class: 'muted small' }, 'Ninguém com esses filtros.'),
        pessoasPlat.length > 200 ? h('div', { class: 'muted small' }, 'Mostrando 200 de ' + pessoasPlat.length + '. A planilha tem todas.') : null) : null,
      achadas.length && !naPlat ? h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Pessoas encontradas', h('span', { class: 'crm-cont' }, String(achadas.length)))),
        listaPessoas(achadas.slice(0, 40))) : null];
  }
  function linhaBanda(b) {
    var s = situacao(b);
    function abrir() { abrirBanda(b.id); }
    return h('div', { class: 'crm-tr crm-click', tabindex: '0', role: 'button', onclick: abrir, onkeydown: function (e) { if (e.key === 'Enter') abrir(); } },
      h('span', { class: 'crm-quem' }, h('span', { class: 'semi hi ell' }, b.nome),
        h('span', { class: 'muted small ell' }, (b.lider_nome || 'Sem líder') + (b.lider_email ? ' · ' + b.lider_email : ''))),
      h('span', { class: 'crm-col2' }, sitChip(b), h('span', { class: 'small ' + (s.k === 'teste' || s.k === 'atencao' ? 'crm-forte' : 'muted') }, s.det),
        s.ate && ms(s.ate) > Date.now() ? barraPrazo(s.ate) : null),
      h('span', { class: 'crm-col2' }, saudeChip(b.ultimo_uso), h('span', { class: 'muted small' }, haDias(b.ultimo_uso))),
      h('span', { class: 'crm-col2 tab' }, h('span', null, h('b', { class: 'hi' }, num(b.pessoas)), b.pessoas === 1 ? ' pessoa' : ' pessoas'),
        h('span', { class: 'muted small' }, num(b.ativos_7) + ' na semana')),
      h('span', { class: 'crm-col2 tab' }, h('span', null, num(b.musicas) + (b.musicas === 1 ? ' música' : ' músicas')),
        h('span', { class: 'muted small' }, b.da_biblioteca ? num(b.da_biblioteca) + ' da Biblioteca' : 'nenhuma da Biblioteca')),
      h('span', { class: 'crm-col2 tab' }, h('span', null, h('b', { class: 'hi' }, bytes(b.espaco_usado)), h('span', { class: 'muted' }, ' de ' + bytes(b.espaco_limite))),
        barraEspaco(b), h('span', { class: 'muted small' }, Math.round(espacoPct(b)) + '% usado')));
  }
  function listaPessoas(l) {
    return h('div', { class: 'crm-lista' }, l.map(function (p) {
      return h('button', { class: 'crm-item', onclick: function () { abrirFicha(p.id); } },
        h('span', { class: 'grow', style: { minWidth: 0, textAlign: 'left' } },
          h('span', { class: 'crm-nome' }, h('span', { class: 'semi hi ell' }, p.nome, p.lider ? h('span', { class: 'crm-lider', title: 'Líder', html: icon('crown', 13) }) : null), dispositivos(p)),
          h('span', { class: 'muted small ell', style: { display: 'block' } }, ((p.bandas || []).map(function (b) { return b.nome; }).join(', ') || 'Sem banda') + ' · ' + p.email)),
        h('span', { class: 'crm-col2', style: { alignItems: 'flex-end' } }, saudeChip(p.ultimo_uso), h('span', { class: 'muted tiny' }, haDias(p.ultimo_uso))));
    }));
  }
  function exportarBandas(l) {
    var cab = ['Banda', 'Líder', 'E-mail do líder', 'Situação', 'Detalhe', 'Plano', 'Pagamento', 'Vale até', 'Teste da Biblioteca até', 'Teste do LS Live até',
      'Pessoas', 'Usaram na semana', 'Último uso', 'Músicas', 'Da Biblioteca', 'Espaço usado (MB)', 'Limite (MB)', '% usado', 'Criada'];
    var linhas = l.map(function (b) {
      var s = situacao(b);
      return [b.nome, b.lider_nome, b.lider_email, s.rot || sitNome(s.k), s.det, planoNome(b.plano),
        b.cortesia ? 'Cortesia' : b.pago_por === 'apple' ? 'Apple' : b.pago_por === 'google' ? 'Google Play' : b.pago_por === 'asaas' ? 'Site (Asaas)' : '', b.pago_ate ? dataDia(b.pago_ate) : '',
        b.biblioteca_teste_ate ? dataHora(b.biblioteca_teste_ate) : '', b.ls_live_teste_ate ? dataHora(b.ls_live_teste_ate) : '',
        b.pessoas, b.ativos_7, b.ultimo_uso ? new Date(b.ultimo_uso).toLocaleString('pt-BR') : '', b.musicas, b.da_biblioteca,
        Math.round(Number(b.espaco_usado || 0) / 1048576), Math.round(Number(b.espaco_limite || 0) / 1048576), Math.round(espacoPct(b)), data(b.criada_em)];
    });
    baixarCsv('crm-bandas', cab, linhas);
  }

  // ------------------------------------------------------------------ Ficha da banda
  function abrirBanda(id) { C.fichaBanda = id; C.ficha = null; render(); }
  function bandaFichaView() {
    var b = (C.bandas || []).find(function (x) { return x.id === C.fichaBanda; });
    if (!b) return null;
    var s = situacao(b), testes = testesDe(b), lider = liderDe(b);
    var M = membrosDe(b.id).sort(function (x, y) {
      var lx = papel(x) === 'leader', ly = papel(y) === 'leader';
      return lx !== ly ? (lx ? -1 : 1) : ms(y.ultimo_uso) - ms(x.ultimo_uso);
    });
    function papel(p) { var m = (p.bandas || []).find(function (x) { return x.id === b.id; }); return m && m.papel; }
    function fechar() { C.fichaBanda = null; render(); }
    // Cortesia (0067): pessoas e espaço a mais, por cima do plano. O formulário guarda o que a pessoa digitou entre um render e outro.
    if (!C.cort || C.cort.id !== b.id) C.cort = { id: b.id, pessoas: String(b.bonus_pessoas || 0), gb: String(Math.round((b.bonus_espaco || 0) / GB * 10) / 10).replace('.', ',') };
    var cort = C.cort, temCortesia = (b.bonus_pessoas || 0) > 0 || (b.bonus_espaco || 0) > 0;
    var ls = lsLiveCortesia(b) ? 'Cortesia' + (b.ls_live_ate ? ', vale até ' + data(b.ls_live_ate) : ', sem prazo')
      : lsLiveComprado(b) ? (b.ls_live_incluso ? 'Incluso no plano ' + planoNome(b.plano) : 'Comprado' + (b.ls_live_ate ? ', vale até ' + data(b.ls_live_ate) : ', sem prazo')) : null;
    // LS Live de cortesia (0072): o formulário guarda a data digitada entre um render e outro
    if (!C.lsc || C.lsc.id !== b.id) C.lsc = { id: b.id, ate: lsLiveCortesia(b) && b.ls_live_ate ? String(b.ls_live_ate).slice(0, 10) : '' };
    var lsc = C.lsc, lsPago = !!b.ls_live_fonte && b.ls_live_fonte !== 'cortesia' && b.ls_live_fonte !== 'manual' && lsLiveComprado(b);
    async function salvarLs(ligar, btn) {
      if (ligar && lsc.ate && new Date(lsc.ate + 'T23:59:59') <= new Date()) { toast('A data precisa ser depois de hoje.'); return; }
      btn.disabled = true;
      var r = await sb.rpc('admin_ls_live_cortesia', { _org: b.id, _ligar: ligar, _ate: ligar && lsc.ate ? new Date(lsc.ate + 'T23:59:59').toISOString() : null });
      btn.disabled = false;
      if (r.error) { toast(/admin_ls_live_cortesia/.test(r.error.message) ? 'Falta rodar a migração 0072 (LS Live de cortesia) no Supabase, no SQL Editor.' : r.error.message); return; }
      var d = r.data || {};
      b.ls_live_ate = d.ls_live_ate || null; b.ls_live_fonte = d.ls_live_fonte || null;
      C.lsc = null;
      toast(ligar ? 'LS Live liberado de cortesia.' : 'LS Live de cortesia tirado.'); render();
    }
    return h('div', { class: 'crm-fundo', onclick: function (e) { if (e.target.classList.contains('crm-fundo')) fechar(); } },
      h('aside', { class: 'crm-ficha', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Banda ' + b.nome },
        h('div', { class: 'crm-ficha-top' },
          h('div', { class: 'grow', style: { minWidth: 0 } },
            h('h2', { class: 'ell' }, b.nome),
            h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, sitChip(b), h('span', { class: 'muted small' }, s.det))),
          h('button', { class: 'crm-x', 'aria-label': 'Fechar', html: icon('x', 20), onclick: fechar })),
        h('div', { class: 'crm-ficha-corpo' },
          h('div', { class: 'crm-contato' },
            lider ? h('button', { class: 'btn crm-btn', onclick: function () { irComunicar([lider]); } }, ic('send', 15), 'Falar com o líder') : null,
            M.length ? h('button', { class: 'btn2 crm-btn', onclick: function () { irComunicar(M); } }, ic('send', 15), 'Falar com a banda toda') : null,
            M.length ? h('button', { class: 'btn2 crm-btn', onclick: function () { copiarEmails(M); } }, ic('copy', 15), 'Copiar e-mails') : null),
          h('section', null, h('h3', null, 'Testes grátis'),
            testes.length ? h('div', { class: 'crm-testes' }, testes.map(function (t) {
              return h('div', { class: 'crm-teste' },
                h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } },
                  h('span', { class: 'semi hi' }, t.nome), h('span', { class: 'small ' + (t.ativo ? 'crm-forte' : 'muted') }, prazo(t.ate))),
                t.ativo ? barraPrazo(t.ate) : null,
                h('span', { class: 'muted tiny' }, (t.ativo ? 'Termina ' : 'Terminou ') + dataHora(t.ate)));
            })) : h('div', { class: 'muted small' }, pago(b) ? 'Sem teste em andamento. O plano pago já inclui a Biblioteca.' : 'Esta banda não tem teste grátis.'),
            ls ? h('div', { class: 'small', style: { marginTop: '10px' } }, h('span', { class: 'semi hi' }, 'LS Live: '), ls) : null),
          h('dl', { class: 'crm-dados' },
            dado('Plano', planoNome(b.plano)),
            dado('Pagamento', b.cortesia ? 'Cortesia (liberado no painel, sem cobrança)' : b.pago_por === 'apple' ? 'Assinatura pela Apple (iPhone)' : b.pago_por === 'google' ? 'Assinatura pela Google Play (Android)'
              : b.pago_por === 'asaas' ? 'Assinatura pelo site' : 'Nenhum'),
            pago(b) && !b.cortesia ? dado('Situação', PAGTO[b.situacao_pagamento] || b.situacao_pagamento || '—') : null,
            b.pago_ate ? dado('Vale até', dataDia(b.pago_ate)) : null,
            dado('Criada', data(b.criada_em) + ' (' + haDias(b.criada_em) + ')'),
            dado('Líder', (b.lider_nome || '—') + (b.lider_email ? '\n' + b.lider_email : '')),
            dado('Espaço', bytes(b.espaco_usado) + ' de ' + bytes(b.espaco_limite) + (b.bonus_espaco > 0 ? '\n(inclui ' + bytes(b.bonus_espaco) + ' de cortesia)' : '')),
            dado('Pessoas', num(b.pessoas) + (b.limite_pessoas == null ? (b.bonus_pessoas === undefined ? '' : ' · sem limite') : ' de ' + num(b.limite_pessoas)) + (b.bonus_pessoas > 0 ? '\n(inclui ' + num(b.bonus_pessoas) + ' de cortesia)' : ''))),
          h('section', { class: 'crm-acomp' }, h('h3', null, 'Cortesia'),
            h('div', { class: 'muted small crm-largo' }, temCortesia
              ? 'Esta banda tem ' + [b.bonus_pessoas > 0 ? num(b.bonus_pessoas) + (b.bonus_pessoas === 1 ? ' pessoa' : ' pessoas') + ' a mais' : null,
                  b.bonus_espaco > 0 ? bytes(b.bonus_espaco) + ' a mais' : null].filter(Boolean).join(' e ') + ', por cima do plano. Continua se o plano mudar ou vencer.'
              : 'Libere pessoas ou espaço a mais, sem cobrança. Vale por cima de qualquer plano e continua se o plano mudar ou vencer, até você tirar.'),
            h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Pessoas a mais'),
              h('input', { class: 'crm-in', type: 'number', min: 0, max: 1000, step: 1, inputmode: 'numeric', value: cort.pessoas, oninput: function (e) { cort.pessoas = e.target.value; } })),
            h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Espaço a mais (GB)'),
              h('input', { class: 'crm-in', type: 'text', inputmode: 'decimal', value: cort.gb, oninput: function (e) { cort.gb = e.target.value; } })),
            b.limite_pessoas == null && b.bonus_pessoas !== undefined ? h('div', { class: 'muted tiny crm-largo' }, 'O plano ' + planoNome(b.plano) + ' não tem limite de pessoas: as pessoas a mais só contam se a banda mudar de plano.') : null,
            h('button', { class: 'btn crm-btn', onclick: async function (e) {
              var pessoas = parseInt(cort.pessoas, 10), gbs = parseFloat(String(cort.gb).replace(',', '.'));
              if (isNaN(pessoas) || pessoas < 0 || pessoas > 1000) { toast('Pessoas a mais: um número de 0 a 1000.'); return; }
              if (isNaN(gbs) || gbs < 0 || gbs > 10240) { toast('Espaço a mais: um número de 0 a 10240 GB.'); return; }
              e.target.disabled = true;
              var r = await sb.rpc('admin_cortesia', { _org: b.id, _pessoas: pessoas, _gb: gbs });
              e.target.disabled = false;
              if (r.error) { toast(/admin_cortesia/.test(r.error.message) ? 'Falta rodar a migração 0067 (cortesia) no Supabase, no SQL Editor.' : r.error.message); return; }
              var d = r.data || {};
              b.bonus_pessoas = d.bonus_pessoas; b.bonus_espaco = d.bonus_espaco; b.espaco_limite = d.espaco_limite; b.limite_pessoas = d.limite_pessoas;
              C.cort = null;
              toast(pessoas || gbs ? 'Cortesia salva.' : 'Cortesia tirada. A banda volta ao limite do plano.'); render();
            } }, 'Salvar a cortesia'),
            h('div', { class: 'crm-largo', style: { borderTop: '1px solid var(--line)', marginTop: '6px', paddingTop: '12px' } },
              h('div', { class: 'semi hi' }, 'LS Live de cortesia'),
              h('div', { class: 'muted small' }, lsPago ? 'Esta banda já paga o LS Live. A cortesia não muda o que é pago.'
                : lsLiveCortesia(b) ? 'Liberado' + (b.ls_live_ate ? ' até ' + data(b.ls_live_ate) : ', sem prazo') + '. Vale em qualquer plano, até no Grátis.'
                : 'Libere o LS Live (REAPER) sem cobrança. Vale em qualquer plano, até no Grátis. Sem data = sem prazo.')),
            lsPago ? null : h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Até (opcional)'),
              h('input', { class: 'crm-in', type: 'date', value: lsc.ate, oninput: function (e) { lsc.ate = e.target.value; } })),
            lsPago ? null : h('button', { class: 'btn crm-btn', onclick: function (e) { salvarLs(true, e.target); } }, lsLiveCortesia(b) ? 'Salvar o LS Live' : 'Liberar o LS Live'),
            !lsPago && lsLiveCortesia(b) ? h('button', { class: 'btn2 crm-btn', onclick: function (e) { salvarLs(false, e.target); } }, 'Tirar o LS Live') : null),
          h('div', { class: 'crm-mini' },
            mini('Pessoas', b.pessoas), mini('Usaram na semana', b.ativos_7), mini('Usaram no mês', b.ativos_30),
            mini('Músicas', b.musicas), mini('Da Biblioteca', b.da_biblioteca), mini('Com multitrack', b.com_multitrack),
            mini('Escalas no mês', b.escalas_30), mini('Escalas futuras', b.escalas_futuras), mini('Gravações no mês', b.gravacoes_30)),
          h('section', null, h('h3', null, 'Pessoas (' + M.length + ')'),
            M.length ? listaPessoas(M) : h('div', { class: 'muted small' }, 'Ninguém nesta banda.')))));
    function dado(k, v) { return [h('dt', null, k), h('dd', { style: { whiteSpace: 'pre-line' } }, v)]; }
    function mini(k, v) { return h('div', null, h('b', { class: 'hi tab' }, num(v)), h('span', { class: 'muted tiny' }, k)); }
  }
  // Onde a pessoa usa: de onde abriu o app (app_ping, 0051) + onde a notificação está ligada (push_tokens).
  // O iPhone da loja (até a 1.0.5) não avisa quando abre: ali só aparece se a notificação estiver ligada.
  var DISP = [['site', 'Web', 'globe'], ['android', 'Android', 'phone'], ['ios', 'iPhone', 'phone']];
  function dispositivos(p) {
    var tem = {};
    (p.plataformas || []).concat(p.celulares || []).forEach(function (x) { tem[x] = true; });
    var l = DISP.filter(function (d) { return tem[d[0]]; });
    if (!l.length) return h('span', { class: 'crm-disps' }, h('span', { class: 'crm-disp vazio', title: 'Ainda não sabemos de onde esta pessoa usa' }, '?'));
    return h('span', { class: 'crm-disps' }, l.map(function (d) { return h('span', { class: 'crm-disp d-' + d[0], title: 'Usa no ' + d[1] }, ic(d[2], 11), d[1]); }));
  }

  function copiarEmails(l) {
    var t = l.map(function (p) { return p.email; }).filter(Boolean).join(', ');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(l.length + ' e-mails copiados.'); }, function () { window.prompt('Copie os e-mails:', t); });
  }
  function exportar(l) {
    var cab = ['Nome', 'E-mail', 'Bandas', 'Plano', 'Líder', 'Saúde', 'Último uso', 'Conta criada', 'Dias de uso (30)', 'Aberturas (30)', 'Escalas (30)', 'Confirmou (30)',
      'Sem resposta', 'Ensaiei (30)', 'Gravações (30)', 'Gravações', 'Mensagens (30)', 'Músicas criadas', 'Usa no', 'Celular', 'Etapa', 'Etiquetas', 'Próximo contato', 'Anotações'];
    var linhas = l.map(function (p) {
      return [p.nome, p.email, (p.bandas || []).map(function (b) { return b.nome; }).join(' / '), planoNome(p.plano), p.lider ? 'sim' : 'não',
        (SAUDE.find(function (s) { return s[0] === saudeDe(p.ultimo_uso); }) || [])[1], p.ultimo_uso ? new Date(p.ultimo_uso).toLocaleString('pt-BR') : '',
        data(p.criado_em), p.dias_ativos_30, p.aberturas_30, p.escalas_30, p.confirmou_30, p.sem_resposta, p.ensaiei_30, p.gravacoes_30, p.gravacoes, p.mensagens_30,
        p.musicas_criadas, DISP.filter(function (d) { return (p.plataformas || []).concat(p.celulares || []).indexOf(d[0]) >= 0; }).map(function (d) { return d[1]; }).join(' / '), (p.celulares || []).join(' / '), etapaNome(p.etapa || 'novo'), (p.etiquetas || []).join(' / '), p.proximo_contato || '', p.notas];
    });
    baixarCsv('crm-pessoas', cab, linhas);
  }
  function baixarCsv(nome, cab, linhas) {
    var csv = '﻿' + [cab].concat(linhas).map(function (r) { return r.map(function (c) { c = c === null || c === undefined ? '' : String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\n');
    var a = h('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: nome + '-' + new Date().toISOString().slice(0, 10) + '.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ------------------------------------------------------------------ Ficha de uma pessoa
  async function abrirFicha(id) {
    C.ficha = { id: id, det: null, nota: { tipo: 'whatsapp', texto: '' } };
    render();
    var r = await sb.rpc('admin_crm_pessoa', { _id: id });
    if (!C.ficha || C.ficha.id !== id) return;
    C.ficha.det = r.error ? { erro: r.error.message } : r.data;
    render();
  }
  function fichaView() {
    var F = C.ficha, p = C.pessoas.find(function (x) { return x.id === F.id; });
    if (!p) return null;
    var ed = F.ed || (F.ed = { etapa: p.etapa || 'novo', etiquetas: (p.etiquetas || []).join(', '), proximo: p.proximo_contato || '' });
    function fechar() { C.ficha = null; render(); }
    var det = F.det;
    var mapa = null;
    if (det && det.dias) {
      var porDia = {}; det.dias.forEach(function (d) { porDia[d.dia] = (porDia[d.dia] || 0) + d.aberturas; });
      var cels = [];
      for (var i = 89; i >= 0; i--) {
        var dt = new Date(Date.now() - i * DIA), k = dt.toISOString().slice(0, 10), n = porDia[k] || 0;
        cels.push(h('i', { class: n ? (n > 3 ? 'n3' : n > 1 ? 'n2' : 'n1') : '', title: dt.toLocaleDateString('pt-BR') + (n ? ': abriu ' + n + 'x' : ': não abriu') }));
      }
      mapa = h('div', { class: 'crm-mapa', role: 'img', 'aria-label': 'Dias em que abriu o app nos últimos 90 dias' }, cels);
    }
    return h('div', { class: 'crm-fundo', onclick: function (e) { if (e.target.classList.contains('crm-fundo')) fechar(); } },
      h('aside', { class: 'crm-ficha', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ficha de ' + p.nome },
        h('div', { class: 'crm-ficha-top' },
          h('div', { class: 'grow', style: { minWidth: 0 } },
            h('h2', { class: 'ell' }, p.nome, p.lider ? h('span', { class: 'crm-lider', title: 'Líder', html: icon('crown', 15) }) : null),
            h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, saudeChip(p.ultimo_uso), h('span', { class: 'muted small' }, 'último uso ' + haDias(p.ultimo_uso)))),
          h('button', { class: 'crm-x', 'aria-label': 'Fechar', html: icon('x', 20), onclick: fechar })),
        h('div', { class: 'crm-ficha-corpo' },
          h('div', { class: 'crm-contato' },
            h('button', { class: 'btn crm-btn', onclick: function () { abrirConversa(p.id); } }, ic('chat', 15), 'Conversa'),
            h('button', { class: 'btn2 crm-btn', onclick: function () { irComunicar([p], { app: true, push: true, email: false }); } }, ic('send', 15), 'Recado no app'),
            h('button', { class: 'btn2 crm-btn', disabled: !!C.semEmail[p.id], title: C.semEmail[p.id] ? 'Esta pessoa não quer receber e-mails' : null, onclick: function () { irComunicar([p], { app: false, push: false, email: true }); } }, ic('mail', 15), 'E-mail'),
            h('button', { class: 'btn2 crm-btn', title: 'Copiar o e-mail', onclick: function () { copiarEmails([p]); } }, ic('copy', 15), p.email)),
          h('label', { class: 'row small', style: { gap: '8px' } },
            h('input', { type: 'checkbox', checked: !!C.semEmail[p.id], onchange: async function (e) {
              var on = e.target.checked;
              var r = await sb.rpc('admin_crm_sem_email', { _user: p.id, _sem: on });
              if (r.error) { e.target.checked = !on; toast(/admin_crm_/.test(r.error.message) ? 'Rode a migração 0052 no Supabase.' : r.error.message); return; }
              if (on) C.semEmail[p.id] = true; else delete C.semEmail[p.id];
              toast(on ? 'Anotado: não recebe mais e-mails do CRM.' : 'Voltou a receber e-mails do CRM.'); render();
            } }), 'Não quer receber e-mails (pediu para sair)'),
          h('dl', { class: 'crm-dados' },
            dado('Conta criada', data(p.criado_em) + ' (' + haDias(p.criado_em) + ')'),
            dado('Último login', p.ultimo_login ? dataHora(p.ultimo_login) : '—'),
            dado('Funções', [].concat.apply([], (p.bandas || []).map(function (b) { return b.funcoes || []; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') || '—'),
            dado('Onde usa', ((p.plataformas || []).map(function (x) { return x === 'ios' ? 'iPhone' : x === 'android' ? 'Android' : 'Site'; }).join(', ') || '—') + (p.versao ? ' · versão ' + p.versao : '')),
            dado('Notificação', (p.celulares || []).length ? 'Ligada (' + p.celulares.map(function (c) { return c === 'ios' ? 'iPhone' : 'Android'; }).join(', ') + ')' : 'Não ligada')),
          h('section', null, h('h3', null, (p.bandas || []).length === 1 ? 'Banda' : 'Bandas'),
            (p.bandas || []).length ? h('div', { class: 'crm-lista' }, p.bandas.map(function (pb) {
              var b = (C.bandas || []).find(function (x) { return x.id === pb.id; });
              return h('button', { class: 'crm-item', onclick: function () { if (b) abrirBanda(b.id); } },
                h('span', { class: 'grow', style: { minWidth: 0, textAlign: 'left' } },
                  h('span', { class: 'semi hi ell', style: { display: 'block' } }, pb.nome + (pb.papel === 'leader' ? ' · líder' : '')),
                  h('span', { class: 'muted small', style: { display: 'block' } }, b ? situacao(b).det : planoNome(pb.plano))),
                b ? sitChip(b) : null);
            })) : h('div', { class: 'muted small' }, 'Ainda não entrou nem criou uma banda.')),
          h('div', { class: 'crm-mini' },
            mini('Dias de uso no mês', p.dias_ativos_30), mini('Aberturas no mês', p.aberturas_30), mini('Escalas no mês', p.escalas_30),
            mini('Confirmou', p.confirmou_30), mini('Sem resposta', p.sem_resposta), mini('Ensaiei', p.ensaiei_30),
            mini('Gravações no mês', p.gravacoes_30), mini('Mensagens no mês', p.mensagens_30), mini('Músicas criadas', p.musicas_criadas)),
          h('section', null, h('h3', null, 'Aberturas nos últimos 90 dias'), mapa || h('div', { class: 'muted small' }, det ? 'Sem registro ainda.' : 'Carregando…')),
          h('section', { class: 'crm-acomp' }, h('h3', null, 'Acompanhamento'),
            h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Etapa'),
              h('select', { onchange: function (e) { ed.etapa = e.target.value; } }, ETAPAS.map(function (x) { return h('option', { value: x[0], selected: x[0] === ed.etapa }, x[1]); }))),
            h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Próximo contato'),
              h('input', { class: 'crm-in', type: 'date', value: ed.proximo, onchange: function (e) { ed.proximo = e.target.value; } })),
            h('label', { class: 'crm-sel crm-largo' }, h('span', { class: 'muted small' }, 'Etiquetas (separe com vírgula)'),
              h('input', { class: 'crm-in', value: ed.etiquetas, placeholder: 'ex.: pastor, indicou outra banda, quer o plano Igreja', oninput: function (e) { ed.etiquetas = e.target.value; } })),
            h('button', { class: 'btn crm-btn', onclick: async function (e) {
              e.target.disabled = true;
              var r = await sb.rpc('admin_crm_salvar', { _user: p.id, _etapa: ed.etapa, _etiquetas: ed.etiquetas.split(',').map(function (t) { return t.trim(); }).filter(Boolean), _proximo: ed.proximo || null });
              e.target.disabled = false;
              if (r.error) { toast(r.error.message); return; }
              p.etapa = ed.etapa; p.proximo_contato = ed.proximo || null; p.etiquetas = ed.etiquetas.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
              toast('Acompanhamento salvo.'); render();
            } }, 'Salvar')),
          h('section', null, h('h3', null, 'Anotações'),
            h('div', { class: 'crm-nova' },
              h('select', { 'aria-label': 'Tipo', onchange: function (e) { F.nota.tipo = e.target.value; } }, TIPOS.filter(function (t) { return t[0] !== 'mensagem'; }).map(function (t) { return h('option', { value: t[0], selected: t[0] === F.nota.tipo }, t[1]); })),
              h('textarea', { class: 'crm-in', rows: 2, maxlength: 2000, placeholder: 'O que conversaram, o que ficou combinado…', oninput: function (e) { F.nota.texto = e.target.value; } }),
              h('button', { class: 'btn2 crm-btn', onclick: async function () {
                if (!F.nota.texto.trim()) return;
                var r = await sb.rpc('admin_crm_nota', { _user: p.id, _tipo: F.nota.tipo, _texto: F.nota.texto });
                if (r.error) { toast(r.error.message); return; }
                F.nota.texto = ''; p.notas = (p.notas || 0) + 1; abrirFicha(p.id);
              } }, 'Anotar')),
            det && det.notas ? (det.notas.length ? h('ol', { class: 'crm-linha' }, det.notas.map(function (n) {
              return h('li', null, h('span', { class: 'crm-tipo t-' + n.tipo }, tipoNome(n.tipo)),
                h('div', { class: 'grow' }, h('div', { style: { whiteSpace: 'pre-wrap' } }, n.texto), h('div', { class: 'muted tiny' }, dataHora(n.quando) + ' · ' + n.autor)),
                h('button', { class: 'crm-x', 'aria-label': 'Apagar anotação', html: icon('x', 14), onclick: async function () {
                  if (!confirm('Apagar esta anotação?')) return;
                  await sb.rpc('admin_crm_nota_apagar', { _id: n.id }); p.notas = Math.max(0, (p.notas || 1) - 1); abrirFicha(p.id);
                } }));
            })) : h('div', { class: 'muted small' }, 'Nenhuma anotação ainda.')) : null),
          h('section', null, h('h3', null, 'O que a pessoa fez'),
            !det ? h('div', { class: 'muted small' }, 'Carregando…') : det.erro ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, det.erro)
              : h('ol', { class: 'crm-linha' }, (det.eventos || []).slice(0, 80).map(function (e) {
                return h('li', null, h('span', { class: 'crm-tipo t-' + e.tipo }, { conta: 'Conta', banda: 'Banda', escala: 'Escala', ensaio: 'Ensaio', gravacao: 'Gravação', mensagem: 'Conversa', musica: 'Música' }[e.tipo] || e.tipo),
                  h('div', { class: 'grow' }, h('div', null, e.texto), h('div', { class: 'muted tiny' }, dataHora(e.quando))));
              }))))));
    function dado(k, v) { return [h('dt', null, k), h('dd', { style: { whiteSpace: 'pre-line' } }, v)]; }
    function mini(k, v) { return h('div', null, h('b', { class: 'hi tab' }, num(v)), h('span', { class: 'muted tiny' }, k)); }
  }

  // ------------------------------------------------------------------ Hoje: só o que pede ação
  function listasHoje() {
    var hoje = new Date().toISOString().slice(0, 10), em7 = new Date(Date.now() + 7 * DIA).toISOString().slice(0, 10);
    var P = C.pessoas, B = bandasReais(), agora = Date.now();
    function sit(k) { return B.filter(function (b) { return situacao(b).k === k; }); }
    function det(b) { return situacao(b).det; }
    return [
      { id: 'acabando', banda: true, tit: 'Teste grátis acabando', desc: 'Acaba em até 2 dias. É a melhor hora para falar com o líder sobre assinar.',
        itens: sit('teste').filter(function (b) { return ms(situacao(b).ate) - agora <= 2 * DIA; }).sort(ordemBandas('prazo')), extra: det },
      { id: 'acabou', banda: true, tit: 'Teste acabou e não assinou', desc: 'O teste terminou nos últimos 7 dias e a banda voltou ao Grátis.',
        itens: sit('acabou').filter(function (b) { return agora - ms(situacao(b).fim) <= 7 * DIA; }).sort(ordemBandas('prazo')), extra: det },
      { id: 'atencao', banda: true, tit: 'Pagamento com problema', desc: 'Atrasou ou cancelou. O plano ainda vale até a data mostrada.',
        itens: sit('atencao'), extra: function (b) { return situacao(b).rot; } },
      { id: 'pagas', banda: true, tit: 'Pagam e não usaram na semana', desc: 'Bandas pagas (ou de cortesia) em que ninguém usou nos últimos 7 dias.',
        itens: B.filter(function (b) { var k = situacao(b).k; return (k === 'pagando' || k === 'cortesia') && (dias(b.ultimo_uso) === null || dias(b.ultimo_uso) > 7); }),
        extra: function (b) { return 'último uso ' + haDias(b.ultimo_uso); } },
      { id: 'contato', tit: 'Contatos marcados', desc: 'Próximo contato para hoje ou nos próximos 7 dias.',
        itens: P.filter(function (p) { return p.proximo_contato && p.proximo_contato <= em7; }).sort(function (a, b) { return a.proximo_contato < b.proximo_contato ? -1 : 1; }),
        extra: function (p) { return p.proximo_contato <= hoje ? 'para hoje' : 'em ' + dataDia(p.proximo_contato); } },
      { id: 'lideres', tit: 'Líderes parados', desc: 'Não usam há mais de 14 dias: a banda inteira depende deles.',
        itens: P.filter(function (p) { return p.lider && (dias(p.ultimo_uso) === null || dias(p.ultimo_uso) > 14); }),
        extra: function (p) { return 'parado ' + haDias(p.ultimo_uso); } },
      { id: 'sembanda', tit: 'Contas novas sem banda', desc: 'Criaram a conta há mais de 1 dia e ainda não entraram nem criaram uma banda.',
        itens: P.filter(function (p) { return !(p.bandas || []).length && dias(p.criado_em) >= 1 && dias(p.criado_em) <= 60; }),
        extra: function (p) { return 'conta ' + haDias(p.criado_em); } },
      { id: 'esfriando', tit: 'Começando a esfriar', desc: 'Usavam e pararam entre 8 e 21 dias atrás: o melhor momento para um recado.',
        itens: P.filter(function (p) { return saudeDe(p.ultimo_uso) === 'esfriando' && (p.bandas || []).length; }),
        extra: function (p) { return 'último uso ' + haDias(p.ultimo_uso); } },
      { id: 'resposta', tit: 'Escala sem resposta', desc: 'Estão em escalas futuras e ainda não confirmaram.',
        itens: P.filter(function (p) { return p.sem_resposta > 0; }).sort(function (a, b) { return b.sem_resposta - a.sem_resposta; }),
        extra: function (p) { return p.sem_resposta + (p.sem_resposta === 1 ? ' escala' : ' escalas'); } },
      { id: 'celular', tit: 'Sem notificação no celular', desc: 'Usam o app mas não recebem avisos: não ficam sabendo de escala nem de conversa.',
        itens: P.filter(function (p) { return !(p.celulares || []).length && saudeDe(p.ultimo_uso) === 'ativa'; }),
        extra: function () { return 'ativa, sem aviso'; } }];
  }
  /** O número da aba Hoje: testes acabando, pagamento com problema e contatos para hoje. */
  function urgentes() {
    var hoje = new Date().toISOString().slice(0, 10);
    return listasHoje().reduce(function (a, L) {
      if (L.id === 'acabando' || L.id === 'atencao') return a + L.itens.length;
      if (L.id === 'contato') return a + L.itens.filter(function (p) { return p.proximo_contato <= hoje; }).length;
      return a;
    }, 0);
  }
  function receitaMes(l) {
    return l.reduce(function (a, b) {
      var p = Planos && Planos.achar ? Planos.achar(b.plano) : null, v = p && p.mensal ? p.mensal : 0;
      if (b.ls_live_fonte === 'asaas' && !b.ls_live_incluso && lsLiveComprado(b)) v += 19.9;
      return a + v;
    }, 0);
  }
  function reais(v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function hojeView() {
    var B = bandasReais(), ls = listasHoje();
    function sit(k) { return B.filter(function (b) { return situacao(b).k === k; }); }
    var teste = sit('teste'), pagando = sit('pagando'), cortesia = sit('cortesia');
    var pessoasTeste = teste.reduce(function (a, b) { return a + (b.pessoas || 0); }, 0);
    var acabando = ls[0].itens.length;
    function kpi(k, v, sub, alvo) {
      return h('button', { class: 'crm-kpi crm-click', onclick: function () { C.sit = alvo; C.q = ''; irAba('bandas'); } },
        h('span', { class: 'k' }, k), h('span', { class: 'v' }, v), h('span', { class: 'muted small' }, sub));
    }
    var grupo = function (tit, L) {
      L = L.filter(function (x) { return x.itens.length; }).concat(L.filter(function (x) { return !x.itens.length; }));
      return [h('h2', { class: 'crm-grupo' }, tit), L.map(listaHojeView)];
    };
    return [
      h('section', { class: 'crm-kpis crm-kpis4' },
        kpi('Bandas em teste', num(teste.length), num(pessoasTeste) + (pessoasTeste === 1 ? ' pessoa usando' : ' pessoas usando'), 'teste'),
        kpi('Teste acaba em até 2 dias', num(acabando), acabando ? 'fale com os líderes' : 'nenhum agora', 'teste'),
        kpi('Bandas pagando', num(pagando.length), '≈ ' + reais(receitaMes(pagando)) + ' por mês', 'pagando'),
        kpi('Cortesia', num(cortesia.length), 'plano liberado sem cobrança', 'cortesia')),
      grupo('Bandas', ls.filter(function (L) { return L.banda; })),
      grupo('Pessoas', ls.filter(function (L) { return !L.banda; }))];
  }
  function listaHojeView(L) {
    var lideres = L.banda ? L.itens.map(liderDe).filter(Boolean) : null;
    return h('section', { class: 'crm-painel' },
      h('div', { class: 'crm-tit' }, h('h2', null, L.tit, h('span', { class: 'crm-cont' }, String(L.itens.length))),
        L.itens.length ? h('button', { class: 'btn2 crm-btn', onclick: function () { irComunicar(L.banda ? lideres : L.itens); } }, ic('send', 15),
          L.banda ? 'Falar com os líderes' : 'Falar com todos') : null),
      h('div', { class: 'muted small' }, L.desc),
      L.itens.length ? h('div', { class: 'crm-lista' }, L.itens.slice(0, 40).map(function (x) {
        return h('button', { class: 'crm-item', onclick: function () { if (L.banda) abrirBanda(x.id); else abrirFicha(x.id); } },
          h('span', { class: 'grow', style: { minWidth: 0, textAlign: 'left' } },
            h('span', { class: 'semi hi ell', style: { display: 'block' } }, x.nome),
            h('span', { class: 'muted small ell', style: { display: 'block' } }, L.banda
              ? (x.lider_nome || 'Sem líder') + ' · ' + num(x.pessoas) + (x.pessoas === 1 ? ' pessoa' : ' pessoas') + ' · usou ' + haDias(x.ultimo_uso)
              : ((x.bandas || []).map(function (b) { return b.nome; }).join(', ') || x.email)),
            h('span', { class: 'small crm-extra-sm' }, L.extra(x))),
          h('span', { class: 'small crm-extra' }, L.extra(x)));
      }), L.itens.length > 40 ? h('div', { class: 'muted small' }, 'e mais ' + (L.itens.length - 40)) : null)
        : h('div', { class: 'crm-ok small' }, 'Ninguém aqui agora.'));
  }

  // ------------------------------------------------------------------ Funil: quadro pela situação (sozinho, pelos dados)
  var COLUNAS = [['teste', 'Em teste', 'O que acaba antes vem primeiro'], ['gratis', 'Grátis', 'O teste acabou ou nunca testou'],
    ['pagando', 'Pagando', 'Assinatura pelo site ou pela Apple'], ['cortesia', 'Cortesia', 'Plano liberado no painel, sem cobrança'],
    ['atencao', 'Atenção', 'Pagamento atrasado ou cancelado']];
  function funilView() {
    var B = bandasReais();
    var testaram = B.filter(function (b) { return b.biblioteca_teste_ate || b.ls_live_teste_ate; });
    var assinaram = testaram.filter(function (b) { var k = situacao(b).k; return k === 'pagando' || k === 'atencao'; });
    var acabaram = testaram.filter(function (b) { return situacao(b).k !== 'teste'; });
    return [
      h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Do teste ao pagamento'), h('span', { class: 'muted small' }, 'bandas que já tiveram algum teste grátis')),
        h('div', { class: 'crm-funil' }, [['Tiveram teste', testaram.length, testaram.length], ['O teste já acabou', acabaram.length, testaram.length],
          ['Assinaram', assinaram.length, acabaram.length]].map(function (p, i) {
          return h('div', { class: 'crm-passo' },
            h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, h('span', null, p[0]),
              h('span', { class: 'tab' }, h('b', { class: 'hi' }, num(p[1])), i ? h('span', { class: 'muted' }, ' · ' + pct(p[1], p[2]) + '% ' + (i === 2 ? 'de quem terminou o teste' : 'de quem teve teste')) : null)),
            h('div', { class: 'crm-trilho' }, h('i', { style: { width: Math.max(p[1] ? 1.5 : 0, pct(p[1], testaram.length)) + '%' } })));
        }))),
      h('div', { class: 'crm-board' }, COLUNAS.map(function (c) {
        var l = B.filter(function (b) { var k = situacao(b).k; return c[0] === 'gratis' ? k === 'gratis' || k === 'acabou' : k === c[0]; }).sort(ordemBandas('prazo'));
        return h('section', { class: 'crm-coluna', 'aria-label': c[1] },
          h('div', { class: 'crm-coluna-top' }, h('span', { class: 'crm-sit k-' + c[0] }, c[1]), h('span', { class: 'crm-cont' }, String(l.length))),
          h('div', { class: 'muted tiny' }, c[2]),
          l.slice(0, 25).map(cartaoBanda),
          l.length > 25 ? h('button', { class: 'crm-link', onclick: function () { C.sit = c[0] === 'gratis' ? 'todas' : c[0]; C.q = ''; irAba('bandas'); } }, 'Ver todas as ' + l.length) : null,
          !l.length ? h('div', { class: 'muted small crm-coluna-vazia' }, 'Nenhuma banda.') : null);
      }))];
  }
  function cartaoBanda(b) {
    var s = situacao(b);
    return h('button', { class: 'crm-card', onclick: function () { abrirBanda(b.id); } },
      h('span', { class: 'semi hi ell' }, b.nome),
      h('span', { class: 'small ' + (s.k === 'teste' || s.k === 'atencao' ? 'crm-forte' : 'muted') }, s.rot && s.k === 'atencao' ? s.rot + ' · ' + s.det : s.det),
      s.ate && ms(s.ate) > Date.now() ? barraPrazo(s.ate) : null,
      h('span', { class: 'row muted tiny', style: { gap: '6px', flexWrap: 'wrap' } }, saudeChip(b.ultimo_uso),
        num(b.pessoas) + (b.pessoas === 1 ? ' pessoa' : ' pessoas') + (b.lider_nome ? ' · ' + b.lider_nome : '')));
  }

  // ------------------------------------------------------------------ Números: visão geral + pop-up do plano Banda
  // Espaço por banda: o total e o ranking de quem mais usa (toque abre a banda).
  function espacoView() {
    var B = bandasReais().slice().sort(ordemBandas('espaco'));
    var total = B.reduce(function (a, b) { return a + Number(b.espaco_usado || 0); }, 0);
    var cheias = B.filter(function (b) { return espacoPct(b) >= 90; }).length, quase = B.filter(function (b) { var p = espacoPct(b); return p >= 75 && p < 90; }).length;
    var lista = C.espacoTodas ? B : B.slice(0, 15);
    function kpi(k, v, sub) { return h('div', { class: 'crm-kpi' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), h('div', { class: 'muted small' }, sub)); }
    return [
      h('div', { class: 'crm-tit crm-sep' }, h('h2', null, 'Espaço por banda'), h('span', { class: 'muted small' }, 'multitracks e gravações de cada banda, de quem mais usa para quem menos usa')),
      h('section', { class: 'crm-kpis' },
        kpi('Espaço usado no total', bytes(total), num(B.length) + ' bandas'),
        kpi('Quase cheias', num(quase), 'entre 75% e 90% do limite'),
        kpi('Cheias', num(cheias), '90% do limite ou mais')),
      h('div', { class: 'crm-tabela crm-espaco' },
        h('div', { class: 'crm-th' }, h('span', null, 'Banda'), h('span', null, 'Plano'), h('span', null, 'Usado'), h('span', null, 'do limite')),
        lista.map(function (b) {
          function abrir() { abrirBanda(b.id); }
          return h('div', { class: 'crm-tr crm-click', tabindex: '0', role: 'button', onclick: abrir, onkeydown: function (e) { if (e.key === 'Enter') abrir(); } },
            h('span', { class: 'crm-quem' }, h('span', { class: 'semi hi ell' }, b.nome), h('span', { class: 'muted small ell' }, b.lider_nome || 'Sem líder')),
            h('span', { class: 'muted' }, planoNome(b.plano)),
            h('span', { class: 'tab' }, h('b', { class: 'hi' }, bytes(b.espaco_usado)), h('span', { class: 'muted' }, ' de ' + bytes(b.espaco_limite))),
            h('span', { class: 'crm-col2' }, barraEspaco(b), h('span', { class: 'muted small' }, Math.round(espacoPct(b)) + '%')));
        })),
      B.length > 15 ? h('button', { class: 'crm-link', onclick: function () { C.espacoTodas = !C.espacoTodas; render(); } },
        C.espacoTodas ? 'Mostrar só as 15 que mais usam' : 'Ver todas as ' + B.length + ' bandas') : null];
  }

  function numerosView() {
    return [visaoGeral(), espacoView(),
      h('div', { class: 'crm-tit crm-sep' }, h('h2', null, 'Pop-up do plano Banda'), h('span', { class: 'muted small' }, 'líderes que viram o convite para assinar')),
      popupView()];
  }

  // ------------------------------------------------------------------ Cupons (0069): desconto na assinatura pelo site
  // O cupom vale só para quem assina pelo site (Asaas). A função `assinar` cria a assinatura com o valor menor e a função
  // `asaas` volta ao preço cheio quando acabam os pagamentos com desconto. Se o Asaas não aceitar, o uso fica marcado
  // aqui ("Ajustar à mão") até alguém mudar o valor no painel do Asaas e tocar em "Já ajustei".
  var CUP_PLANOS = [['banda', 'Banda'], ['ministerio', 'Ministério'], ['igreja', 'Igreja']];
  var CUP_CICLOS = [['mensal', 'Mensal'], ['anual', 'Anual']];
  var SITE = 'https://louvorstudio.app.br';
  async function carregarCupons() {
    var r = await sb.rpc('admin_cupons');
    C.cupErro = r.error ? (/admin_cupons/.test(r.error.message) ? 'Falta rodar a migração 0069 (cupons) no Supabase, no SQL Editor.' : r.error.message) : null;
    C.cupons = r.error ? [] : (r.data || []);
  }
  function cupTexto(c) {
    return Planos && Planos.textoCupom ? Planos.textoCupom(c) : (c.tipo === 'pct' ? c.valor + '%' : 'R$ ' + c.valor);
  }
  function cupVencido(c) { return c.valido_ate && ms(c.valido_ate) < Date.now(); }
  function cupLink(c) { return SITE + '/planos/?cupom=' + encodeURIComponent(c.codigo); }
  function novoCupom() {
    return { id: null, codigo: '', descricao: '', tipo: 'pct', valor: '20', pagamentos: '1', planos: ['banda', 'ministerio', 'igreja'],
             ciclos: ['mensal', 'anual'], valido_ate: '', max_usos: '', uma_por_banda: true, ativo: true };
  }
  function editarCupom(c) {
    C.cupForm = { id: c.id, codigo: c.codigo, descricao: c.descricao || '', tipo: c.tipo, valor: String(c.valor).replace('.', ','),
      pagamentos: String(c.pagamentos), planos: (c.planos || []).slice(), ciclos: (c.ciclos || []).slice(),
      valido_ate: c.valido_ate ? new Date(c.valido_ate).toISOString().slice(0, 10) : '', max_usos: c.max_usos ? String(c.max_usos) : '',
      uma_por_banda: c.uma_por_banda !== false, ativo: c.ativo !== false };
    render(); window.scrollTo(0, 0);
  }
  function dadosCupom(f) {
    var valor = parseFloat(String(f.valor).replace(',', '.')), pag = parseInt(f.pagamentos, 10), max = f.max_usos === '' ? null : parseInt(f.max_usos, 10);
    var cod = String(f.codigo).trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,30}$/.test(cod)) return { erro: 'Código: de 3 a 30 letras ou números, sem espaço nem acento (pode usar - e _).' };
    if (isNaN(valor) || valor <= 0) return { erro: 'Escreva o valor do desconto.' };
    if (f.tipo === 'pct' && valor > 90) return { erro: 'O desconto vai até 90%. Para liberar sem cobrança, use a cortesia na ficha da banda.' };
    if (isNaN(pag) || pag < 0 || pag > 36) return { erro: 'Pagamentos com desconto: de 0 (todos) a 36.' };
    if (max !== null && (isNaN(max) || max < 1)) return { erro: 'Máximo de usos: deixe vazio para não ter limite, ou um número a partir de 1.' };
    if (!f.planos.length) return { erro: 'Escolha pelo menos um plano.' };
    if (!f.ciclos.length) return { erro: 'Escolha mensal, anual ou os dois.' };
    // fim do dia escolhido, no horário de Brasília
    var ate = f.valido_ate ? f.valido_ate + 'T23:59:59-03:00' : '';
    return { codigo: cod, descricao: f.descricao.trim(), tipo: f.tipo, valor: valor, pagamentos: pag, planos: f.planos, ciclos: f.ciclos,
             valido_ate: ate, max_usos: max === null ? '' : max, uma_por_banda: !!f.uma_por_banda, ativo: !!f.ativo };
  }
  function exemploCupom(f) {
    var d = dadosCupom(f);
    if (d.erro) return '';
    var plano = Planos.achar(d.planos[0]), anual = d.ciclos.indexOf('mensal') < 0;
    var cheio = Math.round((anual ? plano.mensal * 10 : plano.mensal) * 100) / 100;
    var com = d.tipo === 'pct' ? cheio * (1 - d.valor / 100) : cheio - d.valor;
    com = Math.round(Math.max(0, com) * 100) / 100;
    if (com < 5) return 'Atenção: no plano ' + plano.nome + (anual ? ' anual' : ' mensal') + ' a cobrança ficaria abaixo de R$ 5,00 (o mínimo para cobrar) e o cupom não vai funcionar nele.';
    var n = d.pagamentos, quando = n === 0 ? ' sempre' : n === 1 ? (anual ? ' no primeiro ano' : ' no primeiro mês') : (anual ? ' nos ' + n + ' primeiros anos' : ' nos ' + n + ' primeiros meses');
    return 'Exemplo: plano ' + plano.nome + (anual ? ' anual' : ' mensal') + ' sai de ' + reais(cheio) + ' por ' + reais(com) + quando + (n ? ', depois volta a ' + reais(cheio) + '.' : '.');
  }
  function cupomForm() {
    var f = C.cupForm;
    function inp(rot, campo, at) {
      return h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, rot),
        h('input', Object.assign({ class: 'crm-in', value: f[campo], oninput: function (e) { f[campo] = e.target.value; var x = root.querySelector('.cup-ex'); if (x) x.textContent = exemploCupom(f); } }, at || {})));
    }
    function chips(lista, campo) {
      return h('div', { class: 'crm-chips' }, lista.map(function (o) {
        var on = f[campo].indexOf(o[0]) >= 0;
        return h('button', { type: 'button', class: 'chiptog' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: function () {
          f[campo] = on ? f[campo].filter(function (x) { return x !== o[0]; }) : f[campo].concat([o[0]]); render();
        } }, o[1]);
      }));
    }
    function caixa(rot, campo) {
      return h('label', { class: 'row small', style: { gap: '8px', cursor: 'pointer' } },
        h('input', { type: 'checkbox', checked: f[campo], onchange: function (e) { f[campo] = e.target.checked; } }), rot);
    }
    async function salvar(e) {
      var d = dadosCupom(f);
      if (d.erro) { toast(d.erro); return; }
      e.target.disabled = true;
      var r = await sb.rpc('admin_cupom_salvar', { _id: f.id, _d: d });
      e.target.disabled = false;
      if (r.error) { toast(/admin_cupom/.test(r.error.message) ? 'Falta rodar a migração 0069 (cupons) no Supabase.' : r.error.message); return; }
      toast(f.id ? 'Cupom salvo.' : 'Cupom ' + d.codigo + ' criado.');
      C.cupForm = null; C.cupAberto = r.data; C.cupUsos = null;
      await carregarCupons(); render(); abrirCupom(r.data, true);
    }
    return h('section', { class: 'crm-painel cup-form' },
      h('div', { class: 'crm-tit' }, h('h2', null, f.id ? 'Editar o cupom' : 'Novo cupom'),
        h('span', { class: 'muted small' }, f.id ? 'quem já assinou com ele continua com o desconto que pegou' : 'vale só para quem assina pelo site')),
      h('div', { class: 'crm-sels' },
        inp('Código (o que a pessoa digita)', 'codigo', { maxlength: 30, placeholder: 'LOUVOR20', style: { textTransform: 'uppercase' } }),
        inp('Anotação (só você vê)', 'descricao', { maxlength: 200, placeholder: 'Ex.: campanha de dezembro' }),
        h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, 'Tipo de desconto'),
          h('select', { onchange: function (e) { f.tipo = e.target.value; render(); } },
            h('option', { value: 'pct', selected: f.tipo === 'pct' }, 'Porcentagem (%)'),
            h('option', { value: 'reais', selected: f.tipo === 'reais' }, 'Valor em reais (R$)'))),
        inp(f.tipo === 'pct' ? 'Desconto (%)' : 'Desconto (R$ em cada cobrança)', 'valor', { inputmode: 'decimal' }),
        inp('Pagamentos com desconto (0 = todos)', 'pagamentos', { type: 'number', min: 0, max: 36, inputmode: 'numeric' }),
        inp('Máximo de usos (vazio = sem limite)', 'max_usos', { type: 'number', min: 1, inputmode: 'numeric' }),
        inp('Vale até (vazio = sem prazo)', 'valido_ate', { type: 'date' })),
      h('div', { class: 'muted tiny' }, 'No pagamento mensal, cada pagamento é um mês; no anual, é um ano. Desconto em reais sai de cada cobrança.'),
      h('div', null, h('div', { class: 'muted small', style: { marginBottom: '6px' } }, 'Planos'), chips(CUP_PLANOS, 'planos')),
      h('div', null, h('div', { class: 'muted small', style: { marginBottom: '6px' } }, 'Forma de pagar'), chips(CUP_CICLOS, 'ciclos')),
      caixa('Cada banda usa uma vez só', 'uma_por_banda'),
      f.id ? caixa('Ativo (desligado, ninguém mais consegue usar)', 'ativo') : null,
      h('div', { class: 'small cup-ex', style: { color: 'var(--hi)' } }, exemploCupom(f)),
      h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'btn crm-btn', onclick: salvar }, f.id ? 'Salvar' : 'Criar o cupom'),
        h('button', { class: 'btn2 crm-btn', onclick: function () { C.cupForm = null; render(); } }, 'Cancelar')));
  }
  async function abrirCupom(id, manter) {
    if (C.cupAberto === id && !manter) { C.cupAberto = null; render(); return; }
    C.cupAberto = id; C.cupUsos = null; render();
    var r = await sb.rpc('admin_cupom_usos', { _id: id });
    if (C.cupAberto !== id) return;
    C.cupUsos = r.error ? { erro: r.error.message } : (r.data || []);
    render();
  }
  function usoEstado(u) {
    if (u.falhou_em && !u.encerrado_em) return ['Ajustar à mão no Asaas', 'k-atencao'];
    if (u.encerrado_em) return ['Preço cheio desde ' + data(u.encerrado_em), 'k-pagando'];
    if (!u.pagos) return [ms(u.criado_em) > Date.now() - 3 * DIA ? 'Esperando o pagamento' : 'Não pagou', 'k-acabou'];
    return [u.pagamentos ? 'Com desconto (' + u.pagos + ' de ' + u.pagamentos + ')' : 'Com desconto (sempre)', 'k-teste'];
  }
  function cupomDetalhe(c) {
    var U = C.cupUsos;
    async function acao(nome, args, ok) {
      var r = await sb.rpc(nome, args);
      if (r.error) { toast(r.error.message); return false; }
      if (ok) toast(ok);
      return true;
    }
    return h('div', { class: 'cup-det' },
      h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'btn crm-btn', onclick: function () {
          var t = cupLink(c);
          (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Link copiado: ' + t); }, function () { window.prompt('Copie o link:', t); });
        } }, ic('copy', 15), 'Copiar o link'),
        h('button', { class: 'btn2 crm-btn', onclick: function () { editarCupom(c); } }, 'Editar'),
        h('button', { class: 'btn2 crm-btn', onclick: async function () {
          var d = dadosCupom(Object.assign({}, { codigo: c.codigo, descricao: c.descricao || '', tipo: c.tipo, valor: String(c.valor), pagamentos: String(c.pagamentos),
            planos: c.planos, ciclos: c.ciclos, valido_ate: c.valido_ate ? new Date(c.valido_ate).toISOString().slice(0, 10) : '', max_usos: c.max_usos ? String(c.max_usos) : '',
            uma_por_banda: c.uma_por_banda, ativo: !c.ativo }));
          if (c.valido_ate) d.valido_ate = c.valido_ate;
          if (await acao('admin_cupom_salvar', { _id: c.id, _d: d }, c.ativo ? 'Cupom desativado.' : 'Cupom ativado.')) { await carregarCupons(); render(); }
        } }, c.ativo ? 'Desativar' : 'Ativar'),
        !c.pagaram ? h('button', { class: 'btn2 crm-btn', onclick: async function () {
          if (!window.confirm('Apagar o cupom ' + c.codigo + '?')) return;
          if (await acao('admin_cupom_apagar', { _id: c.id }, 'Cupom apagado.')) { C.cupAberto = null; await carregarCupons(); render(); }
        } }, 'Apagar') : null),
      h('div', { class: 'muted small' }, 'Link para mandar: ', h('span', { class: 'hi' }, cupLink(c))),
      U === null ? h('div', { class: 'muted small' }, 'Carregando quem usou…')
        : U.erro ? h('div', { class: 'crm-aviso' }, U.erro)
        : !U.length ? h('div', { class: 'muted small' }, 'Ninguém usou este cupom ainda.')
        : h('div', { class: 'cup-usos' }, U.map(function (u) {
          var e = usoEstado(u);
          return h('div', { class: 'cup-uso' },
            h('div', { class: 'grow', style: { minWidth: 0 } },
              h('button', { class: 'crm-link', onclick: function () { abrirBanda(u.org_id); } }, u.banda),
              h('div', { class: 'muted small' }, (u.lider || 'Sem líder') + ' · ' + planoNome(u.plano) + ' ' + u.ciclo + ' · ' + reais(u.valor_desconto) + ' em vez de ' + reais(u.valor_cheio) + ' · ' + data(u.criado_em)),
              u.falhou_em && !u.encerrado_em ? h('div', { class: 'small crm-forte' }, 'No Asaas, abra a assinatura ' + u.subscription_id + ' e mude o valor para ' + reais(u.valor_cheio) + '. Depois toque em "Já ajustei".') : null),
            h('span', { class: 'crm-sit ' + e[1] }, e[0]),
            u.falhou_em && !u.encerrado_em ? h('button', { class: 'btn2 crm-btn', onclick: async function () {
              if (await acao('admin_cupom_ajustado', { _org: u.org_id, _subscription: u.subscription_id }, 'Anotado: preço cheio.')) { await carregarCupons(); abrirCupom(c.id, true); }
            } }, 'Já ajustei') : null);
        })));
  }
  function cuponsView() {
    var L = C.cupons;
    var ajustar = (L || []).reduce(function (a, c) { return a + Number(c.ajustar || 0); }, 0);
    return [
      h('div', { class: 'crm-tit' }, h('h2', null, 'Cupons de desconto'),
        h('span', { class: 'muted small' }, 'para quem assina pelo site · o iPhone e a Google Play não usam cupom'),
        !C.cupForm ? h('button', { class: 'btn crm-btn', onclick: function () { C.cupForm = novoCupom(); render(); } }, '+ Novo cupom') : null),
      C.cupErro ? h('div', { class: 'crm-aviso' }, C.cupErro) : null,
      ajustar ? h('div', { class: 'crm-aviso' }, ajustar + (ajustar === 1 ? ' assinatura terminou' : ' assinaturas terminaram') +
        ' o desconto, mas o Asaas não aceitou voltar ao preço cheio. Abra o cupom marcado e ajuste à mão.') : null,
      C.cupForm ? cupomForm() : null,
      L === undefined || L === null ? h('div', { class: 'crm-esqueleto' }, [1, 2].map(function () { return h('div'); }))
        : !L.length ? h('div', { class: 'crm-vazio' }, h('div', { class: 'semi hi' }, 'Nenhum cupom ainda'),
            h('div', { class: 'muted' }, 'Crie um cupom e mande o link para o líder. Ao assinar pelo site, o desconto já aparece.'))
        : h('div', { class: 'crm-tabela cup-lista' },
          h('div', { class: 'crm-th' }, h('span', null, 'Cupom'), h('span', null, 'Desconto'), h('span', null, 'Vale para'), h('span', null, 'Usos'), h('span', null, 'Situação')),
          L.map(function (c) {
            var sit = !c.ativo ? ['Desativado', 'k-acabou'] : cupVencido(c) ? ['Venceu', 'k-acabou'] : c.max_usos && c.usos >= c.max_usos ? ['Esgotado', 'k-acabou'] : ['Ativo', 'k-pagando'];
            function abrir() { abrirCupom(c.id); }
            return [
              h('div', { class: 'crm-tr crm-click' + (C.cupAberto === c.id ? ' sel' : ''), tabindex: '0', role: 'button', 'aria-expanded': String(C.cupAberto === c.id),
                onclick: abrir, onkeydown: function (e) { if (e.key === 'Enter') abrir(); } },
                h('span', { class: 'crm-quem' }, h('span', { class: 'semi hi ell', style: { fontFamily: 'Geist Mono, monospace' } }, c.codigo),
                  h('span', { class: 'muted small ell' }, c.descricao || 'Criado em ' + data(c.criado_em))),
                h('span', null, cupTexto(c)),
                h('span', { class: 'muted small' }, (c.planos || []).map(planoNome).join(', ') + ' · ' + (c.ciclos || []).join(' e ') +
                  (c.valido_ate ? ' · até ' + data(c.valido_ate) : '') + (c.uma_por_banda ? ' · 1 por banda' : '')),
                h('span', { class: 'tab' }, h('b', { class: 'hi' }, num(c.usos)), h('span', { class: 'muted' }, c.max_usos ? ' de ' + num(c.max_usos) : ''),
                  h('span', { class: 'muted small' }, ' · ' + num(c.pagaram) + ' pagaram')),
                h('span', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, h('span', { class: 'crm-sit ' + sit[1] }, sit[0]),
                  c.ajustar ? h('span', { class: 'crm-sit k-atencao' }, 'Ajustar') : null)),
              C.cupAberto === c.id ? cupomDetalhe(c) : null];
          }))];
  }

  // ------------------------------------------------------------------ Mensagens (0062): conversa de cada pessoa com a equipe
  // A pessoa escreve em Eu › Falar com o Louvor Studio ou pelo "Responder" do recado. A resposta daqui sai sempre como
  // "Equipe Louvor Studio" e chega com notificação. Também dá para começar uma conversa pela ficha da pessoa (Conversa).
  async function carregarConversas() {
    var r = await sb.rpc('admin_suporte_conversas');
    C.convErro = r.error ? (/admin_suporte_/.test(r.error.message) ? 'Falta rodar a migração 0062 (Falar com o Louvor Studio) no Supabase, no SQL Editor.' : r.error.message) : null;
    C.conversas = r.error ? [] : (r.data || []);
  }
  function naoLidas() { return (C.conversas || []).filter(function (c) { return c.nao_lidas > 0; }).length; }
  async function abrirConversa(id) {
    if (C.convTextoDe !== id) { C.convTexto = ''; C.convTextoDe = id; }
    C.conv = id; C.convMsgs = null;
    if (C.aba !== 'mensagens') { C.aba = 'mensagens'; C.ficha = null; C.fichaBanda = null; try { history.replaceState(null, '', '#mensagens'); } catch (e) { /* tudo bem */ } }
    render();
    var r = await sb.rpc('admin_suporte_msgs', { _user: id });
    if (C.conv !== id) return;
    C.convMsgs = r.error ? { erro: r.error.message } : (r.data || []);
    (C.conversas || []).forEach(function (c) { if (c.user_id === id) c.nao_lidas = 0; });
    render();
    var l = root.querySelector('.crm-conv-msgs'); if (l) l.scrollTop = l.scrollHeight;
  }
  function mensagensView() {
    if (C.convErro) return [h('div', { class: 'crm-aviso' }, C.convErro)];
    var L2 = (C.conversas || []).slice().sort(function (a, b) { return (b.nao_lidas > 0) - (a.nao_lidas > 0) || ms(b.ultima_em) - ms(a.ultima_em); });
    var aberta = C.conv ? (L2.find(function (c) { return c.user_id === C.conv; }) || { user_id: C.conv }) : null;
    var lista = h('section', { class: 'crm-conv-lista' },
      L2.length ? L2.map(function (c) {
        var p = C.pessoas.find(function (x) { return x.id === c.user_id; });
        return h('button', { class: 'crm-conv' + (c.user_id === C.conv ? ' on' : ''), onclick: function () { abrirConversa(c.user_id); } },
          h('span', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } },
            h('span', { class: 'semi hi ell' }, c.nome || c.email),
            h('span', { class: 'muted tiny', style: { whiteSpace: 'nowrap' } }, haDias(c.ultima_em))),
          h('span', { class: 'muted small ell' }, p && (p.bandas || []).length ? p.bandas.map(function (b) { return b.nome; }).join(', ') : c.email),
          h('span', { class: 'row', style: { gap: '8px', alignItems: 'center' } },
            h('span', { class: 'small ell grow ' + (c.nao_lidas ? 'crm-forte' : 'muted') }, (c.ultimo_autor === 'equipe' ? 'Você: ' : '') + c.ultima),
            c.nao_lidas ? h('span', { class: 'crm-badge' }, String(c.nao_lidas)) : null));
      }) : h('div', { class: 'crm-vazio' }, h('div', { class: 'semi hi' }, 'Nenhuma mensagem ainda'),
        h('div', { class: 'muted small' }, 'Quando alguém escrever em Eu › Falar com o Louvor Studio, ou responder a um recado, a conversa aparece aqui. Você recebe uma notificação no celular e um e-mail em contato@.')));
    return [h('div', { class: 'crm-conv-grade' + (aberta ? ' tem-aberta' : '') }, lista,
      aberta ? conversaView(aberta) : h('section', { class: 'crm-conv-fio crm-conv-nada' }, h('div', { class: 'muted' }, L2.length ? 'Escolha uma conversa.' : '')))];
  }
  function conversaView(c) {
    var p = C.pessoas.find(function (x) { return x.id === c.user_id; }) || { id: c.user_id, nome: c.nome || 'Pessoa', email: c.email || '', bandas: [] };
    var M = C.convMsgs;
    var btn = h('button', { class: 'btn crm-btn', onclick: function () { enviar(); } }, ic('send', 15), 'Enviar resposta');
    var ta = h('textarea', { class: 'crm-in', rows: 3, maxlength: 2000, placeholder: 'Escreva a resposta. Sai como "Equipe Louvor Studio".', 'aria-label': 'Resposta',
      oninput: function (e) { C.convTexto = e.target.value; },
      onkeydown: function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enviar(); } } });
    ta.value = C.convTexto || '';
    async function enviar() {
      var t = (C.convTexto || '').trim();
      if (!t || btn.disabled) { ta.focus(); return; }
      btn.disabled = true;
      var r = await sb.rpc('admin_suporte_responder', { _user: p.id, _body: t });
      btn.disabled = false;
      if (r.error) { toast(r.error.message); return; }
      C.convTexto = '';
      toast('Resposta enviada. A pessoa recebe uma notificação.');
      await carregarConversas();
      abrirConversa(p.id);
    }
    var bandas = (p.bandas || []).map(function (pb) { return (C.bandas || []).find(function (b) { return b.id === pb.id; }); }).filter(Boolean);
    return h('section', { class: 'crm-conv-fio' },
      h('div', { class: 'crm-conv-top' },
        h('button', { class: 'crm-x crm-conv-voltar', 'aria-label': 'Voltar às conversas', onclick: function () { C.conv = null; render(); },
          html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' }),
        h('div', { class: 'grow', style: { minWidth: 0 } },
          h('div', { class: 'semi hi ell' }, p.nome),
          h('div', { class: 'muted small ell' }, p.email + (bandas.length ? ' · ' + bandas.map(function (b) { return b.nome; }).join(', ') : ''))),
        bandas.length ? sitChip(bandas[0]) : null,
        C.pessoas.some(function (x) { return x.id === p.id; }) ? h('button', { class: 'btn2 crm-btn', onclick: function () { abrirFicha(p.id); } }, 'Ficha') : null),
      h('div', { class: 'crm-conv-msgs' },
        M === null || M === undefined ? h('div', { class: 'muted small' }, 'Carregando…')
          : M.erro ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, M.erro)
          : !M.length ? h('div', { class: 'muted small', style: { margin: 'auto', textAlign: 'center', maxWidth: '320px' } }, 'Ainda não há mensagens. O que você escrever aqui aparece no app da pessoa, em Eu › Falar com o Louvor Studio, com notificação.')
          : M.map(function (m) {
            var eq = m.autor === 'equipe';
            return h('div', { class: 'crm-msg' + (eq ? ' eq' : '') },
              m.aviso_titulo ? h('div', { class: 'crm-msg-ref' }, 'Resposta ao recado “' + m.aviso_titulo + '”') : null,
              h('div', { class: 'crm-msg-txt' }, m.body),
              h('div', { class: 'crm-msg-pe' }, (eq ? 'Equipe Louvor Studio · ' : '') + dataHora(m.created_at)
                + (!eq && m.plataforma ? ' · ' + ({ site: 'site', android: 'Android', ios: 'iPhone' }[m.plataforma] || m.plataforma) + (m.versao ? ' ' + m.versao : '') : '')
                + (eq ? (m.lida_em ? ' · lida' : ' · ainda não lida') : '')));
          })),
      h('div', { class: 'crm-conv-resp' }, ta,
        h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
          h('span', { class: 'muted tiny' }, 'A pessoa recebe notificação no celular. Ctrl + Enter envia.'), btn)));
  }

  // ------------------------------------------------------------------ Comunicar: recado no app, notificação e e-mail
  // Um lugar só para falar com as pessoas: um grupo montado por filtros (que se combinam) ou pessoas escolhidas.
  // Recado no app = janela ao abrir o app (0050, público "pessoas"); notificação = celular (fila da 0041);
  // e-mail = função `emails` (0052). {nome} vira o primeiro nome em todos.
  var FILTROS = [
    { id: 'papel', tit: 'Papel', ops: [['lider', 'Líderes'], ['liderado', 'Liderados (integrantes)']] },
    // Temperatura pela chance de assinar (04/12/2026): o teste grátis tem 7 dias, e quem passa dele sem assinar
    // dificilmente assina depois. Regras em temperatura(p), logo abaixo.
    { id: 'temp', tit: 'Temperatura · chance de assinar', ops: [
      ['t_quente', 'Quentes · em teste e usando', 'A banda está nos 7 dias grátis e a pessoa usou nos últimos 2 dias'],
      ['t_morno', 'Mornos · em teste, parados', 'A banda está nos 7 dias grátis, mas a pessoa não usa há 3 dias ou mais (ou usa sem nunca ter testado)'],
      ['t_frio', 'Frios · teste acabou há até 7 dias', 'O teste acabou há pouco e a banda não assinou: é a última chance'],
      ['t_gelado', 'Gelados · teste acabou há mais tempo', 'O teste acabou há mais de 7 dias, ou nunca testou e está parado'],
      ['t_cliente', 'Clientes · pagando ou cortesia', 'Banda com plano pago (inclui cortesia e pagamento com problema)'],
      ['nunca', 'Nunca usaram', 'Criaram a conta e nunca usaram o app']] },
    { id: 'plano', tit: 'Plano', ops: [['pago', 'Banda paga'], ['gratis', 'Só no Grátis'], ['sem_banda', 'Sem banda']] },
    { id: 'sitb', tit: 'Situação da banda', ops: [['s_teste', 'Em teste'], ['s_acabou', 'Teste acabou'], ['s_pagando', 'Pagando'], ['s_cortesia', 'Cortesia'], ['s_atencao', 'Atenção']] },
    { id: 'situacao', tit: 'Situação', ops: [['nova', 'Conta nova (até 7 dias)'], ['sem_resposta', 'Escala sem resposta'], ['nao_ensaiou', 'Escalados que não marcaram Ensaiei'],
      ['sem_celular', 'Sem notificação no celular'], ['contato', 'Com contato marcado']] },
    { id: 'onde', tit: 'Onde usa', ops: [['android', 'Android'], ['ios', 'iPhone'], ['site', 'Site'],
      ['so_site', 'Só no site', 'Usa só pelo navegador: nunca abriu o app de Android nem o de iPhone']] },
    // Os mesmos de CRM › Bandas (04/12/2026), aqui por pessoa.
    { id: 'uso', tit: 'Uso', ops: [['sem_entrar2', 'Sem entrar há 2 dias ou mais']] },
    { id: 'espaco', tit: 'Espaço da banda', ops: [['esp_usou', 'Usou espaço'], ['esp_nao', 'Não usou espaço']] }];
  var FUNCOES = [['ministro', 'Ministro(a)'], ['vocal', 'Vocal'], ['backing_vocal', 'Backing vocal'], ['violao', 'Violão'], ['guitarra', 'Guitarra'], ['baixo', 'Baixo'],
    ['bateria', 'Bateria'], ['teclado', 'Teclado'], ['percussao', 'Percussão'], ['sopro', 'Sopro'], ['cordas', 'Cordas'], ['tecnico_som', 'Técnico(a) de som'], ['projecao', 'Projeção/mídia']];
  // Textos prontos do Comunicar (aprovados em 01/12/2026). Preenchem os campos; ainda dá para editar antes de enviar.
  var MODELOS = [
    { nome: 'Pesquisa: recado + notificação', canais: { app: true, push: true, email: false }, titulo: 'Sua opinião em 1 minuto',
      texto: '{nome}, como está sendo usar o Louvor Studio? Responda nossa pesquisa rápida e ajude a melhorar o app para a sua banda.',
      link: 'https://louvorstudio.app.br/pesquisa/', rotulo: 'Responder' },
    { nome: 'Pesquisa: e-mail', canais: { app: false, push: false, email: true }, titulo: 'Como está o Louvor Studio para a sua banda?',
      texto: 'Olá, {nome}!\n\nQueremos saber como está sendo a sua experiência. São poucas perguntas e leva 1 minuto.\n\nO que você contar vai ajudar a decidir o que melhorar primeiro.',
      link: 'https://louvorstudio.app.br/pesquisa/', rotulo: 'Responder' },
    // Volta de quem parou de usar (aprovados em 04/12/2026). `grupo` marca o público em "Um grupo" (dá para mudar).
    { nome: 'Volta, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], temp: ['t_morno', 't_frio', 't_gelado'] },
      titulo: '{nome}, o Louvor Studio está de cara nova',
      texto: 'Agora tem app para Android e iPhone, a escala do mês pode ser montada sozinha e a banda recebe os avisos na hora. Que tal montar a próxima escala por aqui?',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Volta, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: ['t_morno', 't_frio', 't_gelado'] },
      titulo: '{nome}, a escala da sua banda ficou mais fácil',
      texto: 'Oi, {nome}!\n\nFaz um tempo que você não passa pelo Louvor Studio, e muita coisa mudou desde então:\n\n' +
        '• App para Android e iPhone: a banda inteira no celular, com aviso na hora quando alguém é escalado.\n' +
        '• Escala automática: o app monta o mês respeitando os dias que cada um não pode. Você só confere e publica.\n' +
        '• Ensaio com multitrack: cada integrante liga e desliga instrumentos e repete o trecho que precisa estudar.\n' +
        '• Fale com a gente: em Eu › Falar com o Louvor Studio, a nossa equipe responde dentro do app.\n\n' +
        'O plano grátis continua valendo para a sua banda. Que tal montar a próxima escala por lá?',
      link: 'https://louvorstudio.app.br', rotulo: 'Montar a próxima escala' },
    { nome: 'Volta, integrantes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['liderado'], temp: ['t_morno', 't_frio', 't_gelado'] },
      titulo: '{nome}, sua banda está te esperando',
      texto: 'Agora o Louvor Studio tem app para Android e iPhone. Confirme as suas escalas num toque e ensaie as músicas do próximo culto com a multitrack.',
      link: 'https://louvorstudio.app.br', rotulo: 'Ver as minhas escalas' },
    { nome: 'Volta, integrantes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['liderado'], temp: ['t_morno', 't_frio', 't_gelado'] },
      titulo: '{nome}, ensaie as músicas do próximo culto no celular',
      texto: 'Oi, {nome}!\n\nSentimos sua falta no Louvor Studio. Agora ficou ainda mais simples acompanhar a sua banda:\n\n' +
        '• App para Android e iPhone, com aviso na hora quando você for escalado.\n' +
        '• Confirme ou avise que não pode num toque, sem precisar procurar no grupo.\n' +
        '• Ensaie com a multitrack: deixe só o seu instrumento mais alto, ou tire ele para tocar junto.\n' +
        '• Dúvida? Em Eu › Falar com o Louvor Studio, a nossa equipe responde dentro do app.\n\n' +
        'É só entrar com a mesma conta de sempre.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    // Quentes: líderes em teste e usando (04/12/2026). Só o líder assina. O recado aparece também dentro do app do
    // iPhone, e a Apple não deixa link para pagar fora (regra 3.1.1): por isso ele aponta para Eu › Plano da banda e
    // fica sem link; o e-mail (fora do app) leva à página de planos.
    { nome: 'Quentes, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], temp: ['t_quente'] },
      titulo: '{nome}, continue com a Biblioteca depois do teste',
      texto: 'Que bom ver a sua banda usando o Louvor Studio! Os 7 dias grátis da Biblioteca estão acabando. Para continuar com as multitracks prontas, ' +
        'mais pessoas e mais espaço, assine um plano em Eu › Plano da banda. O plano Banda sai por R$ 29,90 por mês.',
      link: '', rotulo: '' },
    { nome: 'Quentes, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: ['t_quente'] },
      titulo: '{nome}, não perca a Biblioteca da sua banda',
      texto: 'Oi, {nome}!\n\nQue bom ver a sua banda usando o Louvor Studio nestes primeiros dias.\n\n' +
        'Os 7 dias grátis da Biblioteca estão chegando ao fim. Com um plano pago, a banda continua com:\n\n' +
        '• Biblioteca: mais de 100 multitracks prontas, cedidas por autores e produtores, para ensaiar sem subir nenhum arquivo.\n' +
        '• Mais gente e mais espaço: até 20 pessoas e 20 GB no plano Banda (R$ 29,90 por mês), ou mais nos planos Ministério e Igreja.\n' +
        '• Tudo o que vocês já usam: escalas, ensaio com multitrack, gravação da voz e conversa da banda.\n\n' +
        'No plano anual, vocês pagam 10 meses e usam 12.\n\n' +
        'Se preferir, o plano Grátis continua valendo, mas as músicas da Biblioteca ficam indisponíveis até a banda assinar.',
      link: 'https://louvorstudio.app.br/planos/', rotulo: 'Ver os planos' },
    // Um texto para cada temperatura (04/12/2026). O recado também aparece no app do iPhone: nada de link para pagar
    // fora (regra 3.1.1 da Apple); o caminho é Eu › Plano da banda. O e-mail (fora do app) pode levar à página de planos.
    { nome: 'Mornos, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], temp: ['t_morno'] },
      titulo: '{nome}, a Biblioteca da sua banda está esperando',
      texto: 'Vocês ainda estão nos 7 dias grátis da Biblioteca. Que tal adicionar agora as músicas do próximo culto? Em Repertório › Biblioteca, ' +
        'escolha a música e toque em Adicionar: a banda inteira já pode ensaiar com a multitrack.',
      link: '', rotulo: '' },
    { nome: 'Mornos, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: ['t_morno'] },
      titulo: '{nome}, aproveite os dias grátis da Biblioteca',
      texto: 'Oi, {nome}!\n\nA sua banda ainda está nos 7 dias grátis da Biblioteca do Louvor Studio: mais de 100 multitracks prontas, cedidas por autores e produtores.\n\n' +
        'Uma dica para aproveitar: adicione agora as músicas do próximo culto.\n\n' +
        '1. Abra o Louvor Studio e vá em Repertório.\n2. Toque em Biblioteca do Louvor Studio.\n3. Escolha a música e toque em Adicionar ao repertório.\n\n' +
        'Pronto: a banda inteira já pode ensaiar, cada um no seu celular, ligando e desligando os instrumentos.\n\n' +
        'Veja o passo a passo em vídeo: https://youtu.be/ZKadfXVvxFo',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir a Biblioteca' },
    { nome: 'Frios, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], temp: ['t_frio'] },
      titulo: '{nome}, o teste da Biblioteca acabou',
      texto: 'Se vocês adicionaram músicas da Biblioteca, elas continuam guardadas no repertório. Para voltar a ensaiar com elas, é só assinar um plano em ' +
        'Eu › Plano da banda. Ficou alguma dúvida? Fale com a gente em Eu › Falar com o Louvor Studio.',
      link: '', rotulo: '' },
    { nome: 'Frios, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: ['t_frio'] },
      titulo: '{nome}, o teste da Biblioteca da sua banda terminou',
      texto: 'Oi, {nome}!\n\nO teste grátis da Biblioteca da sua banda terminou. Se vocês adicionaram músicas da Biblioteca, elas continuam no repertório: ' +
        'só voltam a tocar quando a banda assina um plano.\n\n' +
        'Com o plano Banda (R$ 29,90 por mês), vocês têm a Biblioteca inteira, até 20 pessoas e 20 GB para as suas multitracks. No plano anual, pagam 10 meses e usam 12.\n\n' +
        'Se alguma coisa não funcionou como vocês esperavam, conte pra gente: é só responder este e-mail. A sua opinião ajuda a decidir o que melhorar primeiro.',
      link: 'https://louvorstudio.app.br/planos/', rotulo: 'Ver os planos' },
    { nome: 'Gelados, todos: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: [], temp: ['t_gelado'] },
      titulo: '{nome}, sentimos sua falta',
      texto: 'Faz um tempo que você não aparece por aqui. O que faltou no Louvor Studio para a sua banda? Conte pra gente em Eu › Falar com o Louvor Studio: ' +
        'a nossa equipe lê todas as mensagens.',
      link: '', rotulo: '' },
    { nome: 'Gelados, todos: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: [], temp: ['t_gelado'] },
      titulo: '{nome}, o que faltou no Louvor Studio?',
      texto: 'Oi, {nome}!\n\nFaz um tempo que você não usa o Louvor Studio, e queremos entender o porquê. Pode ser bem curtinho: o que faltou, o que atrapalhou, ' +
        'ou o que faria você voltar?\n\nÉ só responder este e-mail. A nossa equipe lê todas as respostas.\n\n' +
        'E se quiser dar mais uma chance: o plano Grátis continua valendo, com escalas, repertório e a conversa da banda, agora também nos apps para Android e iPhone.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Clientes, todos: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: [], temp: ['t_cliente'] },
      titulo: '{nome}, duas dicas para a sua banda',
      texto: 'Obrigado por usar o Louvor Studio com a sua banda! Em Repertório › Biblioteca há mais de 100 multitracks prontas para adicionar. ' +
        'E na ficha de cada música, Vozes para estudar toca a voz de quem já gravou o seu naipe.',
      link: '', rotulo: '' },
    { nome: 'Clientes, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: ['t_cliente'] },
      titulo: '{nome}, obrigado por confiar o ensaio da sua banda ao Louvor Studio',
      texto: 'Oi, {nome}!\n\nObrigado por ter a sua banda no Louvor Studio. Separamos três recursos que muitos líderes ainda não usam:\n\n' +
        '• Escala automática: em Escalas › Gerenciar escalas, o app monta o mês respeitando os dias que cada um não pode. Você só confere e publica.\n' +
        '• Biblioteca: mais de 100 multitracks prontas em Repertório › Biblioteca, sem precisar subir nenhum arquivo.\n' +
        '• Vozes para estudar: quem canta grava a própria voz, você aprova, e o resto do naipe ouve na ficha da música.\n\n' +
        'Precisa de ajuda com algo? Responda este e-mail ou fale com a gente em Eu › Falar com o Louvor Studio.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Nunca usaram, todos: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: [], temp: ['nunca'] },
      titulo: '{nome}, vamos começar?',
      texto: 'Para começar, crie a sua banda (você será o líder) ou entre na banda que já existe com o código de convite que o líder enviou. ' +
        'Em Eu › Tutorial tem o passo a passo com as telas do app.',
      link: '', rotulo: '' },
    { nome: 'Nunca usaram, todos: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: [], temp: ['nunca'] },
      titulo: '{nome}, a sua conta no Louvor Studio está pronta',
      texto: 'Oi, {nome}!\n\nVocê criou a sua conta no Louvor Studio. Para começar, são dois caminhos:\n\n' +
        '• Você é o líder? Crie a banda e convide o pessoal pelo código de convite ou pelo WhatsApp.\n' +
        '• A sua banda já usa o Louvor Studio? Peça o código de convite ao líder e toque em Entrar com código.\n\n' +
        'Dá para usar no navegador do celular e do computador, ou baixar o app:\nAndroid: https://play.google.com/store/apps/details?id=br.louvorstudio.app\niPhone: https://apps.apple.com/br/app/louvor-studio/id6826623809\n\n' +
        'O Louvor Studio tem plano grátis, e em Eu › Tutorial tem o passo a passo com as telas do app.',
      link: 'https://louvorstudio.app.br', rotulo: 'Começar agora' },
    // Sem espaço (04/12/2026): bandas sem nenhuma multitrack, ensinando a adicionar pela Biblioteca. Só para quem pode
    // usar a Biblioteca (em teste, pagando ou cortesia) e só líderes (quem adiciona músicas). Sem aviso do iPhone, a pedido
    // do usuário: a Biblioteca chega lá na 1.0.6 (em análise na Apple em 04/12/2026).
    { nome: 'Sem espaço, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], temp: [], uso: [], espaco: ['esp_nao'], sitb: ['s_teste', 's_pagando', 's_cortesia'] },
      titulo: '{nome}, adicione a primeira multitrack da sua banda',
      texto: 'É rápido: em Repertório, toque em Biblioteca do Louvor Studio, escolha a música e toque em Adicionar ao repertório. ' +
        'A banda inteira já pode ensaiar com ela.',
      link: '', rotulo: '' },
    { nome: 'Sem espaço, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], temp: [], uso: [], espaco: ['esp_nao'], sitb: ['s_teste', 's_pagando', 's_cortesia'] },
      titulo: '{nome}, adicione a primeira música da sua banda em 1 minuto',
      texto: 'Oi, {nome}!\n\nA sua banda ainda não tem nenhuma multitrack no Louvor Studio. O jeito mais rápido de começar é pela Biblioteca do Louvor Studio: ' +
        'mais de 100 multitracks prontas, cedidas por autores e produtores, sem precisar subir nenhum arquivo.\n\n' +
        'Como adicionar uma música:\n\n' +
        '1. Abra o Louvor Studio e vá na aba Repertório.\n2. No alto da lista, toque em Biblioteca do Louvor Studio.\n' +
        '3. Escolha a música e toque em Adicionar ao repertório.\n4. Pronto! Abra a música e toque em Ensaiar com multitrack.\n\n' +
        'A música entra no repertório da banda, e todo mundo pode ensaiar: volume, mudo e solo em cada instrumento, e repetir o trecho que precisar.\n\n' +
        'Veja o passo a passo em vídeo: https://youtu.be/ZKadfXVvxFo',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    // Um texto para cada grupo de pessoas que ainda não tinha (aprovados em 04/12/2026).
    { nome: 'Conta nova, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], situacao: ['nova'] },
      titulo: '{nome}, os 3 primeiros passos da sua banda',
      texto: 'Convide o pessoal em Banda › Convidar pessoas, adicione as músicas em Repertório (a Biblioteca tem multitracks prontas) e monte a primeira escala ' +
        'em Escalas › Nova escala. Em Eu › Tutorial tem o passo a passo com as telas.',
      link: '', rotulo: '' },
    { nome: 'Conta nova, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], situacao: ['nova'] },
      titulo: '{nome}, comece a sua banda no Louvor Studio em 3 passos',
      texto: 'Oi, {nome}!\n\nQue bom ter a sua banda com a gente. Para começar:\n\n' +
        '1. Convide o pessoal: em Banda › Convidar pessoas, mande o código pelo WhatsApp.\n' +
        '2. Adicione as músicas: em Repertório, suba as suas multitracks ou pegue prontas na Biblioteca.\n' +
        '3. Monte a primeira escala: em Escalas › Nova escala. Cada um confirma pelo celular.\n\n' +
        'Em Eu › Tutorial tem o passo a passo com as telas do app. Dúvida? É só responder este e-mail.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Conta nova, integrantes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['liderado'], situacao: ['nova'] },
      titulo: '{nome}, bem-vindo à banda!',
      texto: 'Marque em Eu › Meu perfil o que você faz na banda (voz, violão, bateria…): assim você aparece na hora de montar a escala. ' +
        'E se tiver dias em que não pode, marque em Dias que não posso.',
      link: '', rotulo: '' },
    { nome: 'Conta nova, integrantes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['liderado'], situacao: ['nova'] },
      titulo: '{nome}, bem-vindo ao Louvor Studio',
      texto: 'Oi, {nome}!\n\nVocê entrou na sua banda no Louvor Studio. Duas coisas rápidas:\n\n' +
        '• Em Eu › Meu perfil, marque o que você faz na banda. Assim você aparece na hora da escala.\n' +
        '• Em Dias que não posso, marque as datas em que não vai estar.\n\n' +
        'Quando for escalado, você recebe um aviso e confirma num toque. Na ficha de cada música dá para ensaiar com a multitrack.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Integrantes em teste: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['liderado'], temp: ['t_quente', 't_morno'], sitb: ['s_teste'] },
      titulo: '{nome}, ensaie com as multitracks da Biblioteca',
      texto: 'A sua banda está nos 7 dias grátis da Biblioteca do Louvor Studio. Abra as músicas do próximo culto e ensaie com a multitrack: ' +
        'deixe o seu instrumento mais alto ou tire ele para tocar junto.',
      link: '', rotulo: '' },
    { nome: 'Escala sem resposta: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { situacao: ['sem_resposta'] },
      titulo: '{nome}, você tem escala para confirmar',
      texto: 'Abra Escalas › Minhas e toque em Confirmar ou Não posso. Assim quem monta a escala sabe com quem pode contar.',
      link: '', rotulo: '' },
    { nome: 'Escalados sem Ensaiei: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { situacao: ['nao_ensaiou'] },
      titulo: '{nome}, já ensaiou as músicas da escala?',
      texto: 'Abra a sua escala, toque em cada música para ensaiar com a multitrack e marque Ensaiei quando estiver pronto. ' +
        'O líder vê quanto a banda já está preparada.',
      link: '', rotulo: '' },
    { nome: 'Sem notificação: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { situacao: ['sem_celular'], onde: ['android', 'ios'] },
      titulo: '{nome}, ligue os avisos do Louvor Studio',
      texto: 'Sem os avisos, você não fica sabendo quando é escalado nem das mensagens da banda. No celular, vá em Configurações › Apps › Louvor Studio › ' +
        'Notificações e ative.',
      link: '', rotulo: '' },
    { nome: 'Sem notificação: e-mail', canais: { app: false, push: false, email: true },
      grupo: { situacao: ['sem_celular'], onde: ['android', 'ios'] },
      titulo: '{nome}, não perca as escalas da sua banda',
      texto: 'Oi, {nome}!\n\nOs avisos do Louvor Studio estão desligados no seu celular, e por isso você pode não ficar sabendo quando for escalado ' +
        'nem das mensagens da banda.\n\nPara ligar: Configurações do celular › Apps › Louvor Studio › Notificações › Ativar.\n\n' +
        'Ainda não tem o app?\nAndroid: https://play.google.com/store/apps/details?id=br.louvorstudio.app\niPhone: https://apps.apple.com/br/app/louvor-studio/id6826623809',
      link: '', rotulo: '' },
    { nome: 'Só no site: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { onde: ['so_site'] },
      titulo: '{nome}, o Louvor Studio agora tem app',
      texto: 'Baixe o app e receba na hora os avisos de escala e as mensagens da banda. É a mesma conta. No iPhone, procure Louvor Studio na App Store.',
      link: 'https://play.google.com/store/apps/details?id=br.louvorstudio.app', rotulo: 'Baixar para Android' },
    { nome: 'Só no site: e-mail', canais: { app: false, push: false, email: true },
      grupo: { onde: ['so_site'] },
      titulo: '{nome}, leve a sua banda no bolso',
      texto: 'Oi, {nome}!\n\nO Louvor Studio agora tem app para Android e iPhone. Com ele, você recebe na hora os avisos de escala e as mensagens da banda, ' +
        'e ensaia com a multitrack direto no celular. É a mesma conta que você já usa no site.\n\n' +
        'Android: https://play.google.com/store/apps/details?id=br.louvorstudio.app\niPhone: https://apps.apple.com/br/app/louvor-studio/id6826623809',
      link: 'https://play.google.com/store/apps/details?id=br.louvorstudio.app', rotulo: 'Baixar para Android' },
    { nome: 'Sem banda: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { plano: ['sem_banda'], temp: ['t_morno', 't_gelado'] },
      titulo: '{nome}, falta só entrar na sua banda',
      texto: 'Peça ao líder o código de convite e toque em Entrar com código. Se você é o líder, toque em Criar banda e convide o pessoal.',
      link: '', rotulo: '' },
    { nome: 'Sem banda: e-mail', canais: { app: false, push: false, email: true },
      grupo: { plano: ['sem_banda'], temp: ['t_morno', 't_gelado'] },
      titulo: '{nome}, falta só um passo',
      texto: 'Oi, {nome}!\n\nVocê já tem conta no Louvor Studio, mas ainda não está numa banda.\n\n' +
        '• A sua banda já usa o Louvor Studio? Peça o código de convite ao líder e toque em Entrar com código.\n' +
        '• Você é o líder? Toque em Criar banda e convide o pessoal pelo código ou pelo WhatsApp.\n\n' +
        'O Louvor Studio tem plano grátis.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' },
    { nome: 'Atenção, líderes: recado + notificação', canais: { app: true, push: true, email: false },
      grupo: { papel: ['lider'], sitb: ['s_atencao'] },
      titulo: '{nome}, confira o plano da sua banda',
      texto: 'Encontramos uma pendência no pagamento do plano. Veja os detalhes em Eu › Plano da banda. Enquanto isso, nada é apagado.',
      link: '', rotulo: '' },
    { nome: 'Atenção, líderes: e-mail', canais: { app: false, push: false, email: true },
      grupo: { papel: ['lider'], sitb: ['s_atencao'] },
      titulo: '{nome}, há uma pendência no plano da sua banda',
      texto: 'Oi, {nome}!\n\nEncontramos uma pendência no pagamento do plano da sua banda. O plano continua valendo por enquanto. Se não for resolvido, ' +
        'a banda volta ao Grátis, e nada do que vocês guardaram é apagado.\n\nOs detalhes estão em Eu › Plano da banda. Precisa de ajuda? É só responder este e-mail.',
      link: 'https://louvorstudio.app.br', rotulo: 'Abrir o Louvor Studio' }
  ];
  function novoCm() {
    var f = {}; FILTROS.forEach(function (s) { f[s.id] = {}; });
    return { modo: 'grupo', f: f, banda: '', funcao: '', etapa: '', etiqueta: '', fora: {}, escolhidas: {}, busca: '',
             canais: { app: true, push: true, email: false }, titulo: '', texto: '', link: '', rotulo: '', enviando: false };
  }
  C.cm = novoCm();

  /**
   * Temperatura de uma pessoa pela chance de assinar. Para cada banda dela (com o uso da própria pessoa):
   * cliente = banda paga, cortesia ou com pagamento com problema; em teste = quente (usou em até 2 dias) ou morno;
   * teste acabou = frio (acabou há até 7 dias) ou gelado; nunca testou = morno se usou em até 2 dias, senão gelado.
   * Vale a melhor das bandas (cliente > quente > morno > frio > gelado). Quem nunca usou fica em "nunca".
   */
  var T_ORDEM = ['cliente', 'quente', 'morno', 'frio', 'gelado'];
  function temperatura(p) {
    if (!p.ultimo_uso) return 'nunca';
    var d = dias(p.ultimo_uso), usando = d !== null && d <= 1, melhor = 'gelado';
    (p.bandas || []).forEach(function (pb) {
      var b = (C.bandas || []).find(function (x) { return x.id === pb.id; });
      if (!b || b.interna) return;
      var st = situacao(b), t;
      if (st.k === 'pagando' || st.k === 'cortesia' || st.k === 'atencao') t = 'cliente';
      else if (st.k === 'teste') t = usando ? 'quente' : 'morno';
      else if (st.k === 'acabou') t = Date.now() - ms(st.fim) <= 7 * DIA ? 'frio' : 'gelado';
      else t = usando ? 'morno' : 'gelado';
      if (T_ORDEM.indexOf(t) < T_ORDEM.indexOf(melhor)) melhor = t;
    });
    if (!(p.bandas || []).length && usando) melhor = 'morno';
    return melhor;
  }
  function casa(p, op) {
    switch (op) {
      case 't_quente': case 't_morno': case 't_frio': case 't_gelado': case 't_cliente': return temperatura(p) === op.slice(2);
      case 'lider': return !!p.lider;
      case 'liderado': return (p.bandas || []).length > 0 && !p.lider;
      case 'nunca': return !p.ultimo_uso;
      case 'pago': return !!p.plano && p.plano !== 'free';
      case 'gratis': return p.plano === 'free';
      case 's_teste': case 's_acabou': case 's_pagando': case 's_cortesia': case 's_atencao':
        return (p.bandas || []).some(function (pb) { var b = (C.bandas || []).find(function (x) { return x.id === pb.id; }); return b && !b.interna && situacao(b).k === op.slice(2); });
      case 'sem_banda': return !(p.bandas || []).length;
      case 'nova': return dias(p.criado_em) !== null && dias(p.criado_em) <= 7;
      case 'sem_resposta': return p.sem_resposta > 0;
      case 'nao_ensaiou': return p.escalas_30 > 0 && !p.ensaiei_30;
      case 'sem_celular': return !(p.celulares || []).length;
      case 'contato': return !!p.proximo_contato;
      case 'android': case 'ios': return (p.plataformas || []).indexOf(op) >= 0 || (p.celulares || []).indexOf(op) >= 0;
      case 'site': return (p.plataformas || []).indexOf('site') >= 0;
      case 'sem_entrar2': return semEntrar(p);
      case 'so_site': return (p.plataformas || []).indexOf('site') >= 0
        && !(p.plataformas || []).some(function (x) { return x === 'android' || x === 'ios'; }) && !(p.celulares || []).length;
      case 'esp_usou': case 'esp_nao':
        return (p.bandas || []).some(function (pb) {
          var b = (C.bandas || []).find(function (x) { return x.id === pb.id; });
          return b && !b.interna && usouEspaco(b) === (op === 'esp_usou');
        });
    }
    return false;
  }
  /** Quem recebe: no grupo, dentro de cada filtro vale qualquer opção marcada (ou); entre filtros, todas (e). */
  function alvo() {
    var M = C.cm, P = C.pessoas || [];
    if (M.modo === 'pessoas') return P.filter(function (p) { return M.escolhidas[p.id]; });
    return P.filter(function (p) {
      if (M.fora[p.id]) return false;
      for (var i = 0; i < FILTROS.length; i++) {
        var on = Object.keys(M.f[FILTROS[i].id]).filter(function (k) { return M.f[FILTROS[i].id][k]; });
        if (on.length && !on.some(function (op) { return casa(p, op); })) return false;
      }
      if (M.banda && !(p.bandas || []).some(function (b) { return b.id === M.banda; })) return false;
      if (M.funcao && !(p.bandas || []).some(function (b) { return (b.funcoes || []).indexOf(M.funcao) >= 0; })) return false;
      if (M.etapa && (p.etapa || 'novo') !== M.etapa) return false;
      if (M.etiqueta && (p.etiquetas || []).indexOf(M.etiqueta) < 0) return false;
      return true;
    });
  }
  function rotuloAlvo() {
    var M = C.cm;
    if (M.modo === 'pessoas') { var l = alvo(); return l.length === 1 ? l[0].nome : l.length + ' pessoas escolhidas'; }
    var partes = [];
    FILTROS.forEach(function (s) { s.ops.forEach(function (o) { if (M.f[s.id][o[0]]) partes.push(o[1].split(' · ')[0]); }); });
    if (M.banda) { var b = (C.bandas || []).find(function (x) { return x.id === M.banda; }); if (b) partes.push('Banda ' + b.nome); }
    if (M.funcao) partes.push((FUNCOES.find(function (f) { return f[0] === M.funcao; }) || [0, M.funcao])[1]);
    if (M.etapa) partes.push('Etapa ' + etapaNome(M.etapa));
    if (M.etiqueta) partes.push('Etiqueta ' + M.etiqueta);
    return partes.length ? partes.join(' · ') : 'Todas as pessoas';
  }
  /** Abrir a aba Comunicar já com estas pessoas (ficha, marcadas, listas de Acompanhar). */
  /** Comunicar com um grupo da saúde (barra da aba Números). */
  function grupoTemp(k) { irComunicar((C.pessoas || []).filter(function (p) { return saudeDe(p.ultimo_uso) === k; })); }
  function irComunicar(lista, canais) {
    var M = C.cm = Object.assign(novoCm(), { titulo: C.cm.titulo, texto: C.cm.texto, link: C.cm.link, rotulo: C.cm.rotulo });
    M.modo = 'pessoas';
    lista.forEach(function (p) { M.escolhidas[p.id] = true; });
    if (canais) M.canais = canais;
    irAba('comunicar');
  }
  function comNome(t, nome) {
    var n1 = (nome || '').trim().split(/\s+/)[0] || '';
    if (n1) return (t || '').replace(/\{nome\}/g, n1);
    var s = (t || '').replace(/^\s*\{nome\}[,!:]?\s*/, '').replace(/[,]?\s*\{nome\}/g, '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  async function chamarEmails(body) {
    var res = await sb.functions.invoke(FN_EMAILS, { body: body });
    if (res.error) {
      var t = res.error.message;
      try { t = (await res.error.context.json()).error || t; } catch (e) { /* sem corpo */ }
      throw new Error(t);
    }
    return res.data;
  }

  function comunicarView() {
    var M = C.cm;
    var lista = alvo();
    var semMail = lista.filter(function (p) { return C.semEmail[p.id]; }).length;
    var comCel = lista.filter(function (p) { return (p.celulares || []).length; }).length;
    var algumCanal = M.canais.app || M.canais.email;
    var pronto = lista.length && algumCanal && M.titulo.trim() && M.texto.trim() && !M.enviando && (!M.canais.email || !C.emailsErro) && (!M.link.trim() || /^https?:\/\/\S+$/i.test(M.link.trim()));
    var exemplo = (lista[0] && lista[0].nome) || 'Ana';

    // ---- 1. Para quem
    var modoBtn = function (m, t) { return h('button', { class: 'crm-seg2' + (M.modo === m ? ' on' : ''), 'aria-pressed': String(M.modo === m), onclick: function () { M.modo = m; render(); } }, t); };
    var paraQuem;
    if (M.modo === 'grupo') {
      var etiquetas = []; (C.pessoas || []).forEach(function (p) { (p.etiquetas || []).forEach(function (t) { if (etiquetas.indexOf(t) < 0) etiquetas.push(t); }); });
      var selF = function (rot, val, ops, on) {
        return h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, rot),
          h('select', { onchange: function (e) { on(e.target.value); M.fora = {}; render(); } }, [h('option', { value: '' }, 'Qualquer')].concat(ops.map(function (o) { return h('option', { value: o[0], selected: o[0] === val }, o[1]); }))));
      };
      paraQuem = [
        FILTROS.map(function (s) {
          return h('div', { class: 'crm-filtro' }, h('div', { class: 'muted small semi' }, s.tit),
            h('div', { class: 'crm-chips' }, s.ops.map(function (o) {
              var on = !!M.f[s.id][o[0]];
              var n = (C.pessoas || []).filter(function (p) { return casa(p, o[0]); }).length;
              return h('button', { class: 'chiptog' + (on ? ' on' : ''), 'aria-pressed': String(on), title: o[2] || null, onclick: function () { M.f[s.id][o[0]] = !on; M.fora = {}; render(); } },
                o[1], h('span', { class: 'crm-chip-n' }, String(n)));
            })));
        }),
        h('div', { class: 'crm-sels' },
          selF('Banda', M.banda, (C.bandas || []).slice().sort(function (a, b) { return a.nome.localeCompare(b.nome); }).map(function (b) { return [b.id, b.nome]; }), function (v) { M.banda = v; }),
          selF('Função', M.funcao, FUNCOES, function (v) { M.funcao = v; }),
          selF('Etapa', M.etapa, ETAPAS, function (v) { M.etapa = v; }),
          selF('Etiqueta', M.etiqueta, etiquetas.sort().map(function (t) { return [t, t]; }), function (v) { M.etiqueta = v; })),
        h('div', { class: 'muted tiny' }, 'Dentro de cada linha, vale qualquer opção marcada. Entre as linhas, a pessoa precisa atender a todas. Sem nada marcado: todas as pessoas.'),
        h('button', { class: 'crm-link', onclick: function () { var k = M.canais; C.cm = Object.assign(novoCm(), { titulo: M.titulo, texto: M.texto, link: M.link, rotulo: M.rotulo, canais: k }); render(); } }, 'Limpar os filtros')];
    } else {
      var q = M.busca.trim().toLowerCase();
      var achados = q ? (C.pessoas || []).filter(function (p) { return [p.nome, p.email, (p.bandas || []).map(function (b) { return b.nome; }).join(' ')].some(function (x) { return (x || '').toLowerCase().indexOf(q) >= 0; }); }).slice(0, 12) : [];
      var busca = h('input', { class: 'crm-in', type: 'search', value: M.busca, placeholder: 'Buscar por nome, e-mail ou banda', 'aria-label': 'Buscar pessoas',
        oninput: function (e) { M.busca = e.target.value; var pos = e.target.selectionStart; render(); var i = root.querySelector('.crm-busca-pessoa'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
      busca.classList.add('crm-busca-pessoa');
      paraQuem = [busca,
        achados.length ? h('div', { class: 'crm-lista' }, achados.map(function (p) {
          var on = !!M.escolhidas[p.id];
          return h('label', { class: 'crm-item' }, h('input', { type: 'checkbox', checked: on, onchange: function () { if (on) delete M.escolhidas[p.id]; else M.escolhidas[p.id] = true; render(); } }),
            h('span', { class: 'grow', style: { minWidth: 0 } }, h('span', { class: 'semi hi ell', style: { display: 'block' } }, p.nome),
              h('span', { class: 'muted small ell', style: { display: 'block' } }, ((p.bandas || []).map(function (b) { return b.nome; }).join(', ') || 'Sem banda') + ' · ' + p.email)),
            saudeChip(p.ultimo_uso));
        })) : q ? h('div', { class: 'muted small' }, 'Ninguém com esse nome.') : null,
        null];
    }
    var quem = h('details', { class: 'crm-quem-lista', open: M.modo === 'pessoas' ? true : null },
      h('summary', null, h('b', { class: 'hi' }, lista.length + (lista.length === 1 ? ' pessoa' : ' pessoas')), h('span', { class: 'muted small' }, ' · ' + rotuloAlvo() + (M.modo === 'grupo' ? ' · toque para ver e tirar alguém' : ''))),
      h('div', { class: 'crm-lista' }, lista.slice(0, 200).map(function (p) {
        return h('div', { class: 'crm-item' },
          h('span', { class: 'grow', style: { minWidth: 0 } }, h('span', { class: 'semi hi ell', style: { display: 'block' } }, p.nome, p.lider ? h('span', { class: 'crm-lider', html: icon('crown', 12) }) : null),
            h('span', { class: 'muted small ell', style: { display: 'block' } }, ((p.bandas || []).map(function (b) { return b.nome; }).join(', ') || 'Sem banda') + (C.semEmail[p.id] ? ' · não quer e-mails' : ''))),
          saudeChip(p.ultimo_uso),
          h('button', { class: 'crm-x', 'aria-label': 'Tirar ' + p.nome, html: icon('x', 14), onclick: function () { if (M.modo === 'pessoas') delete M.escolhidas[p.id]; else M.fora[p.id] = true; render(); } }));
      }), lista.length > 200 ? h('div', { class: 'muted small' }, 'e mais ' + (lista.length - 200)) : null));

    // ---- 2. Como e o quê
    var canal = function (k, tit, sub, dis) {
      return h('label', { class: 'crm-canal' + (M.canais[k] && !dis ? ' on' : '') + (dis ? ' dis' : '') },
        h('input', { type: 'checkbox', checked: M.canais[k] && !dis, disabled: dis, onchange: function (e) { M.canais[k] = e.target.checked; render(); } }),
        h('span', null, h('b', { class: 'hi' }, tit), h('span', { class: 'muted small', style: { display: 'block' } }, sub)));
    };
    var campo = function (rot, el) { return h('label', { class: 'crm-sel' }, h('span', { class: 'muted small' }, rot), el); };
    var titulo = h('input', { class: 'crm-in', maxlength: 80, value: M.titulo, placeholder: 'Ex.: {nome}, uma novidade para a sua banda', oninput: function (e) { M.titulo = e.target.value; atualiza(); } });
    var texto = h('textarea', { class: 'crm-in', rows: 8, maxlength: 1500, placeholder: 'Oi, {nome}!\n\nEscreva aqui. A assinatura "Equipe Louvor Studio" entra sozinha.', oninput: function (e) { M.texto = e.target.value; atualiza(); } });
    texto.value = M.texto;
    var link = h('input', { class: 'crm-in', value: M.link, placeholder: 'https://… (opcional)', oninput: function (e) { M.link = e.target.value; atualiza(); } });
    var rot = h('input', { class: 'crm-in', maxlength: 40, value: M.rotulo, placeholder: 'Ex.: Ver agora', oninput: function (e) { M.rotulo = e.target.value; atualiza(); } });
    var prevs = h('div', { class: 'crm-prevs' });
    var enviar = h('button', { class: 'btn crm-btn crm-enviar', onclick: mandar });
    var teste = M.canais.email ? h('button', { class: 'btn2 crm-btn', onclick: async function () {
      teste.disabled = true;
      try { var d = await chamarEmails({ action: 'crm', modo: 'teste', assunto: M.titulo, corpo: corpoEmail() }); toast('E-mail de teste enviado para ' + d.para + '.'); }
      catch (e) { toast(e.message); }
      teste.disabled = false;
    } }, 'Mandar e-mail de teste para mim') : null;
    function corpoEmail() { return M.texto.trim() + (M.link.trim() ? '\n\n' + (M.rotulo.trim() || 'Veja') + ': ' + M.link.trim() : ''); }
    function atualiza() {
      var ok = lista.length && algumCanal && M.titulo.trim() && M.texto.trim() && !M.enviando && (!M.canais.email || !C.emailsErro) && (!M.link.trim() || /^https?:\/\/\S+$/i.test(M.link.trim()));
      enviar.disabled = !ok;
      var partes = [];
      if (M.canais.app) partes.push('recado');
      if (M.canais.app && M.canais.push) partes.push('notificação');
      if (M.canais.email) partes.push('e-mail');
      enviar.textContent = M.enviando ? 'Enviando…' : !lista.length ? 'Escolha quem recebe' : !algumCanal ? 'Escolha um canal' : 'Enviar ' + partes.join(' + ') + ' para ' + lista.length + (lista.length === 1 ? ' pessoa' : ' pessoas');
      if (teste) teste.disabled = !M.titulo.trim() || !M.texto.trim() || !!C.emailsErro;
      var t = comNome(M.titulo, exemplo), x = comNome(M.texto, exemplo);
      var pars = x.trim().split(/\n\s*\n/).filter(Boolean);
      prevs.replaceChildren.apply(prevs, [
        M.canais.app ? h('div', null, h('div', { class: 'muted small semi', style: { marginBottom: '6px' } }, 'Como aparece no app (para ' + exemplo.split(' ')[0] + ')'),
          h('div', { class: 'crm-prev-app' }, h('div', { class: 'semi hi', style: { fontSize: '16px' } }, t || 'Título'),
            h('div', { style: { whiteSpace: 'pre-wrap', margin: '8px 0 10px' } }, x || 'O texto aparece aqui.'),
            h('div', { class: 'muted tiny' }, 'Equipe Louvor Studio'),
            h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '14px', marginTop: '10px' } }, M.link.trim() ? h('span', { class: 'accent semi small' }, M.rotulo.trim() || 'Abrir') : null, h('span', { class: 'accent semi small' }, 'Entendi')))) : null,
        M.canais.app && M.canais.push ? h('div', null, h('div', { class: 'muted small semi', style: { margin: '10px 0 6px' } }, 'Notificação no celular'),
          h('div', { class: 'crm-prev-push' }, h('span', { class: 'crm-prev-ic', html: icon('lines', 14) }), h('span', { class: 'grow', style: { minWidth: 0 } },
            h('b', { class: 'ell', style: { display: 'block' } }, t || 'Título'), h('span', { class: 'small ell', style: { display: 'block' } }, x.replace(/\s+/g, ' ').slice(0, 180) || 'Texto')))) : null,
        M.canais.email ? h('div', null, h('div', { class: 'muted small semi', style: { margin: '10px 0 6px' } }, 'Como chega por e-mail'),
          h('div', { class: 'crm-email' },
            h('div', { class: 'crm-email-cab' }, h('span', { class: 'muted small' }, 'De: Louvor Studio <contato@louvorstudio.app.br>'), h('b', null, t || 'Assunto')),
            h('div', { class: 'crm-email-corpo' }, (pars.length ? pars : ['O texto aparece aqui.']).map(function (s) { return h('p', null, s); }),
              M.link.trim() ? h('p', null, (M.rotulo.trim() || 'Veja') + ': ', h('u', null, M.link.trim())) : null,
              h('p', null, 'Deus abençoe,', h('br'), h('b', null, 'Equipe Louvor Studio'))),
            h('div', { class: 'crm-email-rod' }, 'Você recebe este e-mail porque tem uma conta no Louvor Studio. Para não receber mais, responda este e-mail com a palavra SAIR.'))) : null].filter(Boolean));
    }
    async function mandar() {
      var l = alvo(), ids = l.map(function (p) { return p.id; });
      var resumo = [];
      if (M.canais.app) resumo.push('recado no app' + (M.canais.push ? ' com notificação' : ''));
      if (M.canais.email) resumo.push('e-mail (' + (l.length - semMail) + ' pessoas' + (semMail ? '; ' + semMail + ' pediram para não receber' : '') + ')');
      if (!confirm('Enviar "' + M.titulo.trim() + '" para ' + l.length + (l.length === 1 ? ' pessoa' : ' pessoas') + ' por ' + resumo.join(' e ') + '?\n\nDepois de enviado, não volta atrás.')) return;
      M.enviando = true; atualiza();
      var feito = [];
      try {
        if (M.canais.app) {
          var r = await sb.rpc('admin_aviso_enviar', { _title: M.titulo, _body: M.texto, _link_url: M.link.trim() || null, _link_label: M.rotulo.trim() || null,
            _publico: 'pessoas', _org: null, _push: !!M.canais.push, _para: ids });
          if (r.error) throw new Error(/admin_aviso_enviar|_para|publico/.test(r.error.message) ? 'Rode as migrações 0050 e 0052 no Supabase.' : r.error.message);
          await sb.rpc('admin_crm_notas_lote', { _ids: ids, _tipo: 'mensagem', _texto: 'Recado no app' + (M.canais.push ? ' + notificação' : '') + ': ' + M.titulo.trim() });
          feito.push('recado para ' + l.length);
        }
        if (M.canais.email) {
          var env = 0, fal = 0, comMail = l.filter(function (p) { return !C.semEmail[p.id]; });
          for (var i = 0; i < comMail.length; i += 400) {
            var d = await chamarEmails({ action: 'crm', modo: 'enviar', assunto: M.titulo, corpo: corpoEmail(), grupo: rotuloAlvo(), ids: comMail.slice(i, i + 400).map(function (p) { return p.id; }) });
            env += d.enviados || 0; fal += (d.falhas || []).length;
          }
          feito.push(env + ' e-mails' + (fal ? ' (' + fal + ' com erro)' : ''));
        }
        toast('Enviado: ' + feito.join(' e ') + '.');
        M.titulo = ''; M.texto = ''; M.link = ''; M.rotulo = '';
      } catch (e) {
        toast((feito.length ? 'Enviado: ' + feito.join(' e ') + '. ' : '') + 'Erro: ' + e.message);
      }
      M.enviando = false;
      await recarregar();
    }
    setTimeout(atualiza, 0);

    // ---- Histórico (recados e e-mails juntos)
    var hist = [].concat((C.avisos || []).map(function (a) { return { tipo: 'recado', quando: a.created_at, a: a }; }),
      (C.emails || []).map(function (m) { return { tipo: 'email', quando: m.created_at, m: m }; }))
      .sort(function (x, y) { return new Date(y.quando) - new Date(x.quando); }).slice(0, 60);
    var PUB = { todos: 'Todos', lideres: 'Líderes', pagos: 'Bandas pagas', gratis: 'Grátis', banda: 'Uma banda', pessoas: 'Pessoas escolhidas' };

    return [
      C.emailsErro && M.canais.email ? h('div', { class: 'crm-aviso' }, C.emailsErro) : null,
      h('div', { class: 'crm-com' },
        h('section', { class: 'crm-painel' },
          h('div', { class: 'crm-tit' }, h('h2', null, '1. Para quem'),
            h('span', { class: 'muted small' }, 'os números de cada opção são de pessoas, não de bandas')),
          h('div', { class: 'crm-seg2s', role: 'group' }, modoBtn('grupo', 'Um grupo'), modoBtn('pessoas', 'Escolher pessoas')),
          paraQuem, quem),
        h('section', { class: 'crm-painel' },
          h('div', { class: 'crm-tit' }, h('h2', null, '2. Por onde e o quê')),
          h('label', { class: 'crm-sel crm-modelos' }, h('span', { class: 'muted small' }, 'Texto pronto (preenche o texto e marca o público)'),
            h('select', { 'aria-label': 'Texto pronto', onchange: function (e) {
              var m = MODELOS[Number(e.target.value)];
              e.target.value = '';
              if (!m) return;
              if ((M.titulo.trim() || M.texto.trim()) && !confirm('Trocar o que está escrito pelo texto pronto "' + m.nome + '"?')) return;
              M.canais = Object.assign({}, m.canais); M.titulo = m.titulo; M.texto = m.texto; M.link = m.link; M.rotulo = m.rotulo;
              // Texto pronto com público: em "Um grupo", limpa os filtros e marca só o público do texto (dá para mudar depois).
              if (m.grupo && M.modo === 'grupo') {
                FILTROS.forEach(function (g) { M.f[g.id] = {}; });
                Object.keys(m.grupo).forEach(function (k) { m.grupo[k].forEach(function (op) { M.f[k][op] = true; }); });
                M.fora = {};
              }
              render();
            } }, h('option', { value: '' }, 'Escolher um texto pronto…'),
              // Agrupa pelo começo do nome ("Quentes, líderes: e-mail" → grupo "Quentes", opção "líderes: e-mail").
              MODELOS.reduce(function (gs, m, i) {
                var g = m.nome.split(/[,:]/)[0], resto = m.nome.slice(g.length).replace(/^[,:]\s*/, '');
                var og = gs.find(function (x) { return x.label === g; });
                if (!og) { og = h('optgroup', { label: g }); gs.push(og); }
                og.appendChild(h('option', { value: String(i) }, resto || m.nome));
                return gs;
              }, []))),
          h('div', { class: 'crm-canais' },
            canal('app', 'Recado no app', 'Janela ao abrir o app, uma vez só'),
            canal('push', 'Notificação no celular', M.canais.app ? comCel + ' de ' + lista.length + ' têm notificação ligada' : 'Vai junto com o recado', !M.canais.app),
            canal('email', 'E-mail', (lista.length - semMail) + ' de ' + lista.length + ' recebem' + (semMail ? ' (' + semMail + ' pediram para sair)' : ''))),
          campo(M.canais.email ? 'Título / assunto do e-mail' : 'Título', titulo),
          campo('Texto (deixe uma linha em branco entre os parágrafos)', texto),
          h('div', { class: 'crm-sels', style: { gridTemplateColumns: '2fr 1fr' } }, campo('Link (opcional)', link), campo('Texto do botão', rot)),
          h('div', { class: 'muted tiny' }, 'Escreva {nome} onde quiser o primeiro nome de cada pessoa. Sai sempre como Louvor Studio, assinado "Equipe Louvor Studio".'),
          prevs,
          h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, teste, enviar))),
      h('section', { class: 'crm-painel' },
        h('div', { class: 'crm-tit' }, h('h2', null, 'Enviados'), h('span', { class: 'muted small' }, 'recados e e-mails; cada envio também fica anotado na ficha de quem recebeu')),
        hist.length ? h('div', { class: 'crm-lista' }, hist.map(function (x) {
          if (x.tipo === 'recado') {
            var a = x.a;
            return h('div', { class: 'crm-item', style: { opacity: a.ativo ? 1 : 0.6 } },
              h('span', { class: 'crm-tipo t-mensagem' }, a.com_push ? 'Recado + notif.' : 'Recado'),
              h('span', { class: 'grow', style: { minWidth: 0 } }, h('span', { class: 'semi hi ell', style: { display: 'block' } }, a.title + (a.ativo ? '' : ' (encerrado)')),
                h('span', { class: 'muted small' }, dataHora(a.created_at) + ' · ' + (PUB[a.publico] || a.publico) + (a.banda ? ': ' + a.banda : '') + ' · viram ' + a.vistos + ' de ' + a.alvo)),
              h('button', { class: 'btn2 crm-btn', onclick: async function () {
                if (a.ativo && !confirm('Encerrar "' + a.title + '"? Quem ainda não viu deixa de ver.')) return;
                var r = await sb.rpc('admin_aviso_ativo', { _id: a.id, _ativo: !a.ativo });
                if (r.error) toast(r.error.message); else recarregar();
              } }, a.ativo ? 'Encerrar' : 'Reativar'));
          }
          var m = x.m;
          return h('details', { class: 'crm-enviado' },
            h('summary', null, h('span', { class: 'crm-tipo t-email' }, 'E-mail'),
              h('span', { class: 'grow', style: { minWidth: 0 } }, h('span', { class: 'semi hi ell', style: { display: 'block' } }, m.assunto),
                h('span', { class: 'muted small' }, dataHora(m.created_at) + ' · ' + (m.grupo || '') + ' · ' + m.enviados + ' de ' + m.pessoas + ' enviados' + (m.falhas ? ' · ' + m.falhas + ' com erro' : '')))),
            h('div', { class: 'small', style: { whiteSpace: 'pre-wrap', padding: '6px 0 10px', color: 'var(--text)' } }, m.corpo));
        })) : h('div', { class: 'muted small' }, 'Nada enviado ainda.'))];
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var m = document.querySelector('.crm-fundo .crm-modal');
    if (m) { m.parentNode.remove(); return; }
    if (C.ficha) { C.ficha = null; render(); }
  });

  load();
})();
