from sqlalchemy.orm import Session
from sqlalchemy import text


def rolap_kpis_generales(db: Session):
    sql = text("""
        SELECT
            (SELECT COUNT(*) FROM pacientes)  AS total_pacientes,
            (SELECT COUNT(*) FROM personal)   AS total_personal,
            (SELECT COUNT(*) FROM sucursal)   AS total_sucursales,
            (SELECT COUNT(*) FROM atenciones) AS total_atenciones,
            (SELECT COUNT(DISTINCT especialidad) FROM personal WHERE especialidad IS NOT NULL) AS especialidades_activas,
            (SELECT COUNT(*) FROM atenciones
             WHERE DATE_PART('year', fecha_atencion) = DATE_PART('year', NOW())) AS atenciones_anio_actual
    """)
    return dict(db.execute(sql).fetchone()._mapping)


def molap_top3_enfermedades_mes(db: Session):
    rows = db.execute(text("SELECT * FROM mv_top3_enfermedades_mes ORDER BY sucursal, año, mes, top")).fetchall()
    return [dict(r._mapping) for r in rows]


def molap_top3_enfermedades_anio(db: Session):
    rows = db.execute(text("SELECT * FROM mv_top3_enfermedades_año ORDER BY sucursal, año, ranking")).fetchall()
    return [dict(r._mapping) for r in rows]


def molap_defunciones_especialidad(db: Session):
    rows = db.execute(text("SELECT * FROM mv_defunciones_especialidad ORDER BY sucursal, año, ranking")).fetchall()
    return [dict(r._mapping) for r in rows]


def molap_categorias_graves(db: Session):
    rows = db.execute(text("SELECT * FROM mv_categorias_graves ORDER BY sucursal, año, ranking")).fetchall()
    return [dict(r._mapping) for r in rows]


def holap_nuevos_vs_recurrentes(db: Session):
    sql = text("""
        WITH primera_vez AS (
            SELECT paciente_id, sucursal_id,
                DATE_PART('year', MIN(fecha_atencion))::integer AS año_primera_vez
            FROM atenciones GROUP BY paciente_id, sucursal_id
        ),
        atenciones_con_año AS (
            SELECT a.paciente_id, a.sucursal_id,
                DATE_PART('year', a.fecha_atencion)::integer AS año
            FROM atenciones a
            WHERE DATE_PART('year', a.fecha_atencion) = DATE_PART('year', NOW())
        ),
        año_actual AS (
            SELECT s.descripcion AS sucursal,
                DATE_PART('year', NOW())::integer AS año,
                COUNT(DISTINCT CASE WHEN pv.año_primera_vez = ac.año THEN ac.paciente_id END) AS nuevos,
                COUNT(DISTINCT CASE WHEN pv.año_primera_vez < ac.año THEN ac.paciente_id END) AS recurrentes,
                COUNT(DISTINCT ac.paciente_id) AS total_pacientes,
                NULL::numeric AS pct_nuevos, NULL::numeric AS pct_recurrentes,
                '🔄 En curso' AS estado
            FROM atenciones_con_año ac
            JOIN primera_vez pv ON ac.paciente_id = pv.paciente_id AND ac.sucursal_id = pv.sucursal_id
            JOIN sucursal s ON ac.sucursal_id = s.sucursal_id
            GROUP BY s.descripcion
        )
        SELECT sucursal, año, nuevos, recurrentes, total_pacientes, pct_nuevos, pct_recurrentes, estado
        FROM mv_nuevos_vs_recurrentes
        UNION ALL
        SELECT sucursal, año, nuevos, recurrentes, total_pacientes, pct_nuevos, pct_recurrentes, estado
        FROM año_actual
        ORDER BY sucursal, año
    """)
    rows = db.execute(sql).fetchall()
    return [dict(r._mapping) for r in rows]


def holap_meses_pico(db: Session):
    sql = text("""
        SELECT sucursal, año, mes, nombre_mes, hospitalizaciones, clasificacion
        FROM mv_meses_pico_hospitalizaciones
        UNION ALL
        SELECT s.descripcion, DATE_PART('year', NOW())::integer,
            DATE_PART('month', a.fecha_atencion)::integer,
            TO_CHAR(a.fecha_atencion, 'TMMonth'),
            COUNT(a.atencion_id), '🔄 En curso'
        FROM atenciones a
        JOIN sucursal s ON a.sucursal_id = s.sucursal_id
        WHERE a.tipo_atencion = 'Hospitalización'
          AND DATE_PART('year', a.fecha_atencion) = DATE_PART('year', NOW())
        GROUP BY s.descripcion, DATE_PART('month', a.fecha_atencion)::integer,
                 TO_CHAR(a.fecha_atencion, 'TMMonth')
        ORDER BY sucursal, año, mes
    """)
    rows = db.execute(sql).fetchall()
    return [dict(r._mapping) for r in rows]


