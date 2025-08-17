const axios = require('axios');
require('dotenv').config();
const Conversa = require('../models/conversa'); // ajuste o caminho se necessário

async function perguntarIA(mensagem, numero, conversationId = null) {
  try {
    // Monta o payload
    const payload = {
      query: mensagem,
      response_mode: 'blocking',
      user: numero
    };

    if (conversationId) payload.conversation_id = conversationId;

    const res = await axios.post(
      'https://api.dify.ai/v1/chat-messages',
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 20000
      }
    );

    // Retorna apenas o texto da IA
    return res.data?.answer || '🤖 (sem resposta da IA)';

  } catch (err) {
    console.error('❌ Erro ao enviar para Dify:');

    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else {
      console.error(err.message);
    }

    return '⚠️ Erro na IA. Tente mais tarde.';
  }
}

module.exports = perguntarIA;
