// Louvor Studio (web para celular) — início: sessão, primeira carga e qual tela mostrar.
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, U = L.ui, D = L.data, A = L.auth;

  L.VERSION = '1.45.0';

  /** Antes das abas: apresentação, entrar, carregando, criar banda, "o que você faz". Nulo = abas normais. */
  L.rootView = function () {
    if (!S.booted) return U.spinner();
    if (!S.loggedIn) return S.entry ? A.login() : A.landing();
    if (S.loading && !S.memberships.length) return U.spinner('Carregando a sua banda…');
    if (S.choosingBand && S.memberships.length && !S.current) return A.bandChooser();
    if (!S.current) return A.onboarding();
    if (A.needsFunctions()) return A.functionsPrompt();
    return null;
  };

  // Veio da página de planos ("Começar grátis"): abre direto o criar conta.
  if (/[?&]criar=1/.test(location.search)) {
    S.entry = 'criar';
    history.replaceState(null, '', location.pathname + location.hash);
  }

  // Link ou QR code do convite (louvorstudio.app.br/?convite=CODIGO): guarda o código; depois de entrar na conta,
  // a tela "Entrar numa banda" já abre com ele preenchido.
  var cv = /[?&]convite=([a-z0-9-]{4,40})/i.exec(location.search);
  if (cv) {
    L.store.set('convite', cv[1].toLowerCase());
    if (!S.entry) S.entry = 'criar';
    history.replaceState(null, '', location.pathname + location.hash);
  }

  var loadedFor = null;
  async function onSession(session) {
    var uid = session && session.user ? session.user.id : null;
    S.booted = true;
    if (!uid) {
      if (S.loggedIn) {
        // Saiu: limpa tudo.
        S.loggedIn = false; S.user = null; S.memberships = []; S.current = null; S.members = []; S.projects = []; S.services = [];
        S.stack = [{ name: 'main' }]; S.tab = 'inicio'; S.viewAsMember = false; S.entry = null; S.choosingBand = false; loadedFor = null;
        D.dropCopy();   // a cópia da banda sai junto com a conta
        if (L.studio) L.studio.stopAll();
      }
      L.render();
      return;
    }
    S.user = session.user;
    S.loggedIn = true;
    if (loadedFor === uid) return;
    loadedFor = uid;
    // Entrou agora pela tela de login (não é só o site abrindo já logado): escolhe a banda primeiro.
    if (S.entry) S.choosingBand = true;
    // Abrindo o site já na conta: a banda aparece na hora como estava da última vez; o servidor atualiza em seguida.
    var copy = !S.entry && D.loadCopy();
    S.entry = null;
    S.loading = true; // senão a tela de criar banda pisca antes de carregar
    if (A.loginState) A.loginState = null;
    L.render();
    try { await D.refresh(); } catch (e) { L.toast(L.errorText(e)); }
    // Com a cópia na tela, não atrapalha quem já está numa janela ou noutra tela (o que chegou aparece no próximo toque).
    if (!copy || (L.route().name === 'main' && S.tab !== 'conversa' && !document.querySelector('.scrim,.sheetwrap'))) L.render();
    // Veio pelo link do convite: abre "Entrar numa banda" com o código (se ainda não está nessa banda).
    var conv = L.store.get('convite', null);
    if (conv) {
      if (S.memberships.some(function (b) { return (b.org.invite_code || '').toLowerCase() === conv; })) L.store.set('convite', null);
      else { A.obState = { band: '', code: conv }; if (S.current) L.go({ name: 'novabanda', mode: 'convite' }); else { A.obMode = 'convite'; L.render(); } }
    }
    setTimeout(function () { if (L.avisos) L.avisos.check(); }, 900);   // mensagens do app (0050)
    L.sb.rpc('app_ping', { _plataforma: 'site', _versao: L.VERSION }).then(function () {}, function () {});   // CRM (0051)
  }

  L.sb.auth.onAuthStateChange(function (event, session) {
    // O Supabase pede para não chamar a API dentro do aviso: agenda para logo depois.
    setTimeout(function () { onSession(session); }, 0);
  });

  // Enquanto o site está aberto, confere mensagens novas a cada 30 s (para os contadores).
  setInterval(function () {
    if (!S.loggedIn || !S.current || document.hidden) return;
    D.refreshMessages().then(function () {
      var r = L.route();
      // Só redesenha nas abas (não atrapalha quem está digitando ou ouvindo).
      // Na aba Conversa não redesenha (a pessoa pode estar digitando; a conversa se atualiza sozinha).
      if (r.name === 'main' && S.tab !== 'conversa' && !document.querySelector('.scrim,.sheetwrap')) L.render();
    });
  }, 30000);

  // Voltou para o site depois de um tempo: atualiza.
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (S.loggedIn && S.current && Date.now() - hiddenAt > 120000 && L.route().name === 'main') {
      D.refresh().then(L.render).catch(function () { /* sem internet */ });
    }
    if (S.loggedIn && Date.now() - hiddenAt > 120000 && L.avisos) L.avisos.check();
    if (S.loggedIn && Date.now() - hiddenAt > 600000) L.sb.rpc('app_ping', { _plataforma: 'site', _versao: L.VERSION }).then(function () {}, function () {});
  });

  /** Recarregar tudo (botão de atualizar). */
  L.reload = function () {
    L.run(async function () { await D.refresh(); L.render(); L.toast('Atualizado.'); });
  };

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* sem cache offline */ }); });
  }

  history.replaceState({ louvor: 1 }, '');
  L.render();
})();
