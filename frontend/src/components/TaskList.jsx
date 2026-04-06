import TaskItem from "./TaskItem";

function TaskList({ tasks, filter, onFilterChange, onToggleComplete, onDelete, loading }) {
  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return task.status !== "completed";
    if (filter === "completed") return task.status === "completed";
    return true;
  });

  const filters = [
    { key: "all", label: "Todas", count: tasks.length },
    { key: "pending", label: "Pendientes", count: tasks.filter((t) => t.status !== "completed").length },
    { key: "completed", label: "Completadas", count: tasks.filter((t) => t.status === "completed").length },
  ];

  return (
    <div>
      {/* Filtros */}
      <div className="flex gap-2 mb-5 bg-white/40 backdrop-blur-sm p-1.5 rounded-2xl">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
              filter === f.key
                ? "bg-white text-gray-800 shadow-sm"
                : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            {f.label}
            <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
              filter === f.key ? "bg-gray-100" : "bg-white/20"
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Lista */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-white/70 text-lg">No hay tareas para mostrar</p>
          <p className="text-white/50 text-sm mt-1">Agrega una nueva tarea para comenzar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onDelete={onDelete}
              loading={loading}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskList;
