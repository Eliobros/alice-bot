// models/Candidatura.js
const mongoose = require('mongoose');

const candidaturaSchema = new mongoose.Schema({
  id_servico: { type: mongoose.Schema.Types.ObjectId, ref: 'Vaga' },
  id_trabalhador: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  status: { type: String, default: 'pendente' },
  data_candidatura: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Candidatura', candidaturaSchema);
