const Candidatura = require('../models/Candidatura');
const Usuario = require('../models/Usuario');
const Vaga = require('../models/Vaga');

const vagasRecentes = new Map(); // telefone => [vagas]

function salvarVagasParaUsuario(telefone, vagas) {
  vagasRecentes.set(telefone, vagas);
}

async function candidatarVaga(msg, client) {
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

  // 🔔 Notifica o empregador
  const empregadorTelefone = vagaSelecionada.id_contratante;
  const aviso = `📬 Nova candidatura recebida!

👷 Nome: *${trabalhador.nome}*
📞 Telefone: *${telefone}*
💼 Área: *${trabalhador.area_atuacao}*

Para a vaga: *${vagaSelecionada.descricao}* - 💰 ${vagaSelecionada.valor}
📍 ${vagaSelecionada.bairro}, ${vagaSelecionada.cidade}
📅 ${vagaSelecionada.data_servico.toLocaleDateString('pt-BR')}

Entre em contato diretamente com o trabalhador se desejar.`;

  try {
    await client.sendMessage(empregadorTelefone, aviso);
  } catch (err) {
    console.error('❌ Erro ao notificar empregador:', err.message);
  }
}

module.exports = {
  salvarVagasParaUsuario,
  candidatarVaga,
};
