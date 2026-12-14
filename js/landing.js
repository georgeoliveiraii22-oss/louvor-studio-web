// Louvor Studio (web) — página de entrada para quem ainda não entrou (estrutura inspirada no moises.ai):
// topo com Entrar, abertura com as fotos reais do app, um mixer de exemplo que toca no navegador,
// os recursos, como começar, perguntas e o fecho. Nada toca sozinho: só pelo botão Tocar.
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui;
  var A = L.auth;

  function goEntry(e) { stopDemo(); S.entry = e; window.scrollTo(0, 0); L.render(); }
  function jump(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }

  // Pose 3D de um aparelho. Sempre as mesmas funções, na mesma ordem: o Motion interpola número a número.
  function tf(p) {
    p = p || {};
    return 'perspective(1600px) translate3d(' + (p.x || 0) + 'px, ' + (p.y || 0) + 'px, ' + (p.z || 0) + 'px) rotateX(' + (p.rx || 0) + 'deg) rotateY(' +
      (p.ry || 0) + 'deg) rotateZ(' + (p.rz || 0) + 'deg) scale(' + (p.s === undefined ? 1 : p.s) + ')';
  }
  /** Embrulho de um aparelho: o de fora anda com a rolagem (profundidade), o de dentro tem a pose e a entrada. */
  function dev(inner, o) {
    inner.style.transform = tf(o.pose);
    inner._anim = { pose: o.pose, from: o.from, delay: o.delay || 0 };
    return h('div', { class: 'dev' + (o.cls ? ' ' + o.cls : ''), 'data-depth': String(o.depth || 0) }, inner);
  }
  // Celular de verdade: Pixel 6 com a foto do app dentro (moldura oficial do Android Studio, licença Apache 2.0).
  function phone(src, alt, o) {
    return dev(h('img', { class: 'device', src: src, alt: alt, loading: 'lazy', width: '640', height: '1351' }), o || {});
  }
  // Computador: a janela do navegador, com o endereço do site.
  function win(src, alt, o) {
    return dev(h('div', { class: 'screenwin' },
      h('div', { class: 'winbar', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('span', { class: 'url' }, ic('Lock', 12), (o && o.url) || 'louvorstudio · no navegador')),
      h('img', { src: src, alt: alt, loading: 'lazy', width: '1440', height: '900' })), Object.assign({ cls: 'winwrap' }, o || {}));
  }


  // ------------------------------------------------------------------ Primeira dobra: imagem em loop no fundo e o texto muda junto com ela
  // O título que o Google e os leitores de tela veem é um só (o slogan, escondido na tela); o que troca é só o texto visível.
  // Abertura parada (13/12/2026, pedido do usuário): uma foto só, a banda ensaiando junta (quadro do antigo vídeo "banda").
  var HERO = { h: 'Da escala ao palco, com a banda toda pronta.',
    p: 'Organize as escalas, ensaie em casa com a multitrack e toque ao vivo no culto com o LS Live. Tudo num lugar só, no celular e no computador.' };
  function heroWords(el, text) {
    el.textContent = '';
    text.split(' ').forEach(function (w, k, a) {
      var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', k); s.textContent = w + (k < a.length - 1 ? ' ' : '');
      el.appendChild(s);
    });
  }
  function heroBox() {
    var box = h('div', { class: 'hlbox in', 'aria-hidden': 'true' }, h('div', { class: 'hl' }), h('p', { class: 'sub' }));
    heroWords(box.firstChild, HERO.h); heroWords(box.lastChild, HERO.p);
    return box;
  }

  function point(icon, text) { return h('li', null, ic(icon, 20), h('span', null, text)); }
  /** Cabeça de cada capítulo da página (Organizar, Ensaiar, Ao vivo). */
  function chap(n, nome, titulo, texto) {
    return h('header', { class: 'chap' }, h('span', { class: 'chapn' }, n + ' · ' + nome), h('h2', null, titulo), h('p', null, texto));
  }
  /** Um dos três cartões logo abaixo da abertura: leva ao capítulo dele. */
  function trioCard(n, icon, titulo, texto, alvo, selo) {
    return h('a', { class: 'triocard' + (alvo === 'aovivo' ? ' live' : ''), href: '#' + alvo, onclick: function (e) { e.preventDefault(); jump(alvo); } },
      h('span', { class: 'trion' }, ic(icon, 22)),
      h('span', { class: 'triot' }, h('b', null, titulo), selo ? h('span', { class: 'triosel' }, selo) : null),
      h('span', { class: 'triox' }, texto),
      h('span', { class: 'triogo' }, 'Ver como', ic('ArrowDown', 16)));
  }

  A.landing = function () {
    var top = h('header', { class: 'site-top' }, h('div', { class: 'wrap' },
      h('span', { class: 'logo' }, ic('AudioLines', 20)), h('span', { class: 'brand' }, 'Louvor Studio'),
      h('nav', { 'aria-label': 'Seções' },
        [['organizar', 'Organizar'], ['ensaiar', 'Ensaiar'], ['aovivo', 'Ao vivo'], ['tutoriais', 'Tutoriais'], ['planos', 'Planos']].map(function (x) {
          return h('a', { href: '#' + x[0], onclick: function (e) { e.preventDefault(); jump(x[0]); } }, x[1]);
        })),
      h('span', { class: 'sp' }),
      h('button', { class: 'textbtn', onclick: function () { goEntry('entrar'); } }, 'Entrar'),
      h('button', { class: 'btn cta', onclick: function () { goEntry('criar'); } }, 'Criar minha conta')));

    var hero = h('section', { class: 'hero stagehero media' }, h('div', { class: 'herobg', 'aria-hidden': 'true' },
      h('img', { class: 'herophoto', src: 'img/hero-banda.webp', srcset: 'img/hero-banda-960.webp 960w, img/hero-banda.webp 1920w', sizes: '100vw',
        width: '1920', height: '1080', alt: '', fetchpriority: 'high' })), h('div', { class: 'heroshade', 'aria-hidden': 'true' }), h('div', { class: 'wrap hero-in' },
      h('div', { class: 'herocopy' },
        h('h1', { class: 'sr' }, HERO.h),
        h('p', { class: 'sr' }, HERO.p),
        (function () { var b = heroBox(); b.classList.add('rise', 'd1'); return b; })(),
        h('div', { class: 'ctas rise d3' },
          U.btn('Criar minha conta', 'UserPlus', function () { goEntry('criar'); }),
          U.btn2('Entrar', 'LogIn', function () { goEntry('entrar'); })),
        h('div', { class: 'facts rise d3' },
          h('span', null, ic('Check', 16), 'Tem plano grátis'),
          h('span', null, ic('MonitorSmartphone', 16), 'No celular e no computador'),
          h('span', null, ic('Smartphone', 16), 'App para iPhone e Android'))),
      h('div', { class: 'devices' },
        h('span', { class: 'glow' }),
        h('div', { class: 'stage' },
          win('img/desk-inicio.webp?v=2', 'O Louvor Studio no computador: a próxima escala, o que fazer e o mural da banda.',
            { pose: { rx: 5, ry: -14 }, from: { y: 46, rx: 5, ry: -14 }, depth: 24, delay: 0.1 }),
          phone('img/cel-inicio.webp?v=2', 'O Louvor Studio no celular: o passe da próxima escala, com Confirmar e Não posso.',
            { cls: 'herophone', pose: { z: 60, rx: 3, ry: 18, rz: -4 }, from: { y: 90, z: 60, rx: 3, ry: 18, rz: -4 }, depth: 70, delay: 0.35 })))));

    // Estrutura de 13/12/2026 (Proposta 2, aprovada): a página segue o caminho da banda, organizar › ensaiar › tocar ao vivo.
    var trio = h('section', { class: 'trio', 'aria-label': 'O que o Louvor Studio faz' }, h('div', { class: 'wrap' },
      h('div', { class: 'triogrid' },
        trioCard('1', 'CalendarCheck', 'Organizar a banda', 'Escalas do mês, repertório e a conversa da banda. Cada um confirma com um toque.', 'organizar'),
        trioCard('2', 'Headphones', 'Ensaiar em casa', 'A multitrack com cada instrumento separado, as partes da música e as vozes de quem já gravou.', 'ensaiar'),
        trioCard('3', 'MonitorPlay', 'Tocar ao vivo', 'LS Live no REAPER: a escala monta sozinha e cada parte da música vira um botão no culto.', 'aovivo', 'Novo'))));

    var organizar = h('section', { class: 'feats', id: 'organizar' }, h('div', { class: 'wrap', style: { display: 'flex', flexDirection: 'column', gap: 'inherit' } },
      chap('1', 'Organizar', 'A banda organizada num lugar só.', 'Escalas, repertório e conversa juntos. O líder monta, cada um confirma e ninguém procura recado perdido no grupo.'),
      feat('Escalas sem confusão.',
        'Quem toca em cada culto, as músicas e a hora. Cada um confirma com um toque, pede troca ou avisa os dias que não pode.',
        [point('CalendarCheck', 'Confirmar ou Não posso direto na tela inicial.'), point('CalendarDays', 'O mês inteiro de uma vez, pela agenda fixa da igreja.'), point('ListMusic', 'Da escala para o ensaio daquela música em um toque.')],
        h('div', { class: 'pic chatpic' }, escalaDemo())),
      feat('O repertório inteiro, na mão.',
        'Cada música com a capa, o tom, o BPM, a letra, a cifra e a multitrack. Procure pelo nome, pelo artista ou pelo tom e abra direto no estúdio.',
        [point('Search', 'Busque por música, artista ou tom.'), point('Library', 'Biblioteca do Louvor Studio: multitracks prontas nos planos pagos.'), point('SunMoon', 'Modo claro e escuro, como você preferir.')],
        h('div', { class: 'pic' },
          phone('img/cel-repertorio-claro.webp', 'O repertório no celular, no modo claro: capas, tom e se a música tem multitrack.',
            { cls: 'front', pose: { rx: 2, ry: -10, rz: 2 }, from: { y: 70, rx: 2, ry: -10, rz: 2 }, depth: 40 }),
          phone('img/cel-escalas.webp', 'As escalas no celular, no modo escuro: o mês com as escalas e quem está em cada uma.',
            { cls: 'back', pose: { z: -60, rx: 2, ry: -16, rz: 4 }, from: { y: 110, z: -60, rx: 2, ry: -16, rz: 4 }, depth: 20, delay: 0.2 }))),
      feat('A banda conversando no mesmo lugar.',
        'A conversa da banda, a conversa de cada escala e os avisos do líder no mural. Sem procurar recado perdido no grupo.',
        [point('MessagesSquare', 'Uma conversa para cada escala.'), point('Megaphone', 'Mural com os avisos do líder, fixados no alto.'), point('Bell', 'Avisos de escala nova e de mensagem.')],
        h('div', { class: 'pic chatpic' }, chatDemo()))));

    var ensaiar = h('section', { class: 'demo', id: 'ensaiar' }, h('div', { class: 'wrap' },
      chap('2', 'Ensaiar', 'Cada um ensaia a sua parte em casa.', 'A multitrack da banda com cada instrumento separado. Toque no botão: é um trecho de uma música de verdade. Silencie, deixe só um instrumento, mude o volume e repita uma parte, como no estúdio do app.'),
      mixer(),
      h('p', { class: 'credit' }, 'Trecho de “Lá Vou Eu”, do Discopraise.')));

    var ensaiar2 = h('section', { class: 'feats' }, h('div', { class: 'wrap', style: { display: 'flex', flexDirection: 'column', gap: 'inherit' } },
      feat('Ensaie com a banda inteira, em casa.',
        'O líder sobe a multitrack e cada um ensaia com as faixas separadas, no tom e no tempo da banda.',
        [point('SlidersVertical', 'Volume, mudo e solo em cada faixa.'), point('Repeat', 'Pule para o refrão e repita só aquela parte.'), point('FileText', 'A letra acompanha a parte que está tocando.')],
        h('div', { class: 'pic wide' }, win('img/desk-estudio.webp?v=2', 'O estúdio no computador: faixas com volume, mudo e solo, as partes da música e a letra ao lado.',
          { pose: { rx: 4, ry: -12 }, from: { y: 60, rx: 4, ry: -12 }, depth: 30 }),
          phone('img/cel-estudio.webp', 'O estúdio no celular: cada faixa com a sua onda, mudo e solo, e o Tocar e o Gravar embaixo.',
            { cls: 'picphone', pose: { z: 40, rx: 2, ry: 14, rz: -3 }, from: { y: 80, z: 40, rx: 2, ry: 14, rz: -3 }, depth: 60, delay: 0.25 }))),
      feat('Aprenda a sua voz com quem já gravou.',
        'Quem grava diz qual voz cantou: tenor, contralto, 1ª voz. Depois que o líder libera, você escolhe a voz que quer aprender e ela toca junto com a multitrack.',
        [point('Mic', 'Cada um grava a sua parte no celular, com fone.'), point('Users', 'Vozes separadas por naipe, com o nome de quem cantou.'), point('LockKeyhole', 'Só a banda ouve, e só depois que o líder libera.')],
        h('div', { class: 'pic chatpic' }, ouvirDemo()))));

    var lsv = L.video('lslive');
    var aovivo = h('section', { class: 'aovivo', id: 'aovivo' }, h('div', { class: 'wrap' },
      h('div', { class: 'avtxt' },
        h('span', { class: 'chapn' }, '3 · Ao vivo'),
        h('h2', null, 'No culto, a multitrack toca com você.'),
        h('p', { class: 'avlede' }, h('b', null, 'LS Live'), ' é o Louvor Studio dentro do REAPER. Escolha a escala do culto: as músicas baixam e montam sozinhas, na ordem, e cada parte vira um quadradinho para tocar ao vivo.'),
        h('ul', null,
          point('ListMusic', 'A escala do app vira o projeto do culto, com as partes que o líder marcou.'),
          point('LayoutGrid', 'Pule para o refrão, repita a ponte ou vá para o final na hora, pelo teclado, mouse ou controlador.'),
          point('AudioLines', 'O click e a guia vão para o fone; o VS, para a mesa. Cada faixa na saída certa.')),
        h('div', { class: 'ctas' },
          h('a', { class: 'btn', href: 'ls-live/' }, ic('Download', 18), 'Conhecer e baixar'),
          lsv ? U.btn2('Tutorial · ' + lsv.versoes[0].dur, 'Play', function () { L.playVideo(lsv, 0); }) : null),
        h('p', { class: 'avnota' }, '7 dias grátis, uma vez por banda. Depois, R$ 19,90 por mês em qualquer plano pago; no plano Igreja já vem incluso.')),
      h('div', { class: 'avpic' },
        win('ls-live/img/aovivo.webp', 'O modo ao vivo do LS Live: o mapa da música no alto e as partes em quadradinhos coloridos, com o Refrão tocando.',
          { pose: { rx: 4, ry: 12 }, from: { y: 60, rx: 4, ry: 12 }, depth: 30, url: 'LS Live · no REAPER' }))));

    var tutoriais = h('section', { class: 'tutos', id: 'tutoriais' }, h('div', { class: 'wrap' },
      h('header', { class: 'chap' }, h('h2', null, 'Tutoriais em vídeo'),
        h('p', null, 'Poucos minutos para cada coisa, com as telas de verdade. Quando houver, escolha a versão do computador ou do celular.')),
      h('div', { class: 'vgrid' }, L.VIDEOS.map(L.videoCard))));

    var how = h('section', { class: 'how', id: 'como' }, h('div', { class: 'wrap' },
      h('h2', null, 'Como a banda começa'),
      h('ol', { class: 'steps' },
        h('li', null, h('h3', null, 'Cada um cria a sua conta'), h('p', null, 'O líder cria a banda e manda o código de convite pelo WhatsApp. Quem recebe cria a conta e entra com o código.')),
        h('li', null, h('h3', null, 'Sobe as músicas'), h('p', null, 'Com a multitrack em MP3, o tom, o BPM, a letra e as partes: Intro, Verso, Refrão.')),
        h('li', null, h('h3', null, 'Escala e todo mundo ensaia'), h('p', null, 'Cada um confirma a escala e ensaia a sua parte em casa, no celular ou no computador.')))));

    var qa = [
      ['O que é o Louvor Studio?', 'Um app para bandas de louvor: escalas, repertório, ensaio com multitrack, gravação da sua voz e a conversa da banda, num lugar só.'],
      ['É grátis?', 'Sim, tem plano grátis: até 8 pessoas e 1 GB para as músicas, com escala, repertório, ensaio e conversa. Quando a banda crescer, ou quiser a Biblioteca de multitracks prontas, é só escolher um plano pago.'],
      ['O Louvor Studio tem multitracks?', 'A banda sobe as multitracks que já tem e, nos planos pagos, usa também as da Biblioteca do Louvor Studio: multitracks prontas, cedidas por autores e produtores. O Louvor Studio não vende multitracks avulsas.'],
      ['Dá para tocar ao vivo no culto?', 'Sim, com o LS Live, que roda dentro do REAPER: a escala monta sozinha, cada parte da música vira um botão para tocar ao vivo e o click e o VS vão para as saídas certas da mesa. Veja em louvorstudio.app.br/ls-live.'],
      ['Como funciona o pagamento?', 'Os planos pagos são por mês ou por ano (no anual, você paga 10 meses e usa 12). Se um pagamento atrasar, a banda continua usando por 7 dias; depois fica só para consulta até acertar. Nada é apagado.'],
      ['Funciona no navegador ou preciso baixar?', 'Funciona no navegador do celular e do computador, sem instalar nada. No celular, dá para pôr na tela inicial e abrir como um app. Se preferir, baixe o app: para iPhone, na App Store, e para Android, na Google Play.'],
      ['Como o pessoal entra na banda?', 'O líder cria a banda e manda o código de convite. Cada pessoa cria a própria conta e entra com o código.'],
      ['Dá para gravar a minha voz pelo site?', 'Por enquanto, no site você ouve e ensaia. Gravar a sua voz (com o atraso do fone compensado) é no app do celular.'],
      ['Quem ouve as minhas gravações?', 'Só a sua banda, e só depois que o líder libera. Até lá, a gravação fica só com você e com quem cuida do áudio da banda.'],
      ['Preciso de fone?', 'Para ensaiar, qualquer fone ou caixa de som serve. Para gravar a voz, fone com fio é o melhor: o Bluetooth atrasa o som.']
    ];
    var faq = h('section', { class: 'faq', id: 'perguntas' }, h('div', { class: 'wrap' },
      h('h2', null, 'Perguntas frequentes'),
      h('div', null, qa.map(function (x) { return h('details', null, h('summary', null, x[0], ic('Plus', 20)), h('p', null, x[1])); }))));

    var close = h('section', { class: 'close' }, h('div', { class: 'wrap' }, h('div', { class: 'card' },
      h('h2', null, 'Sua banda chega pronta no culto.'),
      h('p', null, 'Crie a sua conta e, em seguida, crie a banda ou entre com o código de convite. Acesse grátis.'),
      h('div', { class: 'ctas' }, U.btn('Criar minha conta', 'UserPlus', function () { goEntry('criar'); }), U.btn2('Entrar', 'LogIn', function () { goEntry('entrar'); })))));

    var foot = h('footer', { class: 'site-foot' }, h('div', { class: 'wrap' },
      h('span', { class: 'row', style: { gap: '10px' } }, h('span', { class: 'logo', style: { width: '28px', height: '28px', borderRadius: '8px' } }, ic('AudioLines', 16)), h('span', { class: 'hi semi' }, 'Louvor Studio')),
      h('span', null, 'O ensaio da sua banda, em qualquer lugar.'),
      h('span', { class: 'sp' }),
      h('a', { href: '#', onclick: function (e) { e.preventDefault(); goEntry('entrar'); } }, 'Entrar'),
      h('a', { href: 'blog/' }, 'Blog'),
      h('a', { href: 'privacidade/' }, 'Privacidade'),
      h('a', { href: 'termos/' }, 'Termos de Uso'),
      h('a', { href: 'cookies/' }, 'Cookies'),
      h('a', { href: 'seguranca/' }, 'Segurança'),
      h('span', null, '© 2026 Louvor Studio')));

    var page = h('div', { class: 'site' }, top, h('main', null, HERO2 ? heroLaptop() : ROLAGEM ? reel() : hero, ROLAGEM || HERO2 ? null : trio, h('div', { class: 'lightsec' }, organizar), ensaiar, h('div', { class: 'lightsec' }, ensaiar2), aovivo, h('div', { class: 'lightsec' }, tutoriais, how, LSPlanos.secao({ comecar: function () { goEntry('criar'); } }), faq), close), foot);
    watchTop(top, page);
    choreograph(page);
    return page;
  };

  // ------------------------------------------------------------------ Telas do app em movimento (escala, estúdio e conversa)
  // Como um vídeo de demonstração de app, com uma "caixa de ferramentas" de efeitos e um efeito diferente
  // em cada momento: o dedo que viaja até o alvo, círculo e caixa desenhados à mão (Rough.js), grifo de
  // marca-texto, holofote com desfoque, balão de dica, ondas de pulso, câmera que gira em 3D na troca de
  // etapa, desfoque que vira foco, zoom em poucos momentos e confete ao publicar (canvas-confetti).
  // Só roda com a seção na tela; quem pede menos animação vê a tela pronta, parada.
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE_CSS = 'cubic-bezier(0.23, 1, 0.32, 1)';
  var EASE_MOVE = 'cubic-bezier(0.77, 0, 0.175, 1)';
  // Cada biblioteca da CDN vem com a impressão digital (SRI): se o arquivo lá fora for trocado, o navegador
  // recusa e o efeito é feito do jeito simples. Ao subir a versão, gerar o hash de novo (sha384).
  var LIBS = {
    rough: ['https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.js', 'sha384-1NLkwxMO2sOqcq7rQkFBhIAUJtbt8ziLxhVKVgKfFGMEU8pF+GEq5LVogviveup6'],
    confetti: ['https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.js', 'sha384-/Ko/tqVwPYurnBe+Mj8WWw+39WmyOZn/kU+neqXn4hRxGI575k07mB/hIekAT51+']
  };
  var libLoads = {};
  /** Carrega uma biblioteca uma vez só; sem ela, o efeito é feito do jeito simples. */
  function lib(name) {
    if (window[name]) return Promise.resolve(window[name]);
    if (!libLoads[name]) {
      libLoads[name] = new Promise(function (resolve) {
        var s = document.createElement('script');
        s.src = LIBS[name][0]; s.integrity = LIBS[name][1]; s.crossOrigin = 'anonymous'; s.async = true;
        s.onload = function () { resolve(window[name] || null); };
        s.onerror = function () { resolve(null); };
        document.head.appendChild(s);
      });
    }
    return libLoads[name];
  }
  var SVGNS = 'http://www.w3.org/2000/svg';

  /** Câmera: a tela inteira (cam) dentro da moldura (box), com zoom e deslocamento. */
  function makeCam(box, cam) {
    var cs = { s: 1, x: 0, y: 0 };
    function apply(ms) {
      cam.style.transition = 'transform ' + ms + 'ms ' + EASE_CSS + ', filter 360ms ease-out';
      cam.style.transform = 'translate(' + cs.x.toFixed(1) + 'px, ' + cs.y.toFixed(1) + 'px) scale(' + cs.s + ')';
    }
    return {
      scale: function () { return cs.s; },
      zoom: function (el, s, ms) {
        ms = ms || 560;
        var b = box.getBoundingClientRect(), e = el.getBoundingClientRect();
        var cx = (e.left + e.width / 2 - b.left - cs.x) / cs.s, cy = (e.top + e.height / 2 - b.top - cs.y) / cs.s;
        var W = box.clientWidth, H = box.clientHeight;
        var x = Math.min(0, Math.max(W - s * W, W / 2 - s * cx)), y = Math.min(0, Math.max(H - s * H, H / 2 - s * cy));
        cs = { s: s, x: x, y: y };
        apply(ms);
        return new Promise(function (res) { setTimeout(res, ms + 30); });
      },
      out: function (ms) {
        ms = ms || 520;
        cs = { s: 1, x: 0, y: 0 };
        apply(ms);
        return new Promise(function (res) { setTimeout(res, ms + 30); });
      },
      reset: function () { cs = { s: 1, x: 0, y: 0 }; apply(0); }
    };
  }

  function demoRunner(box, cam, play) {
    var visible = false, wake = null;
    var camera = makeCam(box, cam);
    // Camada de efeitos por cima da tela (não é afetada pelo zoom).
    var spot = h('div', { class: 'fx-spot' });
    var ink = document.createElementNS(SVGNS, 'svg'); ink.setAttribute('class', 'fx-ink');
    // O cursor do mouse: o de fora anda (posição); o de dentro "clica" (assim o clique não muda a posição).
    var fingerTip = h('i', { html: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4.5 2.8v16.4l4.3-4.1 2.8 6.3 3-1.3-2.8-6.2h6z" fill="#F5FAFF" stroke="#050B12" stroke-width="1.5" stroke-linejoin="round"/></svg>' });
    var finger = h('span', { class: 'finger' }, fingerTip);
    var tip = h('div', { class: 'fx-tip' });
    var confettiCanvas = h('canvas', { class: 'fx-confetti' });
    box.appendChild(h('div', { class: 'fx', 'aria-hidden': 'true' }, spot, ink, confettiCanvas, tip, finger));
    var shoot = null;
    lib('rough'); lib('confetti').then(function (c) { if (c && c.create) shoot = c.create(confettiCanvas, { resize: true }); });

    function rel(el, pad) {
      pad = pad || 0;
      var b = box.getBoundingClientRect(), e = el.getBoundingClientRect();
      return { x: e.left - b.left - pad, y: e.top - b.top - pad, w: e.width + pad * 2, h: e.height + pad * 2, cx: e.left - b.left + e.width / 2, cy: e.top - b.top + e.height / 2 };
    }
    var fpos = { x: -100, y: -100 }, calmAt = 0;
    /** Põe o dedo no centro do ponto p (com ou sem viagem). */
    function place(p, ms) {
      fpos = { x: p.cx - 5, y: p.cy - 3 };
      finger.style.transition = (ms ? 'transform ' + ms + 'ms ' + EASE_MOVE + ', ' : '') + 'opacity 200ms ease-out';
      finger.style.transform = 'translate(' + fpos.x.toFixed(1) + 'px, ' + fpos.y.toFixed(1) + 'px)';
    }
    function settle(el) {
      var p = rel(el);
      if (Math.abs(p.cx - 5 - fpos.x) < 1 && Math.abs(p.cy - 3 - fpos.y) < 1) return Promise.resolve();
      place(p, 140);
      return new Promise(function (res) { setTimeout(res, 150); });
    }
    function sizeInk() { ink.setAttribute('viewBox', '0 0 ' + box.clientWidth + ' ' + box.clientHeight); }
    /** Desenha (traço que vai aparecendo) e devolve o grupo. */
    function draw(g, ms) {
      ink.appendChild(g);
      [].forEach.call(g.querySelectorAll('path'), function (p, i, all) {
        var len = p.getTotalLength ? p.getTotalLength() : 600;
        p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms / all.length, delay: i * ms / all.length, easing: 'ease-out', fill: 'forwards' });
      });
      return g;
    }
    function fade(g, after) {
      setTimeout(function () { g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(function () { g.remove(); }); }, after);
    }
    function wobbleEllipse(cx, cy, w, hh) {
      // Sem a biblioteca: uma elipse com um leve tremido de caneta.
      var d = '', n = 28;
      for (var i = 0; i <= n + 3; i++) {
        var a = i / n * Math.PI * 2 - 0.6, k = 1 + Math.sin(i * 1.7) * 0.03;
        d += (i ? 'L' : 'M') + (cx + Math.cos(a) * w / 2 * k).toFixed(1) + ' ' + (cy + Math.sin(a) * hh / 2 * k).toFixed(1);
      }
      var g = document.createElementNS(SVGNS, 'g'), p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d); g.appendChild(p);
      return g;
    }
    var INK = { stroke: '#63D4FF', strokeWidth: 2.4, roughness: 1.4, bowing: 1.2 };

    var r = {
      cam: camera,
      alive: function () { return box.isConnected; },
      sleep: function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); },
      onScreen: function () { return visible ? Promise.resolve() : new Promise(function (res) { wake = res; }); },
      wait: function (ms) { return r.onScreen().then(function () { return r.sleep(ms); }).then(r.onScreen); },
      /** O dedo viaja até o alvo. */
      move: async function (el, ms) {
        ms = ms || 520;
        // Se a tela ainda está girando (troca de etapa), espera parar antes de sair.
        var still = calmAt - performance.now();
        if (still > 0) await r.sleep(still);
        finger.style.opacity = '1';
        place(rel(el), ms);
        // Ao chegar, confere onde o alvo está agora (a tela pode ter andado no caminho) e acerta.
        return r.sleep(ms + 40).then(function () { return settle(el); });
      },
      /** O dedo aperta: afunda, solta uma onda e o alvo reage. */
      press: function (el) {
        var p = rel(el);
        place(p, 0);
        fingerTip.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.86)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
        var ring = h('span', { class: 'fx-ring', style: { left: p.cx + 'px', top: p.cy + 'px' } });
        box.lastChild.appendChild(ring);
        ring.animate([{ opacity: 0.8, transform: 'translate(-50%, -50%) scale(0.4)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' }], { duration: 460, easing: 'ease-out' })
          .finished.then(function () { ring.remove(); });
        el.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.93)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
        // O dedo fica um instante em cima do botão antes de seguir.
        return r.sleep(320);
      },
      tap: function (el, ms) { return r.move(el, ms).then(function () { return r.press(el); }); },
      hideFinger: function () { finger.style.opacity = '0'; },
      /** Círculo à mão em volta do alvo. */
      circle: function (el, hold) {
        sizeInk();
        var p = rel(el, 6), rough = window.rough;
        var g = rough ? rough.svg(ink).ellipse(p.cx, p.cy, p.w * 1.22, p.h * 1.5, INK) : wobbleEllipse(p.cx, p.cy, p.w * 1.22, p.h * 1.5);
        g.setAttribute('class', 'fx-pen');
        draw(g, 560); fade(g, hold || 1300);
        return r.sleep(560);
      },
      /** Caixa à mão em volta do alvo. */
      boxAround: function (el, hold) {
        sizeInk();
        var p = rel(el, 5), rough = window.rough;
        var g;
        if (rough) g = rough.svg(ink).rectangle(p.x, p.y, p.w, p.h, INK);
        else { g = document.createElementNS(SVGNS, 'g'); var pa = document.createElementNS(SVGNS, 'path'); pa.setAttribute('d', 'M' + p.x + ' ' + p.y + 'h' + p.w + 'v' + p.h + 'h' + (-p.w) + 'Z'); g.appendChild(pa); }
        g.setAttribute('class', 'fx-pen');
        draw(g, 640); fade(g, hold || 1500);
        return r.sleep(640);
      },
      /** Sublinhado à mão (enquanto digita). */
      underline: function (el, hold) {
        sizeInk();
        var p = rel(el), rough = window.rough;
        var g = rough ? rough.svg(ink).line(p.x + 8, p.y + p.h + 5, p.x + p.w - 8, p.y + p.h + 3, INK) : (function () {
          var gg = document.createElementNS(SVGNS, 'g'), pa = document.createElementNS(SVGNS, 'path');
          pa.setAttribute('d', 'M' + (p.x + 8) + ' ' + (p.y + p.h + 5) + 'Q' + p.cx + ' ' + (p.y + p.h + 9) + ' ' + (p.x + p.w - 8) + ' ' + (p.y + p.h + 3)); gg.appendChild(pa); return gg;
        })();
        g.setAttribute('class', 'fx-pen');
        draw(g, 700); fade(g, hold || 1600);
        return r.sleep(200);
      },
      /** Grifo de marca-texto passando por trás do alvo. */
      highlight: function (el) {
        var p = rel(el, 3);
        var mark = h('span', { class: 'fx-mark', style: { left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px' } });
        box.lastChild.insertBefore(mark, box.lastChild.firstChild.nextSibling);
        mark.animate([{ clipPath: 'inset(0 100% 0 0 round 6px)' }, { clipPath: 'inset(0 0 0 0 round 6px)' }], { duration: 420, easing: EASE_CSS, fill: 'forwards' });
        setTimeout(function () { mark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(function () { mark.remove(); }); }, 1500);
        return r.sleep(420);
      },
      /** Holofote: escurece e desfoca tudo, menos o alvo. */
      spot: function (el, radius) {
        var p = rel(el);
        spot.style.setProperty('--sx', p.cx + 'px'); spot.style.setProperty('--sy', p.cy + 'px');
        spot.style.setProperty('--sr', (radius || Math.max(p.w, p.h) / 2 + 18) + 'px');
        spot.classList.add('on');
        return r.sleep(380);
      },
      spotOff: function () { spot.classList.remove('on'); return r.sleep(250); },
      /** Balão de dica apontando para o alvo (em cima ou embaixo). */
      callout: function (el, text, below) {
        var p = rel(el);
        tip.textContent = text;
        tip.className = 'fx-tip' + (below ? ' below' : '');
        var W = box.clientWidth;
        tip.style.left = Math.max(12, Math.min(W - 12 - 220, p.cx - 110)) + 'px';
        tip.style.setProperty('--ax', (p.cx - Math.max(12, Math.min(W - 12 - 220, p.cx - 110))) + 'px');
        tip.style.top = (below ? p.y + p.h + 12 : p.y - 46) + 'px';
        tip.classList.add('on');
        return r.sleep(300);
      },
      calloutOff: function () { tip.classList.remove('on'); },
      /** Ondas saindo do alvo (chamando a atenção). */
      pulse: function (el, n) {
        var p = rel(el);
        for (var i = 0; i < (n || 2); i++) {
          (function (i) {
            var ring = h('span', { class: 'fx-ring wide', style: { left: p.cx + 'px', top: p.cy + 'px', width: p.w + 'px', height: p.h + 'px' } });
            box.lastChild.appendChild(ring);
            ring.animate([{ opacity: 0.7, transform: 'translate(-50%, -50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1.45)' }],
              { duration: 700, delay: i * 220, easing: 'ease-out' }).finished.then(function () { ring.remove(); });
          })(i);
        }
        return r.sleep(380);
      },
      /** A câmera gira em 3D (troca de etapa). */
      swing: function (dir) {
        var a = (dir || 1) * 9;
        calmAt = performance.now() + 720;
        box.animate([{ transform: 'perspective(1400px) rotateY(0deg)' }, { transform: 'perspective(1400px) rotateY(' + a + 'deg) scale(0.96)' }, { transform: 'perspective(1400px) rotateY(0deg)' }],
          { duration: 700, easing: EASE_MOVE });
        return r.sleep(250);
      },
      /** Desfoque que vira foco (a tela "acerta o foco"). */
      rack: function () {
        cam.animate([{ filter: 'blur(7px)', opacity: 0.6 }, { filter: 'blur(0px)', opacity: 1 }], { duration: 520, easing: 'ease-out' });
        return r.sleep(300);
      },
      /** Confete saindo do alvo (só na hora de publicar). */
      confetti: function (el) {
        if (!shoot) return Promise.resolve();
        var p = rel(el);
        shoot({ particleCount: 70, spread: 75, startVelocity: 32, gravity: 1.1, ticks: 150, scalar: 0.8,
          origin: { x: p.cx / box.clientWidth, y: p.cy / box.clientHeight }, colors: ['#08A9F5', '#63D4FF', '#F5FAFF', '#34D399', '#FFB547'] });
        return Promise.resolve();
      },
      clear: function () { ink.replaceChildren(); spot.classList.remove('on'); tip.classList.remove('on'); finger.style.opacity = '0'; }
    };
    var io = new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (!box.isConnected) { io.disconnect(); return; }
      if (visible && wake) { var w = wake; wake = null; w(); }
    }, { threshold: 0.35 });
    requestAnimationFrame(function () {
      if (!box.isConnected) return;
      io.observe(box);
      (async function loop() { while (r.alive()) { await r.onScreen(); camera.reset(); r.clear(); await play(r); } })();
    });
    return r;
  }

  /** Moldura com a câmera dentro. */
  function frame(label, kids, cls) {
    var cam = h('div', { class: 'cam' }, kids);
    return { box: h('div', { class: cls || 'appdemo', role: 'img', 'aria-label': label }, cam), cam: cam };
  }

  // ---------- Telas animadas com fotos de verdade do site (13/12/2026, pedido do usuário: as antigas, desenhadas em
  // HTML, tinham ficado com a interface velha). As fotos ficam em img/demo/<nome>.webp, tiradas na banda de exemplo
  // numa tela de 400 x 620 (mobile/tests/cdp.js com VIEW=400x620x2). Para refazer depois de mudar o app, tire as
  // fotos de novo; as marcações (onde o cursor toca) são frações da foto: [x, y, largura, altura].
  var DEMO = 'img/demo/';

  /** Moldura com as fotos empilhadas; cada troca de foto é um corte suave, como num vídeo. */
  function shotFrame(label, names) {
    var layer = h('div', { class: 'sd' });
    var f = frame(label, [layer], 'appdemo shotdemo');
    var cur = null, hots = [], warm = false;
    var d = {
      box: f.box, cam: f.cam, layer: layer,
      /** Baixa as fotos uma vez, quando a tela aparece. */
      warm: function () { if (warm) return; warm = true; names.forEach(function (n) { var i = new Image(); i.decoding = 'async'; i.src = DEMO + n + '.webp'; }); },
      /** Mostra a foto. how: 'fade' (padrão), 'next' (entra da direita, troca de etapa), 'up' (janela que sobe) ou 'cut'. */
      show: function (name, how) {
        var n = h('img', { class: 'sdimg', src: DEMO + name + '.webp', alt: '', decoding: 'async', draggable: 'false' });
        layer.appendChild(n);
        hots.forEach(function (x) { x.remove(); }); hots = [];
        var old = cur; cur = n;
        var ready = n.decode ? n.decode().catch(function () {}) : Promise.resolve();
        return ready.then(function () {
          if (!old || how === 'cut' || REDUCE) { if (old) old.remove(); return; }
          var kf = how === 'next' ? [{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }]
            : how === 'up' ? [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }]
            : [{ opacity: 0 }, { opacity: 1 }];
          return n.animate(kf, { duration: how === 'next' || how === 'up' ? 340 : 240, easing: EASE_CSS }).finished.then(function () { old.remove(); });
        });
      },
      /** Um alvo invisível em cima da foto (para o cursor, o círculo, o holofote...). */
      hot: function (r) {
        var e = h('i', { class: 'sdhot', style: { left: r[0] * 100 + '%', top: r[1] * 100 + '%', width: r[2] * 100 + '%', height: r[3] * 100 + '%' } });
        layer.appendChild(e); hots.push(e);
        return e;
      }
    };
    return d;
  }

  // ---------- Montar uma escala (o passo a passo de hoje: 7 etapas)
  var PROX = [0.659, 0.903, 0.311, 0.077];

  // ------------------------------------------------------------------ PROTÓTIPO (13/12/2026): um passeio ligado à rolagem
  // Só aparece com ?rolagem no endereço; sem isso a página fica como está.
  // O passeio é feito em HTML (não em fotos): as telas são montadas aqui com o visual do site, e tudo o que se
  // mexe (câmera, cursor, marcações, telas) é calculado a partir de um tempo T. A rolagem dá o T, com um
  // amortecimento que deixa a animação deslizar um pouco depois que a pessoa para de rolar.
  // Capas: miniaturas do YouTube das músicas de verdade; pessoas: fotos livres da Pexels (img/passeio/).
  var ROLAGEM = /[?&]rolagem\b/.test(location.search);
  // PROPOSTA 2 (14/12/2026): topo claro com o título no centro e o notebook embaixo; a escala anda na tela dele
  // com a rolagem (como o passeio), e o resto da página fica parado. Só com ?hero2 no endereço.
  var HERO2 = /[?&]hero2\b/.test(location.search);
  var REEL_OPEN = { h: 'Seja bem-vindo ao Louvor Studio.',
    p: 'Entre e fique à vontade. Vou te mostrar como a sua banda monta uma escala aqui dentro, do começo ao fim.' };
  var REEL_TEXT = [null,
    { k: '1 de 6', h: 'Esta é a sala das escalas.', p: 'Tudo começa aqui. Toque em Nova escala e eu te acompanho, uma pergunta de cada vez.' },
    { k: '2 de 6', h: 'Primeiro, o dia e as músicas.', p: 'O horário fixo da sua igreja já vem preenchido. Depois é só marcar as músicas, na ordem do culto.' },
    { k: '3 de 6', h: 'Agora, quem vai tocar.', p: 'Em cada função aparece só quem toca aquilo. E você vê quantas vezes cada um já serviu no mês.' },
    { k: '4 de 6', h: 'Uma olhada geral, e pronto.', p: 'Confira tudo numa tela só e publique. Cada pessoa recebe o pedido na hora.' },
    { k: '5 de 6', h: 'Do outro lado, a sua equipe.', p: 'Cada um vê a escala no início e responde: Confirmar ou Não posso. Você acompanha quem já respondeu.' },
    { k: '6 de 6', h: 'E cada um ensaia a sua parte.', p: 'Toque na música e a multitrack abre no estúdio: cada instrumento numa faixa. Repita o refrão e deixe só o seu instrumento tocando.', fim: true }];
  var OPEN = 0.07, PEND = 0.97;
  // Onde começa cada etapa do texto, no tempo do passeio (T vai de 0 a TEND).
  var TSTEP = [0, 6.4, 14.2, 21.6, 27.6, 33.9], TEND = 47;

  var PX = 'img/passeio/';
  var SONGS = [['aleluia', 'Aleluia', 'Bb', 'Gabriela Rocha'], ['bondade', 'Bondade de Deus', 'G', 'Isaías Saad'],
    ['bracos', 'Em Teus Braços', 'A', 'Laura Souguellis'], ['grande', 'Grande é o Senhor', 'D', 'Adhemar de Campos'],
    ['secreto', 'Lugar Secreto', 'E', 'Gabriela Rocha'], ['ousado', 'Ousado Amor', 'D', 'Isaías Saad'],
    ['raridade', 'Raridade', 'F', 'Anderson Freire'], ['santo', 'Santo Pra Sempre', 'C', 'Gabriel Guedes']];
  var PICK_SONGS = [2, 1, 4];   // Em Teus Braços, Bondade de Deus, Lugar Secreto (nesta ordem)
  var TEAM = [['Ministro(a) de louvor', 'Crown', [['rafael', 'Rafael Costa', 3, 1], ['gabi', 'Gabi Torres', 1]]],
    ['Vozes', 'Mic', [['ana', 'Ana Clara', 2, 1], ['elisa', 'Elisa Prado', 1], ['gabi', 'Gabi Torres', 0]]],
    ['Bateria', 'Drum', [['bruno', 'Bruno Lima', 2, 1], ['felipe', 'Felipe Nunes', 1]]],
    ['Baixo', 'Guitar', [['davi', 'Davi Rocha', 1, 1]]],
    ['Teclado', 'Piano', [['carla', 'Carla Mendes', 0, 1]]]];
  // Respostas da equipe depois de publicar: [pessoa, função, quando responde, confirma?]
  var ANSWERS = [['rafael', 'Rafael Costa', 'Ministro(a) de louvor', 0, true], ['ana', 'Ana Clara', 'Vozes', 30.0, true],
    ['bruno', 'Bruno Lima', 'Bateria', 29.2, true], ['davi', 'Davi Rocha', 'Baixo', 30.8, false], ['carla', 'Carla Mendes', 'Teclado', 31.6, true]];
  // O estúdio: as faixas da multitrack [nome, ícone, cor, força] e as partes [nome, início, fim] em segundos da música.
  var STU_TRACKS = [['Click', 'Timer', '#8193A8', 0.32], ['Bateria', 'Drum', '#E0663D', 0.95], ['Baixo', 'Guitar', '#7A5AF8', 0.8],
    ['Teclado', 'Piano', '#0E9E88', 0.62], ['Violão', 'Guitar', '#C98A12', 0.58], ['Voz guia', 'Mic', '#0B7BD6', 0.72]];
  var STU_PARTS = [['Intro', 0, 6], ['Verso', 6, 22], ['Refrão', 22, 38], ['Verso 2', 38, 50], ['Ponte', 50, 60]], SPAN = 60, SOLO = 2;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eio(t) { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eout(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  /** As telas do Louvor Studio, montadas em HTML. kind: 'site' (computador) ou 'and' (celular). */
  function passeio(kind) {
    var M = kind === 'and', E = {};
    function d(cls) { var a = [].slice.call(arguments, 1); return h('div', { class: cls }, a); }
    function sp(cls, txt) { return h('span', { class: cls }, txt); }
    function av(n) { return h('img', { class: 'px-av', src: PX + 'p-' + n + '.webp', alt: '', loading: 'lazy', decoding: 'async' }); }
    function cover(n) { return h('img', { class: 'px-cover', src: PX + 'c-' + n + '.webp', alt: '', loading: 'lazy', decoding: 'async' }); }
    function pill(kindp, txt) { return h('span', { class: 'px-pill ' + kindp }, kindp === 'ok' ? ic('Check', 12) : kindp === 'no' ? ic('X', 12) : ic('Clock', 12), txt); }
    function bandChip() { return d('px-band', h('span', { class: 'px-logo sm' }, ic('AudioLines', 12)), 'Ministério Vida Nova'); }

    // Menu do lado (computador)
    var proxNew = d('px-prox px-new', d('px-date', sp('', 'DOM'), h('b', null, '20')), d('', h('b', null, 'Culto de domingo'), sp('', '19:00 · você está')));
    var side = M ? null : d('px-side',
      d('px-brand', h('span', { class: 'px-logo' }, ic('AudioLines', 18)), 'Louvor Studio'),
      bandChip(),
      d('px-nav', [['House', 'Início'], ['CalendarDays', 'Escalas', 1, 1], ['Library', 'Repertório'], ['MessagesSquare', 'Conversa', 3], ['Users', 'Banda'], ['CircleUser', 'Eu', 1]].map(function (x) {
        return d('px-navi' + (x[3] ? ' on' : ''), ic(x[0], 19), sp('', x[1]), x[2] ? sp('px-badge', x[2]) : null);
      })),
      sp('px-sideh', 'Próximas escalas'),
      d('px-proxs', [['QUA', '16', 'Ensaio geral', '19:30 · você está'], ['SEX', '18', 'Culto da noite', '18:00 · você está'], ['SEG', '21', 'Culto de quarta', '19:30 · você está']].map(function (x) {
        return d('px-prox', d('px-date', sp('', x[0]), h('b', null, x[1])), d('', h('b', null, x[2]), sp('', x[3])));
      }), proxNew),
      d('px-me', av('rafael'), d('', h('b', null, 'Rafael Costa'), sp('', 'Líder'))));

    // Escalas
    function card(dw, dn, title, line, you, st, people) {
      return d('px-card' + (you ? ' mine' : ''), d('px-date big', sp('', dw), h('b', null, dn)),
        d('px-cbody', h('b', { class: 'px-ct' }, title), sp('px-cl', line),
          you ? d('px-you', sp('', 'Você: ' + you), st ? pill(st === 'ok' ? 'ok' : 'wait', st === 'ok' ? 'Confirmado' : 'Sem resposta') : null) : null,
          people ? d('px-avs', people.map(av)) : null), ic('ChevronRight', 18));
    }
    E.fab = d('px-fab', ic('Plus', 20), sp('', 'Nova escala'));
    var escalas = d('px-scr px-escalas',
      d('px-head', d('', bandChip(), h('h1', null, 'Escalas')), ic('CircleHelp', 22)),
      d('px-manage', h('span', { class: 'px-ico' }, ic('SlidersHorizontal', 18)), d('', h('b', null, 'Gerenciar escalas'), sp('', 'Criar o mês, agenda fixa, equipes e editar várias de uma vez')), ic('ChevronRight', 18)),
      d('px-tabs2', sp('on', 'Próximas'), sp('', 'Minhas'), sp('', 'Calendário'), M ? null : sp('', 'Quadro do mês')),
      d('px-month', h('b', null, 'Dezembro'), sp('', '4 escalas')),
      sp('px-week', 'Semana que vem'),
      d('px-grid',
        card('QUA', '16', 'Ensaio geral', 'Ensaio · 19:30 – 21:30 · Sala de ensaio', 'Ministro(a) de louvor', 'wait', ['bruno', 'ana', 'carla']),
        card('SEX', '18', 'Culto da noite', 'Culto · 18:00 – 20:00 · Templo principal', 'Ministro(a) de louvor', 'ok', ['rafael', 'davi']),
        card('SEG', '21', 'Culto de quarta', 'Culto · 19:30 · Templo principal', 'Violão', 'ok', ['elisa', 'felipe']),
        card('SEX', '25', 'Culto da manhã', 'Culto · 09:00 · Templo principal', null, null, null)),
      E.fab);

    // Nova escala (menu)
    E.optOne = d('px-opt', h('span', { class: 'px-oi c1' }, ic('CalendarPlus', 18)), d('', h('b', null, 'Uma escala'), sp('', 'Passo a passo: dia, músicas, ministro, vozes, músicos e técnica.')), ic('ChevronRight', 18));
    E.sheetPanel = d('px-sheetp', h('h3', null, 'Nova escala'), E.optOne,
      d('px-opt', h('span', { class: 'px-oi c2' }, ic('CalendarRange', 18)), d('', h('b', null, 'O mês inteiro'), sp('', 'Cria as escalas do mês pela agenda fixa da igreja.')), ic('ChevronRight', 18)),
      d('px-opt', h('span', { class: 'px-oi c3' }, ic('Sparkles', 18)), d('', h('b', null, 'Preencher o mês automaticamente'), sp('', 'O app escolhe as pessoas das vagas vazias, equilibrado.')), ic('ChevronRight', 18)),
      d('px-opt', h('span', { class: 'px-oi c4' }, ic('Users', 18)), d('', h('b', null, 'Equipes fixas'), sp('', 'Equipe A, Equipe B…: escale a equipe inteira com um toque.')), ic('ChevronRight', 18)),
      d('px-cancel', 'Cancelar'));
    var sheet = d('px-sheet', d('px-shade'), E.sheetPanel);

    // O passo a passo
    E.fixed = d('px-chip', ic('Repeat', 14), 'Culto de domingo · Dom 19:00');
    var fields = [['Tipo', 'Culto'], ['Nome', 'Culto de domingo'], ['Dia', 'Domingo, 20/12'], ['Início', '19:00'], ['Fim', '21:00'], ['Local', 'Templo principal']];
    E.fields = fields.map(function (f) { return d('px-field', sp('px-fl', f[0]), d('px-fv', sp('', f[1]))); });
    E.fieldBox = d('px-fields', E.fields);
    var pQuando = d('px-pane', sp('px-hint', 'Use um horário fixo da igreja ou preencha à mão.'),
      sp('px-lab', 'Horário fixo da igreja'), d('px-chips', E.fixed, d('px-chip', ic('Repeat', 14), 'Culto de quarta · Qua 19:30'), M ? null : d('px-chip', ic('Repeat', 14), 'Ensaio · Qui 20:00')),
      E.fieldBox);
    E.songs = SONGS.map(function (s) {
      var chk = h('span', { class: 'px-chk' }, h('b'));
      var row = d('px-row', cover(s[0]), d('px-rt', h('b', null, s[1]), sp('', 'Tom ' + s[2] + ' · ' + s[3])), chk);
      row._chk = chk; return row;
    });
    E.songList = d('px-list', E.songs);
    var pMusicas = d('px-pane', sp('px-hint', 'Marque as músicas na ordem em que vão ser tocadas.'),
      d('px-search', ic('Search', 16), 'Buscar música'), E.songList);
    E.people = [];
    E.teamIn = d('px-scrollin', TEAM.map(function (g) {
      return d('px-grp', d('px-gh', ic(g[1], 16), h('b', null, g[0]), sp('px-gc', '')), d('px-list', g[2].map(function (p) {
        var chk = h('span', { class: 'px-chk sq' }, ic('Check', 14));
        var row = d('px-row', av(p[0]), d('px-rt', h('b', null, p[1]), sp('', p[2] + '× este mês')), chk);
        if (p[3]) { row._chk = chk; row._grp = null; E.people.push(row); }
        return row;
      })));
    }));
    var pEquipe = d('px-pane px-scrollp', sp('px-hint', 'Em cada função aparece só quem toca aquilo.'), d('px-scrollbox', E.teamIn));
    var pRevisar = d('px-pane', sp('px-hint', 'Confira tudo e publique. Cada pessoa recebe o pedido para confirmar.'),
      d('px-rev', d('px-rh', ic('CalendarDays', 15), 'Culto de domingo'), h('p', null, 'Culto · Domingo, 20 de dezembro · 19:00 – 21:00'), sp('px-muted', 'Templo principal')),
      d('px-rev', d('px-rh', ic('ListMusic', 15), 'Músicas (3)'), PICK_SONGS.map(function (i, k) { return h('p', null, (k + 1) + '. ' + SONGS[i][1] + ' · Tom ' + SONGS[i][2]); })),
      E.revTeam = d('px-rev', d('px-rh', ic('Users', 15), 'Equipe (5 pessoas)'), TEAM.map(function (g) {
        var who = g[2].filter(function (p) { return p[3]; }).map(function (p) { return p[1]; }).join(', ');
        return h('p', null, g[0] + ': ' + who);
      })));
    var panes = [pQuando, pMusicas, pEquipe, pRevisar], titles = ['Quando e onde', 'Músicas', 'Equipe', 'Revisar'], segs = [1, 2, 5, 7];
    E.title = h('b', { class: 'px-wt' }, titles[0]);
    E.bars = [0, 1, 2, 3, 4, 5, 6].map(function () { return h('i', null, h('b')); });
    E.next = d('px-next', ic('ChevronRight', 18), sp('', 'Próximo'));
    E.nextTxt = E.next.lastChild;
    var wiz = d('px-scr px-wiz',
      d('px-wh', ic('X', 20), d('', sp('px-ws', 'Nova escala'), E.title)),
      d('px-wbars', E.bars),
      d('px-wbody', panes),
      d('px-wfoot', d('px-back', ic('ChevronLeft', 18), 'Voltar'), sp('px-skip', 'Pular'), E.next));

    // A escala publicada, com as respostas chegando
    E.answers = ANSWERS.map(function (a) {
      var ok = pill('ok', 'Confirmado'), no = pill('no', 'Não posso'), wait = pill('wait', 'Sem resposta');
      var row = d('px-row', av(a[0]), d('px-rt', h('b', null, a[0] === 'rafael' ? 'Você' : a[1]), sp('', a[2])), d('px-st', wait, ok, no));
      row._p = { ok: ok, no: no, wait: wait }; row._a = a; return row;
    });
    E.ansList = d('px-list', E.answers);
    E.count = sp('px-gc', '');
    var det = d('px-scr px-det',
      d('px-head', d('', d('px-backl', ic('ArrowLeft', 18), 'Escalas'), h('h1', null, 'Culto de domingo'),
        sp('px-cl', 'Domingo, 20 de dezembro · 19:00 – 21:00 · Templo principal')), null),
      d('px-detg',
        d('px-rev px-people', d('px-rh', ic('Users', 15), 'Pessoas (5)', E.count), E.ansList),
        d('px-rev', d('px-rh', ic('ListMusic', 15), 'Músicas (3)'), d('px-list', PICK_SONGS.map(function (i) {
          return d('px-row', cover(SONGS[i][0]), d('px-rt', h('b', null, SONGS[i][1]), sp('', 'Tom ' + SONGS[i][2] + ' · ' + SONGS[i][3])));
        })))));

    E.detSong = det.querySelector('.px-detg > .px-rev:last-child .px-row');

    // O estúdio: a multitrack aberta, uma faixa por instrumento
    function wave(ti) {
      var N = M ? 90 : 160, seed = 7 + ti * 31, out = '', loud = [0.32, 0.55, 1, 0.6, 0.82];
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      for (var i = 0; i < N; i++) {
        var t = (i + 0.5) / N * SPAN, pi = 0; for (var k = 0; k < STU_PARTS.length; k++) if (t >= STU_PARTS[k][1]) pi = k;
        var a = ti === 0 ? (i % 4 === 0 ? 0.55 : 0.18) : STU_TRACKS[ti][3] * loud[pi] * (0.55 + rnd() * 0.45);
        if (ti === 1 && pi === 0) a = 0.04;
        if (ti === 5 && pi === 0) a = 0.03;
        var hgt = Math.max(0.6, a * 18);
        out += 'M' + (i + 0.18).toFixed(2) + ' ' + (20 - hgt).toFixed(2) + 'h0.64v' + (hgt * 2).toFixed(2) + 'h-0.64z';
      }
      return '<svg viewBox="0 0 ' + N + ' 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + out + '" fill="' + STU_TRACKS[ti][2] + '"/></svg>';
    }
    E.parts = STU_PARTS.map(function (pt, k) {
      return h('span', { class: 'px-part c' + k, style: { left: (pt[1] / SPAN * 100) + '%', width: ((pt[2] - pt[1]) / SPAN * 100) + '%' } }, pt[0]);
    });
    E.part2 = E.parts[2];
    var ticks = [0, 10, 20, 30, 40, 50].map(function (t) { return h('i', { style: { left: (t / SPAN * 100) + '%' } }, '0:' + (t < 10 ? '0' : '') + t); });
    E.trks = []; E.meters = []; E.solos = [];
    var rows = STU_TRACKS.map(function (tr, ti) {
      var meter = h('span', { class: 'px-meter' }, h('b')), solo = h('span', { class: 'px-ms s' }, 'S');
      var row = d('px-trk',
        d('px-th', h('span', { class: 'px-ti', style: { background: tr[2] } }, ic(tr[1], M ? 13 : 15)),
          d('px-tn', h('b', null, tr[0]), meter), d('px-mss', h('span', { class: 'px-ms' }, 'M'), solo)),
        h('div', { class: 'px-lane', html: wave(ti) }));
      E.trks.push(row); E.meters.push(meter.firstChild); E.solos.push(solo); return row;
    });
    E.solo2 = E.solos[SOLO]; E.trk2 = E.trks[SOLO];
    E.loop = h('span', { class: 'px-loop' });
    E.head = h('span', { class: 'px-phead' });
    E.daw = d('px-daw',
      d('px-ruler', d('px-corner', sp('', 'PARTES')), d('px-rtrack', d('px-ticks', ticks), d('px-parts', E.parts))),
      d('px-trks', rows), E.loop, E.head);
    E.time = sp('px-time', '0:00');
    E.playI = h('span', { class: 'px-pi' }, ic('Play', M ? 22 : 24), ic('Pause', M ? 22 : 24));
    E.stuPlay = d('px-playb', E.playI);
    E.rep = d('px-tbtn', ic('Repeat', 18), sp('', 'Repetir'));
    E.repTxt = sp('px-reptx', '');
    var stu = d('px-scr px-stu',
      d('px-sh', d('px-backl', ic('ArrowLeft', 18), M ? 'Escala' : 'Culto de domingo'),
        d('px-st1', cover(SONGS[2][0]), d('', h('b', { class: 'px-stt' }, SONGS[2][1]), sp('px-cl', 'Tom A · 74 BPM · ' + SONGS[2][3])),
          M ? null : d('px-chips', d('px-chip sm', ic('Users', 14), 'Vozes para estudar'), d('px-chip sm', ic('FileText', 14), 'Letra')))),
      M ? null : d('px-tools', [['MousePointer2', 'Cursor', 1], ['Repeat', 'Repetir'], ['Flag', 'Partes'], ['SlidersHorizontal', 'Volume']].map(function (x) {
        return d('px-tool' + (x[2] ? ' on' : ''), ic(x[0], 15), sp('', x[1]));
      })),
      E.daw,
      d('px-trans', d('px-tl', E.time, sp('px-tot', ' / 4:12'), E.repTxt), d('px-tbtn', ic('SkipBack', 18), M ? null : sp('', 'Início')), E.stuPlay, E.rep,
        M ? null : d('px-tbtn', ic('SlidersVertical', 18), sp('', 'Mixer'))));

    E.toast = d('px-toast', ic('CircleCheck', 18), 'Escala publicada. A equipe já pode confirmar.');
    E.note = d('px-note', h('img', { class: 'px-av', alt: '' }), d('', h('b', null, ''), sp('', '')));
    var tabs = M ? d('px-tabbar', [['House', 'Início'], ['CalendarDays', 'Escalas', 1], ['Library', 'Repertório'], ['Users', 'Banda'], ['CircleUser', 'Eu']].map(function (x) {
      return d('px-tab' + (x[2] ? ' on' : ''), ic(x[0], 21), sp('', x[1]));
    })) : null;
    var status = M ? d('px-status', h('b', null, '09:30'), d('', ic('Wifi', 13), ic('Signal', 13), ic('BatteryFull', 15))) : null;
    var main = d('px-main', escalas, wiz, det, stu, sheet, tabs);
    var root = d('px' + (M ? ' m' : ' dk'), side, main);
    var view = d('px-view' + (M ? ' m' : ''), root, status, E.toast, E.note);
    var ripple = h('span', { class: 'px-ripple' }), cursor = h('span', { class: 'px-cursor', html: M ? '' :
      '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 2.5v17.2l4.6-4.4 2.9 6.6 2.7-1.2-2.9-6.5h6.3z" fill="#0B1B2B" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>' });
    view.appendChild(ripple); view.appendChild(cursor);

    var body = M ? h('div', { class: 'rl-phone' }, h('div', { class: 'rl-screen' }, view), h('img', { class: 'rl-frame', src: 'img/demo/moldura.webp', alt: '', draggable: 'false' }))
      : h('div', { class: 'rl-laptop' }, h('div', { class: 'rl-lid' }, h('div', { class: 'rl-lscreen' }, view)), h('div', { class: 'rl-deck' }));
    var device = h('div', { class: 'rl-device rl-' + kind, role: 'img', 'aria-label': M
      ? 'O app do Louvor Studio no celular: montando uma escala passo a passo, do dia e das músicas até publicar, a equipe confirmando e a música aberta no estúdio, com cada instrumento numa faixa.'
      : 'O Louvor Studio no computador: montando uma escala passo a passo, do dia e das músicas até publicar, a equipe confirmando e a música aberta no estúdio, com cada instrumento numa faixa.' }, body);

    // ---------------- A linha do tempo
    var Z = M ? 1.28 : 1.32;
    // Câmera: [tempo, alvo, zoom]. Alvo null = a tela inteira. Entre dois pontos ela desliza; no mesmo alvo, fica parada.
    var CAM = [[0, null, 1], [1.4, null, 1], [2.7, 'fab', Z], [3.4, 'fab', Z], [4.0, 'sheetPanel', M ? 1.08 : 1.18], [4.7, 'optOne', M ? 1.14 : 1.25], [5.6, null, 1],
      [6.9, null, 1], [7.7, 'fixed', Z], [8.3, 'fieldBox', M ? 1.1 : 1.15], [9.1, 'fieldBox', M ? 1.1 : 1.15], [9.8, null, 1],
      [10.5, 'songList', M ? 1.12 : 1.2], [12.6, 'songList', M ? 1.12 : 1.2], [13.2, null, 1],
      [14.6, null, 1], [15.3, 'pEquipe', M ? 1.1 : 1.18], [20.3, 'pEquipe', M ? 1.1 : 1.18], [20.9, null, 1],
      [22.2, null, 1], [23.4, 'revTeam', M ? 1.1 : 1.15], [24.4, 'next', Z], [25.9, 'next', Z], [26.8, null, 1],
      [28.6, null, 1], [29.2, 'ansList', M ? 1.12 : 1.2], [32.6, 'ansList', M ? 1.12 : 1.2], [33.6, null, 1],
      [41.6, null, 1], [42.4, 'trk2', M ? 1.18 : 1.3], [44.8, 'trk2', M ? 1.18 : 1.3], [45.8, null, 1]];
    // Cursor: [chega em, alvo, toca?]. Ele sai do alvo anterior a tempo de chegar no próximo.
    var CUR = [[1.0, 'start'], [2.6, 'fab', 1], [4.2, 'optOne', 1],
      [7.6, 'fixed', 1], [9.1, 'next', 1],
      [10.7, 'song2', 1], [11.4, 'song1', 1], [12.1, 'song4', 1], [13.5, 'next', 1],
      [15.6, 'p0', 1], [16.3, 'p1', 1], [18.3, 'p2', 1], [19.0, 'p3', 1], [19.7, 'p4', 1], [21.2, 'next', 1],
      [25.2, 'next', 1], [27.4, 'out'], [34.2, 'detSong', 1], [36.0, 'stuPlay', 1], [38.6, 'part2', 1], [41.0, 'solo2', 1], [43.4, 'out']];
    var TAP = 0.16;   // o toque acontece um pouquinho depois de chegar
    function tapAt(name) { for (var i = 0; i < CUR.length; i++) if (CUR[i][1] === name && CUR[i][2]) return CUR[i][0] + TAP; return 99; }
    var T_SHEET = tapAt('fab'), T_WIZ = tapAt('optOne'), T_FILL = tapAt('fixed');
    var T_PANE = [T_WIZ, CUR[4][0] + TAP, CUR[8][0] + TAP, CUR[14][0] + TAP];
    var T_SONG = [CUR[5][0] + TAP, CUR[6][0] + TAP, CUR[7][0] + TAP];
    var T_PEOPLE = [9, 10, 11, 12, 13].map(function (i) { return CUR[i][0] + TAP; });
    var T_PUB = CUR[15][0] + TAP, T_DET = 27.8;
    var SCROLL = [16.6, 17.8];
    var T_STU = tapAt('detSong'), T_PLAY = tapAt('stuPlay'), T_LOOP = tapAt('part2'), T_SOLO = tapAt('solo2');
    var LOOP = STU_PARTS[2];
    /** Onde a música está (segundos) no momento T do passeio: toca a partir do play e, depois do toque no Refrão, repete ele. */
    function songAt(T) {
      if (T < T_PLAY) return 0;
      if (T < T_LOOP) return T - T_PLAY;
      return LOOP[1] + (T - T_LOOP) % (LOOP[2] - LOOP[1]);
    }
    function mmss(x) { x = Math.floor(x); return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + x % 60; }   // a lista da equipe desce sozinha entre esses tempos

    var S = { s: 1, z: 1, w: 0, h: 0, W: 0, H: 0, tx: 0, ty: 0 };
    function target(name) {
      if (name === 'start') return [S.w * 0.62, S.h * 0.55];
      if (name === 'out') return [S.w * 0.9, S.h * 1.1];
      var isSong = /^song\d$/.test(name);
      var el = isSong ? E.songs[+name.slice(4)]._chk : name[0] === 'p' && name.length === 2 ? E.people[+name[1]]._chk
        : name === 'pEquipe' ? pEquipe : E[name];
      var r = el.getBoundingClientRect(), R = root.getBoundingClientRect(), k = R.width / S.w || 1;
      return [(r.left - R.left + r.width / 2) / k, (r.top - R.top + r.height / 2) / k];
    }
    function cam(T) {
      var i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= T) i++;
      var a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
      var pa = a[1] ? target(a[1]) : [S.w / 2, S.h / 2], pb = b[1] ? target(b[1]) : [S.w / 2, S.h / 2];
      var k = b === a ? 0 : eio((T - a[0]) / (b[0] - a[0]));
      return [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(a[2], b[2], k)];
    }
    function cur(T) {
      var i = 0; while (i < CUR.length - 1 && CUR[i + 1][0] <= T) i++;
      var a = CUR[i], b = CUR[i + 1];
      var pa = target(a[1]);
      if (!b || T < a[0]) return pa;
      var travel = Math.min(0.75, (b[0] - a[0]) * 0.7), k = eio((T - (b[0] - travel)) / travel);
      if (k <= 0) return pa;
      var pb = target(b[1]);
      return [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k)];
    }
    // Entrada e saída de uma camada: devolve 0..1 de presença e o sentido.
    function life(T, tin, tout, dur) { return Math.min(eout((T - tin) / dur), 1 - eout((T - tout) / dur)); }
    var cache = new Map();
    function setCls(el, cls, on) { var key = cls; var m = cache.get(el) || {}; if (m[key] !== on) { m[key] = on; cache.set(el, m); el.classList.toggle(cls, on); } }
    function setTxt(el, t) { if (el.textContent !== t) el.textContent = t; }

    function measure() {
      S.W = view.offsetWidth; S.H = view.offsetHeight;   // tamanho real, sem o encolhimento da abertura
      S.s = M ? S.W / 380 : Math.min(S.H / 780, S.W / 1100);
      S.w = S.W / S.s; S.h = S.H / S.s;
      root.style.width = S.w + 'px'; root.style.height = S.h + 'px';
    }
    var sized = false;
    function draw(T) {
      if (!sized || Math.abs(view.offsetWidth - S.W) > 0.5 || Math.abs(view.offsetHeight - S.H) > 0.5) { measure(); sized = true; }
      // Estados (tudo pelo T: rolar para trás desfaz)
      var sh = life(T, T_SHEET, T_WIZ + 0.1, 0.35);
      sheet.style.opacity = sh.toFixed(3); sheet.style.visibility = sh > 0.001 ? 'visible' : 'hidden';
      E.sheetPanel.style.transform = M ? 'translateY(' + ((1 - sh) * 40).toFixed(1) + '%)' : 'translateY(' + ((1 - sh) * 24).toFixed(1) + 'px) scale(' + (0.96 + sh * 0.04).toFixed(3) + ')';
      var wz = life(T, T_WIZ, T_DET, 0.45), dt = eout((T - T_DET) / 0.45), es = 1 - eout((T - T_WIZ) / 0.45);
      escalas.style.opacity = es.toFixed(3); escalas.style.visibility = es > 0.001 ? 'visible' : 'hidden';
      wiz.style.opacity = wz.toFixed(3); wiz.style.visibility = wz > 0.001 ? 'visible' : 'hidden';
      wiz.style.transform = 'translateX(' + ((T < T_DET ? 1 - wz : -(1 - wz)) * 48).toFixed(1) + 'px)';
      var su = eout((T - T_STU) / 0.45);
      dt = Math.min(dt, 1 - su);
      det.style.opacity = dt.toFixed(3); det.style.visibility = dt > 0.001 ? 'visible' : 'hidden';
      det.style.transform = 'translateX(' + ((T < T_STU ? 1 - dt : -(1 - dt)) * 48).toFixed(1) + 'px)';
      stu.style.opacity = su.toFixed(3); stu.style.visibility = su > 0.001 ? 'visible' : 'hidden';
      stu.style.transform = 'translateX(' + ((1 - su) * 48).toFixed(1) + 'px)';
      if (su > 0.001) {
        var playing = T >= T_PLAY, looping = T >= T_LOOP, solo = T >= T_SOLO, mt = songAt(T);
        setCls(E.stuPlay, 'on', playing);
        setTxt(E.time, mmss(mt));
        setCls(E.rep, 'on', looping); setCls(E.part2, 'on', looping);
        setTxt(E.repTxt, looping ? 'Repetindo o Refrão' : '');
        E.loop.style.opacity = looping ? 1 : 0;
        E.loop.style.left = 'calc(var(--hw) + (100% - var(--hw)) * ' + (LOOP[1] / SPAN).toFixed(4) + ')';
        E.loop.style.width = 'calc((100% - var(--hw)) * ' + ((LOOP[2] - LOOP[1]) / SPAN).toFixed(4) + ')';
        E.head.style.left = 'calc(var(--hw) + (100% - var(--hw)) * ' + (mt / SPAN).toFixed(4) + ')';
        var pi = 0; for (var q = 0; q < STU_PARTS.length; q++) if (mt >= STU_PARTS[q][1]) pi = q;
        var loudP = [0.35, 0.6, 1, 0.65, 0.85][pi];
        E.trks.forEach(function (r, i) {
          var heard = !solo || i === SOLO;
          setCls(r, 'dim', !heard); setCls(E.solos[i], 'on', solo && i === SOLO);
          var lv = playing && heard ? (i === 0 ? 0.5 + 0.4 * Math.max(0, Math.cos(mt * Math.PI * 2 * 74 / 60))
            : STU_TRACKS[i][3] * loudP * (0.6 + 0.4 * Math.abs(Math.sin(T * 7.3 + i * 1.7) * Math.sin(T * 3.1 + i)))) : 0;
          if ((i === 1 || i === 5) && mt < 6) lv *= 0.1;
          E.meters[i].style.transform = 'scaleX(' + Math.min(1, lv).toFixed(3) + ')';
        });
      }
      if (tabs) { var tb = Math.max(es, dt); tabs.style.opacity = tb.toFixed(3); tabs.style.transform = 'translateY(' + ((1 - tb) * 100).toFixed(0) + '%)'; }
      var pi = 0; for (var i = 1; i < 4; i++) if (T >= T_PANE[i]) pi = i;
      panes.forEach(function (p, i) {
        var a = i === 0 ? 1 : eout((T - T_PANE[i]) / 0.4), b = i < 3 ? eout((T - T_PANE[i + 1]) / 0.4) : 0;
        var o = Math.min(a, 1 - b);
        p.style.opacity = o.toFixed(3); p.style.visibility = o > 0.001 ? 'visible' : 'hidden';
        p.style.transform = 'translateX(' + ((1 - a) * 40 - b * 40).toFixed(1) + 'px)';
      });
      setTxt(E.title, titles[pi]);
      var segOn = segs[pi];
      E.bars.forEach(function (b, i) { setCls(b, 'on', i < segOn); });
      setTxt(E.nextTxt, pi === 3 ? 'Publicar escala' : 'Próximo'); setCls(E.next, 'pub', pi === 3);
      setCls(E.fixed, 'on', T >= T_FILL);
      E.fields.forEach(function (f, i) { setCls(f, 'on', T >= T_FILL + 0.12 + i * 0.09); });
      PICK_SONGS.forEach(function (si, k) { var on = T >= T_SONG[k]; setCls(E.songs[si], 'on', on); setTxt(E.songs[si]._chk.firstChild, on ? String(k + 1) : ''); });
      E.people.forEach(function (r, k) { setCls(r, 'on', T >= T_PEOPLE[k]); });
      var sc = eio((T - SCROLL[0]) / (SCROLL[1] - SCROLL[0]));
      var box = pEquipe.lastChild, maxs = Math.max(0, E.teamIn.offsetHeight - box.offsetHeight);
      E.teamIn.style.transform = 'translateY(' + (-sc * maxs).toFixed(1) + 'px)';
      var pub = T >= T_PUB; setCls(proxNew, 'on', pub);
      var to = life(T, T_PUB + 0.1, T_PUB + 2.2, 0.3);
      E.toast.style.opacity = to.toFixed(3); E.toast.style.transform = 'translate(-50%,' + ((1 - to) * 16).toFixed(1) + 'px)';
      var nOk = 0, last = null;
      E.answers.forEach(function (r) {
        var a = r._a, done = T >= a[3], st = !done ? 'wait' : a[4] ? 'ok' : 'no';
        setCls(r._p.wait, 'on', st === 'wait'); setCls(r._p.ok, 'on', st === 'ok'); setCls(r._p.no, 'on', st === 'no');
        if (done && a[4]) nOk++;
        if (done && a[3] > 0 && (!last || a[3] > last[3])) last = a;
      });
      setTxt(E.count, nOk + ' de 5 confirmaram');
      var nt = last ? life(T, last[3], T_DET + 99, 0.3) * (1 - eout((T - 33.6) / 0.4)) : 0;
      if (last && E.note._who !== last[0]) {
        E.note._who = last[0]; E.note.firstChild.src = PX + 'p-' + last[0] + '.webp';
        E.note.lastChild.firstChild.textContent = last[1] + (last[4] ? ' confirmou' : ' não pode neste dia');
        E.note.lastChild.lastChild.textContent = 'Culto de domingo · ' + last[2];
      }
      var nk = last ? eout((T - last[3]) / 0.35) : 0;
      E.note.style.opacity = (last ? nt : 0).toFixed(3); E.note.style.transform = 'translateY(' + ((1 - nk) * -14).toFixed(1) + 'px)';

      // Câmera (nunca mostra a borda: anda só o que a ampliação deixa)
      var c = REDUCE ? [S.w / 2, S.h / 2, 1] : cam(T), z = c[2];
      var k = S.s * z;
      var tx = Math.max(S.W * (1 - z), Math.min(0, S.W / 2 - k * c[0]));
      var ty = Math.max(S.H * (1 - z), Math.min(0, S.H / 2 - k * c[1]));
      root.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
      S.z = z; S.tx = tx; S.ty = ty;

      // Cursor e toque (em cima da câmera, sempre do mesmo tamanho)
      var vis = REDUCE ? 0 : life(T, CUR[0][0] - 0.4, CUR[CUR.length - 1][0] - 0.5, 0.4);
      var p = cur(T), x = tx + k * p[0], y = ty + k * p[1];
      var press = 0, rp = -1, rpos = null;
      for (var j = 0; j < CUR.length; j++) if (CUR[j][2]) {
        var dtp = T - (CUR[j][0] + TAP);
        if (Math.abs(dtp) < 0.12) press = Math.max(press, 1 - Math.abs(dtp) / 0.12);
        if (dtp >= 0 && dtp < 0.55) { rp = dtp / 0.55; rpos = target(CUR[j][1]); }
      }
      cursor.style.opacity = vis.toFixed(3);
      // No celular, quando o dedo desce para a parte de baixo (onde fica o texto), o texto se recolhe.
      if (M) { var vb = view.getBoundingClientRect(); api.low = vis * clamp((vb.top + y - (innerHeight - 290)) / 90); }
      cursor.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (1 - press * 0.16).toFixed(3) + ')';
      if (rp >= 0 && vis > 0.01) {
        ripple.style.opacity = (1 - rp).toFixed(3);
        ripple.style.transform = 'translate(' + (tx + k * rpos[0]).toFixed(1) + 'px,' + (ty + k * rpos[1]).toFixed(1) + 'px) scale(' + (0.4 + eout(rp) * 1.1).toFixed(3) + ')';
      } else ripple.style.opacity = 0;
    }

    var marks = TSTEP.map(function (t) { return OPEN + t / TEND * (PEND - OPEN); });
    marks.unshift(0);
    var api = {
      el: device, marks: marks, low: 0,
      active: function () { return device.offsetWidth > 0; },
      /** Desenha o momento p (0 a 1) da rolagem; devolve a etapa do texto. */
      at: function (p) {
        var T = Math.max(0, (p - OPEN) / (PEND - OPEN)) * TEND;
        draw(Math.min(T, TEND));
        if (p < OPEN) return 0;
        var st = 1; for (var i = 1; i < TSTEP.length; i++) if (T >= TSTEP[i]) st = i + 1;
        return st;
      }
    };
    return api;
  }

  function reel() {
    var decks = [passeio('site'), passeio('and')];
    var ctas = function () {
      return h('div', { class: 'ctas' },
        U.btn('Criar minha conta', 'UserPlus', function () { goEntry('criar'); }),
        U.btn2('Entrar', 'LogIn', function () { goEntry('entrar'); }));
    };
    var open = h('div', { class: 'rl-open' }, h('div', { class: 'wrap' }, h('div', { class: 'rl-openin' },
      h('h1', null, 'Seja ', h('span', { style: { whiteSpace: 'nowrap' } }, 'bem-vindo'), ' ao Louvor Studio.'),
      h('p', { class: 'rl-sub' }, REEL_OPEN.p),
      ctas(),
      h('div', { class: 'facts' },
        h('span', null, ic('Check', 16), 'Tem plano grátis'),
        h('span', null, ic('MonitorSmartphone', 16), 'No celular e no computador'),
        h('span', null, ic('Smartphone', 16), 'App para iPhone e Android')),
      h('span', { class: 'rl-hint' }, ic('ArrowDown', 16), 'Role para começar o passeio'))));
    var copies = REEL_TEXT.map(function (s, i) {
      if (!i) return h('div', { class: 'rl-copy' });
      return h('div', { class: 'rl-copy', 'aria-hidden': 'true' },
        h('span', { class: 'rl-kick' }, 'Escalas · ' + s.k), h('h2', null, s.h), h('p', null, s.p), s.fim ? ctas() : null);
    });
    var bars = REEL_TEXT.slice(1).map(function () { return h('i', null, h('b')); });
    var prog = h('div', { class: 'rl-prog', 'aria-hidden': 'true' }, bars);
    var card = h('div', { class: 'rl-card' }, prog, h('div', { class: 'rl-stack' }, copies));
    var guide = h('div', { class: 'rl-guide' }, card);
    // Aviso para continuar: aparece quando a pessoa para no meio do passeio e some assim que ela rola.
    var nudge = h('div', { class: 'rl-nudge', 'aria-hidden': 'true' }, ic('ChevronsDown', 16), 'Continue rolando');
    var idle = 0;
    var pin = h('div', { class: 'rl-pin' },
      h('div', { class: 'rl-bg', 'aria-hidden': 'true' }, h('img', { src: 'img/hero-banda-960.webp', alt: '' })),
      decks[0].el, decks[1].el, open, guide, nudge);
    var sec = h('section', { class: 'reel', id: 'comeco', 'aria-label': 'Um passeio pelo Louvor Studio: como montar uma escala' }, pin);
    var head = null;

    var curStep = -1, want = 0, now = -1, last = 0, running = false;
    var TAU = REDUCE ? 0 : 700;   // ms: quanto a animação "desliza" depois que a rolagem para
    function raw() { var rc = sec.getBoundingClientRect(), span = rc.height - innerHeight; return clamp(-rc.top / (span || 1)); }
    function draw(p) {
      var d = decks[0].active() ? decks[0] : decks[1];
      var st = d.at(p);
      card.style.opacity = (1 - d.low).toFixed(3); card.style.transform = d.low ? 'translateY(' + (d.low * 36).toFixed(1) + 'px)' : '';
      if (st !== curStep) {
        copies.forEach(function (c, k) { c.classList.toggle('on', k === st); c.setAttribute('aria-hidden', k === st ? 'false' : 'true'); });
        curStep = st;
      }
      bars.forEach(function (b, k) {
        var a = d.marks[k + 1], e = k + 2 < d.marks.length ? d.marks[k + 2] : PEND;
        b.firstChild.style.transform = 'scaleX(' + clamp((p - a) / (e - a)).toFixed(3) + ')';
      });
      var t = clamp(p / OPEN), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      sec.style.setProperty('--t', t.toFixed(3)); sec.style.setProperty('--e', e.toFixed(3));
      sec.classList.toggle('started', p > OPEN * 0.85);
    }
    function tick(ts) {
      if (!sec.isConnected) { running = false; return; }
      var dt = Math.min(64, ts - (last || ts)); last = ts;
      now = now < 0 || !TAU ? want : now + (want - now) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(want - now) < 0.00003) now = want;
      draw(now);
      if (now !== want) requestAnimationFrame(tick); else { running = false; last = 0; }
    }
    function onScroll() {
      if (!sec.isConnected) { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); if (head) head.classList.remove('rl-away'); return; }
      want = raw();
      // Durante o passeio a barra de cima sai, para a tela ficar inteira; volta no fim.
      head = head || document.querySelector('.site-top');
      if (head) head.classList.toggle('rl-away', want > OPEN * 0.5 && want < 0.985);
      if (!running) { running = true; requestAnimationFrame(tick); }
      nudge.classList.remove('on'); clearTimeout(idle);
      if (want > OPEN * 0.85 && want < PEND - 0.01) idle = setTimeout(function () { if (sec.isConnected) nudge.classList.add('on'); }, 1400);
    }
    function onResize() { now = -1; onScroll(); }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
    requestAnimationFrame(function () { now = -1; onScroll(); });
    return sec;
  }

  /** Proposta 2: o topo claro (título, botões) e, logo abaixo, o notebook com a escala que anda com a rolagem. */
  function heroLaptop() {
    var decks = [passeio('site'), passeio('and')];
    var copies = REEL_TEXT.map(function (s, i) {
      if (!i) return h('div', { class: 'rl-copy on' }, h('h2', null, 'Veja uma escala sendo montada.'), h('p', null, 'Aperte o play: em menos de um minuto você vê a escala do começo ao fim, a equipe confirmando e a música aberta no estúdio.'));
      return h('div', { class: 'rl-copy', 'aria-hidden': 'true' }, h('h2', null, s.h), h('p', null, s.p));
    });
    var bars = REEL_TEXT.slice(1).map(function () { return h('i', null, h('b')); });
    var card = h('div', { class: 'rl-card' }, h('div', { class: 'rl-prog', 'aria-hidden': 'true' }, bars), h('div', { class: 'rl-stack' }, copies));
    var guide = h('div', { class: 'rl-guide', 'aria-live': 'polite' }, card);
    var playIc = h('span', { class: 'hx-playic' }, ic('Play', 30));
    var playTx = h('span', { class: 'hx-playtx' }, 'Ver como funciona');
    var play = h('button', { type: 'button', class: 'hx-play', 'aria-label': 'Tocar a demonstração' }, playIc, playTx);
    var dev = h('div', { class: 'hx-dev' }, decks[0].el, decks[1].el, play);
    var stage = h('div', { class: 'hx-stage', id: 'como-funciona' }, guide, dev);
    var topo = h('div', { class: 'hx-top wrap' },
      h('span', { class: 'hx-pill' }, h('b', null, 'Grátis'), 'Tem plano grátis para a sua banda'),
      h('h1', null, 'A escala organizada.', h('br'), h('span', { class: 'hx-em' }, 'A multitrack na mão.')),
      h('p', { class: 'hx-sub' }, 'Monte a escala em poucos toques, cada um confirma pelo celular e ensaia a sua parte em casa, com cada instrumento da multitrack separado.'),
      h('div', { class: 'ctas' },
        U.btn('Criar minha conta', 'UserPlus', function () { goEntry('criar'); }),
        U.btn2('Ver como funciona', 'Play', function () {
          stage.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' });
          if (state !== 'play') setTimeout(start, REDUCE ? 0 : 500);
        })),
      h('p', { class: 'hx-also' }, ic('MonitorSmartphone', 16), 'No navegador, no iPhone e no Android'));
    var sec = h('section', { class: 'hx', id: 'comeco', 'aria-label': 'Louvor Studio: escala organizada e multitrack para ensaiar' },
      h('div', { class: 'hx-sky', 'aria-hidden': 'true' }), topo, stage);

    // O passeio toca no tempo real (TEND segundos) só depois do play; pausa ao tocar de novo ou ao sair da tela.
    var T = 0, state = 'idle', last = 0, curStep = -1, seen = true;
    function pOf(t) { return OPEN + t / TEND * (PEND - OPEN); }
    function draw() {
      var d = decks[0].active() ? decks[0] : decks[1];
      var p = state === 'idle' ? 0 : pOf(T);
      var st = state === 'idle' ? 0 : Math.max(1, d.at(p));
      if (state === 'idle') d.at(0);
      if (st !== curStep) {
        copies.forEach(function (c, k) { c.classList.toggle('on', k === st); c.setAttribute('aria-hidden', k === st ? 'false' : 'true'); });
        curStep = st;
      }
      bars.forEach(function (b, k) {
        var a = d.marks[k + 1], e = k + 2 < d.marks.length ? d.marks[k + 2] : PEND;
        b.firstChild.style.transform = 'scaleX(' + (state === 'idle' ? 0 : clamp((p - a) / (e - a))).toFixed(3) + ')';
      });
    }
    function setState(s) {
      state = s; sec.dataset.state = s;
      var lbl = s === 'play' ? 'Pausar a demonstração' : s === 'end' ? 'Ver de novo' : 'Tocar a demonstração';
      play.setAttribute('aria-label', lbl);
      playIc.replaceChildren(ic(s === 'play' ? 'Pause' : s === 'end' ? 'RotateCcw' : 'Play', 30));
      playTx.textContent = s === 'end' ? 'Ver de novo' : s === 'pause' ? 'Continuar' : 'Ver como funciona';
    }
    function tick(ts) {
      if (!sec.isConnected || state !== 'play') return;
      var dt = Math.min(64, ts - (last || ts)); last = ts;
      if (seen) T += dt / 1000;
      if (T >= TEND) { T = TEND; draw(); setState('end'); return; }
      draw(); requestAnimationFrame(tick);
    }
    function start() {
      if (state === 'end' || state === 'idle') T = REDUCE ? TEND : 0;
      setState('play'); last = 0; draw();
      if (REDUCE) { setState('end'); return; }
      requestAnimationFrame(tick);
    }
    play.addEventListener('click', function () { if (state === 'play') setState('pause'); else start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { seen = es[0].isIntersecting; last = 0; }, { threshold: 0.25 }).observe(dev);
    }
    setState('idle');
    addEventListener('resize', function () { if (sec.isConnected) draw(); });
    requestAnimationFrame(draw);
    return sec;
  }

  function escalaDemo() {
    var NAMES = ['e01', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12', 'e13', 'e14', 'e15', 'e16', 'e17'];
    var d = shotFrame('Montando uma escala no site: o horário fixo da igreja, as músicas na ordem, o ministro, as vozes, os músicos, revisar e publicar.', NAMES);
    var toast = h('div', { class: 'ad-toast' }, ic('CircleCheckBig', 18), 'Escala publicada. A equipe já pode confirmar.');
    d.box.appendChild(toast);
    if (REDUCE) { d.show('e17', 'cut'); return d.box; }
    d.show('e01', 'cut');

    demoRunner(d.box, d.cam, async function (r) {
      d.warm(); toast.classList.remove('on');
      await d.show('e01', 'cut'); await r.rack();
      // Quando e onde: o horário fixo da igreja preenche tudo num toque.
      var fixo = d.hot([0.04, 0.278, 0.282, 0.082]);
      await r.wait(300); await r.move(fixo, 620); await r.circle(fixo, 900); await r.press(fixo);
      await d.show('e02');
      await r.wait(250); r.highlight(d.hot([0.04, 0.515, 0.92, 0.09])); await r.wait(500); r.highlight(d.hot([0.04, 0.625, 0.92, 0.097]));
      await r.wait(700); await r.tap(d.hot(PROX), 520);
      // Músicas: holofote na lista e três toques, na ordem do culto.
      r.swing(1); await d.show('e03', 'next');
      await r.wait(200); await r.spot(d.hot([0.04, 0.358, 0.92, 0.55]), 190);
      await r.tap(d.hot([0.86, 0.492, 0.065, 0.042]), 420); await d.show('e04'); await r.spotOff();
      await r.wait(150); await r.tap(d.hot([0.86, 0.754, 0.065, 0.042]), 380); await d.show('e05');
      await r.wait(150); await r.tap(d.hot([0.86, 0.638, 0.065, 0.042]), 380); await d.show('e06');
      await r.wait(500); await r.tap(d.hot(PROX), 480);
      // Ministro(a) e vozes: balão de dica e o toque.
      r.swing(-1); await d.show('e07', 'next');
      var p = d.hot([0.86, 0.42, 0.065, 0.042]);
      await r.wait(200); await r.callout(p, 'Quem conduz o louvor', true); await r.tap(p, 520); r.calloutOff(); await d.show('e08');
      await r.wait(250); await r.tap(d.hot(PROX), 460);
      r.swing(1); await d.show('e09', 'next');
      await r.wait(200); await r.tap(d.hot([0.86, 0.284, 0.065, 0.042]), 460); await d.show('e10');
      await r.wait(250); await r.tap(d.hot(PROX), 460);
      // Músicos: o cursor desce a lista.
      r.swing(-1); await d.show('e11', 'next');
      await r.wait(200); await r.tap(d.hot([0.86, 0.46, 0.065, 0.042]), 460); await d.show('e12');
      await r.wait(120); await r.tap(d.hot([0.86, 0.635, 0.065, 0.042]), 320); await d.show('e13');
      await r.wait(120); await r.tap(d.hot([0.86, 0.811, 0.065, 0.042]), 320); await d.show('e14');
      await r.wait(300); await r.tap(d.hot(PROX), 460);
      // Técnica e mídia: este culto não tem, pula.
      await d.show('e15', 'next');
      await r.wait(300); await r.tap(d.hot([0.51, 0.91, 0.128, 0.064]), 420);
      // Revisar: a câmera chega perto, desce até a equipe e publica.
      r.swing(1); await d.show('e16', 'next'); r.hideFinger();
      await r.wait(500); await r.cam.zoom(d.hot([0.04, 0.29, 0.92, 0.3]), 1.18, 700);
      await r.wait(900); await r.cam.out(520);
      await d.show('e17'); await r.wait(900);
      var pub = d.hot([0.53, 0.903, 0.44, 0.077]);
      await r.boxAround(pub, 700); await r.tap(pub, 480);
      r.confetti(pub); toast.classList.add('on');
      await r.wait(2600); toast.classList.remove('on'); r.hideFinger();
      await r.wait(600);
    });
    return d.box;
  }

  // ---------- Ouvir no estúdio e estudar a voz de quem gravou
  function ouvirDemo() {
    var NAMES = ['v01', 'v02', 'v03', 'v04', 'v05', 'v06'];
    var d = shotFrame('O estúdio do site: a pessoa abre Vozes para estudar, escolhe o tenor do Miquéas, a voz entra como faixa e toca sozinha com a multitrack.', NAMES);
    if (REDUCE) { d.show('v05', 'cut'); return d.box; }
    d.show('v01', 'cut');
    var PLAY = [0.407, 0.834, 0.185, 0.137];
    demoRunner(d.box, d.cam, async function (r) {
      d.warm();
      await d.show('v01', 'cut'); await r.rack();
      // O botão das vozes, no alto do estúdio.
      var vz = d.hot([0.63, 0.003, 0.12, 0.077]);
      await r.wait(400); await r.move(vz, 640); await r.pulse(vz, 2); await r.press(vz);
      await d.show('v02', 'up');
      // O naipe e a gravação de quem cantou.
      await r.wait(300); await r.callout(d.hot([0.504, 0.716, 0.203, 0.065]), 'Escolha o seu naipe', false);
      await r.wait(900); r.calloutOff();
      var miq = d.hot([0.045, 0.858, 0.91, 0.097]);
      await r.tap(miq, 520); await d.show('v03'); r.highlight(d.hot([0.045, 0.858, 0.91, 0.097]));
      await r.wait(1100);
      // A voz entra como faixa: holofote nela e o Solo.
      r.hideFinger(); await d.show('v04', 'up');
      var lane = d.hot([0.03, 0.605, 0.94, 0.11]);
      await r.wait(300); await r.spot(lane, 120); await r.wait(900); await r.spotOff();
      await r.tap(d.hot([0.133, 0.659, 0.065, 0.039]), 560); await d.show('v05');
      await r.wait(400); await r.tap(d.hot(PLAY), 520); await d.show('v06');
      r.hideFinger(); await r.cam.zoom(d.hot([0.03, 0.08, 0.94, 0.8]), 1.12, 900);
      await r.wait(2200); await r.cam.out(600); await r.wait(500);
    });
    return d.box;
  }

  // ---------- A conversa da banda: escrever, enviar e as respostas chegando
  function chatDemo() {
    var NAMES = ['c01', 'c02', 'c03', 'c04', 'c05'];
    var d = shotFrame('A conversa da banda no site: a mensagem é escrita e enviada, e a equipe responde em seguida.', NAMES);
    if (REDUCE) { d.show('c05', 'cut'); return d.box; }
    d.show('c01', 'cut');
    var TXT = 'Passagem de som domingo às 17h30. Todo mundo confirma?';
    demoRunner(d.box, d.cam, async function (r) {
      d.warm();
      await d.show('c01', 'cut'); await r.rack();
      var inp = d.hot([0.02, 0.786, 0.82, 0.078]);
      await r.wait(500); await r.tap(inp, 600); r.hideFinger();
      // Digitando: o texto aparece por cima da caixa, letra por letra.
      var typed = h('span', { class: 'sdtype' });
      var field = h('div', { class: 'sdfield', style: { left: '2%', top: '78.6%', width: '82%', height: '7.8%' } }, typed, h('i', { class: 'sdcaret' }));
      d.layer.appendChild(field);
      for (var c = 1; c <= TXT.length; c++) {
        typed.textContent = TXT.slice(0, c);
        // Texto maior que a caixa: anda para a esquerda, como num campo de verdade.
        var room = field.clientWidth - 0.1 * d.layer.clientWidth - 4;
        typed.style.marginLeft = Math.min(0, room - typed.offsetWidth) + 'px';
        await r.sleep(c % 6 ? 34 : 80); if (!r.alive()) return;
      }
      await d.show('c02', 'cut'); field.remove();
      var send = d.hot([0.86, 0.787, 0.12, 0.077]);
      await r.wait(250); await r.tap(send, 420);
      await d.show('c03');
      // As respostas chegando, uma de cada vez.
      await r.wait(1400); await d.show('c04');
      r.highlight(d.hot([0.11, 0.645, 0.56, 0.11]));
      await r.wait(1500); await d.show('c05');
      r.highlight(d.hot([0.11, 0.645, 0.56, 0.11]));
      await r.wait(2600);
    });
    return d.box;
  }

  function feat(title, text, points, pic) {
    return h('article', { class: 'feat' + (pic.classList.contains('wide') ? ' widefeat' : '') }, h('div', { class: 'txt' }, h('h2', null, title), h('p', null, text), h('ul', null, points)), pic);
  }

  /** O topo ganha vidro quando a página rola. */
  function watchTop(top, page) {
    function on() {
      if (!page.isConnected) { window.removeEventListener('scroll', on); return; }
      top.classList.toggle('solid', window.scrollY > 8);
    }
    window.addEventListener('scroll', on, { passive: true });
  }


  // ------------------------------------------------------------------ Mixer de exemplo (Web Audio, trecho real)
  // 8 compassos (13 s) de "Lá Vou Eu", do Discopraise (Ré menor, 144 BPM), com 5 faixas separadas em
  // mobile/audio/exemplo/*.mp3 (cada uma ~190 KB, ~1 MB no total). Verso = os 4 primeiros compassos (mais
  // leve, o baixo fica de fora); Refrão = os 4 últimos (tudo tocando). O trecho vai do compasso 41 ao 48.
  // Só baixa quando a seção chega perto da tela ou quando a pessoa toca em Tocar.
  var SONG = { title: 'Lá Vou Eu (trecho)', info: 'Ré menor · 144 BPM · Discopraise', bars: 8, base: 'audio/exemplo/' };
  var PARTS = [{ name: 'Verso', from: 0, to: 4, color: '#6CC4B0' }, { name: 'Refrão', from: 4, to: 8, color: '#E9A863' }];
  // (A faixa de piano dessa multitrack é só ruído de fundo, por isso não entra.)
  var LANES = [['bateria', 'Bateria', 'Drum'], ['baixo', 'Baixo', 'Guitar'], ['guitarra', 'Guitarras', 'Guitar'],
    ['outros', 'Outros', 'AudioWaveform'], ['voz', 'Voz', 'Mic']];
  var XFADE = 0.012;   // cruzamento de 12 ms ao voltar ao começo (sem estalo)
  var D = null; // estado do mixer
  var songRaw = null, songBuf = null;   // arquivos baixados e já decodificados (valem para as próximas vezes)

  function demoLevel() { return D && D.playing ? Math.min(1, D.level) : 0; }

  function fetchSong() {
    if (!songRaw) {
      songRaw = Promise.all(LANES.map(function (l) {
        return fetch(SONG.base + l[0] + '.mp3').then(function (r) { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); });
      })).catch(function (e) { songRaw = null; throw e; });
    }
    return songRaw;
  }
  function decodeSong(ctx) {
    if (songBuf) return Promise.resolve(songBuf);
    return fetchSong().then(function (raws) {
      return Promise.all(raws.map(function (ab) {
        return new Promise(function (ok, no) { var p = ctx.decodeAudioData(ab.slice(0), ok, no); if (p && p.then) p.then(ok, no); });
      }));
    }).then(function (list) {
      songBuf = {};
      LANES.forEach(function (l, i) { songBuf[l[0]] = list[i]; });
      return songBuf;
    });
  }

  function stopDemo() {
    if (!D) return;
    D.playing = false;
    D.loading = false;
    clearInterval(D.timer);
    if (D.ctx) { try { D.ctx.close(); } catch (e) { /* já fechado */ } }
    D.ctx = null;
    if (D.ui) D.ui.refresh();
  }

  function mixer() {
    var st = D = { playing: false, loading: false, ctx: null, vol: {}, mute: {}, solo: {}, loop: null, bar: 0, level: 0, ui: null, live: [], segs: [], nextT: 0, hold: {} };
    LANES.forEach(function (l) { st.vol[l[0]] = 0.8; });
    var playBtn = h('button', { class: 'playbig', 'aria-label': 'Tocar a música de exemplo', onclick: toggle }, ic('Play', 26));
    var where = h('span', null, SONG.info);
    var partBtns = PARTS.map(function (p) {
      return h('button', { style: { flex: (p.to - p.from) + ' 1 0', background: p.color }, 'aria-pressed': 'false', onclick: function () {
        st.loop = st.loop === p ? null : p;
        if (st.playing) jumpTo(st.loop ? st.loop.from : st.bar);
        refresh();
      } }, p.name);
    });
    var meters = {};
    var lanes = LANES.map(function (l) {
      var k = l[0];
      var mBtn = h('button', { class: 'mini', 'aria-label': 'Mudo: ' + l[1], 'aria-pressed': 'false', onclick: function () { st.mute[k] = !st.mute[k]; apply(); refresh(); } }, 'M');
      var sBtn = h('button', { class: 'mini', 'aria-label': 'Solo: ' + l[1], 'aria-pressed': 'false', onclick: function () { st.solo[k] = !st.solo[k]; apply(); refresh(); } }, 'S');
      var range = h('input', { type: 'range', class: 'vol', min: '0', max: '1', step: '0.01', value: '0.8', 'aria-label': 'Volume: ' + l[1], style: { '--p': '80%' } });
      range.addEventListener('input', function () { st.vol[k] = +range.value; range.style.setProperty('--p', Math.round(range.value * 100) + '%'); apply(); });
      meters[k] = h('i');
      var lane = h('div', { class: 'lane' }, ic(l[2], 18), h('span', { class: 'nm' }, l[1]), h('span', { class: 'grow' }, range), h('span', { class: 'meter', 'aria-hidden': 'true' }, meters[k]), mBtn, sBtn);
      lane._m = mBtn; lane._s = sBtn; lane._k = k;
      return lane;
    });
    var root = h('div', { class: 'mixer' },
      h('div', { class: 'head' }, playBtn, h('div', { class: 'song' }, h('b', null, SONG.title), where),
        h('button', { class: 'btn2', style: { minHeight: '44px' }, onclick: function () { goEntry('criar'); } }, 'Usar com a minha banda')),
      h('div', { class: 'parts', role: 'group', 'aria-label': 'Partes: toque para repetir' }, partBtns),
      h('div', { class: 'lanes' }, lanes));

    function refresh() {
      playBtn.replaceChildren(ic(st.loading ? 'Loader' : st.playing ? 'Pause' : 'Play', 26));
      playBtn.setAttribute('aria-label', st.loading ? 'Carregando o áudio' : st.playing ? 'Pausar' : 'Tocar a música de exemplo');
      playBtn.setAttribute('aria-busy', st.loading ? 'true' : 'false');
      partBtns.forEach(function (b, i) { var on = st.loop === PARTS[i] || (!st.loop && st.playing && st.bar >= PARTS[i].from && st.bar < PARTS[i].to); b.classList.toggle('on', on); b.setAttribute('aria-pressed', st.loop === PARTS[i] ? 'true' : 'false'); });
      lanes.forEach(function (ln) { ln._m.classList.toggle('m', !!st.mute[ln._k]); ln._m.setAttribute('aria-pressed', st.mute[ln._k] ? 'true' : 'false'); ln._s.classList.toggle('s', !!st.solo[ln._k]); ln._s.setAttribute('aria-pressed', st.solo[ln._k] ? 'true' : 'false'); });
      where.textContent = st.loading ? 'Carregando o áudio…' : st.loop ? 'Repetindo: ' + st.loop.name + ' · toque de novo para soltar' : SONG.info;
    }
    st.ui = { refresh: refresh };

    function gainFor(k) {
      var anySolo = LANES.some(function (l) { return st.solo[l[0]]; });
      if (anySolo) return st.solo[k] ? st.vol[k] : 0;
      return st.mute[k] ? 0 : st.vol[k];
    }
    function apply() {
      if (!st.ctx || !st.bus) return;
      LANES.forEach(function (l) { st.bus[l[0]].gain.setTargetAtTime(gainFor(l[0]) * 1.1, st.ctx.currentTime, 0.02); });
    }

    function toggle() {
      if (st.playing || st.loading) { stopDemo(); return; }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { L.toast('Este navegador não toca áudio.'); return; }
      var ctx = st.ctx = new Ctx();
      try { ctx.resume(); } catch (e) { /* o navegador libera no toque */ }   // dentro do toque, para o iPhone deixar tocar
      st.loading = true;
      refresh();
      decodeSong(ctx).then(function (bufs) {
        if (st.ctx !== ctx) return;   // pausou ou saiu enquanto carregava
        st.bufs = bufs;
        st.barSec = bufs.bateria.duration / SONG.bars;
        var master = ctx.createDynamicsCompressor();
        master.connect(ctx.destination);
        st.bus = {}; st.an = {};
        LANES.forEach(function (l) {
          var g = ctx.createGain(), an = ctx.createAnalyser();
          an.fftSize = 256; g.connect(an); an.connect(master);
          st.bus[l[0]] = g; st.an[l[0]] = an;
        });
        apply();
        st.loading = false;
        st.playing = true;
        st.segs = []; st.live = [];
        var r = segRange();
        st.nextT = ctx.currentTime + 0.06;
        playSegment(r[0], r[1], st.nextT);
        st.nextT += (r[1] - r[0]) * st.barSec;
        st.timer = setInterval(schedule, 25);
        meter();
        refresh();
      }, function () {
        if (st.ctx !== ctx) return;
        stopDemo();
        L.toast('Não deu para carregar a música de exemplo. Confira a internet e tente de novo.');
      });
    }

    // Um trecho (compassos from..to) de todas as faixas juntas, começando em `when`. Toca um pouquinho a mais
    // (12 ms) com o final sumindo, enquanto o próximo trecho entra: a volta ao começo não estala.
    function segRange() { return st.loop ? [st.loop.from, st.loop.to] : [0, SONG.bars]; }
    function playSegment(from, to, when) {
      var ctx = st.ctx, dur = (to - from) * st.barSec, off = from * st.barSec;
      LANES.forEach(function (l) {
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = st.bufs[l[0]];
        g.gain.setValueAtTime(0, when);
        g.gain.linearRampToValueAtTime(1, when + XFADE);
        g.gain.setValueAtTime(1, when + dur);
        g.gain.linearRampToValueAtTime(0, when + dur + XFADE);
        src.connect(g); g.connect(st.bus[l[0]]);
        src.start(when, off, dur + XFADE);
        st.live.push({ src: src, g: g, end: when + dur + XFADE });
      });
      st.segs.push({ t0: when, from: from, dur: dur });
    }
    function schedule() {
      if (!root.isConnected) { stopDemo(); return; }
      var ctx = st.ctx;
      if (!ctx || !st.playing) return;
      while (st.nextT < ctx.currentTime + 0.25) {
        var r = segRange();
        playSegment(r[0], r[1], st.nextT);
        st.nextT += (r[1] - r[0]) * st.barSec;
      }
      st.live = st.live.filter(function (x) { return x.end > ctx.currentTime; });
      while (st.segs.length > 2 && st.segs[1].t0 < ctx.currentTime) st.segs.shift();
    }
    // Pular para um compasso (ao trocar de parte, ou ao soltar a repetição): corta o que estava tocando.
    function jumpTo(bar) {
      var ctx = st.ctx, now = ctx.currentTime;
      st.live.forEach(function (x) {
        try { x.g.gain.cancelScheduledValues(now); x.g.gain.setValueAtTime(x.g.gain.value, now); x.g.gain.linearRampToValueAtTime(0, now + XFADE); x.src.stop(now + XFADE + 0.01); } catch (e) { /* já parou */ }
      });
      st.live = []; st.segs = [];
      var r = segRange(), from = st.loop ? r[0] : bar;
      var when = now + 0.03;
      playSegment(from, r[1], when);
      st.nextT = when + (r[1] - from) * st.barSec;
    }
    function currentBar() {
      var ctx = st.ctx;
      if (!ctx) return 0;
      var now = ctx.currentTime, seg = null;
      for (var i = 0; i < st.segs.length; i++) if (st.segs[i].t0 <= now) seg = st.segs[i];
      if (!seg) return st.bar;
      return Math.min(SONG.bars - 1, seg.from + Math.max(0, Math.floor((now - seg.t0) / st.barSec)));
    }

    var buf = new Uint8Array(128);
    function meter() {
      if (!st.playing || !root.isConnected) { Object.keys(meters).forEach(function (k) { meters[k].style.height = '0'; }); st.level = 0; return; }
      var total = 0;
      LANES.forEach(function (l) {
        var an = st.an[l[0]]; an.getByteTimeDomainData(buf);
        var peak = 0; for (var i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128));
        // Escala que também mostra sons contínuos (voz, guitarras) e cai devagar, sem piscar entre as sílabas.
        var v = Math.max(Math.min(1, Math.sqrt(peak / 128) * 1.15), (st.hold[l[0]] || 0) * 0.9);
        st.hold[l[0]] = v;
        meters[l[0]].style.height = Math.round(v * 100) + '%';
        total += v;
      });
      st.level = st.level * 0.8 + Math.min(1, total / 3) * 0.2;
      st.bar = currentBar();
      if (!st.loop) refreshParts();
      requestAnimationFrame(meter);
    }
    var lastBar = -1;
    function refreshParts() { if (st.bar !== lastBar) { lastBar = st.bar; refresh(); } }

    // Baixa o áudio um pouco antes de a pessoa chegar na seção (1 MB), para o Tocar responder na hora.
    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { seen.disconnect(); fetchSong().catch(function () { /* tenta de novo no Tocar */ }); }
      }, { rootMargin: '600px 0px' });
      seen.observe(root);
    }

    refresh();
    return root;
  }

  A.stopDemo = stopDemo;

  // ------------------------------------------------------------------ Movimento (Motion, motion.dev)
  // Uma cena na abertura (o computador vem do fundo, o celular chega de lado com mola), os aparelhos
  // de cada recurso entrando um de cada vez, profundidade na rolagem e as listas em sequência.
  // Quem pede menos animação vê os aparelhos já no ângulo, sem movimento. Tudo roda uma vez só.
  var MOTION_URL = 'https://cdn.jsdelivr.net/npm/motion@11.18.2/dist/motion.js';
  var MOTION_SRI = 'sha384-lFfU+kVPBF9H3h8c1O+KQNuTRX7dilL8RZiy/kxQiYulHvYCHv4z+eba37GD2qTC';
  var EASE_OUT = [0.23, 1, 0.32, 1];
  var motionLoad = null;
  function loadMotion() {
    if (window.Motion) return Promise.resolve(window.Motion);
    if (!motionLoad) {
      motionLoad = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = MOTION_URL; s.integrity = MOTION_SRI; s.crossOrigin = 'anonymous'; s.async = true;
        s.onload = function () { window.Motion ? resolve(window.Motion) : reject(new Error('motion')); };
        s.onerror = function () { motionLoad = null; reject(new Error('motion')); };
        document.head.appendChild(s);
      });
    }
    return motionLoad;
  }

  function choreograph(page) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var actors = [].slice.call(page.querySelectorAll('.dev > *'));
    var lists = [].slice.call(page.querySelectorAll('.feat ul, .steps, .mixer .lanes'));
    var frames = [].slice.call(page.querySelectorAll('.vframe'));
    // Escondidos só enquanto esperam a vez; se a biblioteca não carregar, aparecem como estão.
    function hide() {
      actors.concat(frames).forEach(function (el) { el.style.opacity = '0'; });
      lists.forEach(function (l) { [].forEach.call(l.children, function (c) { c.style.opacity = '0'; }); });
    }
    function showAll() {
      actors.concat(frames).forEach(function (el) { el.style.opacity = ''; });
      lists.forEach(function (l) { [].forEach.call(l.children, function (c) { c.style.opacity = ''; }); });
    }
    hide();
    var fallback = setTimeout(showAll, 2500);
    loadMotion().then(function (M) {
      clearTimeout(fallback);
      if (!page.isConnected) return;
      run(M, page, actors, lists, frames);
    }, function () { clearTimeout(fallback); showAll(); });
  }

  function once(M, el, fn, amount) {
    var stop = M.inView(el, function () { stop(); fn(); }, { amount: amount || 0.25 });
  }

  function enter(M, el, extraDelay) {
    var a = el._anim;
    // Chega já no ângulo final (girar no caminho dava a impressão de esticar): só sobe e aparece.
    M.animate(el, { transform: [tf(a.from), tf(a.pose)] }, { duration: 0.9, ease: EASE_OUT, delay: a.delay + (extraDelay || 0) });
    M.animate(el, { opacity: [0, 1] }, { duration: 0.5, ease: EASE_OUT, delay: a.delay + (extraDelay || 0) });
  }

  function run(M, page, actors, lists, frames) {
    // Aparelhos: cada grupo entra quando chega na tela, um de cada vez.
    var groups = [];
    actors.forEach(function (el) {
      var g = el.closest('.stage, .pic, .avpic');
      if (groups.indexOf(g) < 0) groups.push(g);
    });
    groups.forEach(function (g) {
      var mine = actors.filter(function (el) { return el.closest('.stage, .pic, .avpic') === g; });
      once(M, g, function () { mine.forEach(function (el) { enter(M, el); }); }, 0.2);
    });

    // Profundidade: o de trás anda menos que o da frente quando a página rola.
    [].forEach.call(page.querySelectorAll('.dev'), function (d) {
      var depth = +d.getAttribute('data-depth') || 0;
      if (!depth) return;
      var target = d.closest('.hero, .feat') || d;
      M.scroll(M.animate(d, { transform: ['translateY(' + depth + 'px)', 'translateY(' + (-depth) + 'px)'] }, { ease: 'linear' }),
        { target: target, offset: ['start end', 'end start'] });
    });

    // Listas que aparecem como lista: itens em sequência curta.
    lists.forEach(function (l) {
      once(M, l, function () {
        M.animate([].slice.call(l.children), { opacity: [0, 1], transform: ['translateY(14px)', 'translateY(0px)'] },
          { delay: M.stagger(l.classList.contains('steps') ? 0.12 : 0.07), duration: 0.6, ease: EASE_OUT });
      }, 0.3);
    });

    frames.forEach(function (f) {
      once(M, f, function () {
        M.animate(f, { opacity: [0, 1], transform: ['scale(0.96)', 'scale(1)'] }, { duration: 0.8, ease: EASE_OUT });
      }, 0.25);
    });

    // Abertura: a cena se inclina de leve seguindo o mouse (só com mouse; no toque não faz nada).
    var stage = page.querySelector('.stage');
    if (stage && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var box = page.querySelector('.hero');
      var spring = { type: 'spring', stiffness: 90, damping: 20 };
      stage.style.transform = 'perspective(1800px) rotateX(0deg) rotateY(0deg)';
      box.addEventListener('pointermove', function (e) {
        var r = box.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
        M.animate(stage, { transform: 'perspective(1800px) rotateX(' + (-ny * 1.5).toFixed(2) + 'deg) rotateY(' + (nx * 2.5).toFixed(2) + 'deg)' }, spring);
      });
      box.addEventListener('pointerleave', function () { M.animate(stage, { transform: 'perspective(1800px) rotateX(0deg) rotateY(0deg)' }, spring); });
    }
  }
})();
