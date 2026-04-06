import { useState } from "react";

function TaskForm({ onSubmit, loading }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError("El titulo es obligatorio");
      return;
    }
    
    setError("");
    onSubmit({ title: title.trim(), description: description.trim(), priority });
    setTitle("");
    setDescription("");
    setPriority("medium");
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg mb-6 border border-white/20">
      <h2 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
        <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Nueva Tarea
      </h2>
      
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 text-gray-600">Titulo *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Que necesitas hacer?"
          className="w-full border-0 bg-gray-50 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 text-gray-600">Descripcion</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Agrega detalles (opcional)"
          rows={2}
          className="w-full border-0 bg-gray-50 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all resize-none"
        />
      </div>
      
      <div className="mb-5">
        <label className="block text-sm font-medium mb-2 text-gray-600">Prioridad</label>
        <div className="flex gap-2">
          {[
            { value: "low", label: "Baja", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
            { value: "medium", label: "Media", color: "bg-amber-100 text-amber-700 border-amber-200" },
            { value: "high", label: "Alta", color: "bg-rose-100 text-rose-700 border-rose-200" },
          ].map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium border-2 transition-all ${
                priority === p.value 
                  ? p.color + " border-current" 
                  : "bg-gray-50 text-gray-400 border-transparent hover:bg-gray-100"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-medium hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
      >
        {loading ? "Guardando..." : "Agregar Tarea"}
      </button>
    </form>
  );
}

export default TaskForm;
