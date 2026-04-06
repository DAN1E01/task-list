from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.models import Atencion
from schemas.schemas import AtencionCreate, AtencionUpdate, AtencionOut

router = APIRouter(prefix="/atenciones", tags=["Atenciones"])


@router.get("/", response_model=List[AtencionOut])
def listar(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Atencion).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=AtencionOut)
def obtener(id: int, db: Session = Depends(get_db)):
    obj = db.query(Atencion).filter(Atencion.atencion_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Paciente no encontrado")
    return obj


@router.post("/", response_model=AtencionOut, status_code=201)
def crear(data: AtencionCreate, db: Session = Depends(get_db)):
    obj = Atencion(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{id}", response_model=AtencionOut)
def actualizar(id: int, data: AtencionUpdate, db: Session = Depends(get_db)):
    obj = db.query(Atencion).filter(Atencion.atencion_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Atencion no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{id}", status_code=204)
def eliminar(id: int, db: Session = Depends(get_db)):
    obj = db.query(Atencion).filter(Atencion.atencion_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Atencion no encontrado")
    db.delete(obj)
    db.commit()

