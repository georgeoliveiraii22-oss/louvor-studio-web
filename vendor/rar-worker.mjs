// Louvor Studio — leitor de .rar fora da página (js/pacotes.js). O node-unrar-js (unrar.mjs + unrar.wasm) usa
// recursos que a política de segurança da página não deixa; aqui, num worker do próprio site, ele roda sem afrouxar
// a página e sem travar a tela. Um worker por arquivo .rar: guarda o arquivo na memória até ser encerrado.
import { createExtractorFromData } from './unrar.mjs';

let wasm = null;
let data = null;

async function extrator() {
  if (!wasm) {
    const r = await fetch(new URL('unrar.wasm', import.meta.url));
    if (!r.ok) throw new Error('Sem internet para carregar o leitor de .rar. Tente de novo.');
    wasm = await r.arrayBuffer();
  }
  return createExtractorFromData({ wasmBinary: wasm, data });
}

self.onmessage = async (ev) => {
  const { id, cmd } = ev.data;
  try {
    if (cmd === 'abrir') {
      data = ev.data.data;
      const lista = (await extrator()).getFileList();
      const senha = !!(lista.arcHeader && lista.arcHeader.flags && lista.arcHeader.flags.headerEncrypted);
      const arquivos = [];
      for (const h of lista.fileHeaders) {
        if (!h.flags.directory) arquivos.push({ name: h.name, size: h.unpSize || 0, senha: !!h.flags.encrypted });
      }
      self.postMessage({ id, ok: true, arquivos, senha });
    } else if (cmd === 'extrair') {
      const saida = [];
      const buffers = [];
      for (const f of (await extrator()).extract({ files: ev.data.nomes }).files) {
        if (!f.extraction) continue;
        const bytes = f.extraction.slice();   // cópia: a memória do leitor é reaproveitada
        saida.push({ name: f.fileHeader.name, bytes });
        buffers.push(bytes.buffer);
      }
      self.postMessage({ id, ok: true, saida }, buffers);
    }
  } catch (e) {
    self.postMessage({ id, ok: false, erro: String((e && e.message) || e) });
  }
};
