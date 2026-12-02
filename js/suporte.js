// Louvor Studio — "Falar com o Louvor Studio" (migração 0062): a conversa de cada pessoa com a equipe.
// Abre por Eu › Falar com o Louvor Studio e pelo "Responder" do recado do app (avisos.js). A equipe responde pelo
// CRM › Mensagens; a resposta aparece aqui (e no Android e no iPhone, com notificação). Mudou aqui, mude os três:
// Android `data/Suporte.kt` + `ui/SuporteScreen.kt`, iPhone `Data/Suporte.swift` + `UI/SuporteView.swift`.
// Depois de enviar, o site chama a função `emails` ({ action: "suporte" }) para a mensagem ir na hora para contato@.
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui, sb = L.sb;
  var FN_EMAILS = 'quick-function';   // função `emails` (mesmo endereço do CRM)
  var C = null;                        // a conversa aberta

  /** Manda a mensagem e avisa a equipe por e-mail (se o e-mail falhar, a rodada de 30 em 30 min manda depois). */
  async function enviar(body, avisoId) {
    var r = await sb.rpc('suporte_enviar', { _body: body, _aviso: avisoId || null, _plataforma: 'site', _versao: L.VERSION || null });
    if (r.error) {
      if (/suporte_enviar/.test(r.error.message)) throw new Error('A conversa com a equipe ainda não está disponível. Escreva para contato@louvorstudio.app.br.');
      throw r.error;
    }
    try { sb.functions.invoke(FN_EMAILS, { body: { action: 'suporte' } }).then(function () {}, function () {}); } catch (e) { /* vai na rodada */ }
    return r.data;
  }

  /** Quantas respostas da equipe faltam ler (o número na aba Eu). */
  async function contar() {
    if (!S.loggedIn) return;
    try {
      var r = await sb.rpc('suporte_nao_lidas');
      var n = r.error ? 0 : (r.data || 0);
      if (n !== (S.suporteNaoLidas || 0)) { S.suporteNaoLidas = n; if (L.route().name !== 'suporte') L.render(); }
    } catch (e) { /* sem internet: fica como está */ }
  }

  function hora(t) { var d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  L.screen('suporte', function () {
    var fresh = !C;
    if (fresh) C = { msgs: null, text: '', sending: false, timer: null };
    var c = C;
    var list = h('div', { class: 'msgs' });
    var ta = h('textarea', { rows: 1, placeholder: 'Escreva para a equipe', maxlength: 2000, 'aria-label': 'Mensagem para a equipe do Louvor Studio' });
    ta.value = c.text;
    var sendBtn = h('button', { class: 'sendbtn' + (c.text.trim() ? ' on' : ''), 'aria-label': 'Enviar', onclick: send }, ic('Send', 20));
    ta.addEventListener('input', function () {
      c.text = ta.value;
      sendBtn.classList.toggle('on', !!c.text.trim());
      ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px';
    });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); });

    function paint() {
      list.replaceChildren();
      if (c.msgs === null) { list.appendChild(h('div', { class: 'fill-center', style: { minHeight: '40vh' } }, h('div', { class: 'spinner' }))); return; }
      if (!c.msgs.length) {
        list.appendChild(h('div', { class: 'sup-vazio' },
          h('span', { class: 'logo' }, ic('MessageCircle', 20)),
          h('div', { class: 'hi semi', style: { fontSize: '17px' } }, 'Fale com a equipe do Louvor Studio'),
          h('div', { class: 'muted' }, 'Dúvida, ideia, problema ou elogio: escreva aqui embaixo. A resposta chega nesta conversa e como notificação no celular.')));
        return;
      }
      var prevDay = null, prevAutor = null;
      c.msgs.forEach(function (m) {
        var dt = new Date(m.created_at), day = L.iso(dt), mine = m.autor === 'pessoa';
        if (day !== prevDay) {
          var t0 = L.today();
          list.appendChild(h('div', { class: 'daysep' }, day === t0 ? 'Hoje' : day === L.addDays(t0, -1) ? 'Ontem' : L.cap(L.fullDate(day))));
        }
        var show = prevAutor !== m.autor || day !== prevDay;
        var bubble = h('div', { class: 'bubble' },
          !mine && show ? h('div', { class: 'who' }, 'Equipe Louvor Studio') : null,
          m.aviso_titulo ? h('div', { class: 'sup-ref' }, ic('Megaphone', 13), 'Resposta ao recado “' + m.aviso_titulo + '”') : null,
          h('div', { class: 'txt' }, U.textLinks(m.body)),
          h('div', { class: 'tm' }, hora(m.created_at)));
        list.appendChild(h('div', { class: 'bubrow' + (mine ? ' mine' : ''), style: { marginTop: show ? '6px' : 0 } },
          !mine ? (show ? h('span', { class: 'logo sup-logo', 'aria-hidden': 'true' }, ic('AudioLines', 16)) : h('span', { style: { width: '30px', flex: 'none' } })) : null, bubble));
        prevDay = day; prevAutor = m.autor;
      });
      setTimeout(function () { list.scrollTop = list.scrollHeight; }, 0);
    }

    async function carregar() {
      var r = await sb.rpc('suporte_minhas');
      if (r.error) {
        c.msgs = c.msgs || [];
        if (/suporte_minhas/.test(r.error.message) && !c.indisponivel) { c.indisponivel = true; if (C === c) L.render(); }
        return;
      }
      var antes = c.msgs ? c.msgs.length : -1;
      c.msgs = r.data || [];
      if (c.msgs.some(function (m) { return m.autor === 'equipe' && !m.lida_em; })) {
        sb.rpc('suporte_lidas').then(function () {}, function () {});
        S.suporteNaoLidas = 0;
      }
      if (C === c && c.msgs.length !== antes) c.paint();
    }
    async function send() {
      var body = c.text.trim();
      if (!body || c.sending) return;
      c.sending = true; sendBtn.disabled = true;
      try {
        await enviar(body);
        c.text = ''; ta.value = ''; ta.style.height = 'auto'; sendBtn.classList.remove('on');
        await carregar();
        c.paint();
      } catch (e) { L.toast(L.errorText(e)); } finally { c.sending = false; sendBtn.disabled = false; }
    }

    c.paint = paint;
    paint();
    if (fresh) {
      L.run(async function () {
        await carregar(); c.paint();
        c.timer = setInterval(function () {
          if (C !== c || L.route().name !== 'suporte') { clearInterval(c.timer); C = null; return; }
          if (!document.hidden) carregar();
        }, 15000);
      });
    }
    return h('div', { class: 'chat' },
      h('div', { style: { padding: '8px 8px 0' } }, U.topRow('Falar com o Louvor Studio', 'A equipe responde por aqui', null,
        function () { clearInterval(c.timer); C = null; L.back(); })),
      list,
      c.indisponivel ? h('div', { class: 'note', style: { margin: '0 12px 8px' } }, h('div', { class: 'small' }, 'A conversa com a equipe ainda não está disponível. Escreva para contato@louvorstudio.app.br.')) : null,
      h('div', { class: 'composer' }, ta, sendBtn));
  });

  L.suporte = { enviar: enviar, contar: contar, abrir: function () { L.go({ name: 'suporte' }); } };
})();
