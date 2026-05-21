// ============================================================
// routes/tasks.js - Todas las rutas CRUD para las tareas
// CRUD = Create (crear), Read (leer), Update (actualizar), Delete (eliminar)
// ============================================================

const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// ── GET /api/tasks ─────────────────────────────────────────
// Obtener TODAS las tareas (con filtros opcionales)
router.get('/', async (req, res) => {
  try {
    const filter = {};

    // Filtrar por prioridad si viene en la query: /api/tasks?priority=Alta
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    // Filtrar por estado completado: /api/tasks?completed=true
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === 'true';
    }

    // Ordenar por fecha de creación (más reciente primero)
    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener las tareas',
      error: error.message
    });
  }
});

// ── GET /api/tasks/stats ───────────────────────────────────
// Obtener estadísticas (para la gráfica en Angular)
router.get('/stats', async (req, res) => {
  try {
    const total = await Task.countDocuments();
    const completed = await Task.countDocuments({ completed: true });
    const pending = await Task.countDocuments({ completed: false });

    const highPriority = await Task.countDocuments({ priority: 'Alta', completed: false });
    const medPriority = await Task.countDocuments({ priority: 'Media', completed: false });
    const lowPriority = await Task.countDocuments({ priority: 'Baja', completed: false });

    // Tareas vencidas: fecha límite pasada y no completadas
    const overdue = await Task.countDocuments({
      completed: false,
      dueDate: { $lt: new Date(), $ne: null }
    });

    res.json({
      success: true,
      data: {
        total,
        completed,
        pending,
        overdue,
        byPriority: {
          Alta: highPriority,
          Media: medPriority,
          Baja: lowPriority
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
});

// ── GET /api/tasks/:id ─────────────────────────────────────
// Obtener UNA tarea por su ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener la tarea',
      error: error.message
    });
  }
});

// ── POST /api/tasks ────────────────────────────────────────
// CREAR una nueva tarea
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    const task = new Task({
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null
    });

    const savedTask = await task.save();

    res.status(201).json({
      success: true,
      message: 'Tarea creada exitosamente',
      data: savedTask
    });
  } catch (error) {
    // Error de validación (por ejemplo, título vacío)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al crear la tarea',
      error: error.message
    });
  }
});

// ── PUT /api/tasks/:id ─────────────────────────────────────
// ACTUALIZAR una tarea existente
router.put('/:id', async (req, res) => {
  try {
    const { title, description, priority, completed, dueDate } = req.body;

    // Si se marca como completada, guardar la fecha de completado
    const updateData = { title, description, priority, dueDate };
    if (completed !== undefined) {
      updateData.completed = completed;
      updateData.completedAt = completed ? new Date() : null;
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true } // new: devuelve el documento actualizado
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Tarea actualizada exitosamente',
      data: task
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al actualizar la tarea',
      error: error.message
    });
  }
});

// ── PATCH /api/tasks/:id/toggle ────────────────────────────
// Cambiar solo el estado completado (marcar/desmarcar)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    res.json({
      success: true,
      message: `Tarea ${task.completed ? 'completada' : 'reabierta'}`,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado de la tarea',
      error: error.message
    });
  }
});

// ── DELETE /api/tasks/:id ──────────────────────────────────
// ELIMINAR una tarea
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Tarea eliminada exitosamente',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la tarea',
      error: error.message
    });
  }
});

module.exports = router;