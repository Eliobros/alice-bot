// utils/sessao.js
const sessaoFluxos = new Map(); // telefone => 'trabalhador' | 'empregador'

function iniciarSessao(telefone, tipo) {
  sessaoFluxos.set(telefone, tipo);
}

function getSessao(telefone) {
  return sessaoFluxos.get(telefone);
}

function encerrarSessao(telefone) {
  sessaoFluxos.delete(telefone);
}

module.exports = {
  iniciarSessao,
  getSessao,
  encerrarSessao,
};
