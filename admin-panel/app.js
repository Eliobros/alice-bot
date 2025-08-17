const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Usuario = require('../models/Usuario');
const Vaga = require('../models/Vaga');
const Candidatura = require('../models/Candidatura');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

const port = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado ao MongoDB');

    app.listen(port, () => {
      console.log(`🌐 Painel rodando em http://localhost:${port}/admin`);
    });
  })
  .catch(err => {
    console.error('❌ Erro ao conectar MongoDB:', err);
    process.exit(1); // Encerra a aplicação se não conectar
  });

// Rota principal (dashboard)
app.get('/admin', async (req, res) => {
  try {
    const totalUsuarios = await Usuario.countDocuments();
    const totalVagas = await Vaga.countDocuments();
    const totalCandidaturas = await Candidatura.countDocuments();

    res.render('index', {
      totalUsuarios,
      totalVagas,
      totalCandidaturas
    });
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
    res.status(500).send('Erro interno ao carregar dados');
  }
});

// Lista de trabalhadores
app.get('/admin/trabalhadores', async (req, res) => {
  try {
    const trabalhadores = await Usuario.find({ tipo: 'trabalhador' }).sort({ data_cadastro: -1 });
    res.render('trabalhadores', { trabalhadores });
  } catch (err) {
    console.error('Erro ao carregar trabalhadores:', err);
    res.status(500).send('Erro interno ao carregar trabalhadores');
  }
});

// Lista de vagas
app.get('/admin/vagas', async (req, res) => {
  try {
    const vagas = await Vaga.find().sort({ data_criacao: -1 });
    res.render('vagas', { vagas });
  } catch (err) {
    console.error('Erro ao carregar vagas:', err);
    res.status(500).send('Erro interno ao carregar vagas');
  }
});
