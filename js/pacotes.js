// Louvor Studio (site) — abrir .zip, .rar e pastas de multitrack (Editar música e Enviar várias músicas).
// Mesmas regras dos apps: Android data/Agrupar.kt + data/Importar.kt, iPhone Data/Agrupar.swift + Data/Importador.swift.
// Mudou um, mude os outros.
//
// - .zip: zip.js 2.22.0 (vendor/zip.min.js, BSD-3), lê pedaços do arquivo, sem carregar tudo na memória.
// - .rar: node-unrar-js 2.0.2 (vendor/unrar.mjs + unrar.wasm, MIT, com o UnRAR), num worker (vendor/rar-worker.mjs):
//   o .rar inteiro vai para a memória, então pacotes muito grandes pedem para extrair no computador.
// Os dois só são baixados quando a pessoa escolhe um pacote.
(function () {
  'use strict';
  var L = window.L;

  // ------------------------------------------------------------------ Agrupar em músicas
  var AUDIO = /\.(mp3|wav|wave|m4a|aac|flac|aif|aiff|ogg|opus|wma|caf|alac)$/i;
  var PACOTE = /\.(zip|rar)$/i;
  var GENERICA = /^(stems?|tracks?|faixas?|multi ?tracks?|multipistas?|vs|playbacks?|audios?|áudios?|mp3|wav|wave|aiff?|flac|arquivos?|files?|separadas?|separated|pistas?|instrumentos?|sessions?|sess[aã]o|export(s|ado|ados)?|bounces?|\d{2,3} ?k(hz)?|\d{2,3} ?bpm)$/i;
  var PEQ = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, a: 1, o: 1, as: 1, os: 1, em: 1, no: 1, na: 1, nos: 1, nas: 1, ao: 1, aos: 1, por: 1, pra: 1, para: 1, com: 1, um: 1, uma: 1 };

  function partes(p) { return String(p).replace(/\\/g, '/').split('/').filter(function (s) { return s.trim(); }); }
  function ignorar(path) {
    var seg = partes(path), nome = seg[seg.length - 1] || '';
    return seg.some(function (s) { return s === '__MACOSX' || s === '.DS_Store'; }) || nome.charAt(0) === '.' || /^(desktop\.ini|thumbs\.db)$/i.test(nome);
  }
  function ehAudio(path) { return AUDIO.test(path) && !ignorar(path); }
  function limpar(s) {
    var t = String(s).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/[\[(]\s*(multi ?tracks?|multipistas?|vs|playback|stems?|wav|mp3)\s*[\])]/gi, ' ');
    t = t.replace(/\s+-\s+(multi ?tracks?|multipistas?|vs|playback|stems?)$/i, '');
    t = t.replace(/^(multi ?tracks?|multipistas?|vs)\s*-\s+/i, '');
    t = t.replace(/^\d{1,3}\s*[-._)]\s*(?=\D)/, '');
    t = t.replace(/\s+/g, ' ').trim().replace(/^[-\s]+|[-\s]+$/g, '');
    if (t !== t.toUpperCase() || !/\p{L}/u.test(t)) return t;
    return t.toLowerCase().split(' ').map(function (w, i) { return i > 0 && PEQ[w] ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }
  function so(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
  function chave(t, a) { return so(t) + '|' + so(a); }
  function semExt(s) { return String(s).replace(/\.[^.]+$/, ''); }

  function nomeDe(dir, arquivo) {
    if (!dir.length) return [limpar(semExt(arquivo)), ''];
    var titulo = limpar(dir[dir.length - 1].replace(/\.(zip|rar)$/i, ''));
    var artista = dir.length >= 3 ? limpar(dir[dir.length - 2]) : '';
    if (GENERICA.test(artista)) artista = '';
    var tr = titulo.split(' - ').map(function (x) { return x.trim(); }).filter(Boolean);
    if (tr.length >= 2) {
      if (!artista) { titulo = tr[0]; artista = tr.slice(1).join(' - '); }
      else if (so(tr[tr.length - 1]) === so(artista)) titulo = tr.slice(0, -1).join(' - ');
      else if (so(tr[0]) === so(artista)) titulo = tr.slice(1).join(' - ');
    }
    if (!titulo.trim()) titulo = limpar(semExt(arquivo));
    return [titulo, artista];
  }

  /** Caminhos (o 1º pedaço = a pasta escolhida ou o pacote) → [{titulo, artista, faixas: [índices]}]. */
  function musicas(paths) {
    var ordem = [], grupos = {};
    paths.forEach(function (raw, i) {
      if (!ehAudio(raw)) return;
      var seg = partes(raw), dir = seg.slice(0, -1);
      while (dir.length > 1 && GENERICA.test(limpar(dir[dir.length - 1]))) dir = dir.slice(0, -1);
      var k = dir.join('/');
      if (!grupos[k]) { var n = nomeDe(dir, seg[seg.length - 1]); grupos[k] = { titulo: n[0], artista: n[1], faixas: [] }; ordem.push(k); }
      grupos[k].faixas.push(i);
    });
    return ordem.map(function (k) { return grupos[k]; });
  }

  // Mais de 24 faixas: ficam sempre click, guia, piano/teclas, guitarras/violão, baixo e bateria.
  var ESSENCIAL = /^(click|clique|metronom\w*|met|guia|guide|cue|cues|piano|pno|keys?|teclad\w*|teclas?|rhodes|wurli\w*|guit\w*|gtr\w*|guita\w*|eg|ag|violao|bass|baixo|bx|drums?|bateria|bat|kick|bumbo|snare|caixa|hats?|hh|hihat|tom|toms|overheads?|oh|room|ride|crash|pratos?|cymbals?)\d*$/;
  function prioridade(nome) {
    var ws = String(nome).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    function tem(re) { return ws.some(function (w) { return re.test(w); }); }
    if (tem(ESSENCIAL)) return 4;
    if (tem(/^(s?fx\w*|efeitos?|riser|swell|noise|reverse|rev|impact\w*|sweep|whoosh)\d*$/)) return 0;
    if (tem(/^(perc\w*|shaker|tamb\w*|pandeiro|conga\w*|clap\w*|snap\w*|loops?)\d*$/)) return 1;
    if (tem(/^(strings?|cordas?|synth\w*|pads?|arp\w*|orq\w*|orch\w*|brass|metais|sinth\w*)\d*$/)) return 2;
    return 3;
  }
  function caber(itens, nome, max) {
    max = max === undefined ? 24 : max;
    if (itens.length <= max) return { ficam: itens, fora: [] };
    var manter = itens.map(function (x, i) { return { x: x, i: i, p: prioridade(nome(x)) }; })
      .sort(function (a, b) { return b.p - a.p || a.i - b.i; }).slice(0, Math.max(0, max)).sort(function (a, b) { return a.i - b.i; })
      .map(function (o) { return o.x; });
    return { ficam: manter, fora: itens.filter(function (x) { return manter.indexOf(x) < 0; }) };
  }

  // ------------------------------------------------------------------ Bibliotecas (só quando precisa)
  var zipLib = null, rarLib = null;
  function carregarZip() {
    if (window.zip) return Promise.resolve(window.zip);
    if (zipLib) return zipLib;
    zipLib = new Promise(function (ok, erro) {
      var s = document.createElement('script');
      s.src = 'vendor/zip.min.js';
      s.onload = function () { if (window.zip) { window.zip.configure({ useWebWorkers: false }); ok(window.zip); } else erro(new Error('O leitor de .zip não carregou.')); };
      s.onerror = function () { zipLib = null; erro(new Error('Sem internet para carregar o leitor de .zip. Tente de novo.')); };
      document.head.appendChild(s);
    });
    return zipLib;
  }
  // O .rar é lido num worker do site (vendor/rar-worker.mjs): o leitor precisa de recursos que a página não libera.
  function abrirRar(data) {
    var w;
    try { w = new Worker(new URL('vendor/rar-worker.mjs', document.baseURI).href, { type: 'module' }); }
    catch (x) { return Promise.reject(new Error('este navegador não abre .rar. Extraia no computador ou use um .zip.')); }
    var n = 0, espera = {};
    w.onmessage = function (ev) { var p = espera[ev.data.id]; if (!p) return; delete espera[ev.data.id]; ev.data.ok ? p[0](ev.data) : p[1](new Error(ev.data.erro)); };
    w.onerror = function () { Object.keys(espera).forEach(function (k) { espera[k][1](new Error('o leitor de .rar parou.')); }); espera = {}; };
    function pedir(msg, transf) { return new Promise(function (ok, erro) { var id = ++n; espera[id] = [ok, erro]; msg.id = id; w.postMessage(msg, transf || []); }); }
    return pedir({ cmd: 'abrir', data: data }, [data]).then(function (r) {
      return { arquivos: r.arquivos, senha: r.senha, extrair: function (nomes) { return pedir({ cmd: 'extrair', nomes: nomes }).then(function (x) { return x.saida; }); }, fechar: function () { w.terminate(); } };
    }, function (e) { w.terminate(); throw e; });
  }

  // Nomes de .zip do Windows sem a marca de UTF-8 vêm em CP850 (o do Brasil); os do Mac, em UTF-8 sem a marca.
  var CP850 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ';
  function nomeZip(e) {
    var raw = e.rawFilename;
    if (!raw || e.filenameUTF8) return e.filename;
    try { return new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch (x) { /* não é UTF-8 */ }
    var s = '';
    for (var i = 0; i < raw.length; i++) s += raw[i] < 128 ? String.fromCharCode(raw[i]) : CP850.charAt(raw[i] - 128);
    return s;
  }

  function tipoPorBytes(file) {
    return file.slice(0, 8).arrayBuffer().then(function (ab) {
      var b = new Uint8Array(ab);
      if (b[0] === 0x50 && b[1] === 0x4B && b[2] >= 3 && b[2] <= 7) return 'zip';
      if (b[0] === 0x52 && b[1] === 0x61 && b[2] === 0x72 && b[3] === 0x21) return 'rar';
      return PACOTE.test(file.name) ? (/\.rar$/i.test(file.name) ? 'rar' : 'zip') : null;
    }).catch(function () { return null; });
  }

  var RAR_MAX = 1.5 * 1024 * 1024 * 1024;

  /**
   * Lê arquivos escolhidos (áudio, .zip, .rar) ou de uma pasta (com webkitRelativePath). Devolve
   * { achados: [{path, size, nome}], outros, problemas, extrair(itens) → Promise<File[]>, fechar() }.
   */
  async function ler(files, say) {
    say = say || function () {};
    var achados = [], outros = 0, problemas = [], pacs = [];
    function entrada(pac, nome, size, pre, ref) {
      var limpo = String(nome).replace(/\\/g, '/').replace(/^\/+/, '');
      var path = pre + '/' + limpo;
      if (ignorar(path)) return;
      if (ehAudio(path)) achados.push({ path: path, size: size, nome: partes(path).pop(), pac: pac, ref: ref });
      else if (PACOTE.test(path)) problemas.push(partes(path).pop() + ': está dentro de outro pacote (extraia antes).');
      else outros++;
    }
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var rel = f.webkitRelativePath || f.name;
      if (ignorar(rel)) continue;
      var tipo = await tipoPorBytes(f);
      if (!tipo) {
        if (ehAudio(rel)) achados.push({ path: rel, size: f.size, nome: f.name, file: f });
        else outros++;
        continue;
      }
      var pre = semExt(rel);
      say('Abrindo ' + f.name + '…');
      try {
        if (tipo === 'zip') {
          var zip = await carregarZip();
          var reader = new zip.ZipReader(new zip.BlobReader(f));
          var es = await reader.getEntries();
          var pz = { nome: f.name, zip: reader };
          pacs.push(pz);
          es.forEach(function (e) { if (!e.directory) entrada(pz, nomeZip(e), e.uncompressedSize || 0, pre, e); });
        } else {
          if (f.size > RAR_MAX) throw new Error('é grande demais para abrir no navegador. Extraia no computador e escolha a pasta.');
          var rar = await abrirRar(await f.arrayBuffer());
          if (rar.senha || rar.arquivos.some(function (x) { return x.senha; })) { rar.fechar(); throw new Error('o arquivo .rar tem senha. Extraia no computador.'); }
          var pr = { nome: f.name, rar: rar };
          pacs.push(pr);
          rar.arquivos.forEach(function (x) { entrada(pr, x.name, x.size, pre, x.name); });
        }
      } catch (x) {
        var m = x && x.message || String(x);
        if (/password/i.test(m)) m = 'o arquivo .rar tem senha. Extraia no computador.';
        problemas.push(f.name + ': ' + m);
      }
    }

    async function extrair(itens, sayX) {
      sayX = sayX || function () {};
      var out = new Array(itens.length);
      var porRar = new Map();
      for (var j = 0; j < itens.length; j++) {
        var a = itens[j];
        if (a.file) { out[j] = a.file; continue; }
        if (a.pac.rar) { if (!porRar.has(a.pac)) porRar.set(a.pac, []); porRar.get(a.pac).push(j); continue; }
        sayX('Extraindo ' + a.nome + ' (' + (j + 1) + ' de ' + itens.length + ')…', j / itens.length);
        var blob = await a.ref.getData(new window.zip.BlobWriter());
        out[j] = new File([blob], a.nome, { type: '' });
      }
      for (var [pac, idx] of porRar) {
        sayX('Extraindo ' + idx.length + (idx.length === 1 ? ' faixa' : ' faixas') + ' de ' + pac.nome + '…', 0);
        var got = {};
        (await pac.rar.extrair(idx.map(function (k) { return itens[k].ref; }))).forEach(function (r) { got[r.name] = r.bytes; });
        idx.forEach(function (k) {
          var bytes = got[itens[k].ref];
          if (!bytes || !bytes.length) throw new Error(itens[k].nome + ': não saiu do ' + pac.nome + '.');
          out[k] = new File([bytes], itens[k].nome, { type: '' });
        });
      }
      return out;
    }

    function fechar() { pacs.forEach(function (p) { if (p.zip) p.zip.close().catch(function () {}); if (p.rar) p.rar.fechar(); }); }

    return { achados: achados, outros: outros, problemas: problemas, extrair: extrair, fechar: fechar };
  }

  /** Algum destes arquivos é .zip ou .rar? (pelo nome; o conteúdo é conferido em ler) */
  function temPacote(files) { return Array.prototype.some.call(files || [], function (f) { return PACOTE.test(f.name) || /zip|rar/.test(f.type || ''); }); }

  L.pacotes = { ler: ler, temPacote: temPacote, musicas: musicas, caber: caber, chave: chave, limpar: limpar, ehAudio: ehAudio, ignorar: ignorar,
    ACEITA: '.mp3,.m4a,.wav,.flac,.aif,.aiff,.ogg,.zip,.rar,audio/*,application/zip,application/x-zip-compressed,application/vnd.rar,application/x-rar-compressed' };
})();
