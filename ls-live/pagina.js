// Página do LS Live (louvorstudio.app.br/ls-live/). Fica num arquivo porque a CSP não deixa script dentro do HTML.
// Vídeo: o antigo era da extensão do REAPER; o do programa novo ainda não existe. Quando existir, ponha o arquivo em
// ../video/tutoriais/ e preencha VIDEO.src (e a capa em VIDEO.capa). Um link do YouTube também serve (VIDEO.youtube = 'id').
(function () {
  'use strict';
  var VIDEO = { src: '', capa: '', youtube: '' };

  function video() {
    var sec = document.getElementById('video');
    if (!sec || !(VIDEO.src || VIDEO.youtube)) return;
    var box = sec.querySelector('.lsl-video-box');
    if (VIDEO.youtube) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(VIDEO.youtube);
      f.title = 'Vídeo: o LS Live funcionando';
      f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.loading = 'lazy';
      box.appendChild(f);
    } else {
      var v = document.createElement('video');
      v.src = VIDEO.src;
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      if (VIDEO.capa) v.poster = VIDEO.capa;
      box.appendChild(v);
    }
    sec.hidden = false;
  }

  // No Mac, o botão do Mac vem primeiro e em destaque
  function sistema() {
    var ehMac = /Mac/i.test(navigator.platform || '') || /Macintosh/i.test(navigator.userAgent || '');
    if (!ehMac || 'ontouchend' in document) return;
    var win = document.querySelector('.lsl-ctas [data-so="win"]'), mac = document.querySelector('.lsl-ctas [data-so="mac"]');
    if (!win || !mac) return;
    win.className = 'btn2 lsl-baixar2';
    mac.className = 'btn lsl-baixar';
    mac.parentNode.insertBefore(mac, win);
  }

  // A versão publicada (a mesma que o LS Live confere para avisar de versão nova)
  function versao() {
    var alvo = document.querySelector('[data-versao]');
    if (!alvo || !window.fetch) return;
    fetch('programa.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.versao) alvo.textContent = j.versao;
    }).catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', function () { video(); sistema(); versao(); });
})();
