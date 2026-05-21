// ============================================================
// server.js - Punto de entrada del servidor
// Este archivo arranca Express, conecta MongoDB y registra rutas
// ============================================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const taskRoutes = require('./routes/tasks');

const app = express();

// ── Middlewares ──────────────────────────────────────────────
// cors: permite que Angular (puerto 4200) hable con Express (3000)
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// express.json: convierte el cuerpo de las peticiones a JSON
app.use(express.json());

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/tasks', taskRoutes);

// Ruta de prueba: abre http://localhost:3000 en tu navegador
app.get('/', (req, res) => {
  res.json({ message: '✅ API del Priorizador de Tareas funcionando correctamente' });
});

// ── Conexión a MongoDB ───────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/task-prioritizer';
const PORT = process.env.PORT || 3000;

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB exitosamente');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Error al conectar con MongoDB:', error.message);
    console.error('💡 Asegúrate de que MongoDB esté corriendo: ejecuta "mongod" en otra terminal');
    process.exit(1);
  });