// flows/cadastroVaga.js
const Vaga = require('../models/Vaga');
const { encerrarSessao } = require('../utils/sessao');

const estadosVaga = new Map();       // telefone => etapa
const dadosVaga = new Map();         // telefone => dados temporários

async function fluxoCadastroVaga(msg) {
  const telefone = msg.from;
  const texto = msg.body.trim();
  const etapa = estadosVaga.get(telefone) || 0;

  if (etapa === 0) {
    msg.reply('🛠️ Qual serviço você está oferecendo?');
    estadosVaga.set(telefone, 1);
    return;
  }

  if (etapa === 1) {
    dadosVaga.set(telefone, { descricao: texto });
    msg.reply('📅 Para quando precisa do serviço? (ex: 2025-07-20)');
    estadosVaga.set(telefone, 2);
    return;
  }

  if (etapa === 2) {
    const dados = dadosVaga.get(telefone);
    dados.data_servico = new Date(texto);
    msg.reply('📍 Onde será o serviço? (bairro e cidade)');
    estadosVaga.set(telefone, 3);
    return;
  }

  if (etapa === 3) {
    const [bairro, ...cidadeArr] = texto.split(' ');
    const cidade = cidadeArr.join(' ');
    const dados = dadosVaga.get(telefone);
    dados.bairro = bairro;
    dados.cidade = cidade;
    msg.reply('💰 Quanto deseja pagar? (ex: 1000 MZN)');
    estadosVaga.set(telefone, 4);
    return;
  }

  if (etapa === 4) {
    const dados = dadosVaga.get(telefone);
    dados.valor = texto;
    dados.id_contratante = telefone;

    const novaVaga = new Vaga(dados);
    await novaVaga.save();

    msg.reply(
      '✅ Sua vaga foi cadastrada com sucesso!\n\nTrabalhadores disponíveis poderão se candidatar em breve!'
    );

    // Encerrar a sessão e limpar os dados temporários
    estadosVaga.delete(telefone);
    dadosVaga.delete(telefone);
    encerrarSessao(telefone);
  }
}

module.exports = fluxoCadastroVaga;
