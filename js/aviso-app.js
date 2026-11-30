// Louvor Studio (site) — aviso "Já disponível para iPhone" (pedido do time de divulgação, 30/11/2026).
// Aparece uma vez por aparelho para quem abre o site (com ou sem conta), num cartão discreto no canto que não tampa o uso.
//  * iPhone/iPad: botão "Baixar na App Store".  * Android: "em breve" + chamar no direct para testar o beta.
//  * Computador: QR code do link da App Store.  Não aparece no site instalado na tela inicial do iPhone.
// Quando o Android sair na Play: trocar o selo "Android: em breve" pelo botão da Google Play e avisar a divulgação.
(function () {
  'use strict';
  var L = window.L, h = L.h, ic = L.ic;
  var LOJA = 'https://apps.apple.com/br/app/louvor-studio/id6826623809';
  var DIRECT = 'https://instagram.com/louvorstudioapp';
  var CHAVE = 'aviso_iphone_v1';
  L.APP_STORE = LOJA;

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
      h('span', null, ic('Clock', 13), 'Android: em breve'));
    var acao;
    if (ios) {
      acao = h('a', { class: 'btn aa-baixar', href: LOJA, target: '_blank', rel: 'noopener', onclick: function () { marcar(); setTimeout(fechar, 300); } },
        ic('Download', 18), 'Baixar na App Store');
    } else if (android) {
      acao = h('p', { class: 'aa-nota' }, 'Quer testar o Android antes? ',
        h('a', { href: DIRECT, target: '_blank', rel: 'noopener', onclick: function () { marcar(); } }, 'Chame no direct'), '.');
    } else {
      acao = h('div', { class: 'aa-qr' },
        h('img', { src: 'img/qr-appstore.svg', width: 96, height: 96, alt: 'QR code do Louvor Studio na App Store' }),
        h('p', null, h('b', null, 'Aponte a câmera do iPhone'), h('br'), 'para baixar o app. Aqui no navegador, continue usando normalmente.'));
    }
    el = h('aside', { class: 'appaviso', role: 'dialog', 'aria-labelledby': 'aa-t' },
      h('button', { class: 'aa-x', 'aria-label': 'Fechar', onclick: fechar }, ic('X', 18)),
      h('div', { class: 'aa-top' },
        h('img', { class: 'aa-icone', src: 'icon-192.png', width: 44, height: 44, alt: '' }),
        h('div', null, h('h2', { id: 'aa-t' }, 'Já disponível para iPhone.'),
          h('p', null, 'Grátis. Baixe agora e leve o ensaio da banda no bolso.'))),
      selos, acao,
      h('button', { class: 'textbtn muted aa-agora', onclick: fechar }, 'Agora não'));
    document.body.appendChild(el);
  }

  L.avisoApp = mostrar;

  // Um pouco depois de abrir, para não brigar com a primeira tela.
  function agendar() { setTimeout(mostrar, 2500); }
  if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar);
})();
