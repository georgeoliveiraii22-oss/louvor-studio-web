// Louvor Studio (web para celular) — o lado "gente" do Início (ui/SocialCards.kt e data/Social.kt):
// aniversário de hoje, aniversários da semana, quem acabou de chegar e os rostos da próxima escala.
// Os botões mandam uma mensagem pronta na conversa da banda, uma vez só (confere na própria conversa).
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui, sb = L.sb;
  var SC = L.social = {};
  SC.MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIA = 86400000;

  function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  /** O aniversário num ano (29/02 cai em 28/02 nos anos que não são bissextos). */
  function birthdayIn(year, day, month) {
    var last = new Date(year, month, 0).getDate();
    return new Date(year, month - 1, Math.min(day, last));
  }
  /** Daqui a quantos dias é o próximo aniversário (0 = hoje); nulo se a pessoa não colocou. */
  SC.daysUntil = function (m, today) {
    if (!m.birth_day || !m.birth_month) return null;
    var t = midnight(today);
    var next = birthdayIn(t.getFullYear(), m.birth_day, m.birth_month);
    if (next < t) next = birthdayIn(t.getFullYear() + 1, m.birth_day, m.birth_month);
    return Math.round((next - t) / DIA);
  };
  SC.today = function (members, today) { return members.filter(function (m) { return SC.daysUntil(m, today) === 0; }); };
  SC.soon = function (members, today, days) {
    days = days || 7;
    return members.map(function (m) { var n = SC.daysUntil(m, today); return n >= 1 && n <= days ? { m: m, n: n } : null; })
      .filter(Boolean).sort(function (a, b) { return a.n - b.n; });
  };
  /** Quem entrou nos últimos dias (menos eu e menos quem já estava quando eu cheguei). */
  SC.newcomers = function (members, me, now, days) {
    days = days || 7;
    var mine = members.find(function (m) { return m.user_id === me; });
    var mineAt = mine && mine.joined_at ? Date.parse(mine.joined_at) : 0;
    return members.filter(function (m) {
      if (!m.joined_at || m.user_id === me) return false;
      var j = Date.parse(m.joined_at);
      return j > now.getTime() - days * DIA && j > mineAt;
    }).sort(function (a, b) { return Date.parse(b.joined_at) - Date.parse(a.joined_at); });
  };
  function first(m) { return (m.name || '').trim().split(' ')[0] || m.name; }

  // "Já mandei?" vale em qualquer aparelho: confere na própria conversa da banda se eu já mandei esta
  // mensagem (desde `since`), além do que este navegador lembra. Antes de enviar, confere no servidor.
  function sentHere(prefix, since) {
    var me = L.uid();
    return S.lastMessages.some(function (m) { return !m.service_id && m.author === me && m.created_at >= since && m.body.indexOf(prefix) === 0; });
  }
  SC.alreadySent = function (key, prefix, since) { return !!L.store.get(key, false) || sentHere(prefix, since); };
  var sending = {};
  function sendOnce(key, prefix, text, since, btn) {
    if (sending[key]) return;
    sending[key] = true;
    btn.disabled = true;
    L.run(async function () {
      try {
        var dup = await sb.from('messages').select('id').eq('org_id', S.current.org.id).eq('author', L.uid()).is('service_id', null)
          .like('body', prefix.replace(/[%_]/g, '') + '%').gte('created_at', since).limit(1);
        if (!dup.error && dup.data && dup.data.length) { L.store.set(key, true); L.toast('Você já tinha mandado essa mensagem.'); L.render(); return; }
        L.must(await sb.from('messages').insert({ org_id: S.current.org.id, service_id: null, body: text }));
        L.store.set(key, true);
        L.toast('Mensagem enviada na conversa da banda.');
        L.data.refreshMessages().then(function () { L.render(); });
        L.render();
      } finally { sending[key] = false; btn.disabled = false; }
    });
  }
  function doneLine(text) { return h('div', { class: 'soc-done' }, ic('CircleCheckBig', 18), text); }

  /** A seção "A banda" do Início; nulo quando não há nada para mostrar. */
  SC.section = function () {
    var me = L.uid(), now = new Date(), year = now.getFullYear(), org = S.current.org.id;
    var today = SC.today(S.members, now).sort(function (a, b) { return (a.user_id === me ? 0 : 1) - (b.user_id === me ? 0 : 1); });
    var soon = SC.soon(S.members, now);
    var news = SC.newcomers(S.members, me, now).slice(0, 2);
    var askMine = askBirthdayCard(), askBand = askBandCard(now), askName = askSurnameCard();
    if (!today.length && !soon.length && !news.length && !askMine && !askBand && !askName) return null;
    var out = [h('h2', { class: 'gtitle' }, 'A banda')];
    if (askName) out.push(askName);
    if (askMine) out.push(askMine);

    today.forEach(function (m) {
      var isMe = m.user_id === me;
      var key = 'parabens.' + org + '.' + m.user_id + '.' + year;
      var action = isMe ? U.body('A banda toda vê o seu aniversário no Início hoje. Que Deus abençoe o seu novo ano!', 'var(--text)', 13)
        : SC.alreadySent(key, 'Feliz aniversário, ' + first(m) + '!', midnight(now).toISOString()) ? doneLine('Você deu parabéns na conversa da banda')
        : (function () {
          var b = U.btn('Dar parabéns para ' + first(m), 'PartyPopper', function () {
            sendOnce(key, 'Feliz aniversário, ' + first(m) + '!', 'Feliz aniversário, ' + first(m) + '! 🎉 Que Deus te abençoe muito. A banda tem alegria de ter você com a gente!', midnight(now).toISOString(), b);
          }, { full: true });
          return b;
        })();
      out.push(h('section', { class: 'soc-bday' },
        h('span', { class: 'confete', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return h('i', { class: 'c' + i }); })),
        h('div', { class: 'row', style: { gap: '14px' } },
          h('span', { class: 'ring' }, U.avatar(m, 50)),
          h('div', { class: 'grow' },
            h('div', { class: 'tag' }, ic('Cake', 15), isMe ? 'Hoje é o seu dia' : 'Hoje é aniversário'),
            h('div', { class: 'nm' }, isMe ? 'Feliz aniversário, ' + first(m) + '!' : m.name))),
        action));
    });

    if (soon.length) {
      out.push(h('section', { class: 'panel soc-soon' },
        h('div', { class: 'row', style: { gap: '8px' } }, ic('Gift', 16, 'festa'), h('span', { class: 'hi semi' }, 'Aniversários da semana')),
        h('div', { class: 'hscroll' }, soon.map(function (x) {
          var d = new Date(now.getTime() + x.n * DIA);
          return h('div', { class: 'soc-chip' }, U.avatar(x.m, 36),
            h('div', null, h('div', { class: 'hi semi' }, first(x.m)),
              h('div', { class: 'muted small' }, x.n === 1 ? 'amanhã' : L.SEMANA_CURTA[(d.getDay() + 6) % 7].toLowerCase() + ', ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'))));
        }))));
    }

    news.forEach(function (m) {
      var key = 'boasvindas.' + org + '.' + m.user_id;
      var days = Math.floor((midnight(now) - midnight(new Date(m.joined_at))) / DIA);
      var what = m.functions.slice(0, 2).map(L.fnLabel).join(', ');
      var b = null;
      var hello = 'Boas-vindas à banda, ' + first(m) + '!';
      var action = SC.alreadySent(key, hello, m.joined_at) ? doneLine('Boas-vindas enviadas')
        : (b = U.btn2('Dar boas-vindas', 'HandHeart', function () { sendOnce(key, hello, hello + ' 👋 Que alegria ter você com a gente.', m.joined_at, b); }, { full: true }));
      out.push(h('section', { class: 'panel soc-new' },
        h('div', { class: 'row', style: { gap: '12px' } },
          h('span', { class: 'newav' }, U.avatar(m, 46), h('i', null, ic('Plus', 12))),
          h('div', { class: 'grow' }, h('div', { class: 'hi semi ell', style: { fontSize: '16px' } }, first(m) + ' chegou na banda'),
            h('div', { class: 'muted small ell' }, [days <= 0 ? 'Hoje' : days === 1 ? 'Ontem' : 'Há ' + days + ' dias', what].filter(Boolean).join(' · ')))),
        action));
    });
    if (askBand) out.push(askBand);
    return out;
  };

  // ---- Pedir o sobrenome (15/12/2026): quem tem só uma palavra no nome; na escala, dois "João" ficavam iguais.
  var sobre = null;   // { v, busy }
  function askSurnameCard() {
    var me = S.members.find(function (m) { return m.user_id === L.uid(); });
    if (!me || String(me.name || '').trim().split(/\s+/).length > 1 || L.store.get('sobrenome_depois.' + L.uid(), 0) > Date.now()) return null;
    sobre = sobre || { v: String(me.name || '').trim() + ' ', busy: false };
    return h('section', { class: 'panel' },
      h('div', { class: 'row', style: { gap: '8px' } }, ic('UserRound', 18, 'accent'), h('span', { class: 'hi semi' }, 'Coloque o seu sobrenome')),
      U.body('Na escala aparece o nome e o sobrenome. Assim a banda sabe quem é quem.', 'var(--muted)', 12),
      U.field(sobre.v, 'Nome e sobrenome', function (v) { sobre.v = v.slice(0, 80); }, { autocomplete: 'name', max: 80 }),
      h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'textbtn muted', onclick: function () { L.store.set('sobrenome_depois.' + L.uid(), Date.now() + 30 * DIA); L.render(); } }, 'Agora não'),
        h('div', { class: 'grow' }),
        U.btn('Salvar', 'Check', function () {
          var nome = sobre.v.trim().replace(/\s+/g, ' ');
          if (nome.split(' ').length < 2) { L.toast('Escreva o nome e o sobrenome.'); return; }
          if (sobre.busy) return;
          sobre.busy = true;
          L.run(async function () {
            try {
              L.must(await sb.from('profiles').update({ display_name: nome }).eq('id', L.uid()));
              S.members.forEach(function (m) { if (m.user_id === L.uid()) m.name = nome; });
              sobre = null; L.toast('Nome salvo.'); L.render();
            } finally { if (sobre) sobre.busy = false; }
          });
        })));
  }

  // ---- Pedir o aniversário (05/12/2026): no Início, à vista, em vez de só em Eu › Meu perfil.
  var ask = null;   // { d, m, busy }
  function askBirthdayCard() {
    var me = S.members.find(function (m) { return m.user_id === L.uid(); });
    if (!me || (me.birth_day && me.birth_month) || L.store.get('aniv_depois.' + L.uid(), 0) > Date.now()) return null;
    ask = ask || { d: '', m: '', busy: false };
    function sel(label, opts, val, on) {
      return h('label', { class: 'selectfield', style: { flex: 1 } },
        h('select', { 'aria-label': label, onchange: function (e) { on(e.target.value ? Number(e.target.value) : ''); } },
          [h('option', { value: '' }, label)].concat(opts.map(function (o) { return h('option', { value: String(o[0]), selected: val === o[0] }, o[1]); }))),
        ic('ChevronDown', 18, 'muted'));
    }
    var dias = []; for (var i = 1; i <= 31; i++) dias.push([i, String(i)]);
    return h('section', { class: 'panel' },
      h('div', { class: 'row', style: { gap: '8px' } }, ic('Cake', 18, 'festa'), h('span', { class: 'hi semi' }, 'Quando é o seu aniversário?')),
      U.body('A banda recebe um aviso no dia para te dar os parabéns. Só o dia e o mês, sem o ano.', 'var(--muted)', 12),
      h('div', { class: 'row', style: { gap: '8px' } },
        sel('Dia', dias, ask.d, function (v) { ask.d = v; }),
        sel('Mês', SC.MESES.map(function (n, i) { return [i + 1, L.cap(n)]; }), ask.m, function (v) { ask.m = v; })),
      h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'textbtn muted', onclick: function () { L.store.set('aniv_depois.' + L.uid(), Date.now() + 30 * DIA); L.render(); } }, 'Agora não'),
        h('div', { class: 'grow' }),
        U.btn('Salvar', 'Check', function () {
          if (!ask.d || !ask.m) { L.toast('Escolha o dia e o mês.'); return; }
          var max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][ask.m - 1];
          if (ask.d > max) { L.toast('Esse mês não tem dia ' + ask.d + '.'); return; }
          if (ask.busy) return;
          ask.busy = true;
          L.run(async function () {
            try {
              L.must(await sb.from('profiles').update({ birth_day: ask.d, birth_month: ask.m }).eq('id', L.uid()));
              S.members.forEach(function (m) { if (m.user_id === L.uid()) { m.birth_day = ask.d; m.birth_month = ask.m; } });
              ask = null; L.toast('Aniversário salvo. A banda vai lembrar! 🎂'); L.render();
            } finally { if (ask) ask.busy = false; }
          });
        })));
  }
  // Para o líder: quantos ainda não colocaram, com um pedido pronto na conversa da banda (uma vez por semana).
  function askBandCard(now) {
    if (!L.perm.leader()) return null;
    var sem = S.members.filter(function (m) { return m.user_id !== L.uid() && !(m.birth_day && m.birth_month); });
    if (!sem.length) return null;
    var semana = Math.floor(now.getTime() / (7 * DIA));
    var key = 'aniv_pedir.' + S.current.org.id + '.' + semana;
    var prefix = 'Pessoal, coloquem o aniversário';
    var since = new Date(semana * 7 * DIA).toISOString();
    if (L.store.get('aniv_pedir_fechado.' + S.current.org.id, 0) > Date.now()) return null;
    var b = null;
    var action = SC.alreadySent(key, prefix, since) ? doneLine('Pedido enviado na conversa da banda')
      : (b = U.btn2('Pedir na conversa da banda', 'MessageCircle', function () {
          sendOnce(key, prefix, prefix + ' no Louvor Studio! 🎂 É só abrir o Início (ou Eu › Meu perfil) e escolher o dia e o mês. Assim a banda recebe um aviso no dia para dar os parabéns.', since, b);
        }, { full: true }));
    return h('section', { class: 'panel' },
      h('div', { class: 'row', style: { gap: '8px' } }, ic('Gift', 16, 'festa'), h('span', { class: 'hi semi grow' }, L.plural(sem.length, 'pessoa ainda não colocou', 'pessoas ainda não colocaram') + ' o aniversário'),
        U.iconBtn('X', 'Esconder por um mês', function () { L.store.set('aniv_pedir_fechado.' + S.current.org.id, Date.now() + 30 * DIA); L.render(); })),
      U.body(sem.slice(0, 6).map(first).join(', ') + (sem.length > 6 ? ' e mais ' + (sem.length - 6) : ''), 'var(--muted)', 12),
      action);
  }

})();
