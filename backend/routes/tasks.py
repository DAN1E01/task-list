from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from models.task import Task
from schemas.task import TaskCreate, TaskUpdate, TaskOut, TaskStatus, TaskPriority


# Crear el router con prefijo /tasks y tag para documentación
router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


@router.get("/", response_model=List[TaskOut])
def list_tasks(
    # Filtros opcionales via query params: /tasks/?status=pending&priority=high
    status: Optional[TaskStatus] = Query(default=None, description="Filtrar por estado"),
    priority: Optional[TaskPriority] = Query(default=None, description="Filtrar por prioridad"),
    skip: int = Query(default=0, ge=0, description="Número de registros a saltar (paginación)"),
    limit: int = Query(default=100, ge=1, le=100, description="Máximo de registros a devolver"),
    db: Session = Depends(get_db)
):
    """
    Lista todas las tareas con filtros opcionales.
    """
    # Empezamos con la query base
    query = db.query(Task)
    
    # Aplicamos filtros SI fueron enviados
    if status:
        query = query.filter(Task.status == status.value)
    if priority:
        query = query.filter(Task.priority == priority.value)
    
    query = query.order_by(Task.created_at.desc())
    
    return query.offset(skip).limit(limit).all()

@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: int, db: Session = Depends(get_db)):
    """
    Obtiene una tarea específica por su ID.
    """
    task = db.query(Task).filter(Task.id == task_id).first()
    
    if not task:
        raise HTTPException(
            status_code=404,
            detail=f"Tarea con ID {task_id} no encontrada"
        )
    
    return task

@router.post("/", response_model=TaskOut, status_code=201)
def create_task(task_data: TaskCreate, db: Session = Depends(get_db)):
    """
    Crea una nueva tarea.
    """
    task = Task(**task_data.model_dump())
    
    # Agregamos a la sesion y guardamos
    db.add(task)
    db.commit()
    
    db.refresh(task)
    
    return task

@router.put("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, task_data: TaskUpdate, db: Session = Depends(get_db)):
    """
    Actualiza una tarea existente.
    """
    # Primero verificamos que existe
    task = db.query(Task).filter(Task.id == task_id).first()
    
    if not task:
        raise HTTPException(
            status_code=404,
            detail=f"Tarea con ID {task_id} no encontrada"
        )
    
    # Obtenemos solo los campos que fueron enviados
    update_data = task_data.model_dump(exclude_unset=True)
    
    # Actualizamos cada campo
    for field, value in update_data.items():
        if hasattr(value, 'value'):
            value = value.value
        setattr(task, field, value)
    
    db.commit()
    db.refresh(task)
    
    return task

@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """
    Elimina una tarea por su ID.
    """
    task = db.query(Task).filter(Task.id == task_id).first()
    
    if not task:
        raise HTTPException(
            status_code=404,
            detail=f"Tarea con ID {task_id} no encontrada"
        )
    
    db.delete(task)
    db.commit()
    
    return None
