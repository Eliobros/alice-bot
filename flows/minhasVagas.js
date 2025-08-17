// flows/minhasVagas.js
const Vaga = require('../models/Vaga');

async function minhasVagas(msg) {
  const telefone = msg.from;

  const vagas = await Vaga.find({ id_contratante: telefone }).sort({ data_criacao: -1 });

  if (vagas.length === 0) {
    msg.reply('📭 Você ainda não publicou nenhuma vaga.');
    return;
  }

  let resposta = '📋 *Suas vagas ativas:*\n\n';
  vagas.forEach((vaga, index) => {
    resposta += `${index + 1}. *${vaga.descricao}* - 📍 ${vaga.bairro} - 💰 ${vaga.valor} - 📅 ${vaga.data_servico.toLocaleDateString('pt-BR')}\n\n`;
  });

  msg.reply(resposta);
}

module.exports = minhasVagas;
