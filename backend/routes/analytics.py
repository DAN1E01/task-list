from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from services import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics Dashboard"])


@router.get("/kpis")
def kpis(db: Session = Depends(get_db)):
    return analytics_service.rolap_kpis_generales(db)


@router.get("/top3-enfermedades-mes")
def top3_enfermedades_mes(db: Session = Depends(get_db)):
    return analytics_service.molap_top3_enfermedades_mes(db)


@router.get("/top3-enfermedades-anio")
def top3_enfermedades_anio(db: Session = Depends(get_db)):
    return analytics_service.molap_top3_enfermedades_anio(db)


@router.get("/defunciones-especialidad")
def defunciones_especialidad(db: Session = Depends(get_db)):
    return analytics_service.molap_defunciones_especialidad(db)


@router.get("/categorias-graves")
def categorias_graves(db: Session = Depends(get_db)):
    return analytics_service.molap_categorias_graves(db)


@router.get("/nuevos-vs-recurrentes")
def nuevos_vs_recurrentes(db: Session = Depends(get_db)):
    return analytics_service.holap_nuevos_vs_recurrentes(db)


@router.get("/meses-pico")
def meses_pico(db: Session = Depends(get_db)):
    return analytics_service.holap_meses_pico(db)


@router.get("/traslado-personal")
def traslado_personal(db: Session = Depends(get_db)):
    return analytics_service.rolap_traslado_personal(db)