// models/Usuario.js

const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nome: String,
  // O campo 'tipo' aqui pode ser usado para 'trabalhador' ou 'contratante'
  tipo: { type: String, default: 'trabalhador' },
  telefone: { type: String, required: true, unique: true }, // Adicione 'required: true, unique: true' para telefone
  cidade: String,
  bairro: String,
  area_atuacao: String, // Campo específico para trabalhador
  disponibilidade: Boolean, // Campo específico para trabalhador
  data_cadastro: { type: Date, default: Date.now },

  // --- NOVOS CAMPOS PARA GERENCIAMENTO DE ESTADO DA CONVERSA ---
  estadoConversa: {
    // 'none': Não está em nenhum fluxo específico
    // 'cadastroTrabalhador': No fluxo de cadastro de trabalhador
    // 'cadastroContratante': No fluxo de cadastro de vaga (para o contratante)
    flow: { type: String, enum: ['none', 'cadastroTrabalhador', 'cadastroContratante'], default: 'none' },

    // O passo atual dentro do fluxo (ex: 'aguardandoNome', 'aguardandoServico', 'aguardandoDescricaoVaga')
    step: { type: String, default: 'initial' },

    // Objeto para armazenar dados temporários coletados durante o fluxo
    // Ex: { nomeCompleto: "João", servicoOferecido: "Encanador" }
    data: Object
  }
});

module.exports = mongoose.model('Usuario', usuarioSchema);

