// Louvor Studio (web para celular) — paleta de cores da escala (migração 0065, services.paleta).
// A roupa combinada da equipe ("hoje vamos de bege e preto"). Quem monta a escala escolhe as cores, uma a uma,
// das prontas ou escrevendo o nome e escolhendo no seletor. Mesmas cores prontas no Android (Paleta.kt) e no iPhone (Paleta.swift).
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui, sb = L.sb;
  var P = L.paleta = {};
  var MAX = 12;

  P.PRONTAS = [
    ['Preto', '#111111'], ['Branco', '#FFFFFF'], ['Off-white', '#F4EFE6'], ['Bege', '#D8C3A5'], ['Nude', '#E3BC9A'],
    ['Caramelo', '#C68E4E'], ['Marrom', '#6F4E37'], ['Terracota', '#C0603A'], ['Vinho', '#6D1A2B'], ['Vermelho', '#C62828'],
    ['Rosa', '#E9A3B8'], ['Lilás', '#B89CD9'], ['Azul-marinho', '#1F2A44'], ['Azul', '#2F6DB5'], ['Azul-claro', '#9CC3E6'],
    ['Jeans', '#4A6A8C'], ['Verde-oliva', '#6B7B3A'], ['Verde', '#2E7D4F'], ['Mostarda', '#D4A017'], ['Amarelo', '#F2D04B'],
    ['Cinza', '#8A8D91'], ['Grafite', '#3C3F44'], ['Dourado', '#C9A54C'], ['Prata', '#C0C4C8']
  ];

  /** A paleta de uma escala, sempre uma lista válida de { nome, cor }. */
  P.of = function (s) {
    var p = s && Array.isArray(s.paleta) ? s.paleta : [];
    return p.filter(function (c) { return c && typeof c.nome === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.cor || ''); });
  };
  /** Bolinha de uma cor (com borda para o branco aparecer no fundo claro). */
  P.dot = function (cor, size) {
    size = size || 18;
    return h('span', { 'aria-hidden': 'true', style: { width: size + 'px', height: size + 'px', borderRadius: '50%', background: cor, flex: 'none',
      boxShadow: 'inset 0 0 0 1px rgba(127,127,127,.45)', display: 'inline-block' } });
  };
  /** Linha curta: bolinhas + nomes ("Bege · Preto"). Nulo sem paleta. */
  P.line = function (s, size) {
    var p = P.of(s);
    if (!p.length) return null;
    return h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' }, 'aria-label': 'Paleta de cores: ' + p.map(function (c) { return c.nome; }).join(', ') },
      h('span', { class: 'row', style: { gap: '3px' } }, p.map(function (c) { return P.dot(c.cor, size || 14); })),
      h('span', { class: 'small', style: { color: 'var(--text)' } }, p.map(function (c) { return c.nome; }).join(' · ')));
  };

  /** Quadro na escala: mostra a paleta para todos; quem monta a escala muda. */
  P.panel = function (s, can) {
    var p = P.of(s);
    if (!p.length && !can) return null;
    return U.panel('Paleta de cores', 'Palette',
      p.length ? h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, p.map(function (c) {
        return h('span', { class: 'row', style: { gap: '6px', padding: '6px 10px 6px 6px', borderRadius: '999px', background: 'var(--control)' } },
          P.dot(c.cor, 22), h('span', { class: 'hi semi', style: { fontSize: '14px' } }, c.nome));
      })) : U.body('Combine a roupa da equipe para este culto (ex.: bege e preto).', 'var(--muted)', 13),
      can ? U.btn2(p.length ? 'Mudar as cores' : 'Escolher as cores', 'Palette', function () { P.editor(s); }, { full: true }) : null);
  };

  /** Janela de escolher: as cores escolhidas (tirar com ×), as prontas e "Outra cor" com nome + seletor. */
  P.editor = function (s) {
    var st = { list: P.of(s).map(function (c) { return { nome: c.nome, cor: c.cor.toUpperCase() }; }), nome: '', cor: '#D8C3A5', busy: false };
    function tem(nome) { return st.list.some(function (c) { return c.nome.toLowerCase() === nome.toLowerCase(); }); }
    function add(nome, cor) {
      nome = (nome || '').trim().replace(/\s+/g, ' ').slice(0, 30);
      if (!nome) { L.toast('Escreva o nome da cor.'); return false; }
      if (tem(nome)) { L.toast(nome + ' já está na paleta.'); return false; }
      if (st.list.length >= MAX) { L.toast('Dá para colocar até ' + MAX + ' cores.'); return false; }
      st.list.push({ nome: nome, cor: cor.toUpperCase() });
      return true;
    }
    var dlg = L.dialog({
      live: true,
      title: 'Paleta de cores',
      body: function () {
        var picker = h('input', { type: 'color', value: st.cor, 'aria-label': 'Escolher a cor',
          style: { width: '52px', height: '48px', border: 'none', borderRadius: '12px', padding: '0', background: 'transparent', cursor: 'pointer', flex: 'none' } });
        picker.addEventListener('input', function () { st.cor = picker.value; });
        return [
          U.label('Cores deste culto' + (st.list.length ? ' (' + st.list.length + ')' : '')),
          st.list.length ? h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, st.list.map(function (c, i) {
            return h('span', { class: 'row', style: { gap: '6px', padding: '4px 4px 4px 6px', borderRadius: '999px', background: 'var(--control)' } },
              P.dot(c.cor, 22), h('span', { class: 'hi semi', style: { fontSize: '14px' } }, c.nome),
              h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Tirar ' + c.nome, style: { width: '28px', height: '28px' },
                onclick: function () { st.list.splice(i, 1); dlg.rebuild(); } }, ic('X', 15)));
          })) : U.body('Nenhuma cor ainda. Toque nas cores abaixo ou crie a sua.', 'var(--muted)', 12),
          U.label('Cores prontas'),
          h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, P.PRONTAS.map(function (c) {
            var on = tem(c[0]);
            return h('button', { type: 'button', class: 'chiptog' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: function () {
              if (on) st.list = st.list.filter(function (x) { return x.nome.toLowerCase() !== c[0].toLowerCase(); });
              else if (!add(c[0], c[1])) return;
              dlg.rebuild();
            } }, P.dot(c[1], 14), c[0]);
          })),
          U.label('Outra cor'),
          h('div', { class: 'row', style: { gap: '8px', alignItems: 'center' } },
            picker,
            h('div', { class: 'grow' }, U.field(st.nome, 'Nome (ex.: Verde-água)', function (v) { st.nome = v; }, { max: 30, onenter: function () { if (add(st.nome, st.cor)) { st.nome = ''; dlg.rebuild(); } } })),
            U.btn2('Adicionar', 'Plus', function () { if (add(st.nome, st.cor)) { st.nome = ''; dlg.rebuild(); } }))
        ];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'),
          h('button', { class: 'textbtn', style: { fontWeight: 600 }, onclick: function (e) {
            if (st.busy) return;
            st.busy = true; e.target.disabled = true;
            L.run(async function () {
              try {
                var r = await sb.from('services').update({ paleta: st.list }).eq('id', s.id);
                if (r.error && /paleta/i.test(r.error.message || '')) { L.toast('Falta atualizar o banco (migração 0065) para salvar a paleta.'); return; }
                L.must(r);
                S.services.forEach(function (x) { if (x.id === s.id) x.paleta = st.list.slice(); });
                close(); L.toast(st.list.length ? 'Paleta salva: ' + st.list.map(function (c) { return c.nome; }).join(', ') + '.' : 'Paleta tirada.'); L.render();
              } finally { st.busy = false; e.target.disabled = false; }
            });
          } }, 'Salvar')];
      }
    });
  };
})();
