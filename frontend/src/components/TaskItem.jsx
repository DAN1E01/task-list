function TaskItem({ task, onToggleComplete, onDelete, loading }) {
  const isCompleted = task.status === "completed";
  
  const priorityConfig = {
    high: { bg: "bg-rose-50", text: "text-rose-600", label: "Alta", dot: "bg-rose-500" },
    medium: { bg: "bg-amber-50", text: "text-amber-600", label: "Media", dot: "bg-amber-500" },
    low: { bg: "bg-emerald-50", text: "text-emerald-600", label: "Baja", dot: "bg-emerald-500" },
  };
  
  const priority = priorityConfig[task.priority];

  return (
    <div className={`bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm mb-3 border border-white/20 transition-all hover:shadow-md ${isCompleted ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-4">
        {/* Checkbox personalizado */}
        <button
          onClick={() => onToggleComplete(task.id, isCompleted)}
          disabled={loading}
          className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            isCompleted 
              ? "bg-gradient-to-r from-indigo-500 to-purple-500 border-transparent" 
              : "border-gray-300 hover:border-indigo-400"
          }`}
        >
          {isCompleted && (
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          {/* Titulo */}
          <h3 className={`font-medium text-gray-800 ${isCompleted ? "line-through text-gray-400" : ""}`}>
            {task.title}
          </h3>
          
          {/* Descripcion */}
          {task.description && (
            <p className={`text-sm mt-1 ${isCompleted ? "text-gray-300" : "text-gray-500"}`}>
              {task.description}
            </p>
          )}
          
          {/* Prioridad y fecha */}
          <div className="flex items-center gap-3 mt-3">
            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg ${priority.bg} ${priority.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`}></span>
              {priority.label}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(task.created_at).toLocaleDateString("es-ES", { 
                day: "numeric", 
                month: "short" 
              })}
            </span>
          </div>
        </div>
        
        {/* Boton eliminar */}
        <button
          onClick={() => onDelete(task)}
          disabled={loading}
          className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
