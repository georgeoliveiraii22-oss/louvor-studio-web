// Louvor Studio (site) — Repertório › "Enviar várias músicas": o líder (ou quem cuida das músicas) escolhe uma pasta
// (computador e Chrome do Android), um .zip ou um .rar com muitas multitracks, e o site cria todas as músicas de uma vez.
// Mesmas regras dos apps (Android ui/ImportarScreen.kt, iPhone UI/ImportarView.swift; agrupar em js/pacotes.js):
// cada pasta com faixas vira uma música, mais de 24 faixas ficam as principais, o que não é MP3 de taxa fixa é
// convertido (o mesmo envio do Editar música), pula as músicas que já estão na banda com faixas, completa as que
// estavam sem, e uma música que não subiu inteira é apagada para tentar de novo. Conta no espaço da banda.
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, U = L.ui, D = L.data, sb = L.sb;

  /** O computador deixa escolher uma pasta inteira. */
  L.lotePossivel = function () {
    var i = document.createElement('input');
    return 'webkitdirectory' in i && window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  };

  function bonito(s) {
    s = String(s).replace(/\s+/g, ' ').trim();
    if (s !== s.toUpperCase()) return s;   // só arruma o que veio TODO EM MAIÚSCULAS
    var peq = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, a: 1, o: 1, as: 1, os: 1, em: 1, no: 1, na: 1, nos: 1, nas: 1, ao: 1, aos: 1, por: 1, pra: 1, para: 1, com: 1, um: 1, uma: 1 };
    return s.toLowerCase().split(' ').map(function (w, i) { return i > 0 && peq[w] ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }
  // Mais de 24 faixas: ficam sempre click, guia, piano/teclas, guitarras/violão, baixo e bateria (igual ao painel).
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
  // Sem acento, pontuação nem espaços: "Moisés\Cântico" (a pasta não aceita "\") casa com "MoisésCântico".
  function so(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
  function chave(t, a) { return so(t) + '|' + so(a); }
  L.lote = { bonito: bonito, caber24: caber24, prioridade: prioridade, conferir: function (fs) { return conferir(fs); } };

  function escolher(pasta) {
    var input = h('input', pasta ? { type: 'file', multiple: true, webkitdirectory: true, style: { display: 'none' } }
      : { type: 'file', multiple: true, accept: L.pacotes.ACEITA, style: { display: 'none' } });
    input.addEventListener('change', function () {
      var fs = Array.prototype.slice.call(input.files || []);
      input.remove();
      if (fs.length) conferir(fs);
    });
    document.body.appendChild(input);
    input.click();
  }

  /** Abre a escolha da pasta. */
  L.enviarPasta = function () { escolher(true); };

  /** Repertório › Enviar várias: uma pasta (computador e Chrome do Android) ou .zip/.rar (todos). */
  L.enviarVarias = function () {
    var podePasta = 'webkitdirectory' in document.createElement('input');
    L.dialog({
      title: 'Enviar várias músicas',
      body: function () {
        return [
          U.body('Escolha ' + (podePasta ? 'uma pasta, ' : '') + 'um .zip ou um .rar com as suas multitracks. Cada pasta com faixas vira uma música: ARTISTA › Música › faixas, ou Música › faixas. Você confere a lista antes de enviar.', null, 14),
          U.body('Até 24 faixas por música (com mais, ficam as principais). O que não for MP3 é convertido aqui. Músicas que já estão no repertório com multitrack ficam como estão; as que estavam sem ganham as faixas.', 'var(--muted)', 12)
        ];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'),
          podePasta ? h('button', { class: 'textbtn', onclick: function () { close(); escolher(true); } }, 'Escolher pasta') : null,
          h('button', { class: 'textbtn', onclick: function () { close(); escolher(false); } }, 'Escolher .zip ou .rar')];
      }
    });
  };

  /** Agrupa os arquivos em músicas (js/pacotes.js: pastas, .zip e .rar) e mostra a lista antes de enviar. */
  async function conferir(files) {
    var dlg0 = L.dialog({ sticky: true, title: 'Lendo…', body: function () { return U.body('Abrindo os arquivos…', 'var(--muted)', 13); } });
    var lido;
    try { lido = await L.pacotes.ler(files); } catch (x) { dlg0.close(); L.toast(L.errorText(x)); return; }
    dlg0.close();
    var grupos = {}, ordem = [];
    L.pacotes.musicas(lido.achados.map(function (a) { return a.path; })).forEach(function (m) {
      var k = chave(m.titulo, m.artista);
      if (!grupos[k]) { grupos[k] = { titulo: m.titulo, artista: m.artista, itens: [], bytes: 0 }; ordem.push(k); }
      m.faixas.forEach(function (i) { var a = lido.achados[i]; grupos[k].itens.push(a); grupos[k].bytes += a.size || 0; });
    });
    if (!ordem.length) {
      lido.fechar();
      L.toast(lido.problemas[0] || 'Não encontrei músicas. Escolha a pasta (ou o .zip/.rar) que tem as pastas das músicas com as faixas de áudio dentro.');
      return;
    }
    var ja = {}, semFaixa = {};
    S.projects.forEach(function (p) { if ((S.tracksIdx[p.id] || []).length) ja[chave(p.song_title, p.artist)] = true; else semFaixa[chave(p.song_title, p.artist)] = true; });
    var novas = ordem.filter(function (k) { return !ja[k]; });
    var marcadas = {};
    novas.forEach(function (k) { marcadas[k] = true; });
    var limite = Number(S.current.org.storage_limit_bytes || 0), livre = Math.max(0, limite - Number(S.storageUsed || 0));
    var dlg = L.dialog({
      title: L.plural(ordem.length, 'música encontrada', 'músicas encontradas'),
      body: function () {
        var sel = novas.filter(function (k) { return marcadas[k]; });
        var bytes = sel.reduce(function (a, k) { return a + grupos[k].bytes; }, 0);
        return [
          U.body('Confira os nomes e desmarque o que não quiser enviar. Depois dá para mudar nome, tom e o resto em Editar música.', 'var(--muted)', 13),
          lido.problemas.map(function (m) { return U.body(m, 'var(--warn)', 12); }),
          lido.outros ? U.body(L.plural(lido.outros, 'arquivo que não é áudio fica', 'arquivos que não são áudio ficam') + ' de fora.', 'var(--muted)', 12) : null,
          h('div', { class: 'lotelista', style: { display: 'grid', gap: '2px', maxHeight: '45vh', overflow: 'auto', margin: '6px 0' } }, ordem.map(function (k) {
            var g = grupos[k], tem = !!ja[k];
            var estado = tem ? 'já está no repertório com multitrack' : semFaixa[k] ? 'está no repertório sem multitrack: ganha as faixas' : 'nova';
            return h('label', { class: 'row', style: { minHeight: '48px', gap: '10px', cursor: tem ? 'default' : 'pointer', opacity: tem ? 0.6 : 1 } },
              h('input', { type: 'checkbox', checked: !tem && !!marcadas[k], disabled: tem, style: { width: '20px', height: '20px', flex: 'none' },
                onchange: function (ev) { marcadas[k] = ev.target.checked; dlg.rebuild(); } }),
              h('div', { class: 'grow', style: { minWidth: 0 } },
                h('div', { class: 'hi semi ell' }, g.titulo),
                h('div', { class: 'muted small' }, [g.artista || null, L.plural(g.itens.length, 'faixa', 'faixas') + (g.itens.length > 24 ? ' (ficam 24)' : ''), L.bytes(g.bytes), estado].filter(Boolean).join(' · '))));
          })),
          U.keyValue('Para enviar', L.plural(sel.length, 'música', 'músicas') + ' · ' + L.bytes(bytes)),
          limite ? U.keyValue('Espaço livre da banda', L.bytes(livre)) : null,
          limite && bytes > livre ? U.body('Pode não caber tudo no espaço da banda: o envio vai até onde couber (WAV fica menor depois de convertido para MP3).', 'var(--warn)', 12) : null,
          U.body('Deixe esta página aberta até terminar. Dá para parar e escolher de novo depois: o que já subiu é pulado.', 'var(--muted)', 12)
        ];
      },
      actions: function (close) {
        var n = novas.filter(function (k) { return marcadas[k]; }).length;
        return [h('button', { class: 'textbtn muted', onclick: function () { close(); lido.fechar(); } }, 'Cancelar'),
          h('button', { class: 'textbtn', disabled: !n, onclick: function () { close(); enviar(grupos, novas.filter(function (k) { return marcadas[k]; }), lido); } }, n ? 'Enviar ' + n : 'Enviar')];
      }
    });
    return dlg;
  }

  async function enviar(grupos, ordem, lido) {
    var org = S.current.org.id, me = L.uid();
    var E = { msg: 'Começando…', frac: 0, falhas: [], cortes: [], parar: false, feitas: 0, fim: false };
    var dlg = L.dialog({
      sticky: true, title: 'Enviando as músicas',
      body: function () {
        return [
          h('div', { class: 'small semi' }, E.msg),
          h('div', { style: { height: '6px', borderRadius: '3px', background: 'var(--control)', overflow: 'hidden' } },
            h('div', { style: { height: '100%', width: Math.round(E.frac * 100) + '%', background: 'var(--accent)' } })),
          E.falhas.length ? h('details', { class: 'small' }, h('summary', null, L.plural(E.falhas.length, 'música não foi enviada', 'músicas não foram enviadas')),
            h('div', { style: { display: 'grid', gap: '2px', marginTop: '4px' } }, E.falhas.map(function (f) { return h('div', { class: 'muted' }, f); }))) : null,
          E.cortes.length ? h('details', { class: 'small' }, h('summary', null, L.plural(E.cortes.length, 'música tinha', 'músicas tinham') + ' mais de 24 faixas (ficaram as principais)'),
            h('div', { style: { display: 'grid', gap: '2px', marginTop: '4px' } }, E.cortes.map(function (f) { return h('div', { class: 'muted' }, f); }))) : null
        ];
      },
      actions: function (close) {
        return E.fim ? [h('button', { class: 'textbtn', onclick: close }, 'Fechar')]
          : [h('button', { class: 'textbtn muted', disabled: E.parar, onclick: function () { E.parar = true; dlg.rebuild(); } }, E.parar ? 'Parando depois desta música…' : 'Parar')];
      }
    });
    function pintar() { dlg.rebuild(); }
    var ex = await sb.from('projects').select('id,song_title,artist,tracks(id)').eq('org_id', org);
    var existentes = {};
    (ex.data || []).forEach(function (p) { existentes[chave(p.song_title, p.artist)] = p; });
    for (var i = 0; i < ordem.length && !E.parar; i++) {
      var g = grupos[ordem[i]], antes = existentes[ordem[i]];
      var rotulo = 'Música ' + (i + 1) + ' de ' + ordem.length + ': ' + g.titulo + (g.artista ? ' · ' + g.artista : '');
      if (antes && antes.tracks && antes.tracks.length) continue;
      var pid = antes ? antes.id : null, criei = false;
      try {
        g.itens.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }); });
        var cabe = L.pacotes.caber(g.itens, function (a) { return a.nome.replace(/\.[^.]+$/, ''); });
        if (cabe.fora.length) E.cortes.push(g.titulo + ': ficaram de fora ' + cabe.fora.map(function (a) { return a.nome.replace(/\.[^.]+$/, ''); }).join(', '));
        E.msg = rotulo + ' — tirando as faixas'; E.frac = i / ordem.length; pintar();
        var files = await lido.extrair(cabe.ficam, function (m) { E.msg = rotulo + ' — ' + m; pintar(); });
        if (!pid) {
          var ins = await sb.from('projects').insert({ org_id: org, created_by: me, song_title: g.titulo, name: g.titulo, artist: g.artista || null }).select('id').single();
          if (ins.error) throw ins.error;
          pid = ins.data.id; criei = true;
        }
        // O mesmo envio do Editar música: converte o que não é MP3 de taxa fixa e acerta a duração pela faixa mais longa.
        await L.uploadStems(org, pid, files, 0, null, function (m, f) {
          E.msg = rotulo + ' — ' + m; E.frac = (i + (f || 0)) / ordem.length; pintar();
        });
        E.feitas++;
      } catch (e) {
        var m = e && e.message || String(e);
        if (/limite de armazenamento|espaço/i.test(m)) m = 'não coube no espaço da banda';
        E.falhas.push(g.titulo + (g.artista ? ' · ' + g.artista : '') + ': ' + m);
        if (criei && pid) { try { await sb.from('projects').delete().eq('id', pid); if (Nuvem.emptyTrash) Nuvem.emptyTrash(sb); } catch (x) { /* fica para a próxima */ } }
        if (/espaço da banda/.test(m)) break;   // sem espaço: não adianta tentar as próximas
      }
    }
    lido.fechar();
    E.fim = true; E.frac = 1;
    E.msg = (E.parar ? 'Parado. ' : 'Pronto. ') + L.plural(E.feitas, 'música enviada', 'músicas enviadas') + (E.falhas.length ? ', ' + E.falhas.length + ' com problema (veja abaixo)' : '') + '.';
    pintar();
    try {
      await D.reloadSongs();
      var u = await sb.rpc('org_storage_used', { _org: org });
      if (!u.error) S.storageUsed = Number(u.data) || S.storageUsed;
    } catch (x) { /* a lista atualiza na próxima vez */ }
    L.render();
  }
})();
