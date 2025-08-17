const { Client, LocalAuth, Buttons } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const conectarDB = require('./db/connection');
const Usuario = require('./models/Usuario');
const fluxoCadastroTrabalhador = require('./flows/cadastroTrabalhador');
const fluxoCadastroVaga = require('./flows/cadastroVaga');
const buscaVagas = require('./flows/buscaVagas');
const { iniciarSessao, getSessao, sairSessao } = require('./utils/sessao');
const axios = require('axios');
require('dotenv').config();

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ['--no-sandbox','--disable-setuid-sandbox'] }
});

// Conectar ao banco
conectarDB();

// Mostrar QR code
client.on('qr', qr => {
  console.log('📲 Escaneie o QR code para conectar no WhatsApp');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('🤖 ALICE está online no WhatsApp!');
});

// Função para enviar menu principal com botões
async function enviarMenuPrincipal(msg, pushName) {
  const buttons = [
    { buttonId: 'trabalhar', buttonText: { displayText: '1️⃣ Quero trabalhar' }, type: 1 },
    { buttonId: 'contratar', buttonText: { displayText: '2️⃣ Quero contratar' }, type: 1 },
    { buttonId: 'buscar', buttonText: { displayText: '3️⃣ Buscar vagas' }, type: 1 },
    { buttonId: 'minhas', buttonText: { displayText: '4️⃣ Minhas vagas' }, type: 1 },
    { buttonId: 'ia', buttonText: { displayText: '🤖 Falar com IA' }, type: 1 }
  ];

  const buttonMessage = {
    body: `Olá, *${pushName}*! Selecione uma opção abaixo:`,
    buttons: buttons,
    headerType: 1
  };
  await msg.reply(buttonMessage);
}

// Função para enviar mensagens para a Dify IA
async function enviarParaDify(mensagem, numero, conversationId = null) {
  try {
    const res = await axios.post('https://api.dify.ai/v1/chat-messages', {
      query: mensagem,
      response_mode: 'blocking',
      user: numero,
      conversation_id: conversationId,
      inputs: {}
    }, {
      headers: {
        Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    return res.data;
  } catch (err) {
    console.error('❌ Erro ao enviar para Dify:', err.message);
    return { answer: '⚠️ Erro na IA. Tente mais tarde.' };
  }
}

client.on('message', async msg => {
  if (msg.from.endsWith('@g.us')) return; // Ignora grupos

  const texto = msg.body.trim();
  const telefone = msg.from;
  const pushName = msg._data?.notifyName || 'usuário';

  // Se usuário digitar !sair, encerra sessão da IA
  if (texto.toLowerCase() === '!sair') {
    sairSessao(telefone);
    await msg.reply('✅ Você saiu da IA. Voltando ao menu principal...');
    return enviarMenuPrincipal(msg, pushName);
  }

  // Verifica se o usuário já existe
  let usuario = await Usuario.findOne({ telefone });
  if (!usuario) {
    usuario = new Usuario({ telefone, nome: pushName });
    await usuario.save();
    await msg.reply(`👋 Olá, *${pushName}*! Bem-vindo à ALICE 🤖`);
  } else {
    await msg.reply(`👋 Olá novamente, *${usuario.nome || pushName}*! Que bom te ver de volta 😉`);
  }

  // Envia menu principal com botões
  await enviarMenuPrincipal(msg, pushName);

  // Fluxos baseados na opção clicada
  if (texto === '1️⃣' || texto === '1') {
    iniciarSessao(telefone, 'trabalhador');
    return fluxoCadastroTrabalhador(msg);
  }
  if (texto === '2️⃣' || texto === '2') {
    iniciarSessao(telefone, 'empregador');
    return fluxoCadastroVaga(msg);
  }
  if (texto === '3️⃣' || texto.toLowerCase() === 'buscar vagas') {
    return buscaVagas(msg);
  }
  if (texto === '4️⃣' || texto.toLowerCase() === 'minhas vagas') {
    const minhasVagas = require('./flows/minhasVagas');
    return minhasVagas(msg);
  }
  if (texto === '🤖' || texto.toLowerCase().includes('ia') || texto === 'ia') {
    iniciarSessao(telefone, 'ia');
    await msg.reply('🤖 Você entrou na IA! Digite sua mensagem ou !sair para voltar ao menu principal.');
    return;
  }

  // Se estiver em sessão de IA
  const sessao = getSessao(telefone);
  if (sessao === 'ia') {
    // Salva ou atualiza conversation_id
    if (!global.conversationIds) global.conversationIds = {};
    const conversationId = global.conversationIds[telefone] || null;
    const resIA = await enviarParaDify(texto, telefone, conversationId);

    // Salva o conversation_id retornado pela Dify
    if (resIA?.conversation_id) global.conversationIds[telefone] = resIA.conversation_id;

    return msg.reply(resIA.answer || '⚠️ A IA não conseguiu responder.');
  }

  // Se houver sessão aberta para trabalhador/empregador
  if (sessao === 'trabalhador') return fluxoCadastroTrabalhador(msg);
  if (sessao === 'empregador') return fluxoCadastroVaga(msg);

  console.log(`
============== 📡 ALICE MONITOR =============
📨 Mensagem: "${msg.body}"
🙋 Usuário: ${pushName}
📱 Número: ${telefone}
📅 Data: ${new Date().toLocaleString('pt-BR')}
============================================
`);
});

client.initialize();
