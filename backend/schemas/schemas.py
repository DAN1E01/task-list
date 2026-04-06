from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


# ── SUCURSAL ──────────────────────────────────────────
class SucursalBase(BaseModel):
    grupo: str
    host: Optional[str] = None
    descripcion: Optional[str] = None
    paciente_id: Optional[int] = None

class SucursalCreate(SucursalBase): pass
class SucursalUpdate(SucursalBase): pass
class SucursalOut(SucursalBase):
    sucursal_id: int
    class Config: from_attributes = True


# ── PACIENTE ──────────────────────────────────────────
class PacienteBase(BaseModel):
    nombre: str
    fecha_nacimiento: Optional[date] = None
    genero: Optional[str] = None
    sucursal_id: Optional[int] = None
    id_viejo: Optional[int] = None

class PacienteCreate(PacienteBase): pass
class PacienteUpdate(PacienteBase): pass
class PacienteOut(PacienteBase):
    paciente_id: int
    class Config: from_attributes = True


# ── PERSONAL ──────────────────────────────────────────
class PersonalBase(BaseModel):
    nombre: str
    cargo: Optional[str] = None
    especialidad: Optional[str] = None
    sucursal_id: Optional[int] = None
    id_viejo: Optional[int] = None

class PersonalCreate(PersonalBase): pass
class PersonalUpdate(PersonalBase): pass
class PersonalOut(PersonalBase):
    personal_id: int
    class Config: from_attributes = True


# ── ATENCION ──────────────────────────────────────────
class AtencionBase(BaseModel):
    paciente_id: Optional[int] = None
    personal_id: Optional[int] = None
    fecha_atencion: Optional[datetime] = None
    estado: Optional[str] = None
    motivo_consulta: Optional[str] = None

class AtencionCreate(AtencionBase): pass
class AtencionUpdate(AtencionBase): pass
class AtencionOut(AtencionBase):
    atencion_id: int
    class Config: from_attributes = True


# ── DIAGNOSTICO ───────────────────────────────────────
class DiagnosticoBase(BaseModel):
    atencion_id: Optional[int] = None
    codigo_cie10: Optional[str] = None
    descripcion: Optional[str] = None
    severidad: Optional[str] = None

class DiagnosticoCreate(DiagnosticoBase): pass
class DiagnosticoUpdate(DiagnosticoBase): pass
class DiagnosticoOut(DiagnosticoBase):
    diagnostico_id: int
    class Config: from_attributes = True