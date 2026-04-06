from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum



class TaskStatus(str, Enum):
    """Estados posibles de una tarea."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class TaskPriority(str, Enum):
    """Prioridades posibles de una tarea."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class TaskBase(BaseModel):
    title: str = Field(
        ..., 
        min_length=1,
        max_length=200,
        description="Título de la tarea",
        examples=["Comprar leche"]
    )
    description: Optional[str] = Field(
        default=None,
        description="Descripción detallada (opcional)",
        examples=["Ir al supermercado y comprar leche descremada"]
    )
    status: TaskStatus = Field(
        default=TaskStatus.PENDING,
        description="Estado de la tarea"
    )
    priority: TaskPriority = Field(
        default=TaskPriority.MEDIUM,
        description="Prioridad de la tarea"
    )


class TaskCreate(TaskBase):
    """
    Schema para CREAR una tarea.
    """
    pass


class TaskUpdate(BaseModel):
    """
    Schema para ACTUALIZAR una tarea.
    """
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200
    )
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None


class TaskOut(TaskBase):
    """
    Schema para DEVOLVER una tarea al cliente.
    """
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
