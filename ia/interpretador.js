// ia/interpretador.js

function interpretarMensagem(texto) {
  texto = texto.toLowerCase();

  if (
    texto.includes('procurar vaga') ||
    texto.includes('arrumar trampo') ||
    texto.includes('quero trabalhar') ||
    texto.includes('tem vaga') ||
    texto.includes('ver serviço')
  ) {
    return 'buscar_vagas';
  }

  if (
    texto.includes('preciso de') ||
    texto.includes('contratar') ||
    texto.includes('ofereço') ||
    texto.includes('estou procurando alguém') ||
    texto.includes('tem alguém pra')
  ) {
    return 'cadastrar_vaga';
  }

  if (
    texto.includes('está disponível') ||
    texto.includes('pode trabalhar') ||
    texto.includes('está livre')
  ) {
    return 'verificar_disponibilidade';
  }

  return null;
}

module.exports = interpretarMensagem;
