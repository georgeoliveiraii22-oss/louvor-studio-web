// Louvor Studio — painel de administração (louvorstudio.app.br/admin): todas as bandas e o plano de cada uma.
// Só abre para quem está em private.admins (migração 0023): as funções admin_* do banco conferem o login;
// sem estar lá, o banco responde "sem permissão". Usa o mesmo login do site (mesma sessão salva no navegador).
(function () {
  'use strict';
  var cfg = window.LOUVOR_CONFIG;
  var sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'louvor-web-auth' } });
  var P = window.LSPlanos;
  var GB = 1073741824;
  var root = document.getElementById('adm');
  var A = { orgs: [], q: '', plan: 'todos', me: null };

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
  function bytes(n) {
    if (n >= GB) return (n / GB).toFixed(n >= 10 * GB ? 0 : 1).replace('.', ',') + ' GB';
    if (n >= 1048576) return Math.round(n / 1048576) + ' MB';
    return Math.round(n / 1024) + ' KB';
  }
  function plano(id) { return P.achar(id); }
  function extrasOf(o) {
    var base = plano(o.plan).gb * GB;
    // a cortesia de espaço (0067) não é espaço extra pago
    return o.plan === 'free' ? 0 : Math.max(0, Math.round((o.storage_limit_bytes - Number(o.bonus_storage_bytes || 0) - base) / (50 * GB)));
  }
  function mensal(planId, extras) { var p = plano(planId); return p.mensal ? p.mensal + extras * P.EXTRA.mensal : 0; }
  function toast(t) {
    var el = h('div', { class: 'toast show' }, t);
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }
  function msg(title, text, link) {
    root.replaceChildren(h('div', { class: 'adm-msg' }, h('img', { class: 'logo-img', src: '/icon.svg', width: 36, height: 36, alt: '' }),
      h('h1', null, title), h('p', null, text), link ? h('a', { class: 'btn', href: link[1] }, link[0]) : null));
  }
  var ICONS = {
    lines: '<path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', check: '<path d="M20 6 9 17l-5-5"/>'
  };
  function icon(n, s) { return '<svg class="i" width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  // ------------------------------------------------------------------ Carregar
  async function load() {
    var s = await sb.auth.getSession();
    if (!s.data.session) { msg('Entre no site primeiro', 'O painel usa o mesmo login do Louvor Studio. Entre com a sua conta e volte para esta página.', ['Abrir o Louvor Studio', '../']); return; }
    A.me = s.data.session.user;
    var ok = await sb.rpc('admin_is');
    if (ok.error) { msg('Painel ainda não instalado', 'Falta rodar a migração 0023 no Supabase (SQL Editor).'); return; }
    if (!ok.data) { msg('Sem acesso', 'Esta conta (' + A.me.email + ') não é administradora do Louvor Studio.', ['Voltar ao app', '../']); return; }
    var r = await sb.rpc('admin_orgs');
    if (r.error) { msg('Não deu para carregar', r.error.message); return; }
    A.orgs = r.data || [];
    render();
  }

  // ------------------------------------------------------------------ Tela
  function render() {
    var list = A.orgs.filter(function (o) {
      if (A.plan !== 'todos' && o.plan !== A.plan) return false;
      var q = A.q.trim().toLowerCase();
      return !q || [o.name, o.leader_name, o.leader_email].some(function (x) { return (x || '').toLowerCase().indexOf(q) >= 0; });
    });
    var pagantes = A.orgs.filter(function (o) { return o.plan !== 'free'; });
    var receita = pagantes.reduce(function (s, o) { return s + mensal(o.plan, extrasOf(o)); }, 0);
    var usado = A.orgs.reduce(function (s, o) { return s + Number(o.storage_used || 0); }, 0);

    var search = h('label', { class: 'adm-search' }, h('span', { html: icon('search', 18) }),
      h('input', { type: 'search', placeholder: 'Buscar banda, líder ou e-mail', value: A.q, 'aria-label': 'Buscar',
        oninput: function (e) { A.q = e.target.value; renderList(); } }));
    var chips = h('div', { class: 'hscroll' }, [['todos', 'Todos']].concat(P.PLANOS.map(function (p) { return [p.id, p.nome]; })).map(function (c) {
      var n = c[0] === 'todos' ? A.orgs.length : A.orgs.filter(function (o) { return o.plan === c[0]; }).length;
      return h('button', { class: 'chiptog' + (A.plan === c[0] ? ' on' : ''), onclick: function () { A.plan = c[0]; render(); } }, c[1] + ' (' + n + ')');
    }));
    var listBox = h('div', { class: 'adm-list' });
    function renderList() {
      var q = A.q.trim().toLowerCase();
      var l = A.orgs.filter(function (o) {
        if (A.plan !== 'todos' && o.plan !== A.plan) return false;
        return !q || [o.name, o.leader_name, o.leader_email].some(function (x) { return (x || '').toLowerCase().indexOf(q) >= 0; });
      });
      listBox.replaceChildren.apply(listBox, l.length ? l.map(row) : [h('div', { class: 'empty' }, 'Nenhuma banda encontrada.')]);
    }

    root.replaceChildren(
      h('header', { class: 'adm-top' }, h('div', { class: 'wrap' },
        h('img', { class: 'logo-img', src: '/icon.svg', width: 36, height: 36, alt: '' }),
        h('div', { class: 'grow' }, h('div', { class: 'brand' }, 'Administração'), h('div', { class: 'muted small' }, A.me.email)),
        h('a', { class: 'btn', href: 'crm/', style: { minHeight: '40px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' } }, 'CRM'),
        h('a', { class: 'btn2', href: '../', style: { minHeight: '40px', textDecoration: 'none' } }, 'Voltar ao app'))),
      h('main', { class: 'wrap adm-main' },
        h('section', { class: 'adm-stats' },
          stat('Bandas', String(A.orgs.length)),
          stat('Em plano pago', String(pagantes.length)),
          stat('Receita por mês', P.reais(receita), 'estimada, pelos planos marcados'),
          stat('Espaço usado', bytes(usado))),
        legacyBox(),
        errosBox(),
        avisoBox(),
        pesquisaBox(),
        opiniaoBox(),
        bibliotecaBox(),
        playBox(),
        h('div', { class: 'adm-filters' }, search, chips),
        listBox));
    renderList();
  }

  // ------------------------------------------------------------------ Google Play: criar os planos (função google, 0063)
  // Uma vez só, depois que a conta de serviço (segredo GOOGLE_PLAY_SA) estiver na função `google`: cria as assinaturas
  // banda, ministerio e igreja (mensal e anual, preço em reais, Brasil) e ativa. Pode tocar de novo: o que existe fica.
  var GP = { busy: false, out: null };
  function playBox() {
    if (GP.box) return GP.box;
    var box = GP.box = h('section', { class: 'adm-legacy' });
    function paint() {
      box.replaceChildren(
        h('div', { class: 'semi hi' }, 'Assinaturas pela Google Play'),
        h('div', { class: 'muted small' }, 'Cria na Play os 6 planos (Banda, Ministério e Igreja, mensal e anual), com os preços do site, à venda no Brasil. Só funciona depois que a chave da conta de serviço estiver na função google do Supabase.'),
        h('pre', { class: 'small', style: { whiteSpace: 'pre-wrap', margin: '6px 0', display: GP.out ? '' : 'none' } }, GP.out || ''),
        h('button', { class: 'btn2', disabled: GP.busy, onclick: async function () {
          GP.busy = true; GP.out = 'Criando…'; paint();
          try {
            var r = await sb.functions.invoke('google-payment', { body: { action: 'criar_planos' } });
            var d = r.data || {};
            if (r.error && !d.passos) {
              var t = ''; try { t = (await r.error.context.json()).error; } catch (x) { t = r.error.message; }
              GP.out = 'Não deu: ' + t;
            } else GP.out = (d.passos || []).join(String.fromCharCode(10)) || JSON.stringify(d);
          } catch (e) { GP.out = 'Não deu: ' + (e.message || e); }
          GP.busy = false; paint();
        } }, GP.busy ? 'Criando…' : 'Criar os planos na Google Play'));
    }
    paint();
    return box;
  }

  // ------------------------------------------------------------------ Áudios antigos → R2 (migração 0039)
  // Cada arquivo: baixa do Supabase, envia ao R2 por um link da função r2, a função confere o tamanho e
  // marca o arquivo como R2; só então a cópia antiga sai do Supabase. Falhou no meio? O arquivo fica onde estava.
  var M = { list: null, busy: false, done: 0, fail: 0, bytes: 0, err: null };
  function legacyBox() {
    if (M.box) return M.box;
    var box = M.box = h('section', { class: 'adm-legacy' });
    function paint() {
      var n = M.list ? M.list.length : 0;
      var total = M.list ? M.list.reduce(function (s, f) { return s + Number(f.size_bytes || 0); }, 0) : 0;
      box.replaceChildren(
        h('div', { class: 'grow' },
          h('div', { class: 'semi' }, 'Áudios antigos no Supabase'),
          h('div', { class: 'muted small' }, M.list === null ? 'Conferindo…'
            : M.busy ? 'Movendo para o R2: ' + (M.done + M.fail) + ' de ' + n + (M.fail ? ' (' + M.fail + ' com erro)' : '') + '. Deixe esta página aberta.'
            : n ? n + (n === 1 ? ' arquivo' : ' arquivos') + ' (' + bytes(total) + ') ainda no Supabase. Mover deixa o download mais barato.'
            : 'Nenhum: todos os áudios estão no R2.'),
          M.err ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, M.err) : null),
        M.list && M.list.length && !M.busy ? h('button', { class: 'btn', onclick: run }, 'Mover para o R2') : null);
    }
    async function check() {
      var r = await sb.rpc('admin_legacy_files', { _limit: 2000 });
      if (r.error) { M.list = []; M.err = /admin_legacy_files/.test(r.error.message) ? 'Rode a migração 0039 no Supabase.' : r.error.message; }
      else M.list = r.data || [];
      paint();
    }
    async function call(body) {
      var res = await sb.functions.invoke('r2', { body: body });
      if (res.error) {
        var t = res.error.message;
        try { t = (await res.error.context.json()).error || t; } catch (e) { /* sem corpo */ }
        throw new Error(t);
      }
      return res.data;
    }
    async function moveOne(f) {
      var got = await sb.storage.from('audio').download(f.object_key);
      if (got.error) throw new Error('baixar: ' + got.error.message);
      var up = await call({ action: 'admin_move_upload', file_id: f.id });
      var put = await fetch(up.url, { method: 'PUT', body: got.data });
      if (!put.ok) throw new Error('enviar ao R2: ' + put.status);
      var ok = await call({ action: 'admin_move_confirm', file_id: f.id });
      if (!ok.ok) throw new Error('confirmar');
      // A cópia antiga só sai depois que o arquivo já aponta para o R2.
      await sb.storage.from('audio').remove([f.object_key]);
    }
    async function run() {
      if (!confirm('Mover ' + M.list.length + ' áudios antigos para o R2? Deixe a página aberta até terminar.')) return;
      M.busy = true; M.done = 0; M.fail = 0; M.err = null; paint();
      for (var i = 0; i < M.list.length; i++) {
        try { await moveOne(M.list[i]); M.done++; } catch (e) { M.fail++; M.err = (M.list[i].object_key.split('/').pop()) + ': ' + e.message; }
        paint();
      }
      M.busy = false;
      toast(M.fail ? M.done + ' movidos, ' + M.fail + ' com erro.' : M.done + ' áudios movidos para o R2.');
      M.list = null; paint(); check();
    }
    if (M.list === null && !M.busy) check(); else paint();
    paint();
    return box;
  }
  // ------------------------------------------------------------------ E-mail de opinião (migração 0047)
  // Quem criou conta nos últimos 7 dias. Primeiro "Mandar só para mim (teste)"; depois "Enviar". Cada pessoa recebe
  // uma vez só (o servidor anota). Quem envia é a função `emails` (endereço quick-function), pelo Brevo.
  var FN_EMAILS = 'quick-function';
  var O = { list: null, busy: false, err: null, testou: false, fora: {}, aberto: false };
  // ------------------------------------------------------------------ Mensagem para os usuários (migração 0050)
  // Aparece numa janela quando a pessoa abre o app (uma vez só) e pode ir também como notificação.
  var AV = { list: null, busy: false, err: null, f: { title: '', body: '', link: '', label: '', publico: 'todos', org: '', push: true }, alcance: null };
  var PUBLICOS = [['todos', 'Todos os usuários'], ['lideres', 'Só os líderes'], ['pagos', 'Bandas em plano pago'], ['gratis', 'Bandas no Grátis'], ['banda', 'Uma banda']];
  var Q = { dados: null, err: null, aberto: false };
  function avisoBox() {
    // Recados, notificações e e-mails agora ficam no CRM › Comunicar (grupos combinados e pessoas escolhidas).
    return h('section', { class: 'adm-legacy' },
      h('div', { class: 'grow' }, h('div', { class: 'semi' }, 'Recados, notificações e e-mails'),
        h('div', { class: 'muted small' }, 'Agora ficam no CRM › Comunicar: escolha um grupo (líderes, liderados, quentes, frios, pagos, por banda…) ou pessoas uma a uma, e mande recado no app, notificação e e-mail de uma vez.')),
      h('a', { class: 'btn', href: 'crm/#comunicar', style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center', minHeight: '40px' } }, 'Abrir o Comunicar'));
  }
  function avisoBoxAntigo() {
    if (AV.box) return AV.box;
    var box = AV.box = h('section', { class: 'adm-legacy adm-biblioteca' });
    function campo(rotulo, el) { return h('label', { class: 'small', style: { display: 'grid', gap: '4px', width: '100%' } }, rotulo, el); }
    function paint() {
      var f = AV.f;
      var titulo = h('input', { class: 'input', maxlength: 80, value: f.title, placeholder: 'Ex.: Novidade: Biblioteca do Louvor Studio', disabled: AV.busy, oninput: function (e) { f.title = e.target.value; marca(); } });
      var texto = h('textarea', { class: 'input', maxlength: 1500, rows: 5, placeholder: 'O que você quer contar para as bandas', disabled: AV.busy, style: { resize: 'vertical', minHeight: '110px', paddingTop: '10px' }, oninput: function (e) { f.body = e.target.value; marca(); } });
      texto.value = f.body;
      var link = h('input', { class: 'input', value: f.link, placeholder: 'https://… (opcional)', disabled: AV.busy, oninput: function (e) { f.link = e.target.value; marca(); } });
      var rot = h('input', { class: 'input', maxlength: 40, value: f.label, placeholder: 'Texto do botão (ex.: Ver agora)', disabled: AV.busy, oninput: function (e) { f.label = e.target.value; } });
      var pub = h('select', { class: 'input', disabled: AV.busy, onchange: function (e) { f.publico = e.target.value; alcance(); paint(); } },
        PUBLICOS.map(function (p) { return h('option', { value: p[0], selected: p[0] === f.publico }, p[1]); }));
      var banda = f.publico === 'banda' ? h('select', { class: 'input', disabled: AV.busy, onchange: function (e) { f.org = e.target.value; alcance(); } },
        [h('option', { value: '' }, 'Escolha a banda…')].concat(A.orgs.slice().sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); })
          .map(function (o) { return h('option', { value: o.id, selected: o.id === f.org }, o.name); }))) : null;
      var push = h('label', { class: 'row small', style: { gap: '8px' } }, h('input', { type: 'checkbox', checked: f.push, disabled: AV.busy, onchange: function (e) { f.push = e.target.checked; } }), 'Mandar também como notificação no celular');
      var enviar = h('button', { class: 'btn', disabled: true, onclick: mandar }, 'Enviar');
      var info = h('div', { class: 'muted small' });
      function marca() {
        var okLink = !f.link.trim() || /^https?:\/\/\S+$/i.test(f.link.trim());
        enviar.disabled = AV.busy || !f.title.trim() || !f.body.trim() || !okLink || (f.publico === 'banda' && !f.org);
        info.textContent = !okLink ? 'O link precisa começar com https://' : AV.alcance ? 'Vai para ' + AV.alcance.pessoas + (AV.alcance.pessoas === 1 ? ' pessoa' : ' pessoas') + ' (' + AV.alcance.com_notificacao + ' com notificação ligada no celular). Aparece quando abrirem o app, uma vez só.' : '';
      }
      AV.marca = marca;
      var kids = [h('div', { class: 'semi' }, 'Mensagem para os usuários'),
        h('div', { class: 'muted small' }, 'Aparece numa janela quando a pessoa abre o app (site, Android e iPhone), uma vez só, assinada "Equipe Louvor Studio". Pode ir também como notificação.'),
        campo('Título', titulo), campo('Mensagem', texto),
        h('div', { class: 'row', style: { gap: '8px', width: '100%', flexWrap: 'wrap' } }, h('div', { class: 'grow', style: { minWidth: '220px' } }, campo('Link (opcional)', link)), h('div', { style: { minWidth: '200px' } }, campo('Botão do link', rot))),
        campo('Para quem', pub), banda, push,
        h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap' } }, enviar, info),
        AV.err ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, AV.err) : null];
      if (AV.list && AV.list.length) {
        kids.push(h('div', { class: 'semi small', style: { marginTop: '8px' } }, 'Enviadas'));
        kids.push(h('div', { style: { width: '100%', display: 'grid', gap: '6px' } }, AV.list.map(function (a) {
          var quem = (PUBLICOS.find(function (p) { return p[0] === a.publico; }) || [0, a.publico])[1] + (a.banda ? ': ' + a.banda : '');
          return h('div', { class: 'row', style: { gap: '10px', padding: '8px 10px', borderRadius: '10px', background: 'var(--control)', flexWrap: 'wrap', opacity: a.ativo ? 1 : 0.6 } },
            h('div', { class: 'grow', style: { minWidth: '220px' } },
              h('div', { class: 'semi' }, a.title + (a.ativo ? '' : ' (encerrada)')),
              h('div', { class: 'muted small' }, new Date(a.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + quem + (a.com_push ? ' · com notificação' : '') + ' · viram ' + a.vistos + ' de ' + a.alvo)),
            h('button', { class: 'btn2', disabled: AV.busy, onclick: function () { ativo(a, !a.ativo); } }, a.ativo ? 'Encerrar' : 'Reativar'));
        })));
      }
      box.replaceChildren.apply(box, kids.filter(Boolean));
      marca();
    }
    async function alcance() {
      AV.alcance = null; if (AV.marca) AV.marca();
      if (AV.f.publico === 'banda' && !AV.f.org) return;
      var r = await sb.rpc('admin_aviso_alcance', { _publico: AV.f.publico, _org: AV.f.publico === 'banda' ? AV.f.org : null });
      if (r.error) { AV.err = /admin_aviso_alcance/.test(r.error.message) ? 'Rode a migração 0050 no Supabase.' : r.error.message; paint(); return; }
      AV.alcance = r.data && r.data[0]; if (AV.marca) AV.marca();
    }
    async function lista() {
      var r = await sb.rpc('admin_avisos_lista');
      if (!r.error) { AV.list = r.data || []; paint(); }
    }
    async function mandar() {
      var f = AV.f, n = AV.alcance ? AV.alcance.pessoas : '?';
      if (!confirm('Enviar "' + f.title.trim() + '" para ' + n + ' pessoa(s)' + (f.push ? ', com notificação no celular' : '') + '? Depois de enviada, a notificação não volta atrás.')) return;
      AV.busy = true; AV.err = null; paint();
      var r = await sb.rpc('admin_aviso_enviar', { _title: f.title, _body: f.body, _link_url: f.link || null, _link_label: f.label || null,
        _publico: f.publico, _org: f.publico === 'banda' ? f.org : null, _push: f.push });
      AV.busy = false;
      if (r.error) { AV.err = r.error.message; paint(); return; }
      toast('Mensagem enviada.');
      AV.f = { title: '', body: '', link: '', label: '', publico: f.publico, org: f.org, push: f.push };
      lista();
    }
    async function ativo(a, on) {
      if (!on && !confirm('Encerrar "' + a.title + '"? Quem ainda não viu deixa de ver.')) return;
      AV.busy = true; paint();
      var r = await sb.rpc('admin_aviso_ativo', { _id: a.id, _ativo: on });
      AV.busy = false;
      if (r.error) { AV.err = r.error.message; }
      lista();
    }
    paint(); alcance(); lista();
    return box;
  }

  // ------------------------------------------------------------------ Falhas e travamentos (crash_reports, 0066)
  // O app manda quando fecha sozinho (falha), quando trava (Android 0.49.1+) e alguns avisos (ex.: compra não
  // confirmada). Relatórios com a mesma causa ficam num grupo só: quantas vezes, versões, celulares e a última.
  var ER = { list: null, err: null, tipo: 'todos', plat: 'todas', dias: 30, aberto: {}, busy: false };
  function errosBox() {
    if (ER.box) return ER.box;
    var box = ER.box = h('section', { class: 'adm-legacy adm-pesquisa adm-erros' });
    function tipo(r) {
      var t = r.report || '';
      return /^Travamento/.test(t) ? 'travamento' : /^Aviso:/.test(t) ? 'aviso' : 'falha';
    }
    function plat(r) { return /^iOS/.test(r.android || '') ? 'iphone' : 'android'; }
    // A causa: a primeira linha do nosso código na pilha (senão a primeira linha da pilha) + o erro.
    function causa(r) {
      var t = r.report || '', linhas = t.split('\n');
      var tp = tipo(r);
      if (tp === 'aviso') return linhas[0].replace(/^Aviso:\s*/, '');
      var main = tp === 'travamento' ? (t.split(/\n"main"/)[1] || t) : t;
      var nosso = (main.match(/at (br\.louvorstudio[^\n(]*)/) || main.match(/at ([^\n(]+)/) || [])[1];
      var erro = tp === 'falha' ? ((linhas.find(function (l) { return /Exception|Error|Fatal|signal/i.test(l); }) || linhas[1] || '').trim()) : '';
      return [nosso ? nosso.trim() : '', erro.replace(/^Thread:.*$/, '').slice(0, 160)].filter(Boolean).join(' — ') || linhas[0].slice(0, 160);
    }
    function quando(iso) { return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); }
    function grupos() {
      var m = {};
      (ER.list || []).forEach(function (r) {
        if (ER.tipo !== 'todos' && tipo(r) !== ER.tipo) return;
        if (ER.plat !== 'todas' && plat(r) !== ER.plat) return;
        var k = tipo(r) + '|' + plat(r) + '|' + causa(r);
        (m[k] = m[k] || { chave: k, tipo: tipo(r), plat: plat(r), causa: causa(r), itens: [] }).itens.push(r);
      });
      return Object.keys(m).map(function (k) { return m[k]; })
        .sort(function (a, b) { return b.itens.length - a.itens.length || (b.itens[0].happened_at > a.itens[0].happened_at ? 1 : -1); });
    }
    function unicos(l, f) {
      var s = {}; l.forEach(function (x) { var v = f(x); if (v) s[v] = (s[v] || 0) + 1; });
      return Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }).map(function (v) { return s[v] > 1 ? v + ' (' + s[v] + ')' : v; }).join(', ');
    }
    var ROT = { travamento: 'Travamento', falha: 'Falha', aviso: 'Aviso' };
    function chip(valor, atual, rotulo, set) {
      return h('button', { class: 'chiptog' + (valor === atual ? ' on' : ''), onclick: function () { set(valor); paint(); } }, rotulo);
    }
    function paint() {
      var l = ER.list || [];
      var nT = l.filter(function (r) { return tipo(r) === 'travamento'; }).length, nF = l.filter(function (r) { return tipo(r) === 'falha'; }).length;
      var cab = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', width: '100%' } },
        h('div', { class: 'grow', style: { minWidth: '220px' } }, h('div', { class: 'semi' }, 'Falhas e travamentos do app'),
          h('div', { class: 'muted small' }, ER.list === null ? (ER.err || 'Conferindo…') : !l.length ? 'Nada nos últimos ' + ER.dias + ' dias.' :
            l.length + ' nos últimos ' + ER.dias + ' dias · ' + nF + (nF === 1 ? ' falha' : ' falhas') + ' · ' + nT + (nT === 1 ? ' travamento' : ' travamentos'))),
        h('select', { class: 'input', style: { width: 'auto', minHeight: '40px' }, onchange: function (e) { ER.dias = +e.target.value; carregar(); } },
          [7, 30, 90, 365].map(function (d) { return h('option', { value: d, selected: d === ER.dias }, d === 365 ? 'Último ano' : 'Últimos ' + d + ' dias'); })),
        h('button', { class: 'btn2', onclick: carregar }, 'Atualizar'));
      var kids = [cab];
      if (l.length) {
        kids.push(h('div', { class: 'hscroll' },
          chip('todos', ER.tipo, 'Tudo', function (v) { ER.tipo = v; }), chip('travamento', ER.tipo, 'Travamentos', function (v) { ER.tipo = v; }),
          chip('falha', ER.tipo, 'Falhas', function (v) { ER.tipo = v; }), chip('aviso', ER.tipo, 'Avisos', function (v) { ER.tipo = v; }),
          chip('todas', ER.plat, 'Android e iPhone', function (v) { ER.plat = v; }), chip('android', ER.plat, 'Android', function (v) { ER.plat = v; }),
          chip('iphone', ER.plat, 'iPhone', function (v) { ER.plat = v; })));
        var gs = grupos();
        kids.push(h('div', { class: 'adm-pesq-lista' }, gs.length ? gs.map(grupo) : [h('div', { class: 'muted small' }, 'Nada com esse filtro.')]));
      }
      box.replaceChildren.apply(box, kids);
    }
    function grupo(g) {
      var aberto = !!ER.aberto[g.chave];
      var ult = g.itens[0];
      return h('div', { class: 'adm-pesq-item adm-erro ' + g.tipo },
        h('div', { class: 'row', style: { gap: '8px', alignItems: 'flex-start' } },
          h('div', { class: 'grow' },
            h('div', { class: 'semi' }, h('span', { class: 'adm-erro-tag' }, ROT[g.tipo] + ' · ' + (g.plat === 'iphone' ? 'iPhone' : 'Android')),
              ' ', g.itens.length + (g.itens.length === 1 ? ' vez' : ' vezes')),
            h('div', { class: 'mono small', style: { overflowWrap: 'anywhere' } }, g.causa)),
          h('span', { class: 'muted small', style: { whiteSpace: 'nowrap' } }, 'Última: ' + quando(ult.happened_at))),
        h('div', { class: 'muted small' }, 'Versões: ' + (unicos(g.itens, function (r) { return r.app_version; }) || '?') +
          ' · Celulares: ' + (unicos(g.itens, function (r) { return [r.device, r.android].filter(Boolean).join(' · '); }) || '?') +
          ' · Pessoas: ' + (unicos(g.itens, function (r) { return r.pessoa; }) || '—')),
        h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn2', onclick: function () { ER.aberto[g.chave] = !aberto; paint(); } }, aberto ? 'Esconder os detalhes' : 'Ver os detalhes'),
          h('button', { class: 'btn2', onclick: function () { copiar(ult.report); } }, 'Copiar o último'),
          h('button', { class: 'btn2', disabled: ER.busy, onclick: function () { resolver(g); } }, 'Resolvido (apagar o grupo)')),
        aberto ? h('div', { style: { display: 'grid', gap: '8px' } }, g.itens.slice(0, 20).map(function (r) {
          return h('div', null,
            h('div', { class: 'muted small' }, quando(r.happened_at) + ' · ' + (r.app_version || '?') + ' · ' + [r.device, r.android].filter(Boolean).join(' · ') + (r.pessoa ? ' · ' + r.pessoa : '')),
            h('pre', { class: 'adm-erro-pre' }, r.report));
        })) : null);
    }
    function copiar(t) {
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Copiado. Cole na conversa com o Claude.'); },
        function () { toast('Não deu para copiar: abra os detalhes e selecione o texto.'); });
    }
    async function resolver(g) {
      if (!confirm('Apagar os ' + g.itens.length + ' relatório(s) deste grupo? Faça isso depois que a correção estiver no ar.')) return;
      ER.busy = true; paint();
      var r = await sb.rpc('admin_erros_apagar', { _ids: g.itens.map(function (x) { return x.id; }) });
      ER.busy = false;
      if (r.error) { toast(r.error.message); paint(); return; }
      toast(r.data + ' relatório(s) apagado(s).');
      carregar();
    }
    async function carregar() {
      var r = await sb.rpc('admin_erros', { _dias: ER.dias });
      if (r.error) { ER.list = null; ER.err = /admin_erros/.test(r.error.message) ? 'Rode a migração 0066 no Supabase.' : r.error.message; }
      else { ER.list = r.data || []; ER.err = null; }
      paint();
    }
    paint(); carregar();
    return box;
  }

  function pesquisaBox() {
    if (Q.box) return Q.box;
    var box = Q.box = h('section', { class: 'adm-legacy adm-pesquisa' });
    var NOMES = { escalas: 'Escalas', repertorio: 'Repertório', multitrack: 'Ensaio com multitrack', biblioteca: 'Biblioteca', conversa: 'Conversa', conhecendo: 'Ainda conhecendo',
      muito_facil: 'Muito fácil', facil: 'Fácil', mais_ou_menos: 'Mais ou menos', dificil: 'Difícil', iphone: 'iPhone', android: 'Android', computador: 'Computador', navegador: 'Navegador do celular' };
    function contagem(titulo, o) {
      var k = Object.keys(o || {}).sort(function (a, b) { return o[b] - o[a]; });
      return k.length ? h('div', { class: 'small', style: { width: '100%' } }, h('b', null, titulo + ': '), k.map(function (x) { return (NOMES[x] || x) + ' ' + o[x]; }).join(' · ')) : null;
    }
    function num(rotulo, valor) { return h('div', null, h('b', null, String(valor)), h('span', { class: 'muted small' }, rotulo)); }
    function marcas(l) { return (l || []).map(function (x) { return NOMES[x] || x; }).join(', '); }
    function paint() {
      var d = Q.dados;
      var cab = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', width: '100%' } },
        h('div', { class: 'grow', style: { minWidth: '220px' } }, h('div', { class: 'semi' }, 'Pesquisa de satisfação'),
          h('div', { class: 'muted small' }, !d ? (Q.err || 'Conferindo…') : d.total ? d.total + (d.total === 1 ? ' resposta' : ' respostas') : 'Nenhuma resposta ainda. Envie pelo CRM › Comunicar.')),
        h('button', { class: 'btn2', onclick: carregar }, 'Atualizar'),
        d && d.total ? h('button', { class: 'btn2', onclick: function () { Q.aberto = !Q.aberto; paint(); } }, Q.aberto ? 'Esconder as respostas' : 'Ver as respostas') : null,
        h('a', { class: 'btn2', href: '../pesquisa/', target: '_blank', rel: 'noopener', style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center' } }, 'Abrir a página'));
      var kids = [cab];
      if (d && d.total) {
        var nps = Math.round((d.promotores - d.detratores) * 100 / d.total);
        kids.push(h('div', { class: 'adm-pesq-nums' }, num('Nota média', String(d.media).replace('.', ',')), num('NPS (de -100 a 100)', nps),
          num('Indicam (9 e 10)', d.promotores), num('Neutros (7 e 8)', d.neutros), num('Insatisfeitos (0 a 6)', d.detratores)));
        kids.push(contagem('Mais usam', d.usa), contagem('Facilidade', d.facilidade), contagem('Onde usam', d.onde));
        if (Q.aberto) kids.push(h('div', { class: 'adm-pesq-lista' }, (d.respostas || []).map(function (r) {
          var quem = [r.contato_nome, r.contato].filter(Boolean).join(' · ');
          return h('div', { class: 'adm-pesq-item' },
            h('div', { class: 'row', style: { gap: '8px' } }, h('div', { class: 'grow semi' }, 'Nota ' + r.nota + (r.facilidade ? ' · ' + NOMES[r.facilidade] : '')),
              h('span', { class: 'muted small' }, new Date(r.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })),
              h('button', { class: 'btn2', onclick: function () { apagar(r); } }, 'Apagar')),
            r.falta ? h('div', { class: 'txt' }, r.falta) : null,
            (r.usa || []).length || (r.onde || []).length ? h('div', { class: 'muted small' }, [marcas(r.usa), marcas(r.onde)].filter(Boolean).join(' — ')) : null,
            quem ? h('div', { class: 'small' }, 'Quer contato: ' + quem) : null);
        })));
      }
      box.replaceChildren.apply(box, kids.filter(Boolean));
    }
    async function carregar() {
      var r = await sb.rpc('admin_pesquisa');
      if (r.error) { Q.dados = null; Q.err = /admin_pesquisa/.test(r.error.message) ? 'Rode a migração 0059 no Supabase.' : r.error.message; }
      else { Q.dados = r.data; Q.err = null; }
      paint();
    }
    async function apagar(r) {
      if (!confirm('Apagar esta resposta (nota ' + r.nota + ')? Não dá para desfazer.')) return;
      var x = await sb.rpc('admin_pesquisa_apagar', { _id: r.id });
      if (x.error) { toast(x.error.message); return; }
      carregar();
    }
    paint(); carregar();
    return box;
  }

  function opiniaoBox() {
    if (O.box) return O.box;
    var box = O.box = h('section', { class: 'adm-legacy adm-opiniao' });
    function quando(iso) { return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); }
    function vaoReceber() { return (O.list || []).filter(function (p) { return !p.enviado && !O.fora[p.user_id]; }); }
    function paint() {
      var l = O.list || [];
      var novos = l.filter(function (p) { return !p.enviado; }).length;
      var n = vaoReceber().length;
      var cab = h('div', { class: 'grow' },
        h('div', { class: 'semi' }, 'E-mail de opinião'),
        h('div', { class: 'muted small' }, O.list === null ? 'Conferindo…'
          : l.length ? l.length + (l.length === 1 ? ' conta nova' : ' contas novas') + ' nos últimos 7 dias · ' + novos + ' ainda não ' + (novos === 1 ? 'recebeu' : 'receberam')
          : 'Nenhuma conta nova nos últimos 7 dias.'),
        O.err ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, O.err) : null);
      var acoes = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
        l.length ? h('button', { class: 'btn2', onclick: function () { O.aberto = !O.aberto; paint(); } }, O.aberto ? 'Esconder a lista' : 'Ver a lista') : null,
        l.length ? h('button', { class: 'btn2', disabled: O.busy, onclick: teste }, 'Mandar só para mim (teste)') : null,
        n ? h('button', { class: 'btn', disabled: O.busy || !O.testou, title: O.testou ? '' : 'Mande o teste antes',
          onclick: enviar }, 'Enviar para ' + n + (n === 1 ? ' pessoa' : ' pessoas')) : null);
      var kids = [h('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap', width: '100%' } }, cab, acoes)];
      if (!O.testou && n) kids.push(h('div', { class: 'muted small', style: { width: '100%' } }, 'Mande o teste para você primeiro: o botão Enviar libera depois.'));
      if (O.aberto && l.length) {
        kids.push(h('div', { class: 'adm-op-list', style: { width: '100%', display: 'grid', gap: '6px', marginTop: '8px' } }, l.map(function (p) {
          var fora = !!O.fora[p.user_id];
          return h('label', { class: 'row', style: { gap: '10px', padding: '8px 10px', borderRadius: '10px', background: 'var(--control)', opacity: p.enviado ? 0.6 : 1 } },
            h('input', { type: 'checkbox', checked: !p.enviado && !fora, disabled: p.enviado || O.busy,
              onchange: function (e) { if (e.target.checked) delete O.fora[p.user_id]; else O.fora[p.user_id] = true; paint(); } }),
            h('div', { class: 'grow' },
              h('div', { class: 'semi' }, (p.nome || '(sem nome)') + (p.banda ? ' · ' + p.banda : '')),
              h('div', { class: 'muted small' }, p.email + ' · conta de ' + quando(p.criado_em))),
            p.enviado ? h('span', { class: 'chip ok' }, 'Já recebeu') : null);
        })));
      }
      box.replaceChildren.apply(box, kids);
    }
    async function call(body) {
      var res = await sb.functions.invoke(FN_EMAILS, { body: body });
      if (res.error) {
        var t = res.error.message;
        try { t = (await res.error.context.json()).error || t; } catch (e) { /* sem corpo */ }
        throw new Error(t);
      }
      return res.data;
    }
    async function check() {
      var r = await sb.rpc('admin_opiniao_lista', { _dias: 7 });
      if (r.error) { O.list = []; O.err = /admin_opiniao_lista/.test(r.error.message) ? 'Rode a migração 0047 no Supabase.' : r.error.message; }
      else { O.list = r.data || []; O.err = null; }
      paint();
    }
    async function teste() {
      O.busy = true; O.err = null; paint();
      try { var d = await call({ action: 'opiniao', modo: 'teste' }); O.testou = true; toast('Teste enviado para ' + d.para + '. Confira a caixa de entrada.'); }
      catch (e) { O.err = e.message; }
      O.busy = false; paint();
    }
    async function enviar() {
      var alvo = vaoReceber();
      if (!alvo.length || !confirm('Enviar o e-mail de opinião para ' + alvo.length + (alvo.length === 1 ? ' pessoa' : ' pessoas') + '? Cada uma recebe uma vez só.')) return;
      O.busy = true; O.err = null; paint();
      try {
        var d = await call({ action: 'opiniao', modo: 'enviar', ids: alvo.map(function (p) { return p.user_id; }) });
        toast(d.enviados + (d.enviados === 1 ? ' e-mail enviado.' : ' e-mails enviados.') + (d.falhas && d.falhas.length ? ' ' + d.falhas.length + ' com erro.' : ''));
        if (d.falhas && d.falhas.length) O.err = d.falhas.join(' · ');
      } catch (e) { O.err = e.message; }
      O.busy = false;
      check();
    }
    if (O.list === null) check(); else paint();
    paint();
    return box;
  }

  // ------------------------------------------------------------------ Biblioteca do Louvor Studio (migração 0048)
  // As músicas são montadas numa banda da empresa pelo próprio app (enviar a multitrack, partes, click, letra).
  // Aqui: qual banda é a biblioteca, quais músicas dela aparecem para as bandas (grátis para todas) e o crédito de cada uma.
  var B = { list: null, busy: false, err: null, edit: {} };
  function bibliotecaBox() {
    if (B.box) return B.box;
    var box = B.box = h('section', { class: 'adm-legacy adm-biblioteca' });
    function paint() {
      var l = (B.list || []).filter(function (x) { return x.project_id; });
      var org = B.list && B.list.length ? B.list[0].org_id : null;
      var publicadas = l.filter(function (x) { return x.na_biblioteca; }).length;
      var opts = [h('option', { value: '' }, '(nenhuma)')].concat(A.orgs.slice().sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); })
        .map(function (o) { return h('option', { value: o.id, selected: o.id === org }, o.name + (o.leader_name ? ' · ' + o.leader_name : '')); }));
      var kids = [h('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap', width: '100%' } },
        h('div', { class: 'grow' },
          h('div', { class: 'semi' }, 'Biblioteca do Louvor Studio'),
          h('div', { class: 'muted small' }, B.list === null ? 'Conferindo…'
            : !org ? 'Escolha a banda da empresa onde as músicas da biblioteca são montadas (o espaço dela fica sem limite de plano).'
            : l.length + (l.length === 1 ? ' música na banda' : ' músicas na banda') + ' · ' + publicadas + ' na biblioteca. Monte as músicas nessa banda pelo app (Repertório › Adicionar música › enviar a multitrack). Esta banda não tem limite de espaço (o arquivo fica guardado uma vez só); cada banda que adiciona uma música gasta o tamanho dela no próprio plano.'),
          B.err ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, B.err) : null),
        h('label', { class: 'small', style: { display: 'grid', gap: '4px' } }, 'Banda da biblioteca',
          h('select', { class: 'input', disabled: B.busy, onchange: function (e) { escolher(e.target.value || null); } }, opts)))];
      if (org) kids.push(loteBox(org, l));
      if (org) kids.push(trazerBox(org));
      if (org) kids.push(partesBox(org));
      if (org && l.length) {
        kids.push(h('div', { style: { width: '100%', display: 'grid', gap: '6px', marginTop: '8px' } }, l.map(function (x) {
          var e = B.edit[x.project_id] || (B.edit[x.project_id] = { pub: x.na_biblioteca, cred: x.credito || '' });
          function mudou() { return e.pub !== x.na_biblioteca || e.cred !== (x.credito || ''); }
          var btn = h('button', { class: 'btn2', disabled: true, onclick: function () { salvar(x, e); } }, 'Salvar');
          function marca() { var m = mudou() && !B.busy; btn.disabled = !m; btn.className = m ? 'btn' : 'btn2'; }
          marca();
          return h('div', { class: 'row', style: { gap: '10px', padding: '8px 10px', borderRadius: '10px', background: 'var(--control)', flexWrap: 'wrap' } },
            h('label', { class: 'row', style: { gap: '8px' } },
              h('input', { type: 'checkbox', checked: e.pub, disabled: B.busy, onchange: function (ev) { e.pub = ev.target.checked; marca(); } }),
              h('div', null,
                h('div', { class: 'semi' }, x.titulo + (x.artista ? ' · ' + x.artista : '')),
                h('div', { class: 'muted small' }, x.faixas + (x.faixas === 1 ? ' faixa' : ' faixas') + ' · ' + bytes(Number(x.bytes || 0))
                  + (x.bandas_usando ? ' · ' + x.bandas_usando + (x.bandas_usando === 1 ? ' banda usa' : ' bandas usam') : '')))),
            h('input', { class: 'input grow', placeholder: 'Crédito (ex.: Cedida por …)', value: e.cred, maxlength: 160, disabled: B.busy,
              style: { minWidth: '200px' }, oninput: function (ev) { e.cred = ev.target.value; marca(); } }),
            btn);
        })));
      }
      box.replaceChildren.apply(box, kids);
    }
    async function check() {
      var r = await sb.rpc('admin_biblioteca_lista');
      if (r.error) { B.list = []; B.err = /admin_biblioteca_lista/.test(r.error.message) ? 'Rode a migração 0048 no Supabase.' : r.error.message; }
      else { B.list = r.data || []; B.err = null; B.edit = {}; }
      paint();
    }
    async function escolher(id) {
      if (!confirm(id ? 'Usar esta banda como a Biblioteca do Louvor Studio?' : 'Deixar sem banda da biblioteca? As músicas somem do catálogo.')) { paint(); return; }
      B.busy = true; paint();
      var r = await sb.rpc('admin_biblioteca_banda', { _org: id });
      B.busy = false;
      if (r.error) { B.err = r.error.message; paint(); return; }
      check();
    }
    async function salvar(x, e) {
      if (!e.pub && x.na_biblioteca && x.bandas_usando &&
          !confirm('Tirar "' + x.titulo + '" da biblioteca? ' + x.bandas_usando + (x.bandas_usando === 1 ? ' banda usa' : ' bandas usam') + ' esta música: as partes e gravações delas ficam, mas o áudio deixa de abrir.')) return;
      B.busy = true; paint();
      var r = await sb.rpc('admin_biblioteca_salvar', { _project: x.project_id, _publicar: e.pub, _credito: e.cred });
      B.busy = false;
      if (r.error) { B.err = r.error.message; paint(); return; }
      toast(e.pub ? 'Salvo: "' + x.titulo + '" está na biblioteca.' : 'Salvo: "' + x.titulo + '" fora da biblioteca.');
      check();
    }
    // -------- Envio em lote: a pasta "Biblioteca Louvor Studio" (ARTISTA/Música/faixas.mp3) vira músicas da banda da biblioteca.
    // Uma música de cada vez; pula as que já estão lá com faixas (dá para parar e escolher a pasta de novo).
    function loteBox(org, l) {
      var L0 = B.lote;
      var input = h('input', { type: 'file', multiple: true, webkitdirectory: true, style: { display: 'none' },
        onchange: function (ev) { var fs = Array.prototype.slice.call(ev.target.files || []); ev.target.value = ''; if (fs.length) enviarLote(org, fs); } });
      var semPub = l.filter(function (x) { return !x.na_biblioteca && x.faixas > 0; });
      var kids = [h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'btn', disabled: B.busy || (L0 && L0.rodando), onclick: function () { input.click(); } }, 'Enviar uma pasta de músicas'),
        L0 && L0.rodando ? h('button', { class: 'btn2', disabled: L0.parar, onclick: function () { L0.parar = true; paint(); } }, L0.parar ? 'Parando depois desta música…' : 'Parar') : null,
        !(L0 && L0.rodando) && semPub.length ? h('button', { class: 'btn2', disabled: B.busy, onclick: function () { publicarTodas(semPub); } }, (semPub.length === 1 ? 'Publicar a que ainda não está na biblioteca' : 'Publicar as ' + semPub.length + ' que ainda não estão na biblioteca')) : null,
        input),
        h('div', { class: 'muted small' }, 'Escolha a pasta "Biblioteca Louvor Studio" (dentro: ARTISTA › Música › faixas em MP3). As músicas que já estão nesta banda são puladas.')];
      if (L0) {
        kids.push(h('div', { class: 'small semi' }, L0.msg || ''));
        if (L0.rodando) kids.push(h('div', { style: { height: '6px', borderRadius: '3px', background: 'var(--control)', overflow: 'hidden' } },
          h('div', { style: { height: '100%', width: Math.round((L0.frac || 0) * 100) + '%', background: 'var(--accent)' } })));
        if (L0.falhas.length) kids.push(h('details', { class: 'small' }, h('summary', null, L0.falhas.length + (L0.falhas.length === 1 ? ' música não foi enviada' : ' músicas não foram enviadas')),
          h('div', { style: { display: 'grid', gap: '2px', marginTop: '4px' } }, L0.falhas.map(function (f) { return h('div', { class: 'muted' }, f); }))));
        if (L0.cortes.length) kids.push(h('details', { class: 'small' }, h('summary', null, L0.cortes.length + (L0.cortes.length === 1 ? ' música tinha' : ' músicas tinham') + ' mais de 24 faixas (as principais ficaram)'),
          h('div', { style: { display: 'grid', gap: '2px', marginTop: '4px' } }, L0.cortes.map(function (f) { return h('div', { class: 'muted' }, f); }))));
      }
      return h('div', { style: { width: '100%', display: 'grid', gap: '6px', marginTop: '8px', padding: '10px', borderRadius: '10px', background: 'var(--control)' } }, kids);
    }
    // -------- Trazer músicas de uma banda (migração 0049): a música vai para a biblioteca sem subir o áudio de novo;
    // os arquivos passam a ser da biblioteca e a música da banda fica ligada a ela (como se tivesse sido adicionada de lá).
    function trazerBox(libOrg) {
      var T = B.trazer || (B.trazer = { org: '', lista: null, sel: {}, busy: false, msg: '' });
      var bandas = A.orgs.filter(function (o) { return o.id !== libOrg; }).sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
      var kids = [h('div', { class: 'semi' }, 'Trazer músicas de uma banda'),
        h('div', { class: 'muted small' }, 'A música vai para a biblioteca sem subir o áudio de novo. Na banda, ela continua no repertório, ligada à biblioteca: toca enquanto estiver publicada e a banda tiver plano pago.'),
        h('select', { class: 'input', disabled: T.busy, onchange: function (e) { T.org = e.target.value; T.lista = null; T.sel = {}; T.msg = ''; paint(); if (T.org) carregar(); } },
          [h('option', { value: '' }, 'Escolha a banda…')].concat(bandas.map(function (o) { return h('option', { value: o.id, selected: o.id === T.org }, o.name + (o.leader_name ? ' · ' + o.leader_name : '')); })))];
      if (T.org && T.lista === null) kids.push(h('div', { class: 'muted small' }, 'Carregando as músicas…'));
      if (T.lista) {
        var marcadas = T.lista.filter(function (x) { return T.sel[x.project_id]; });
        if (!T.lista.length) kids.push(h('div', { class: 'muted small' }, 'Nenhuma música com multitrack própria nesta banda (as que já vieram da biblioteca não aparecem).'));
        else {
          var todas = marcadas.length === T.lista.length;
          kids.push(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
            h('button', { class: 'btn2', disabled: T.busy, onclick: function () { T.lista.forEach(function (x) { T.sel[x.project_id] = !todas; }); paint(); } }, todas ? 'Desmarcar todas' : 'Marcar todas (' + T.lista.length + ')'),
            h('button', { class: marcadas.length ? 'btn' : 'btn2', disabled: T.busy || !marcadas.length, onclick: function () { trazer(marcadas); } },
              marcadas.length ? 'Trazer ' + marcadas.length + (marcadas.length === 1 ? ' música' : ' músicas') + ' para a biblioteca' : 'Marque as músicas')));
          kids.push(h('div', { style: { display: 'grid', gap: '2px', maxHeight: '320px', overflow: 'auto' } }, T.lista.map(function (x) {
            return h('label', { class: 'row', style: { gap: '8px', padding: '4px 2px' } },
              h('input', { type: 'checkbox', checked: !!T.sel[x.project_id], disabled: T.busy, onchange: function (e) { T.sel[x.project_id] = e.target.checked; paint(); } }),
              h('span', { class: 'grow' }, x.titulo + (x.artista ? ' · ' + x.artista : '')),
              h('span', { class: 'muted small' }, x.faixas + (x.faixas === 1 ? ' faixa · ' : ' faixas · ') + bytes(Number(x.bytes || 0))));
          })));
        }
      }
      if (T.msg) kids.push(h('div', { class: 'small semi' }, T.msg));
      return h('div', { style: { width: '100%', display: 'grid', gap: '6px', marginTop: '8px', padding: '10px', borderRadius: '10px', background: 'var(--control)' } }, kids);
      async function carregar() {
        var r = await sb.rpc('admin_biblioteca_candidatas', { _org: T.org });
        if (r.error) { T.lista = []; T.msg = /admin_biblioteca_candidatas/.test(r.error.message) ? 'Rode a migração 0049 no Supabase.' : r.error.message; }
        else T.lista = r.data || [];
        paint();
      }
      async function trazer(lista) {
        if (!confirm('Trazer ' + lista.length + (lista.length === 1 ? ' música' : ' músicas') + ' para a biblioteca? O áudio passa a ser da biblioteca; na banda, a música continua no repertório, ligada a ela.')) return;
        T.busy = true; var feitas = 0, erros = [];
        for (var i = 0; i < lista.length; i++) {
          T.msg = 'Trazendo ' + (i + 1) + ' de ' + lista.length + ': ' + lista[i].titulo; paint();
          var r = await sb.rpc('admin_biblioteca_trazer', { _project: lista[i].project_id });
          if (r.error) erros.push(lista[i].titulo + ': ' + r.error.message); else feitas++;
        }
        T.busy = false; T.sel = {}; T.lista = null;
        T.msg = feitas + (feitas === 1 ? ' música trazida' : ' músicas trazidas') + ' (ainda não publicadas: use "Publicar" acima).' + (erros.length ? ' Com erro: ' + erros.join(' · ') : '');
        check(); carregar();
      }
    }
    // -------- Partes das músicas: (1) baixa a Guia, a Voz e o Click de cada música para uma pasta do computador
    // (lá, o Whisper ouve a guia falando "Verso", "Refrão"… e monta as partes); (2) importa o partes.json de volta,
    // mostra o resumo e grava as partes (song_markers) com o login de quem está no painel.
    function partesBox(libOrg) {
      var PT = B.partes || (B.partes = { soSem: true, busy: false, parar: false, msg: '', frac: 0, erros: [], imp: null });
      var podePasta = typeof window.showDirectoryPicker === 'function';
      var arq = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' },
        onchange: function (ev) { var f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) lerPartes(f); } });
      var kids = [h('div', { class: 'semi' }, 'Partes das músicas (Verso, Refrão…)'),
        h('div', { class: 'muted small' }, '1. Baixe a Guia, a Voz e o Click de cada música para uma pasta do computador. 2. Lá, as partes são montadas ouvindo a guia (o Claude faz isso). 3. Importe o arquivo partes.json aqui, confira e grave.'),
        h('label', { class: 'row small', style: { gap: '8px' } },
          h('input', { type: 'checkbox', checked: PT.soSem, disabled: PT.busy, onchange: function (e) { PT.soSem = e.target.checked; } }),
          'Só as músicas que ainda não têm partes'),
        h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn', disabled: PT.busy || !podePasta, onclick: baixarGuias }, 'Baixar as guias para uma pasta'),
          h('button', { class: 'btn2', disabled: PT.busy, onclick: function () { arq.click(); } }, 'Importar partes.json'),
          PT.busy && !PT.imp ? h('button', { class: 'btn2', disabled: PT.parar, onclick: function () { PT.parar = true; paint(); } }, PT.parar ? 'Parando…' : 'Parar') : null,
          arq),
        !podePasta ? h('div', { class: 'small', style: { color: 'var(--warn)' } }, 'Para baixar para uma pasta, abra o painel no Chrome ou no Edge do computador.') : null];
      if (PT.msg) kids.push(h('div', { class: 'small semi' }, PT.msg));
      if (PT.busy && !PT.imp) kids.push(h('div', { style: { height: '6px', borderRadius: '3px', background: 'var(--control)', overflow: 'hidden' } },
        h('div', { style: { height: '100%', width: Math.round(PT.frac * 100) + '%', background: 'var(--accent)' } })));
      if (PT.erros.length) kids.push(h('details', { class: 'small' }, h('summary', null, PT.erros.length + (PT.erros.length === 1 ? ' aviso' : ' avisos')),
        h('div', { style: { display: 'grid', gap: '2px', marginTop: '4px' } }, PT.erros.map(function (f) { return h('div', { class: 'muted' }, f); }))));
      if (PT.imp) kids.push(resumoImport());
      return h('div', { style: { width: '100%', display: 'grid', gap: '6px', marginTop: '8px', padding: '10px', borderRadius: '10px', background: 'var(--control)' } }, kids);

      function tipo(nome) {
        var n = ' ' + String(nome || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + ' ';
        if (/click|clique|metron|\bmet\b|\bbip\b/.test(n)) return 'click';
        if (/guia|guide|\bcues?\b|contagem|count/.test(n)) return 'guia';
        if (/\bvoz\b|vocal|\bvox\b|\blead\b|cantor|ministr/.test(n) && !/back|bgv|coro|choir|bv/.test(n)) return 'voz';
        return null;
      }
      // Quantas partes cada música já tem (consulta à parte, de 200 em 200).
      async function contarPartes(ids) {
        var n = {};
        for (var i = 0; i < ids.length; i += 200) {
          var r = await sb.from('song_markers').select('project_id').in('project_id', ids.slice(i, i + 200));
          (r.data || []).forEach(function (x) { n[x.project_id] = (n[x.project_id] || 0) + 1; });
        }
        return n;
      }
      function nomePasta(s) { return String(s || 'musica').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'musica'; }
      async function existe(dir, nome) { try { var f = await (await dir.getFileHandle(nome)).getFile(); return f.size > 0; } catch (e) { return false; } }
      async function gravar(dir, nome, blob) { var fh = await dir.getFileHandle(nome, { create: true }); var w = await fh.createWritable(); await w.write(blob); await w.close(); }

      async function baixarGuias() {
        var raiz;
        try { raiz = await window.showDirectoryPicker({ mode: 'readwrite', id: 'louvor-partes' }); } catch (e) { return; }
        PT.busy = true; PT.parar = false; PT.erros = []; PT.imp = null; PT.frac = 0; PT.msg = 'Buscando as músicas da biblioteca…'; paint();
        try {
          var r = await sb.from('projects').select('id,song_title,artist,session_duration_ms,tracks(id,name,timeline_offset_ms,sort_order,source_file:files(id,object_key,bucket))').eq('org_id', libOrg);
          if (r.error) throw r.error;
          var nPartes = await contarPartes((r.data || []).map(function (p) { return p.id; }));
          var ps = (r.data || []).filter(function (p) { return (p.tracks || []).length && (!PT.soSem || !nPartes[p.id]); });
          ps.sort(function (a, b) { return (a.song_title || '').localeCompare(b.song_title || '', 'pt-BR'); });
          var ids = ps.map(function (p) { return p.id; });
          var ed = ids.length ? await sb.from('audio_edits').select('project_id,track_id,offset_ms').in('project_id', ids).eq('published', true) : { data: [] };
          var desloc = {};
          (ed.data || []).forEach(function (e) { if (e.track_id) desloc[e.track_id] = Number(e.offset_ms || 0); });
          var manifesto = { gerado_em: new Date().toISOString(), banda: libOrg, musicas: [] };
          var usados = {};
          for (var i = 0; i < ps.length && !PT.parar; i++) {
            var p = ps[i];
            var pasta = nomePasta(p.song_title + (p.artist ? ' - ' + p.artist : ''));
            if (usados[pasta]) pasta += ' ' + p.id.slice(0, 4);
            usados[pasta] = true;
            PT.msg = 'Música ' + (i + 1) + ' de ' + ps.length + ': ' + p.song_title; PT.frac = i / ps.length; paint();
            var escolhidas = {};
            (p.tracks || []).slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); }).forEach(function (t) {
              var k = tipo(t.name);
              if (k && !escolhidas[k] && t.source_file) escolhidas[k] = t;
            });
            var item = { id: p.id, titulo: p.song_title, artista: p.artist || '', duracao_ms: p.session_duration_ms || 0,
              tinha_partes: nPartes[p.id] || 0, pasta: pasta, faixas: {} };
            var tipos = Object.keys(escolhidas);
            if (!tipos.length) { PT.erros.push(p.song_title + ': sem faixa de guia, voz ou click (' + (p.tracks || []).map(function (t) { return t.name; }).join(', ') + ')'); }
            var dir = await raiz.getDirectoryHandle(pasta, { create: true });
            Nuvem.mark(tipos.map(function (k) { return escolhidas[k]; }));
            for (var j = 0; j < tipos.length && !PT.parar; j++) {
              var k = tipos[j], t = escolhidas[k], nomeArq = k + '.mp3';
              item.faixas[k] = { nome: t.name, arquivo: nomeArq, deslocamento_ms: Number(t.timeline_offset_ms || 0) + (desloc[t.id] || 0) };
              if (await existe(dir, nomeArq)) continue;   // já baixada numa vez anterior
              var s = await Nuvem.signedUrl(sb, t.source_file.object_key, 3600);
              if (s.error || !s.data) { PT.erros.push(p.song_title + ' · ' + t.name + ': ' + (s.error && s.error.message || 'sem link')); delete item.faixas[k]; continue; }
              var resp = await fetch(s.data.signedUrl);
              if (!resp.ok) { PT.erros.push(p.song_title + ' · ' + t.name + ': download deu ' + resp.status); delete item.faixas[k]; continue; }
              await gravar(dir, nomeArq, await resp.blob());
            }
            manifesto.musicas.push(item);
          }
          await gravar(raiz, 'musicas.json', new Blob([JSON.stringify(manifesto, null, 2)], { type: 'application/json' }));
          PT.msg = (PT.parar ? 'Parado. ' : 'Pronto. ') + manifesto.musicas.length + ' de ' + ps.length + (ps.length === 1 ? ' música baixada' : ' músicas baixadas') + ' para a pasta "' + raiz.name + '" (com a lista musicas.json). Escolher a mesma pasta de novo continua de onde parou.';
        } catch (e) {
          PT.msg = 'Erro: ' + (e && e.message || e);
        }
        PT.busy = false; PT.frac = 1; paint();
      }

      // partes.json = { musicas: [ { id, titulo, partes: [ { nome, ini_ms, fim_ms? }, … ], fonte?, duvida? } ] }
      async function lerPartes(f) {
        var j;
        try { j = JSON.parse(await f.text()); } catch (e) { PT.msg = 'Esse arquivo não é um partes.json válido.'; paint(); return; }
        var lista = (j && j.musicas || []).filter(function (m) { return m && m.id && Array.isArray(m.partes) && m.partes.length; });
        if (!lista.length) { PT.msg = 'Nenhuma música com partes no arquivo.'; paint(); return; }
        PT.busy = true; PT.msg = 'Conferindo as músicas…'; paint();
        var r = await sb.from('projects').select('id,song_title,session_duration_ms').eq('org_id', libOrg).in('id', lista.map(function (m) { return m.id; }));
        var nPartes = await contarPartes(lista.map(function (m) { return m.id; }));
        var atuais = {};
        (r.data || []).forEach(function (p) { atuais[p.id] = p; });
        PT.imp = { lista: lista.filter(function (m) { return atuais[m.id]; }).map(function (m) {
          var p = atuais[m.id];
          return { m: m, titulo: p.song_title, dur: p.session_duration_ms, tem: nPartes[m.id] || 0, marcar: !nPartes[m.id] };
        }), fora: lista.filter(function (m) { return !atuais[m.id]; }).length, substituir: false };
        PT.busy = false; PT.msg = ''; paint();
      }
      function fmt(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
      function resumoImport() {
        var I = PT.imp, marcadas = I.lista.filter(function (x) { return x.marcar; });
        return h('div', { style: { display: 'grid', gap: '6px' } },
          h('div', { class: 'small' }, I.lista.length + ' músicas no arquivo' + (I.fora ? ' (' + I.fora + ' não estão na biblioteca e ficam de fora)' : '') +
            '. As que já têm partes vêm desmarcadas; marque para trocar pelas novas.'),
          h('div', { style: { display: 'grid', gap: '4px', maxHeight: '420px', overflow: 'auto' } }, I.lista.map(function (x) {
            return h('label', { class: 'row', style: { gap: '8px', alignItems: 'flex-start', padding: '6px 4px', borderBottom: '1px solid var(--line)' } },
              h('input', { type: 'checkbox', checked: x.marcar, disabled: PT.busy, onchange: function (e) { x.marcar = e.target.checked; paint(); } }),
              h('div', { class: 'grow' },
                h('div', { class: 'semi small' }, x.titulo + (x.tem ? ' · já tem ' + x.tem + ' partes (serão trocadas)' : '') + (x.m.fonte ? ' · pela ' + x.m.fonte : '')),
                h('div', { class: 'muted tiny' }, x.m.partes.map(function (q) { return q.nome + ' ' + fmt(q.ini_ms); }).join(' · ')),
                x.m.duvida ? h('div', { class: 'tiny', style: { color: 'var(--warn)' } }, x.m.duvida) : null));
          })),
          h('div', { class: 'row', style: { gap: '8px' } },
            h('button', { class: 'btn2', disabled: PT.busy, onclick: function () { PT.imp = null; paint(); } }, 'Cancelar'),
            h('button', { class: marcadas.length ? 'btn' : 'btn2', disabled: PT.busy || !marcadas.length, onclick: function () { gravarPartes(marcadas); } },
              'Gravar as partes de ' + marcadas.length + (marcadas.length === 1 ? ' música' : ' músicas'))));
      }
      async function gravarPartes(lista) {
        if (!confirm('Gravar as partes de ' + lista.length + (lista.length === 1 ? ' música' : ' músicas') + '? Nas que já tinham partes, as antigas são trocadas pelas novas.')) return;
        PT.busy = true; var me = (await sb.auth.getUser()).data.user.id, feitas = 0;
        PT.erros = [];
        for (var i = 0; i < lista.length; i++) {
          var x = lista[i];
          PT.msg = 'Gravando ' + (i + 1) + ' de ' + lista.length + ': ' + x.titulo; paint();
          var dur = Number(x.dur || 0);
          var ps = x.m.partes.map(function (q) { return { nome: String(q.nome || 'Parte').trim().slice(0, 40) || 'Parte', ini: Math.max(0, Math.round(Number(q.ini_ms) || 0)), fim: q.fim_ms != null ? Math.round(Number(q.fim_ms)) : null }; })
            .filter(function (q) { return !dur || q.ini < dur; }).sort(function (a, b) { return a.ini - b.ini; });
          var rows = ps.map(function (q, k) {
            var prox = ps[k + 1] ? ps[k + 1].ini : (dur || null);
            var fim = q.fim != null ? q.fim : prox;
            if (prox != null && fim != null) fim = Math.min(fim, prox);
            if (dur && fim != null) fim = Math.min(fim, dur);
            return { project_id: x.m.id, at_ms: q.ini, end_ms: fim != null && fim > q.ini ? fim : null, name: q.nome, created_by: me };
          });
          if (x.tem) { var d = await sb.from('song_markers').delete().eq('project_id', x.m.id); if (d.error) { PT.erros.push(x.titulo + ': ' + d.error.message); continue; } }
          var ins = await sb.from('song_markers').insert(rows);
          if (ins.error) PT.erros.push(x.titulo + ': ' + ins.error.message); else feitas++;
        }
        PT.busy = false; PT.imp = null;
        PT.msg = 'Pronto. Partes gravadas em ' + feitas + (feitas === 1 ? ' música' : ' músicas') + (PT.erros.length ? '; ' + PT.erros.length + ' com erro (veja abaixo)' : '') + '. Confira no estúdio de cada música e ajuste o compasso onde precisar.';
        paint();
      }
    }
    function bonito(s) {
      s = String(s).replace(/\s+/g, ' ').trim();
      if (s !== s.toUpperCase()) return s;   // só arruma o que veio TODO EM MAIÚSCULAS
      var peq = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, a: 1, o: 1, as: 1, os: 1, em: 1, no: 1, na: 1, nos: 1, nas: 1, ao: 1, aos: 1, por: 1, pra: 1, para: 1, com: 1, um: 1, uma: 1 };
      return s.toLowerCase().split(' ').map(function (w, i) { return i > 0 && peq[w] ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    }
    // Mais de 24 faixas: ficam sempre click, guia, piano/teclas, guitarras/violão, baixo e bateria; das outras,
    // saem primeiro efeitos, depois percussão, depois cordas/synth/pad, e por último vozes e o resto.
    var ESSENCIAL = /^(click|clique|metronom\w*|met|guia|guide|cue|cues|piano|pno|keys?|teclad\w*|teclas?|rhodes|wurli\w*|guit\w*|gtr\w*|guita\w*|eg|ag|violao|violão|bass|baixo|bx|drums?|bateria|bat|kick|bumbo|snare|caixa|hats?|hh|hihat|tom|toms|overheads?|oh|room|ride|crash|pratos?|cymbals?)\d*$/;
    function prioridade(nome) {
      var ws = nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
      var tem = function (re) { return ws.some(function (w) { return re.test(w); }); };
      if (tem(ESSENCIAL)) return 4;
      if (tem(/^(s?fx\w*|efeitos?|riser|swell|noise|reverse|rev|impact\w*|sweep|whoosh)\d*$/)) return 0;
      if (tem(/^(perc\w*|shaker|tamb\w*|pandeiro|conga\w*|clap\w*|snap\w*|loops?)\d*$/)) return 1;
      if (tem(/^(strings?|cordas?|synth\w*|pads?|arp\w*|orq\w*|orch\w*|brass|metais|sinth\w*)\d*$/)) return 2;
      return 3;
    }
    function caber24(files) {
      if (files.length <= 24) return { ficam: files, fora: [] };
      var idx = files.map(function (f, i) { return { f: f, i: i, p: prioridade(f.name.replace(/\.[^.]+$/, '')) }; });
      var manter = idx.slice().sort(function (a, b) { return b.p - a.p || a.i - b.i; }).slice(0, 24);
      manter.sort(function (a, b) { return a.i - b.i; });
      var set = manter.map(function (x) { return x.f; });
      return { ficam: set, fora: files.filter(function (f) { return set.indexOf(f) < 0; }) };
    }
    function chave(t, a) { return (String(t || '').trim() + '|' + String(a || '').trim()).toLowerCase(); }
    async function enviarLote(org, files) {
      var grupos = {}, ordem = [];
      files.forEach(function (f) {
        if (!/\.mp3$/i.test(f.name)) return;
        var p = String(f.webkitRelativePath || f.name).split('/');
        if (p.length < 3) return;
        var artista = bonito(p[p.length - 3]), musica = bonito(p[p.length - 2]), k = chave(musica, artista);
        if (!grupos[k]) { grupos[k] = { titulo: musica, artista: artista, files: [] }; ordem.push(k); }
        grupos[k].files.push(f);
      });
      if (!ordem.length) { toast('Nenhuma música encontrada. Escolha a pasta "Biblioteca Louvor Studio".'); return; }
      if (!confirm('Enviar ' + ordem.length + (ordem.length === 1 ? ' música' : ' músicas') + ' para a banda da biblioteca? Deixe esta página aberta até terminar.')) return;
      var L0 = B.lote = { rodando: true, parar: false, msg: 'Conferindo o que já está na banda…', frac: 0, falhas: [], cortes: [] };
      paint();
      var me = (await sb.auth.getUser()).data.user.id;
      var ja = {};
      var ex = await sb.from('projects').select('id,song_title,artist,tracks(id)').eq('org_id', org);
      if (ex.error) { L0.rodando = false; L0.msg = 'Erro: ' + ex.error.message; paint(); return; }
      (ex.data || []).forEach(function (p) { ja[chave(p.song_title, p.artist)] = p; });
      var feitas = 0, puladas = 0;
      for (var i = 0; i < ordem.length && !L0.parar; i++) {
        var g = grupos[ordem[i]], antes = ja[ordem[i]];
        var rotulo = 'Música ' + (i + 1) + ' de ' + ordem.length + ': ' + g.titulo + ' · ' + g.artista;
        if (antes && antes.tracks && antes.tracks.length) { puladas++; continue; }
        var pid = antes ? antes.id : null, criei = false;
        try {
          g.files.sort(function (a, b) { return a.name.localeCompare(b.name, 'pt-BR', { numeric: true }); });
          var cabe = caber24(g.files);
          if (cabe.fora.length) { g.files = cabe.ficam; L0.cortes.push(g.titulo + ' · ' + g.artista + ': ficaram de fora ' + cabe.fora.map(function (f) { return f.name.replace(/\.[^.]+$/, ''); }).join(', ')); }
          L0.msg = rotulo + ' — conferindo as faixas'; L0.frac = i / ordem.length; paint();
          var itens = [];
          for (var j = 0; j < g.files.length; j++) {
            var buf = await g.files[j].arrayBuffer(), sc = Mp3Scan.scanMp3(new Uint8Array(buf));
            if (!sc.isCBR || !sc.expectedPcmFrames) throw new Error(g.files[j].name + ' não é MP3 de taxa fixa');
            itens.push({ f: g.files[j], buf: buf, scan: sc });
          }
          var sr = itens[0].scan.sampleRate;
          if (itens.some(function (x) { return x.scan.sampleRate !== sr; })) throw new Error('faixas com taxas de amostragem diferentes');
          // A duração da música é a da faixa mais longa: numa multitrack é comum uma faixa curta (um efeito, uma introdução),
          // e a música não pode parar quando ela acaba.
          var max = Math.max.apply(null, itens.map(function (x) { return x.scan.expectedPcmFrames; }));
          var row = { song_title: g.titulo, name: g.titulo, artist: g.artista, session_duration_ms: Math.max(1, Math.round(max / sr * 1000)), sample_rate: sr };
          if (pid) { var up = await sb.from('projects').update(row).eq('id', pid); if (up.error) throw up.error; }
          else {
            var ins = await sb.from('projects').insert(Object.assign({ org_id: org, created_by: me }, row)).select('id').single();
            if (ins.error) throw ins.error;
            pid = ins.data.id; criei = true;
          }
          for (var t = 0; t < itens.length; t++) {
            var it = itens[t];
            L0.msg = rotulo + ' — faixa ' + (t + 1) + ' de ' + itens.length; L0.frac = (i + t / itens.length) / ordem.length; paint();
            var fileId = crypto.randomUUID(), key = org + '/' + pid + '/stems/' + fileId + '.mp3';
            var hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', it.buf))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
            await Nuvem.uploadAudio(sb, { id: fileId, org_id: org, project_id: pid, object_key: key, size_bytes: it.buf.byteLength, checksum_sha256: hash, mime: 'audio/mpeg', uploaded_by: me }, new Blob([it.buf], { type: 'audio/mpeg' }));
            var tr = await sb.from('tracks').insert({ project_id: pid, name: it.f.name.replace(/\.[^.]+$/, '').slice(0, 60), type: 'stem', source_file_id: fileId, sort_order: t });
            if (tr.error) throw tr.error;
          }
          feitas++;
        } catch (e) {
          L0.falhas.push(g.titulo + ' · ' + g.artista + ': ' + (e && e.message || e));
          // Música nova que não subiu inteira: apaga para tentar de novo do zero na próxima vez.
          if (criei && pid) { try { await sb.from('projects').delete().eq('id', pid); Nuvem.emptyTrash(sb); } catch (x) { /* fica para a próxima */ } }
        }
      }
      L0.rodando = false;
      L0.msg = (L0.parar ? 'Parado. ' : 'Pronto. ') + feitas + (feitas === 1 ? ' música enviada' : ' músicas enviadas') + (puladas ? ', ' + puladas + ' já estavam na banda' : '') + (L0.falhas.length ? ', ' + L0.falhas.length + ' com problema (veja abaixo)' : '') + '.';
      check();
    }
    async function publicarTodas(lista) {
      if (!confirm('Publicar ' + lista.length + (lista.length === 1 ? ' música' : ' músicas') + ' na biblioteca? Elas passam a aparecer para todas as bandas. O crédito de cada uma fica como estiver (dá para mudar depois).')) return;
      B.busy = true; paint();
      var erros = 0;
      for (var i = 0; i < lista.length; i++) {
        var x = lista[i], e = B.edit[x.project_id];
        var r = await sb.rpc('admin_biblioteca_salvar', { _project: x.project_id, _publicar: true, _credito: (e && e.cred) || x.credito || '' });
        if (r.error) { erros++; B.err = r.error.message; }
      }
      B.busy = false;
      toast((lista.length - erros) + ' publicadas.' + (erros ? ' ' + erros + ' com erro.' : ''));
      check();
    }

    if (B.list === null) check(); else paint();
    paint();
    return box;
  }

  function stat(k, v, sub) { return h('div', { class: 'adm-stat' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), sub ? h('div', { class: 'muted small' }, sub) : null); }

  function row(o) {
    var p = plano(o.plan), ex = extrasOf(o);
    var used = Number(o.storage_used || 0), lim = Number(o.storage_limit_bytes || 1);
    var f = Math.min(1, used / lim);
    var maxp = p.pessoas ? p.pessoas + Number(o.bonus_members || 0) : 0;
    var over = maxp && o.people > maxp;
    return h('article', { class: 'adm-row' },
      h('div', { class: 'adm-who' },
        h('div', { class: 'hi semi ell', style: { fontSize: '16px' } }, o.name),
        h('div', { class: 'muted small ell' }, (o.leader_name || 'Sem líder') + (o.leader_email ? ' · ' + o.leader_email : '')),
        h('div', { class: 'muted tiny' }, 'Criada em ' + new Date(o.created_at).toLocaleDateString('pt-BR'))),
      h('span', { class: 'adm-plan p-' + o.plan }, p.nome + (ex ? ' + ' + ex * 50 + ' GB' : '')),
      h('div', { class: 'adm-num' + (over ? ' warn' : '') }, h('span', { html: icon('users', 15) }), o.people + (maxp ? ' de ' + maxp : '')),
      h('div', { class: 'adm-space' }, h('div', { class: 'row', style: { gap: '6px' } }, h('span', { html: icon('cloud', 15) }), h('span', { class: 'small' }, bytes(used) + ' de ' + bytes(lim))),
        h('div', { class: 'bar' }, h('i', { style: { width: (f * 100).toFixed(1) + '%', background: f > 0.9 ? 'var(--bad)' : f > 0.75 ? 'var(--warn)' : null } }))),
      h('button', { class: 'btn2', onclick: function () { editPlan(o); } }, 'Mudar plano'));
  }

  // ------------------------------------------------------------------ Mudar plano
  function editPlan(o) {
    var st = { plan: o.plan, extras: extrasOf(o), busy: false };
    var scrim = h('div', { class: 'scrim', onclick: function () { if (!st.busy) scrim.remove(); } });
    function build() {
      var p = plano(st.plan);
      var bgb = Number(o.bonus_storage_bytes || 0) / GB, bp = Number(o.bonus_members || 0);
      var gb = Math.round((p.gb + (st.plan === 'free' ? 0 : st.extras * 50) + bgb) * 10) / 10;
      var price = mensal(st.plan, st.plan === 'free' ? 0 : st.extras);
      var box = h('div', { class: 'dialog adm-dialog', role: 'dialog', 'aria-modal': 'true', onclick: function (e) { e.stopPropagation(); } },
        h('div', { class: 'dt' }, 'Plano de ' + o.name),
        h('div', { class: 'db' },
          h('div', { class: 'adm-opts', role: 'radiogroup' }, P.PLANOS.map(function (q) {
            var on = st.plan === q.id;
            return h('button', { class: 'adm-opt' + (on ? ' on' : ''), role: 'radio', 'aria-checked': String(on), onclick: function () { st.plan = q.id; build(); } },
              h('span', { class: 'dotc', html: on ? icon('check', 14) : '' }),
              h('span', { class: 'grow' }, h('b', null, q.nome), h('span', { class: 'muted small' }, (q.pessoas ? 'até ' + q.pessoas + ' pessoas' : 'pessoas sem limite') + ' · ' + q.gb + ' GB')),
              h('span', { class: 'small' }, q.mensal ? P.reais(q.mensal) : 'R$ 0'));
          })),
          st.plan !== 'free' ? h('div', { class: 'adm-extra' },
            h('div', { class: 'grow' }, h('b', null, 'Espaço extra'), h('div', { class: 'muted small' }, '+50 GB cada, ' + P.reais(P.EXTRA.mensal) + '/mês')),
            h('button', { class: 'iconbtn', 'aria-label': 'Menos', disabled: st.extras <= 0, html: icon('minus', 18), onclick: function () { st.extras--; build(); } }),
            h('span', { class: 'n' }, String(st.extras)),
            h('button', { class: 'iconbtn', 'aria-label': 'Mais', disabled: st.extras >= 20, html: icon('plus', 18), onclick: function () { st.extras++; build(); } })) : null,
          h('div', { class: 'adm-sum' }, 'Fica: ' + String(gb).replace('.', ',') + ' GB · ' + (p.pessoas ? 'até ' + (p.pessoas + bp) + ' pessoas' : 'pessoas sem limite') + (bgb || bp ? ' (com a cortesia)' : '') + ' · ' + (price ? P.reais(price) + '/mês' : 'grátis')),
          Number(o.storage_used) > gb * GB ? h('div', { class: 'warn small' }, 'A banda já usa ' + bytes(Number(o.storage_used)) + ': nada é apagado, mas ela não sobe arquivo novo até liberar espaço.') : null),
        h('div', { class: 'da' },
          h('button', { class: 'textbtn muted', disabled: st.busy, onclick: function () { scrim.remove(); } }, 'Cancelar'),
          h('button', { class: 'textbtn', disabled: st.busy, onclick: save }, st.busy ? 'Salvando…' : 'Salvar')));
      scrim.replaceChildren(box);
    }
    async function save() {
      st.busy = true; build();
      var r = await sb.rpc('admin_set_plan', { _org: o.id, _plan: st.plan, _extras: st.plan === 'free' ? 0 : st.extras });
      st.busy = false;
      if (r.error) { toast(r.error.message); build(); return; }
      scrim.remove();
      toast('Plano de ' + o.name + ' mudado para ' + plano(st.plan).nome + '.');
      var again = await sb.rpc('admin_orgs');
      if (!again.error) A.orgs = again.data || [];
      render();
    }
    build();
    document.body.appendChild(scrim);
  }

  document.addEventListener('DOMContentLoaded', function () { load().catch(function (e) { msg('Não deu para carregar', String(e.message || e)); }); });
})();
