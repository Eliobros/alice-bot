// flows/candidatarVaga.js
const Candidatura = require('../models/Candidatura');
const Usuario = require('../models/Usuario');

// Map para armazenar a última lista de vagas por telefone
const vagasRecentes = new Map();

function salvarVagasParaUsuario(telefone, vagas) {
  vagasRecentes.set(telefone, vagas);
}

async function candidatarVaga(msg) {
  const telefone = msg.from;
  const texto = msg.body.trim();

  const numeroEscolhido = parseInt(texto);
  if (isNaN(numeroEscolhido) || numeroEscolhido < 1) return;

  const lista = vagasRecentes.get(telefone);
  if (!lista || numeroEscolhido > lista.length) {
    msg.reply('⚠️ Vaga inválida. Digite "ver vagas" para listar novamente.');
    return;
  }

  const vagaSelecionada = lista[numeroEscolhido - 1];
  const trabalhador = await Usuario.findOne({ telefone });

  // Verifica se já se candidatou
  const jaCandidatou = await Candidatura.findOne({
    id_servico: vagaSelecionada._id,
    id_trabalhador: trabalhador._id,
  });

  if (jaCandidatou) {
    msg.reply('📌 Você já se candidatou a essa vaga anteriormente.');
    return;
  }

  const novaCandidatura = new Candidatura({
    id_servico: vagaSelecionada._id,
    id_trabalhador: trabalhador._id,
    status: 'pendente',
    data_candidatura: new Date(),
  });

  await novaCandidatura.save();

  msg.reply('✅ Você se candidatou à vaga com sucesso! O contratante será notificado.');
}

module.exports = {
  salvarVagasParaUsuario,
  candidatarVaga,
};
