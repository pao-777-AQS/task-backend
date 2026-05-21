// ============================================================
// models/Task.js - Modelo de datos de una tarea
// Define la "forma" de cada tarea guardada en MongoDB
// ============================================================

const mongoose = require('mongoose');

// Schema = plantilla de cómo se ve un documento en la base de datos
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true, // elimina espacios al inicio y al final
      maxlength: [100, 'El título no puede tener más de 100 caracteres']
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La descripción no puede tener más de 500 caracteres'],
      default: ''
    },

    priority: {
      type: String,
      enum: {
        values: ['Alta', 'Media', 'Baja'],
        message: 'La prioridad debe ser Alta, Media o Baja'
      },
      default: 'Media'
    },

    completed: {
      type: Boolean,
      default: false // cuando se crea una tarea, no está completada
    },

    dueDate: {
      type: Date,
      default: null // fecha límite opcional
    },

    completedAt: {
      type: Date,
      default: null // se llena automáticamente cuando se marca como completada
    }
  },
  {
    // timestamps: agrega automáticamente "createdAt" y "updatedAt"
    timestamps: true
  }
);

// Exportar el modelo para usarlo en las rutas
module.exports = mongoose.model('Task', taskSchema);