# Task List - Sistema de Gestion de Tareas

## Analisis Arquitectonico

### 1. Tipo de Arquitectura

El proyecto usa una arquitectura de capas (Layered Architecture) con separacion cliente-servidor:

```
Frontend (React) <--HTTP--> Backend (FastAPI) <--SQL--> PostgreSQL
```

**Backend:** Arquitectura por capas
- routes/ -> recibe peticiones HTTP
- schemas/ -> valida datos de entrada/salida
- models/ -> define estructura de la base de datos
- database.py -> maneja conexion a PostgreSQL

**Frontend:** Arquitectura basada en componentes
- components/ -> piezas reutilizables de UI
- pages/ -> pantallas completas
- api/ -> funciones para llamar al backend

### 2. Modulos y Componentes

**Backend:**
| Archivo | Funcion |
|---------|---------|
| main.py | Configura FastAPI y registra rutas |
| database.py | Conexion a PostgreSQL con SQLAlchemy |
| models/task.py | Modelo Task con campos: id, title, description, status, priority |
| schemas/task.py | Validacion con Pydantic (TaskCreate, TaskUpdate, TaskOut) |
| routes/tasks.py | Endpoints CRUD: GET, POST, PUT, DELETE |

**Frontend:**
| Archivo | Funcion |
|---------|---------|
| App.js | Punto de entrada, renderiza TasksPage |
| api/tasks.js | Llamadas HTTP al backend |
| components/TaskForm.jsx | Formulario para crear tareas |
| components/TaskItem.jsx | Muestra una tarea individual |
| components/TaskList.jsx | Lista tareas con filtros |
| components/Modal.jsx | Modal de confirmacion |
| pages/TasksPage.jsx | Pagina principal, maneja estado |

### 3. Mejoras Arquitectonicas Propuestas

**Backend:**
- Agregar capa de servicios (services/) para separar logica de negocio de las rutas
- Implementar repositorios para abstraer acceso a datos
- Agregar manejo de excepciones centralizado
- Incluir tests unitarios

**Frontend:**
- Agregar manejo de estado global (Context o Zustand) si crece la app
- Crear custom hooks para reutilizar logica (useTask, useModal)
- Separar constantes y configuracion en archivos aparte
- Agregar tests con React Testing Library

**General:**
- Dockerizar la aplicacion
- Variables de entorno para frontend (API_URL)
- Agregar logging en backend
- Implementar autenticacion si se requiere multiusuario

## Tecnologias

- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic, PostgreSQL
- **Frontend:** React, Tailwind CSS
- **Base de datos:** PostgreSQL (local con pgAdmin)

## Como ejecutar

```bash
# Backend
cd backend
.\env\Scripts\activate
uvicorn main:app --reload

# Frontend
cd frontend
npm start
```

Backend corre en http://localhost:8000
Frontend corre en http://localhost:3000
