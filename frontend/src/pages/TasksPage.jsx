import { useState, useEffect } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import Modal from "../components/Modal";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks";

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Estado del modal
  const [modal, setModal] = useState({ isOpen: false, task: null });

  useEffect(() => {
    loadTasks();
  }, []);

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

  // Abrir modal de confirmacion
  const handleDeleteClick = (task) => {
    setModal({ isOpen: true, task });
  };

  // Confirmar eliminacion
  const handleDeleteConfirm = async () => {
    if (!modal.task) return;
    
    setLoading(true);
    try {
      await deleteTask(modal.task.id);
      setTasks(tasks.filter((t) => t.id !== modal.task.id));
      setError("");
    } catch (err) {
      setError("Error al eliminar la tarea");
    } finally {
      setLoading(false);
      setModal({ isOpen: false, task: null });
    }
  };

  // Cerrar modal
  const handleModalClose = () => {
    setModal({ isOpen: false, task: null });
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Mis Tareas</h1>
          <p className="text-white/70">Organiza tu dia de manera simple</p>
        </div>
        
        {/* Error */}
        {error && (
          <div className="bg-red-500/20 backdrop-blur-sm text-white p-4 rounded-2xl mb-6 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
        
        {/* Formulario */}
        <TaskForm onSubmit={handleCreate} loading={loading} />
        
        {/* Lista */}
        <TaskList
          tasks={tasks}
          filter={filter}
          onFilterChange={setFilter}
          onToggleComplete={handleToggleComplete}
          onDelete={handleDeleteClick}
          loading={loading}
        />
      </div>
      
      {/* Modal de confirmacion */}
      <Modal
        isOpen={modal.isOpen}
        onClose={handleModalClose}
        onConfirm={handleDeleteConfirm}
        title="Eliminar tarea"
        message={modal.task ? `Estas seguro de eliminar "${modal.task.title}"? Esta accion no se puede deshacer.` : ""}
        confirmText="Si, eliminar"
        cancelText="Cancelar"
      />
    </div>
  );
}

export default TasksPage;
