// flows/falarComIA.js
const axios = require('axios');
const conversationMap = new Map(); // chave = número do usuário, valor = conversation_id

async function enviarParaDify(mensagem, numero) {
  try {
    const conversationId = conversationMap.get(numero) || null;

    const res = await axios.post(
      'https://api.dify.ai/v1/chat-messages',
      {
        query: mensagem,
        response_mode: 'blocking',
        user: numero,
        conversation_id: conversationId,
        inputs: {}
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Salva ou atualiza o conversation_id retornado
    if (res.data.conversation_id) {
      conversationMap.set(numero, res.data.conversation_id);
    }

    return res.data.answer || '🤖 A IA não conseguiu processar sua mensagem.';
  } catch (err) {
    console.error('❌ Erro ao enviar para Dify:', err.message);
    return '⚠️ Erro na IA. Tente mais tarde.';
  }
}

async function falarComIA(msg) {
  const numero = msg.from;
  const texto = msg.body.trim();

  // Sair do modo IA
  if (texto.toLowerCase() === '!sair') {
    conversationMap.delete(numero); // opcional: limpar o conversation_id
    await msg.reply('✅ Você saiu do modo IA. Voltando ao menu principal...');
    return 'SAIR'; // sinal para o index.js voltar ao menu
  }

  const respostaIA = await enviarParaDify(texto, numero);
  await msg.reply(respostaIA);
}

module.exports = { falarComIA };
