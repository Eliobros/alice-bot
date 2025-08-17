// db/connection.js
const mongoose = require('mongoose');
require('dotenv').config();

async function conectarDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB conectado com sucesso');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error.message);
  }
}

module.exports = conectarDB;
