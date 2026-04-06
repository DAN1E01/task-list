import TaskItem from "./TaskItem";

// Lista de tareas con filtros
function TaskList({ tasks, filter, onFilterChange, onToggleComplete, onDelete, loading }) {
  // Filtrar tareas segun el filtro seleccionado
  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return task.status !== "completed";
    if (filter === "completed") return task.status === "completed";
    return true; // "all"
  });

  return (
    <div>
      {/* Filtros */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => onFilterChange("all")}
          className={`px-4 py-2 rounded ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Todas ({tasks.length})
        </button>
        <button
          onClick={() => onFilterChange("pending")}
          className={`px-4 py-2 rounded ${filter === "pending" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Pendientes ({tasks.filter((t) => t.status !== "completed").length})
        </button>
        <button
          onClick={() => onFilterChange("completed")}
          className={`px-4 py-2 rounded ${filter === "completed" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Completadas ({tasks.filter((t) => t.status === "completed").length})
        </button>
      </div>

      {/* Lista */}
      {filteredTasks.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No hay tareas para mostrar</p>
      ) : (
        filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onDelete={onDelete}
            loading={loading}
          />
        ))
      )}
    </div>
  );
}

export default TaskList;
