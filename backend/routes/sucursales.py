from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.models import Sucursal
from schemas.schemas import SucursalCreate, SucursalUpdate, SucursalOut

router = APIRouter(prefix="/sucursales", tags=["Sucursales"])


@router.get("/", response_model=List[SucursalOut])
def listar(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Sucursal).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=SucursalOut)
def obtener(id: int, db: Session = Depends(get_db)):
    obj = db.query(Sucursal).filter(Sucursal.sucursal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Sucursal no encontrado")
    return obj


@router.post("/", response_model=SucursalOut, status_code=201)
def crear(data: SucursalCreate, db: Session = Depends(get_db)):
    obj = Sucursal(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{id}", response_model=SucursalOut)
def actualizar(id: int, data: SucursalUpdate, db: Session = Depends(get_db)):
    obj = db.query(Sucursal).filter(Sucursal.sucursal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Sucursal no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{id}", status_code=204)
def eliminar(id: int, db: Session = Depends(get_db)):
    obj = db.query(Sucursal).filter(Sucursal.sucursal_id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Sucursal no encontrado")
    db.delete(obj)
    db.commit()