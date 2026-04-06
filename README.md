# Task List

## 1. Arquitectura

Capas separadas: Frontend (React) -> Backend (FastAPI) -> Base de datos (PostgreSQL)

## 2. Modulos

**Backend:**
- main.py - inicia el servidor
- database.py - conexion a la DB
- models/task.py - estructura de la tabla
- schemas/task.py - validacion de datos
- routes/tasks.py - endpoints CRUD

**Frontend:**
- api/tasks.js - llamadas al backend
- components/TaskForm.jsx - formulario
- components/TaskItem.jsx - una tarea
- components/TaskList.jsx - lista de tareas
- components/Modal.jsx - confirmacion
- pages/TasksPage.jsx - pagina principal

## 3. Mejoras propuestas

- Agregar capa de servicios en backend
- Agregar tests
- Dockerizar
- Manejo de estado global en frontend si crece

## Ejecutar

```bash
# Backend
cd backend
uvicorn main:app --reload

# Frontend
cd frontend
npm start
```
