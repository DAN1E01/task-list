from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.models import Paciente
from schemas.schemas import PacienteCreate, PacienteUpdate, PacienteOut

router = APIRouter(prefix="/pacientes", tags=["Pacientes"])


@router.get("/", response_model=List[PacienteOut])
def listar(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Paciente).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=PacienteOut)
def obtener(id: int, db: Session = Depends(get_db)):
    obj = db.query(Paciente).filter(Paciente.paciente_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Paciente no encontrado")
    return obj


@router.post("/", response_model=PacienteOut, status_code=201)
def crear(data: PacienteCreate, db: Session = Depends(get_db)):
    obj = Paciente(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{id}", response_model=PacienteOut)
def actualizar(id: int, data: PacienteUpdate, db: Session = Depends(get_db)):
    obj = db.query(Paciente).filter(Paciente.paciente_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Paciente no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{id}", status_code=204)
def eliminar(id: int, db: Session = Depends(get_db)):
    obj = db.query(Paciente).filter(Paciente.paciente_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Paciente no encontrado")
    db.delete(obj)
    db.commit()