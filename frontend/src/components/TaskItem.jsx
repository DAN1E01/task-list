// Item individual de tarea
function TaskItem({ task, onToggleComplete, onDelete, loading }) {
  const isCompleted = task.status === "completed";
  
  // Colores segun prioridad
  const priorityColors = {
    high: "bg-red-100 text-red-800",
    medium: "bg-yellow-100 text-yellow-800",
    low: "bg-green-100 text-green-800",
  };
  
  const priorityLabels = {
    high: "Alta",
    medium: "Media",
    low: "Baja",
  };

  return (
    <div className={`bg-white p-4 rounded-lg shadow mb-3 ${isCompleted ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3">
        {/* Checkbox para marcar completada */}
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={() => onToggleComplete(task.id, isCompleted)}
          disabled={loading}
          className="mt-1 h-5 w-5 cursor-pointer"
        />
        
        <div className="flex-1">
          {/* Titulo */}
          <h3 className={`font-medium ${isCompleted ? "line-through text-gray-500" : ""}`}>
            {task.title}
          </h3>
          
          {/* Descripcion */}
          {task.description && (
            <p className="text-gray-600 text-sm mt-1">{task.description}</p>
          )}
          
          {/* Prioridad y fecha */}
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs px-2 py-1 rounded ${priorityColors[task.priority]}`}>
              {priorityLabels[task.priority]}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(task.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        {/* Boton eliminar */}
        <button
          onClick={() => onDelete(task.id)}
          disabled={loading}
          className="text-red-500 hover:text-red-700 disabled:text-red-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
