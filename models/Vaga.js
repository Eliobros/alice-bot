// models/Vaga.js
const mongoose = require('mongoose');

const vagaSchema = new mongoose.Schema({
  id_contratante: String, // telefone
  descricao: String,
  valor: String,
  cidade: String,
  bairro: String,
  data_servico: Date,
  status: { type: String, default: 'aberta' },
  data_criacao: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vaga', vagaSchema);
