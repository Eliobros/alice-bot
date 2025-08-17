// flows/verCandidatos.js
const Vaga = require('../models/Vaga');
const Candidatura = require('../models/Candidatura');
const Usuario = require('../models/Usuario');

async function verCandidatos(msg) {
  const telefone = msg.from;

  // Busca as vagas do contratante
  const vagas = await Vaga.find({ id_contratante: telefone });
  if (vagas.length === 0) {
    msg.reply('📭 Você ainda não publicou nenhuma vaga.');
    return;
  }

  let resposta = '📥 *Candidaturas recebidas:*\n\n';
  let encontrouCandidatos = false;

  for (const vaga of vagas) {
    const candidaturas = await Candidatura.find({ id_servico: vaga._id }).populate('id_trabalhador');

    if (candidaturas.length > 0) {
      encontrouCandidatos = true;
      resposta += `🔹 *${vaga.descricao}* - 📍 ${vaga.bairro}\n`;

      for (const cand of candidaturas) {
        const trabalhador = cand.id_trabalhador;
        resposta += `👷 ${trabalhador?.nome || 'Desconhecido'} - 📞 ${trabalhador?.telefone.replace('@c.us', '')} - 🛠 ${trabalhador?.area_atuacao || '-'}\n`;
      }

      resposta += '\n';
    }
  }

  if (!encontrouCandidatos) {
    msg.reply('📭 Ainda não há candidatos para suas vagas.');
    return;
  }

  msg.reply(resposta);
}

module.exports = verCandidatos;
