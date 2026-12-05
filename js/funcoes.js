// Louvor Studio (web para celular) — Banda › Funções do ministério (migração 0065).
// O líder escolhe quais funções padrão a banda usa e cria as suas, com nome, ícone e grupo.
// Mesmas regras no Android (ui/FunctionsScreen.kt) e no iPhone (UI/FunctionsView.swift).
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui, sb = L.sb;

  async function reload() {
    var r = await sb.from('org_functions').select('*').eq('org_id', S.current.org.id);
    if (!r.error) S.orgFunctions = r.data || [];
    L.render();
  }
  function semTabela(e) { return e && /org_functions|schema cache|does not exist/i.test(e.message || ''); }
  async function salvar(row) {
    var r = await sb.from('org_functions').upsert(Object.assign({ org_id: S.current.org.id }, row), { onConflict: 'org_id,key' });
    if (semTabela(r.error)) { L.toast('Falta atualizar o banco (migração 0065) para mudar as funções.'); return false; }
    L.must(r);
    await reload();
    return true;
  }
  function quantos(id) { return S.members.filter(function (m) { return m.functions.indexOf(id) >= 0; }).length; }

  L.screen('funcoes', function () {
    var lider = L.perm.leader();
    var root = h('div', { class: 'screen' }, U.topRow('Funções do ministério', lider ? 'Escolha as que a banda usa e crie as suas' : null));
    if (lider) root.appendChild(U.btn('Criar função', 'Plus', function () { editar(null); }, { full: true }));
    root.appendChild(U.body(lider ? 'Desligue as funções que o ministério não tem: elas somem das escalas e dos perfis. As pessoas que já tinham continuam com elas.'
      : 'As funções que a banda usa. Só o líder muda esta lista.', 'var(--muted)', 12));
    var all = L.fnAll();
    L.FN_GROUPS.forEach(function (g) {
      var fs = all.filter(function (f) { return f.group === g[0]; });
      if (!fs.length) return;
      var p = U.panel(g[1], null);
      fs.forEach(function (f) {
        var n = quantos(f.id);
        var sub = (f.custom ? 'Criada pela banda · ' : '') + (n ? L.plural(n, 'pessoa', 'pessoas') : 'ninguém marcou ainda');
        var sw = lider ? h('input', { type: 'checkbox', class: 'switch', checked: !f.hidden, 'aria-label': 'Usar ' + f.name }) : null;
        if (sw) sw.addEventListener('change', function () {
          var on = sw.checked;
          L.run(async function () {
            var row = f.custom ? { key: f.id, name: f.name, icon: f.icon, grupo: f.group, hidden: !on } : { key: f.id, hidden: !on };
            if (!(await salvar(row))) sw.checked = !on;
          });
        });
        p.appendChild(h('div', { class: 'row', style: { minHeight: '52px', gap: '12px', opacity: f.hidden ? 0.55 : 1 } },
          h('span', { class: 'circle' }, ic(f.icon, 18)),
          h('div', { class: 'grow', style: { cursor: f.custom && lider ? 'pointer' : 'default' }, onclick: f.custom && lider ? function () { editar(f); } : null },
            h('div', { class: 'hi semi' }, f.name), h('div', { class: 'muted small' }, sub)),
          f.custom && lider ? U.iconBtn('Pencil', 'Editar ' + f.name, function () { editar(f); }) : null,
          sw));
      });
      root.appendChild(p);
    });
    return root;
  });

  /** Criar (f = null) ou editar uma função da banda: nome, grupo e ícone. */
  function editar(f) {
    var st = { name: f ? f.name : '', icon: f ? f.icon : 'Music2', grupo: f ? f.group : 'midia', busy: false };
    var dlg = L.dialog({
      live: true,
      title: f ? 'Editar função' : 'Nova função',
      body: function () {
        return [
          U.field(st.name, 'Nome da função (ex.: Recepção)', function (v) { st.name = v; }, { max: 40 }),
          U.label('Grupo'),
          h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, L.FN_GROUPS.map(function (g) {
            return U.toggle(g[1], st.grupo === g[0], null, function () { st.grupo = g[0]; dlg.rebuild(); });
          })),
          U.label('Ícone'),
          h('div', { role: 'radiogroup', 'aria-label': 'Ícone', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(44px, 1fr))', gap: '6px' } },
            L.FN_ICONS.map(function (name) {
              var on = st.icon === name;
              return h('button', { type: 'button', role: 'radio', 'aria-checked': String(on), 'aria-label': name, title: name,
                style: { height: '44px', borderRadius: '12px', border: '2px solid ' + (on ? 'var(--accent)' : 'transparent'),
                  background: on ? 'var(--accent-soft)' : 'var(--control)', color: on ? 'var(--accent-text)' : 'var(--text)',
                  display: 'grid', placeItems: 'center', cursor: 'pointer' },
                onclick: function () { st.icon = name; dlg.rebuild(); } }, ic(name, 20));
            })),
          f ? U.body('Para tirar uma função criada, desligue-a na lista. Quem já tinha continua com ela, e as escalas antigas não mudam.', 'var(--muted)', 12) : null
        ];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'),
          h('button', { class: 'textbtn', style: { fontWeight: 600 }, onclick: function (e) {
            var nome = st.name.trim().replace(/\s+/g, ' ');
            if (!nome) { L.toast('Escreva o nome da função.'); return; }
            var igual = L.fnAll().find(function (x) { return x.name.toLowerCase() === nome.toLowerCase() && (!f || x.id !== f.id); });
            if (igual) { L.toast(igual.hidden ? 'Já existe "' + igual.name + '" (desligada). Ligue-a na lista.' : 'Já existe a função "' + igual.name + '".'); return; }
            if (st.busy) return;
            st.busy = true; e.target.disabled = true;
            L.run(async function () {
              try {
                var key = f ? f.id : 'c_' + Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, 'x');
                if (await salvar({ key: key, name: nome, icon: st.icon, grupo: st.grupo, hidden: f ? f.hidden : false })) {
                  close(); L.toast(f ? 'Função atualizada.' : 'Função "' + nome + '" criada. Agora ela aparece nos perfis e nas escalas.');
                }
              } finally { st.busy = false; e.target.disabled = false; }
            });
          } }, f ? 'Salvar' : 'Criar')];
      }
    });
  }
})();
