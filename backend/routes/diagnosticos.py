from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.models import Diagnostico
from schemas.schemas import DiagnosticoCreate, DiagnosticoUpdate, DiagnosticoOut

router = APIRouter(prefix="/diagnosticos", tags=["Diagnosticos"])


@router.get("/", response_model=List[DiagnosticoOut])
def listar(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Diagnostico).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=DiagnosticoOut)
def obtener(id: int, db: Session = Depends(get_db)):
    obj = db.query(Diagnostico).filter(Diagnostico.diagnostico_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Diagnostico no encontrado")
    return obj


@router.post("/", response_model=DiagnosticoOut, status_code=201)
def crear(data: DiagnosticoCreate, db: Session = Depends(get_db)):
    obj = Diagnostico(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{id}", response_model=DiagnosticoOut)
def actualizar(id: int, data: DiagnosticoUpdate, db: Session = Depends(get_db)):
    obj = db.query(Diagnostico).filter(Diagnostico.diagnostico_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Diagnostico no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{id}", status_code=204)
def eliminar(id: int, db: Session = Depends(get_db)):
    obj = db.query(Diagnostico).filter(Diagnostico.diagnostico_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Diagostico no encontrado")
    db.delete(obj)
    db.commit()