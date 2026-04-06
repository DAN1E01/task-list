import { useState, useEffect } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks";

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cargar tareas al iniciar
  useEffect(() => {
    loadTasks();
  }, []);

  // Obtener tareas del backend
  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await getTasks();
      setTasks(data);
      setError("");
    } catch (err) {
      setError("Error al cargar las tareas");
    } finally {
      setLoading(false);
    }
  };

  // Crear nueva tarea
  const handleCreate = async (taskData) => {
    setLoading(true);
    try {
      const newTask = await createTask(taskData);
      setTasks([newTask, ...tasks]);
      setError("");
    } catch (err) {
      setError("Error al crear la tarea");
    } finally {
      setLoading(false);
    }
  };

  // Marcar como completada o pendiente
  const handleToggleComplete = async (id, isCurrentlyCompleted) => {
    setLoading(true);
    try {
      const newStatus = isCurrentlyCompleted ? "pending" : "completed";
      const updated = await updateTask(id, { status: newStatus });
      setTasks(tasks.map((t) => (t.id === id ? updated : t)));
      setError("");
    } catch (err) {
      setError("Error al actualizar la tarea");
    } finally {
      setLoading(false);
    }
  };

  // Eliminar tarea
  const handleDelete = async (id) => {
    if (!window.confirm("Seguro que queres eliminar esta tarea?")) return;
    
    setLoading(true);
    try {
      await deleteTask(id);
      setTasks(tasks.filter((t) => t.id !== id));
      setError("");
    } catch (err) {
      setError("Error al eliminar la tarea");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Lista de Tareas</h1>
        
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <TaskForm onSubmit={handleCreate} loading={loading} />
        
        <TaskList
          tasks={tasks}
          filter={filter}
          onFilterChange={setFilter}
          onToggleComplete={handleToggleComplete}
          onDelete={handleDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}

export default TasksPage;
