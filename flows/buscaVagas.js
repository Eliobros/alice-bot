// flows/buscaVagas.js
const Usuario = require('../models/Usuario');
const Vaga = require('../models/Vaga');
const { salvarVagasParaUsuario } = require('./candidatarVaga');

async function buscaVagas(msg) {
  const telefone = msg.from;

  // Verifica se o usuário é um trabalhador cadastrado
  const usuario = await Usuario.findOne({ telefone, tipo: 'trabalhador' });
  if (!usuario) {
    msg.reply('⚠️ Você ainda não está cadastrado como trabalhador.\nDigite *1* para começar seu cadastro.');
    return;
  }

  // Busca até 3 vagas compatíveis com a cidade e área de atuação
  const vagas = await Vaga.find({
    cidade: usuario.cidade,
    descricao: { $regex: usuario.area_atuacao, $options: 'i' },
    status: 'aberta'
  }).sort({ data_criacao: -1 }).limit(3);

  if (vagas.length === 0) {
    msg.reply('😕 Nenhuma vaga encontrada na sua área e cidade no momento.\nTente novamente mais tarde.');
    return;
  }

  // Formata a resposta com as vagas
  let resposta = '📋 *Vagas disponíveis:*\n\n';
  vagas.forEach((vaga, index) => {
    resposta += `${index + 1}. *${vaga.descricao}* - 💰 ${vaga.valor} - 📍 ${vaga.bairro} - 📅 ${vaga.data_servico.toLocaleDateString('pt-BR')}\n\n`;
  });

  resposta += '✉️ *Digite o número da vaga para se candidatar.*';

  // Salva a lista de vagas para esse número
  salvarVagasParaUsuario(telefone, vagas);

  // Envia a resposta
  msg.reply(resposta);
}

module.exports = buscaVagas;
