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
// cors: permite que Angular hable con Express
// En desarrollo: localhost:4200
// En producción: la URL de Vercel donde está desplegado el frontend
const allowedOrigins = [
  'http://localhost:4200',
  // ⚠️ Reemplaza esto con tu URL real de Vercel después de desplegar:
  'https://task-prioritizer-frontend.vercel.app',
  // También puedes poner un wildcard de Vercel para previews:
  /https:\/\/.*\.vercel\.app$/
];

app.use(cors({
  origin: function (origin, callback) {
    // Permitir peticiones sin origen (Postman, curl, Railway health checks)
    if (!origin) return callback(null, true);

    const allowed = allowedOrigins.some(o =>
      typeof o === 'string' ? o === origin : o.test(origin)
    );

    if (allowed) {
      callback(null, true);
    } else {
      console.warn('CORS bloqueado para origen:', origin);
      callback(new Error('No permitido por CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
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