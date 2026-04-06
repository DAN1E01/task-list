// API base URL
const API_URL = "http://localhost:8000";

// Obtener todas las tareas con filtros opcionales
export async function getTasks(filters = {}) {
  const params = new URLSearchParams();
  
  if (filters.status) params.append("status", filters.status);
  if (filters.priority) params.append("priority", filters.priority);
  
  const response = await fetch(`${API_URL}/tasks/?${params}`);
  
  if (!response.ok) throw new Error("Error al obtener tareas");
  
  return response.json();
}

// Crear nueva tarea
export async function createTask(taskData) {
  const response = await fetch(`${API_URL}/tasks/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(taskData),
  });
  
  if (!response.ok) throw new Error("Error al crear tarea");
  
  return response.json();
}

// Actualizar tarea existente
export async function updateTask(id, taskData) {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(taskData),
  });
  
  if (!response.ok) throw new Error("Error al actualizar tarea");
  
  return response.json();
}

// Eliminar tarea
export async function deleteTask(id) {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
  });
  
  if (!response.ok) throw new Error("Error al eliminar tarea");
  
  return true;
}
