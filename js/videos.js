// Vídeos-tutoriais (13/12/2026): a lista fica aqui e serve à página de entrada (seção Tutoriais e LS Live)
// e ao Eu › Tutorial. Os arquivos ficam em video/tutoriais (versões leves, tiradas de criativos/tutoriais).
// O vídeo só começa quando a pessoa toca no cartão; abre numa janela por cima da página.
(function () {
  'use strict';
  var L = window.L, h = L.h, ic = L.ic;
  var P = 'video/tutoriais/';

  function v(nome, arq, dur, vert) { return { nome: nome, src: P + arq + '.mp4', capa: P + arq + '.jpg', dur: dur, vert: vert }; }

  L.VIDEOS = [
    { id: 'escala', tema: 'organizar', icon: 'CalendarDays', titulo: 'Música e escala',
      sub: 'Pôr uma música no repertório e montar a escala do culto.',
      versoes: [v('No computador', 'escala-site', '1:20', true), v('No celular', 'escala-celular', '1:19', true)] },
    { id: 'multitrack', tema: 'ensaiar', icon: 'Upload', titulo: 'Subir a multitrack',
      sub: 'As faixas da música na nuvem da banda: MP3, M4A, WAV ou FLAC.',
      versoes: [v('No site e no celular', 'multitrack', '1:59', true)] },
    { id: 'partes', tema: 'ensaiar', icon: 'Flag', titulo: 'Marcar as partes',
      sub: 'Intro, Verso, Refrão: detectar sozinho, corrigir e ensaiar parte por parte.',
      versoes: [v('No computador', 'partes-site', '3:40', false), v('No celular', 'partes-celular', '0:55', true)] },
    { id: 'lslive', tema: 'aovivo', icon: 'MonitorPlay', titulo: 'LS Live: do cadastro ao culto',
      sub: 'Criar a banda, enviar o VS, marcar as partes, montar a escala e tocar o culto no LS Live. Voz: Lucas (iluucasz), CC BY 4.0.',
      versoes: [v('No computador', 'ls-live', '9:31', false)] }
  ];
  L.video = function (id) { return L.VIDEOS.filter(function (x) { return x.id === id; })[0]; };

  /** Abre o vídeo numa janela por cima da página. Fecha no X, no Esc ou tocando fora. */
  L.playVideo = function (item, k) {
    var ver = item.versoes[k || 0];
    var vid = h('video', { src: ver.src, poster: ver.capa, controls: true, playsinline: true, preload: 'auto' });
    var dlg = h('dialog', { class: 'vdlg' + (ver.vert ? ' vert' : ''), 'aria-label': 'Vídeo: ' + item.titulo },
      h('div', { class: 'vdlg-in' },
        h('div', { class: 'vdlg-top' },
          h('div', { class: 'vdlg-t' }, h('b', null, item.titulo), h('span', null, ver.nome + ' · ' + ver.dur)),
          h('button', { class: 'vdlg-x', type: 'button', 'aria-label': 'Fechar o vídeo', onclick: function () { dlg.close(); } }, ic('X', 22))),
        h('div', { class: 'vdlg-v' }, vid)));
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { vid.pause(); vid.removeAttribute('src'); vid.load(); dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    var p = vid.play(); if (p && p.catch) p.catch(function () {});
  };

  /** Cartão de um tutorial: a capa com o Play e, quando há duas versões, um botão para cada. */
  L.videoCard = function (item) {
    var ver0 = item.versoes[0];
    return h('article', { class: 'vcard' },
      h('button', { class: 'vcap' + (ver0.vert ? ' vert' : ''), type: 'button', 'aria-label': 'Assistir: ' + item.titulo + ', ' + ver0.nome,
        onclick: function () { L.playVideo(item, 0); } },
        h('img', { src: ver0.capa, alt: '', loading: 'lazy' }),
        h('span', { class: 'vplay' }, ic('Play', 22)),
        h('span', { class: 'vdur' }, ver0.dur)),
      h('div', { class: 'vtxt' },
        h('h3', null, ic(item.icon, 18), item.titulo),
        h('p', null, item.sub),
        h('div', { class: 'vvers' }, item.versoes.map(function (ver, k) {
          return h('button', { type: 'button', class: 'vver', onclick: function () { L.playVideo(item, k); } },
            ic(/celular/i.test(ver.nome) ? 'Smartphone' : 'Monitor', 15), ver.nome, h('span', { class: 'vd' }, ver.dur));
        }))));
  };
})();
