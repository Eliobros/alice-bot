// flows/cadastroTrabalhador.js
const Usuario = require('../models/Usuario');
const { encerrarSessao } = require('../utils/sessao');

const estados = new Map(); // telefone => etapa
const dadosParciais = new Map(); // telefone => dados temporários

async function fluxoCadastroTrabalhador(msg) {
  const telefone = msg.from;
  const texto = msg.body.trim();
  const etapa = estados.get(telefone) || 0;

  if (etapa === 0) {
    msg.reply('👷‍♂️ Vamos fazer seu cadastro!\n\nQual seu nome completo?');
    estados.set(telefone, 1);
    return;
  }

  if (etapa === 1) {
    dadosParciais.set(telefone, { nome: texto });
    msg.reply('📍 Em qual cidade e bairro você mora?');
    estados.set(telefone, 2);
    return;
  }

  if (etapa === 2) {
    const [cidade, ...bairroArr] = texto.split(' ');
    const bairro = bairroArr.join(' ');
    const dados = dadosParciais.get(telefone);
    dados.cidade = cidade;
    dados.bairro = bairro;
    msg.reply('🔨 Qual sua área de atuação? (ex: pedreiro, diarista)');
    estados.set(telefone, 3);
    return;
  }

  if (etapa === 3) {
    const dados = dadosParciais.get(telefone);
    dados.area_atuacao = texto;
    msg.reply('📅 Está disponível para trabalhar esta semana? (sim/não)');
    estados.set(telefone, 4);
    return;
  }

  if (etapa === 4) {
    const dados = dadosParciais.get(telefone);
    dados.disponibilidade = texto.toLowerCase() === 'sim';
    dados.telefone = telefone;

    const novoUsuario = new Usuario(dados);
    await novoUsuario.save();

    msg.reply(
      `✅ *Cadastro concluído com sucesso, ${dados.nome.split(' ')[0]}!*\n\nAgora você pode digitar *"ver vagas"* para procurar oportunidades.`
    );

    // Encerrar a sessão e limpar os dados temporários
    estados.delete(telefone);
    dadosParciais.delete(telefone);
    encerrarSessao(telefone);
  }
}

module.exports = fluxoCadastroTrabalhador;
