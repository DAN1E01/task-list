from sqlalchemy import Column, Integer, String, Date, DateTime, Text, ForeignKey, CHAR
from sqlalchemy.orm import relationship
from database import Base


class Sucursal(Base):
    __tablename__ = "sucursal"
    sucursal_id = Column(Integer, primary_key=True, index=True)
    grupo = Column(String, nullable=False)
    host = Column(Text)
    descripcion = Column(Text)
    paciente_id = Column(Integer, ForeignKey("pacientes.paciente_id"))


class Paciente(Base):
    __tablename__ = "pacientes"
    paciente_id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    fecha_nacimiento = Column(Date)
    genero = Column(CHAR)
    sucursal_id = Column(Integer)
    id_viejo = Column(Integer)

    atenciones = relationship("Atencion", back_populates="paciente")


class Personal(Base):
    __tablename__ = "personal"
    personal_id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    cargo = Column(String)
    especialidad = Column(String)
    sucursal_id = Column(Integer)
    id_viejo = Column(Integer)

    atenciones = relationship("Atencion", back_populates="personal")


class Atencion(Base):
    __tablename__ = "atenciones"
    atencion_id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("pacientes.paciente_id"))
    personal_id = Column(Integer, ForeignKey("personal.personal_id"))
    fecha_atencion = Column(DateTime)
    estado = Column(String)
    motivo_consulta = Column(Text)

    paciente = relationship("Paciente", back_populates="atenciones")
    personal = relationship("Personal", back_populates="atenciones")
    diagnosticos = relationship("Diagnostico", back_populates="atencion")


class Diagnostico(Base):
    __tablename__ = "diagnosticos"
    diagnostico_id = Column(Integer, primary_key=True, index=True)
    atencion_id = Column(Integer, ForeignKey("atenciones.atencion_id"))
    codigo_cie10 = Column(String)
    descripcion = Column(Text)
    severidad = Column(String)

    atencion = relationship("Atencion", back_populates="diagnosticos")