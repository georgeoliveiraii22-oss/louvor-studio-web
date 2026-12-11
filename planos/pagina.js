// Página de planos (louvorstudio.app.br/planos/). Fica num arquivo porque a CSP não deixa script dentro do HTML.
document.addEventListener('DOMContentLoaded', function () {
  // ?atual=banda (vem do app): marca o plano que a banda já tem.
  var q = new URLSearchParams(location.search);
  var box = document.getElementById('conteudo');
  // ?cupom=CODIGO (link do CRM › Cupons): guarda o código; ele já aparece preenchido na hora de assinar.
  var cupom = (q.get('cupom') || '').trim().toUpperCase();
  if (/^[A-Z0-9_-]{3,30}$/.test(cupom)) LSPlanos.guardarCupom(cupom); else cupom = LSPlanos.cupomGuardado();
  if (cupom) {
    var aviso = document.createElement('div');
    aviso.className = 'cupom-aviso';
    aviso.setAttribute('role', 'status');
    aviso.textContent = 'Cupom ' + cupom + ' guardado: o desconto aparece na hora de assinar.';
    box.appendChild(aviso);
  }
  box.appendChild(LSPlanos.secao({ comecar: '../?criar=1', atual: q.get('atual') || null }));
});
