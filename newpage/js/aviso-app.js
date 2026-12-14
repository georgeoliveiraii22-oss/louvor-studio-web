// Louvor Studio (site) — aviso "Já disponível para iPhone e Android" (iPhone em 30/11/2026; Android na Play em 03/12/2026).
// Aparece uma vez por aparelho, só depois que a pessoa entrou na conta (13/12/2026: na página de entrada atrapalhava), num cartão discreto no canto.
//  * iPhone/iPad: botão "Baixar na App Store".  * Android: botão "Baixar na Google Play".
//  * Computador: QR code da App Store e o link da Google Play.  Não aparece no site instalado na tela inicial do iPhone.
// A chave mudou para _v2 no lançamento do Android: quem já tinha fechado o aviso do iPhone vê o novo uma vez.
(function () {
  'use strict';
  var L = window.L, h = L.h, ic = L.ic;
  var LOJA = 'https://apps.apple.com/br/app/louvor-studio/id6826623809';
  var PLAY = 'https://play.google.com/store/apps/details?id=br.louvorstudio.app';
  var CHAVE = 'aviso_apps_v2';
  L.APP_STORE = LOJA;
  L.PLAY_STORE = PLAY;

  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /android/i.test(ua);

  function visto() { try { return !!localStorage.getItem(CHAVE); } catch (e) { return true; } }   // sem armazenamento: não insiste
  function marcar() { try { localStorage.setItem(CHAVE, String(Date.now())); } catch (e) { /* ok */ } }

  /** tipo: 'ios' | 'android' | 'pc' (só nos testes; o normal é pelo aparelho). */
  function mostrar(tipo) {
    if (typeof tipo === 'string') { ios = tipo === 'ios'; android = tipo === 'android'; }
    if (visto() || document.querySelector('.appaviso')) return;
    if (ios && window.navigator.standalone === true) return;   // site instalado no iPhone: não mostra
    if (/[?#&]vitrine/.test(location.href)) return;            // fotos da vitrine
    var el;
    function fechar() {
      marcar();
      el.classList.add('saindo');
      setTimeout(function () { el.remove(); }, 220);
    }
    var selos = h('div', { class: 'aa-selos' },
      h('span', { class: 'on' }, ic('Check', 13), 'iPhone: disponível'),
      h('span', { class: 'on' }, ic('Check', 13), 'Web: você já está aqui'),
      h('span', { class: 'on' }, ic('Check', 13), 'Android: disponível'));
    var acao;
    if (ios) {
      acao = h('a', { class: 'btn aa-baixar', href: LOJA, target: '_blank', rel: 'noopener', onclick: function () { marcar(); setTimeout(fechar, 300); } },
        ic('Download', 18), 'Baixar na App Store');
    } else if (android) {
      acao = h('a', { class: 'btn aa-baixar', href: PLAY, target: '_blank', rel: 'noopener', onclick: function () { marcar(); setTimeout(fechar, 300); } },
        ic('Download', 18), 'Baixar na Google Play');
    } else {
      acao = h('div', { class: 'aa-qr' },
        h('img', { src: 'img/qr-appstore.svg', width: 96, height: 96, alt: 'QR code do Louvor Studio na App Store' }),
        h('p', null, h('b', null, 'Aponte a câmera do iPhone'), h('br'), 'para baixar o app. No Android: ',
          h('a', { href: PLAY, target: '_blank', rel: 'noopener', onclick: function () { marcar(); } }, 'Google Play'), '. Aqui no navegador, continue usando normalmente.'));
    }
    el = h('aside', { class: 'appaviso', role: 'dialog', 'aria-labelledby': 'aa-t' },
      h('button', { class: 'aa-x', 'aria-label': 'Fechar', onclick: fechar }, ic('X', 18)),
      h('div', { class: 'aa-top' },
        h('img', { class: 'aa-icone', src: 'icon-192.png', width: 44, height: 44, alt: '' }),
        h('div', null, h('h2', { id: 'aa-t' }, 'Já disponível para iPhone e Android.'),
          h('p', null, 'Grátis. Baixe agora e leve o ensaio da banda no bolso.'))),
      selos, acao,
      h('button', { class: 'textbtn muted aa-agora', onclick: fechar }, 'Agora não'));
    document.body.appendChild(el);
  }

  L.avisoApp = mostrar;

  // Só com a conta aberta: confere a cada 2 s e mostra 2,5 s depois de entrar, para não brigar com a primeira tela.
  function agendar() {
    if (visto()) return;
    var t = setInterval(function () {
      if (!(L.S && L.S.loggedIn)) return;
      clearInterval(t);
      setTimeout(function () { if (L.S && L.S.loggedIn) mostrar(); }, 2500);
    }, 2000);
  }
  if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar);
})();
