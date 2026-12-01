// Louvor Studio (site) — pop-up de assinatura do plano Banda (pedido do usuário em 01/12/2026).
// Quem vê: o LÍDER de banda no plano Grátis (só o líder assina) que (a) já adicionou alguma música, ou (b) já tem
// mais gente na banda, ou (c) criou a conta nos últimos 7 dias. Quem já gerou uma cobrança ('aguardando') não vê:
// assinar de novo trocaria a assinatura dele.
// Quando: no Início, com a tela livre (espera o recado, o aviso do iPhone e o aviso de cookies), nunca nos primeiros
// 10 minutos da conta. "Agora não" (ou assinar) esconde por 7 dias naquele navegador. Só no site.
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic;
  var DIA = 864e5, VOLTA_EM = 7 * DIA;
  var mostrou = false;   // uma vez por abertura do site
  // louvorstudio.app.br/?oferta=ver: só para conferir como ficou (qualquer conta, mesmo paga). Não gera cobrança.
  var previa = /[?&]oferta=ver(&|$)/.test(location.search);

  function chave() { return 'oferta_banda_' + L.uid() + '_' + (S.current && S.current.org.id); }
  function adiado() {
    try { return Date.now() - Number(localStorage.getItem(chave()) || 0) < VOLTA_EM; } catch (e) { return true; }   // sem armazenamento: não insiste
  }
  function adiar() { try { localStorage.setItem(chave(), String(Date.now())); } catch (e) { /* ok */ } }

  function elegivel() {
    if (!S.loggedIn || S.loading || !S.current || S.viewAsMember || S.current.role !== 'leader') return false;
    var org = S.current.org;
    if ((org.plan || 'free') !== 'free' || org.billing_status === 'aguardando') return false;
    var criada = S.user && S.user.created_at ? Date.parse(S.user.created_at) : 0;
    var idade = criada ? Date.now() - criada : Infinity;
    if (idade < 10 * 60000) return false;   // acabou de chegar: deixa conhecer primeiro
    return S.projects.length >= 1 || S.members.length >= 2 || idade <= 7 * DIA;
  }
  function telaLivre() {
    var r = L.route();
    return !document.hidden && r.name === 'main' && S.tab === 'inicio' && !document.querySelector('.scrim, .sheetwrap, .appaviso, #ls-cookiebar');
  }

  function primeiroNome() {
    var me = L.me && L.me(); var n = ((me && me.name) || '').trim().split(/\s+/)[0] || '';
    return n === 'Integrante' ? '' : n;
  }

  function item(texto, detalhe) {
    return h('li', null, h('span', { class: 'of-ok' }, ic('Check', 15)), h('span', null, h('b', null, texto), detalhe ? ' ' + detalhe : null));
  }

  /** Número para o CRM (0060). Sem a migração ou sem internet, o pop-up segue igual. */
  function registrar(orgId, evento) {
    if (previa) return Promise.resolve();
    try { return Promise.resolve(L.sb.rpc('oferta_evento', { _org: orgId, _evento: evento })).then(function () {}, function () {}); }
    catch (e) { return Promise.resolve(); }
  }

  function mostrar() {
    mostrou = true;
    var nome = primeiroNome(), org = S.current.org;
    registrar(org.id, 'viu');
    L.dialog({
      sticky: true,   // tocar fora não fecha: a escolha é pelos botões
      title: h('div', { class: 'of-topo' },
        h('span', { class: 'of-selo' }, ic('Sparkles', 14), 'Plano Banda'),
        h('div', { class: 'dt' }, (nome ? nome + ', leve' : 'Leve') + ' a sua banda para o próximo nível')),
      body: function () {
        return h('div', { class: 'oferta' },
          h('p', { class: 'of-sub' }, 'A sua banda já começou. Agora dê a ela tudo o que precisa para chegar ao culto preparada.'),
          h('ul', null,
            item('Biblioteca de multitracks prontas:', 'mais de 100 músicas para ensaiar sem subir arquivo.'),
            item('Até 20 pessoas', 'na mesma banda.'),
            item('20 GB para as suas multitracks:', 'cerca de 200 músicas.'),
            item('Um app que não para de evoluir:', 'atualizações frequentes, com melhorias e novidades.')),
          h('div', { class: 'of-preco' },
            h('div', null, h('span', { class: 'of-valor' }, 'R$ 29,90'), h('span', { class: 'of-mes' }, ' por mês, para a banda toda')),
            h('div', { class: 'of-nota' }, 'Com 20 pessoas, menos de R$ 1,50 para cada uma. Cancele quando quiser.')));
      },
      actions: function (close) {
        return [
          h('button', { class: 'textbtn muted of-nao', onclick: function () { if (!previa) adiar(); registrar(org.id, 'agora_nao'); close(); } }, 'Agora não'),
          h('button', { class: 'btn of-assinar', onclick: function () {
            if (!previa) adiar(); registrar(org.id, 'assinar'); close();
            // a janela de assinatura abre depois que esta fecha (o fechar usa o "voltar" do navegador)
            setTimeout(function () { window.LSPlanos.assinar('banda', 'mensal', 0, false, { simples: true, org: org.id, previa: previa,
              aoCriarCobranca: function (orgId) { return registrar(orgId, 'cobranca'); } }); }, 250);
          } }, 'Assinar agora')];
      }
    });
  }

  function conferir() {
    if (mostrou || !window.LSPlanos || !telaLivre()) return;
    if (previa ? (S.loggedIn && !S.loading && !!S.current) : (elegivel() && !adiado())) mostrar();
  }

  /** Nos testes: mostra já, sem esperar (mas só para quem pode ver). */
  L.oferta = { conferir: conferir, elegivel: elegivel, reabrir: function () { mostrou = false; conferir(); } };

  // Confere de tempos em tempos; a primeira, uns segundos depois de abrir (os outros avisos vêm antes).
  setTimeout(function () { conferir(); setInterval(conferir, previa ? 1500 : 5000); }, previa ? 3000 : 8000);
})();
