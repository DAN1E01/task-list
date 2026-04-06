from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.models import Personal
from schemas.schemas import PersonalCreate, PersonalUpdate, PersonalOut

router = APIRouter(prefix="/personal", tags=["Personal"])


@router.get("/", response_model=List[PersonalOut])
def listar(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Personal).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=PersonalOut)
def obtener(id: int, db: Session = Depends(get_db)):
    obj = db.query(Personal).filter(Personal.personal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Personal no encontrado")
    return obj


@router.post("/", response_model=PersonalOut, status_code=201)
def crear(data: PersonalCreate, db: Session = Depends(get_db)):
    obj = Personal(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{id}", response_model=PersonalOut)
def actualizar(id: int, data: PersonalUpdate, db: Session = Depends(get_db)):
    obj = db.query(Personal).filter(Personal.personal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Personal no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{id}", status_code=204)
def eliminar(id: int, db: Session = Depends(get_db)):
    obj = db.query(Personal).filter(Personal.personal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Personal no encontrado")
    db.delete(obj)
    db.commit()