def rolap_traslado_personal(db: Session):
    sql = text("""
        WITH solo_clinicos AS (
            SELECT DISTINCT personal_id FROM personal
            WHERE cargo ILIKE ANY (ARRAY[
                '%Médico%','%Medico%','%Doctor%','%Enfermero%','%Enfermera%',
                '%Cirujano%','%Especialista%','%Internista%','%Residente%'
            ])
        ),
        atenciones_doctor AS (
            SELECT per.personal_id, per.nombre AS doctor, per.especialidad, per.cargo,
                s.sucursal_id, s.descripcion AS sucursal,
                COUNT(a.atencion_id) AS total_atenciones
            FROM personal per
            JOIN sucursal s ON per.sucursal_id = s.sucursal_id
            JOIN solo_clinicos sc ON per.personal_id = sc.personal_id
            LEFT JOIN atenciones a ON per.personal_id = a.personal_id
                AND DATE_PART('year', a.fecha_atencion) IN (2024, 2025)
            GROUP BY per.personal_id, per.nombre, per.especialidad,
                     per.cargo, s.sucursal_id, s.descripcion
        ),
        ranked AS (
            SELECT *, RANK() OVER (PARTITION BY sucursal_id ORDER BY total_atenciones ASC) AS ranking
            FROM atenciones_doctor
        ),
        carga_por_sucursal AS (
            SELECT s.descripcion AS sucursal, per.especialidad,
                COUNT(a.atencion_id) AS total_atenciones,
                COUNT(DISTINCT per.personal_id) AS cantidad_medicos,
                ROUND(COUNT(a.atencion_id)::numeric / NULLIF(COUNT(DISTINCT per.personal_id), 0), 0) AS promedio_por_medico
            FROM atenciones a
            JOIN sucursal s ON a.sucursal_id = s.sucursal_id
            JOIN personal per ON a.personal_id = per.personal_id
            JOIN solo_clinicos sc ON per.personal_id = sc.personal_id
            WHERE DATE_PART('year', a.fecha_atencion) IN (2024, 2025)
            GROUP BY s.descripcion, per.especialidad
        )
        SELECT r.sucursal AS sucursal_origen, r.doctor, r.especialidad, r.cargo,
            r.total_atenciones AS atenciones_doctor,
            (SELECT c.sucursal FROM carga_por_sucursal c
             WHERE c.especialidad = r.especialidad AND c.sucursal != r.sucursal
               AND c.cantidad_medicos = (SELECT MIN(c2.cantidad_medicos) FROM carga_por_sucursal c2
                   WHERE c2.especialidad = r.especialidad AND c2.sucursal != r.sucursal)
             ORDER BY c.total_atenciones DESC LIMIT 1) AS sucursal_destino,
            (SELECT c.cantidad_medicos FROM carga_por_sucursal c
             WHERE c.especialidad = r.especialidad AND c.sucursal != r.sucursal
               AND c.cantidad_medicos = (SELECT MIN(c2.cantidad_medicos) FROM carga_por_sucursal c2
                   WHERE c2.especialidad = r.especialidad AND c2.sucursal != r.sucursal)
             ORDER BY c.total_atenciones DESC LIMIT 1) AS medicos_en_destino,
            (SELECT c.total_atenciones FROM carga_por_sucursal c
             WHERE c.especialidad = r.especialidad AND c.sucursal != r.sucursal
               AND c.cantidad_medicos = (SELECT MIN(c2.cantidad_medicos) FROM carga_por_sucursal c2
                   WHERE c2.especialidad = r.especialidad AND c2.sucursal != r.sucursal)
             ORDER BY c.total_atenciones DESC LIMIT 1) AS atenciones_en_destino,
            CASE
                WHEN r.total_atenciones < 50  THEN '🔴 Trasladar urgente'
                WHEN r.total_atenciones < 200 THEN '🟡 Evaluar traslado'
                ELSE '🟢 Mantener'
            END AS decision
        FROM ranked r WHERE r.ranking = 1
        ORDER BY r.total_atenciones ASC
    """)
    rows = db.execute(sql).fetchall()
    return [dict(r._mapping) for r in rows]