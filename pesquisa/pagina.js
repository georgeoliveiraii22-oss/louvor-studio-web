// Pesquisa de satisfação (louvorstudio.app.br/pesquisa/). Não pede login: grava pela função pesquisa_responder (0059).
// Fica num arquivo porque a CSP não deixa script dentro do HTML.
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var cfg = window.LOUVOR_CONFIG;
  var sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'louvor-pesquisa' } });
  var raiz = document.getElementById('conteudo');
  var R = { nota: null, usa: [], facilidade: null, onde: [] };
  var CHAVE = 'pesquisa_2026_12';

  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c !== null && c !== undefined && c !== false) el.append(c); });
    return el;
  }

  /** Botões de marcar: um só (varios = false) ou vários. Tocar de novo desmarca (menos a nota). */
  function escolhas(chave, opcoes, varios, classe, aoMudar) {
    var botoes = opcoes.map(function (o) {
      return h('button', { type: 'button', class: 'pq-op', 'aria-pressed': 'false', onclick: function () {
        if (varios) {
          var i = R[chave].indexOf(o[0]);
          if (i >= 0) R[chave].splice(i, 1); else R[chave].push(o[0]);
        } else R[chave] = R[chave] === o[0] && chave !== 'nota' ? null : o[0];
        botoes.forEach(function (b, n) {
          var v = opcoes[n][0], on = varios ? R[chave].indexOf(v) >= 0 : R[chave] === v;
          b.setAttribute('aria-pressed', String(on));
        });
        if (aoMudar) aoMudar();
      } }, o[1]);
    });
    return h('div', { class: 'pq-ops ' + (classe || '') }, botoes);
  }
  function pergunta(titulo, ajuda) {
    var filhos = [].slice.call(arguments, 2);
    return h('fieldset', { class: 'pq-q' }, h('legend', {}, titulo), ajuda ? h('p', { class: 'pq-ajuda' }, ajuda) : null, filhos);
  }

  function obrigado() {
    raiz.replaceChildren(h('div', { class: 'pq pq-fim' },
      h('h1', {}, 'Obrigado pela sua opinião!'),
      h('p', {}, 'Ela vai ajudar a decidir o que melhorar primeiro no Louvor Studio.'),
      h('p', {}, 'Bons ensaios!', h('br'), h('b', {}, 'Equipe Louvor Studio')),
      h('a', { class: 'btn', href: '../' }, 'Abrir o Louvor Studio')));
    window.scrollTo(0, 0);
  }

  function formulario() {
    var erro = h('p', { class: 'pq-erro', role: 'alert' });
    var enviar = h('button', { type: 'submit', class: 'btn pq-enviar' }, 'Enviar resposta');
    var falta = h('textarea', { class: 'input', rows: '5', maxlength: '2000', 'aria-label': 'O que atrapalhou ou o que está faltando', placeholder: 'Escreva do seu jeito' });
    var nome = h('input', { class: 'input', maxlength: '80', autocomplete: 'name', placeholder: 'Seu nome', 'aria-label': 'Seu nome' });
    var contato = h('input', { class: 'input', maxlength: '120', placeholder: 'WhatsApp ou e-mail', 'aria-label': 'WhatsApp ou e-mail' });
    var notas = []; for (var i = 0; i <= 10; i++) notas.push([i, String(i)]);
    var mandando = false;
    var form = h('form', { class: 'pq', novalidate: true, onsubmit: async function (e) {
      e.preventDefault();
      if (mandando) return;
      if (R.nota === null) { erro.textContent = 'Falta a nota da primeira pergunta.'; form.querySelector('.pq-notas button').focus(); return; }
      mandando = true; enviar.disabled = true; enviar.textContent = 'Enviando…'; erro.textContent = '';
      var r;
      try {
        r = await sb.rpc('pesquisa_responder', { _r: { nota: R.nota, usa: R.usa, facilidade: R.facilidade, onde: R.onde, falta: falta.value, contato_nome: nome.value, contato: contato.value } });
      } catch (x) { r = { error: x }; }
      if (r.error) {
        mandando = false; enviar.disabled = false; enviar.textContent = 'Enviar resposta';
        erro.textContent = /muitas respostas/.test(r.error.message || '') ? 'Muita gente respondendo agora. Tente de novo daqui a pouco.' : 'Não deu para enviar. Confira a internet e tente de novo.';
        return;
      }
      try { localStorage.setItem(CHAVE, '1'); } catch (x) { /* sem armazenamento */ }
      obrigado();
    } },
      h('h1', {}, 'Sua opinião em 1 minuto'),
      h('p', { class: 'pq-sub' }, 'Como está sendo usar o Louvor Studio? Só a primeira pergunta é obrigatória.'),
      pergunta('1. De 0 a 10, quanto você indicaria o Louvor Studio para outro ministério de louvor?', null,
        escolhas('nota', notas, false, 'pq-notas', function () { erro.textContent = ''; }),
        h('div', { class: 'pq-escala' }, h('span', {}, 'Não indicaria'), h('span', {}, 'Com certeza'))),
      pergunta('2. O que você mais usa?', 'Pode marcar mais de um.', escolhas('usa', [['escalas', 'Escalas'], ['repertorio', 'Repertório'], ['multitrack', 'Ensaio com multitrack'],
        ['biblioteca', 'Biblioteca'], ['conversa', 'Conversa'], ['conhecendo', 'Ainda estou conhecendo']], true)),
      pergunta('3. Foi fácil de usar?', null, escolhas('facilidade', [['muito_facil', 'Muito fácil'], ['facil', 'Fácil'], ['mais_ou_menos', 'Mais ou menos'], ['dificil', 'Difícil']], false)),
      pergunta('4. Onde você usa?', 'Pode marcar mais de um.', escolhas('onde', [['iphone', 'iPhone'], ['android', 'Celular Android'], ['computador', 'Computador'], ['navegador', 'Navegador do celular']], true)),
      pergunta('5. O que atrapalhou ou o que está faltando?', null, falta),
      pergunta('6. Quer que a gente fale com você?', 'Opcional. Usamos só para conversar sobre a sua resposta.', h('div', { class: 'pq-contato' }, nome, contato)),
      erro, enviar,
      h('p', { class: 'pq-ajuda' }, 'Veja como cuidamos dos seus dados na ', h('a', { href: '../privacidade/' }, 'Política de Privacidade'), '.'));
    raiz.replaceChildren(form);
  }

  var ja = false;
  try { ja = !!localStorage.getItem(CHAVE); } catch (e) { /* sem armazenamento */ }
  if (ja) obrigado(); else formulario();
});
