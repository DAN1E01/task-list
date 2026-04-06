import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import "./dashboard.css";
import { BarChart, LineChart, DonutChart } from "@tremor/react";
import {
  Home, Users, Stethoscope, Building, ClipboardList,
  Calendar, FlaskConical, Thermometer, AlertTriangle,
  User, Bed, UserCheck, Search, X, CheckCircle,
  RotateCcw, ChevronDown, Activity, BarChart2,
  TrendingUp, Shield, Bell, AlertCircle, CheckCircle2,
  RefreshCw, Info,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════
   CONSTANTES
═══════════════════════════════════════════════════════════════════ */
const API = "/analytics";

const TABS = [
  { id: 0, icon: Thermometer,      label: "Enfermedades"      },
  { id: 1, icon: AlertTriangle, label: "Gravedad"       },
  { id: 2, icon: Users,      label: "Pacientes"         },
  { id: 3, icon: Bed,  label: "Hospitalizaciones" },
  { id: 4, icon: UserCheck,    label: "Personal"          },
];

const MESES_CORTOS = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

/* ═══════════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════════ */
const fmt = v => v?.toLocaleString("es-BO") ?? "0";

function clasColor(text = "") {
  if (!text) return "badge badge-slate";
  if (text.includes("🔴") || text.includes("Mayor") || text.includes("urgente") || text.includes("crítica")) return "badge clas-red";
  if (text.includes("🟡") || text.includes("Segunda") || text.includes("Tercera") || text.includes("Evaluar")) return "badge clas-yellow";
  if (text.includes("🟢") || text.includes("Mantener") || text.includes("Creciendo")) return "badge clas-green";
  if (text.includes("curso") || text.includes("estable")) return "badge clas-blue";
  return "badge badge-slate";
}

/** Ícono según texto de clasificación */
function ClasIcon({ text = "", size = 12 }) {
  if (text.includes("🔴") || text.includes("Mayor") || text.includes("urgente") || text.includes("crítica"))
    return <Bell size={size} />;
  if (text.includes("🟡") || text.includes("Segunda") || text.includes("Tercera") || text.includes("Evaluar"))
    return <AlertCircle size={size} />;
  if (text.includes("🟢") || text.includes("Mantener") || text.includes("Creciendo"))
    return <CheckCircle2 size={size} />;
  if (text.includes("curso") || text.includes("estable"))
    return <RefreshCw size={size} />;
  return <Info size={size} />;
}

function uniques(arr, field) {
  return [...new Set((arr ?? []).map(r => r[field]).filter(Boolean))].sort();
}

/* ═══════════════════════════════════════════════════════════════════
   HOOKS
═══════════════════════════════════════════════════════════════════ */
function useFetch(endpoint) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    axios.get(`${API}${endpoint}`)
      .then(r  => setData(r.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [endpoint]);
  return { data, loading };
}

function useFilters(defaults = {}) {
  const [draft,   setDraft]   = useState(defaults);
  const [applied, setApplied] = useState(defaults);
  const [open,    setOpen]    = useState(true);
  const set    = useCallback((key, val) => setDraft(prev => ({ ...prev, [key]: val })), []);
  const apply  = useCallback(() => setApplied({ ...draft }), [draft]);
  const toggle = useCallback(() => setOpen(o => !o), []);
  const remove = useCallback(key => {
    setDraft  (prev => ({ ...prev, [key]: "" }));
    setApplied(prev => ({ ...prev, [key]: "" }));
  }, []);
  const reset = useCallback(() => { setDraft(defaults); setApplied(defaults); }, [defaults]);
  return { draft, applied, open, set, apply, toggle, remove, reset };
}

/* ═══════════════════════════════════════════════════════════════════
   COMPONENTES BASE
═══════════════════════════════════════════════════════════════════ */
function Skeleton({ height = 200 }) {
  return <div className="skeleton" style={{ height }} />;
}

function TypeBadge({ type }) {
  const config = {
    ROLAP: { cls: "badge badge-blue",   label: "ROLAP · En vivo",              Icon: Activity    },
    MOLAP: { cls: "badge badge-amber",  label: "MOLAP · 24h cache",            Icon: BarChart2   },
    HOLAP: { cls: "badge badge-violet", label: "HOLAP · Histórico + En vivo",  Icon: TrendingUp  },
  };
  const { cls, label, Icon } = config[type] ?? config.ROLAP;
  return (
    <span className={cls}>
      <Icon size={11} />
      {label}
    </span>
  );
}

function RankBadge({ rank }) {
  const cls = rank === 1 ? "badge rank-1" : rank === 2 ? "badge rank-2" : "badge rank-3";
  return <span className={cls}>#{rank}</span>;
}

function SectionCard({ title, sub, type, children }) {
  return (
    <div className="card section">
      <div className="s-header">
        <div>
          <div className="s-title">{title}</div>
          <div className="s-sub">{sub}</div>
        </div>
        <TypeBadge type={type} />
      </div>
      <div className="divider" />
      {children}
    </div>
  );
}

function TableLabel({ text }) {
  return <div className="t-label">{text}</div>;
}

function EmptyState({ icon: Icon = BarChart2, text = "Sin datos para los filtros seleccionados" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={24} /></div>
      <span className="empty-text">{text}</span>
    </div>
  );
}

/* ─── FilterBar ─────────────────────────────────────────────────── */
function FilterBar({ open, onToggle, applied, onApply, onReset, onRemove, chipLabels, children }) {
  const activeChips = Object.entries(applied).filter(([, v]) => v !== "");
  return (
    <div className="filter-bar">
      <div className="filter-bar__top">
        <button className="filter-bar__toggle" onClick={onToggle}>
          <Search size={13} />
          Filtros
          <i className={`filter-bar__toggle-icon${open ? " filter-bar__toggle-icon--open" : ""}`}>
            <ChevronDown size={13} />
          </i>
        </button>
        <div className="filter-bar__chips">
          {activeChips.map(([key, val]) => (
            <span key={key} className="filter-chip">
              {chipLabels[key] ?? key}: {val}
              <button className="filter-chip__remove" onClick={() => onRemove(key)}>
                <X size={10} />
              </button>
            </span>
          ))}
          {activeChips.length > 0 && (
            <span className="filter-count">
              {activeChips.length} filtro{activeChips.length > 1 ? "s" : ""} activo{activeChips.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>
      <div className={`filter-bar__body${open ? "" : " filter-bar__body--hidden"}`}>
        {children}
        <div className="filter-bar__actions">
          <button className="filter-bar__btn-apply" onClick={onApply}>
            <CheckCircle size={14} /> Aplicar
          </button>
          <button className="filter-bar__btn-reset" onClick={onReset}>
            <RotateCcw size={13} /> Limpiar
          </button>
        </div>
      </div>
    </div>
  );
}

FilterBar.Group = function FilterBarGroup({ label, id, value, onChange, options, placeholder = "Todos" }) {
  return (
    <div className="filter-bar__group">
      <label className="filter-bar__label" htmlFor={id}>{label}</label>
      <select id={id} className="filter-bar__select" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   KPIs
═══════════════════════════════════════════════════════════════════ */
function KPISection() {
  const { data, loading } = useFetch("/kpis");
  const hora = new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });

  const kpis = data ? [
    { Icon: Users,          label: "Total Pacientes",       value: data.total_pacientes,        color: "#0ea5e9", bg: "#e0f2fe", desc: "Registrados en el sistema" },
    { Icon: Stethoscope,    label: "Personal Médico",       value: data.total_personal,         color: "#10b981", bg: "#d1fae5", desc: "Profesionales activos"      },
    { Icon: Building,      label: "Sucursales",            value: data.total_sucursales,       color: "#6366f1", bg: "#ede9fe", desc: "Sedes operativas"           },
    { Icon: ClipboardList,  label: "Total Atenciones",      value: data.total_atenciones,       color: "#8b5cf6", bg: "#ede9fe", desc: "Consultas realizadas"       },
    { Icon: Calendar,   label: "Atenciones Año Actual", value: data.atenciones_anio_actual, color: "#f59e0b", bg: "#fef3c7", desc: "En el año en curso"         },
    { Icon: FlaskConical,   label: "Especialidades",        value: data.especialidades_activas, color: "#f43f5e", bg: "#ffe4e6", desc: "Especialidades disponibles" },
  ] : [];

  return (
    <>
      <div className="kpi-section-title">Resumen Ejecutivo</div>
      <div className="kpi-section-sub">Indicadores clave · Actualizado a las {hora}</div>
      {loading ? (
        <div className="kpi-grid">{[...Array(6)].map((_, i) => <Skeleton key={i} height={110} />)}</div>
      ) : (
        <div className="kpi-grid">
          {kpis.map(k => (
            <div key={k.label} className="kpi-card" style={{ borderTopColor: k.color }}>
              <div className="kpi-glow" style={{ background: k.color }} />
              <div className="kpi-icon-wrap" style={{ background: k.bg }}>
                <k.Icon size={18} color={k.color} />
              </div>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-value" style={{ color: k.color }}>
                {k.value?.toLocaleString("es-BO") ?? "—"}
              </div>
              <div className="kpi-desc">{k.desc}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TOP 3 ENFERMEDADES POR MES — MOLAP
═══════════════════════════════════════════════════════════════════ */
function Top3Mes() {
  const { data, loading } = useFetch("/top3-enfermedades-mes");
  const f = useFilters({ año: "", mes: "", sucursal: "", categoria: "" });

  const opts = useMemo(() => ({
    años:       uniques(data, "año").reverse(),
    meses:      uniques(data, "mes"),
    sucursales: uniques(data, "sucursal"),
    categorias: uniques(data, "categoria"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año       || String(r.año) === String(f.applied.año)) &&
    (!f.applied.mes       || String(r.mes) === String(f.applied.mes)) &&
    (!f.applied.sucursal  || r.sucursal    === f.applied.sucursal)    &&
    (!f.applied.categoria || r.categoria   === f.applied.categoria)
  ), [data, f.applied]);

  const añoMax = opts.años[0] ?? 0;
  const mesMax = useMemo(() => Math.max(...(data ?? []).filter(r => r.año === añoMax).map(r => r.mes), 0), [data, añoMax]);

  const chartRows = useMemo(() => {
    const base = (f.applied.año || f.applied.mes || f.applied.sucursal || f.applied.categoria)
      ? filtered
      : (data ?? []).filter(r => r.año === añoMax && r.mes === mesMax);
    return base.map(r => ({
      diagnostico:   r.diagnostico?.length > 35 ? r.diagnostico.substring(0, 35) + "…" : r.diagnostico,
      "Total casos": r.total_casos ?? 0,
    }));
  }, [filtered, data, añoMax, mesMax, f.applied]);

  return (
    <SectionCard title="Top 3 Enfermedades por Mes" sub={`Diagnósticos más frecuentes — Mes ${mesMax}/${añoMax}`} type="MOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", mes: "Mes", sucursal: "Sucursal", categoria: "Categoría" }}>
        <FilterBar.Group label="Año"       id="t3m-año" value={f.draft.año}       onChange={v => f.set("año", v)}       options={opts.años.map(String)} />
        <FilterBar.Group label="Mes"       id="t3m-mes" value={f.draft.mes}       onChange={v => f.set("mes", v)}       options={opts.meses.map(String)} />
        <FilterBar.Group label="Sucursal"  id="t3m-suc" value={f.draft.sucursal}  onChange={v => f.set("sucursal", v)}  options={opts.sucursales} />
        <FilterBar.Group label="Categoría" id="t3m-cat" value={f.draft.categoria} onChange={v => f.set("categoria", v)} options={opts.categorias} />
      </FilterBar>
      {loading ? <Skeleton height={220} /> : (
        <>
          {chartRows.length > 0
            ? <BarChart data={chartRows} index="diagnostico" categories={["Total casos"]} colors={["rose"]} showAnimation layout="vertical" showLegend={false} yAxisWidth={220} valueFormatter={fmt} className="h-48" />
            : <EmptyState icon={Thermometer} />}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Mes</th><th>Nombre mes</th>
                <th className="td-right">Top</th><th>Categoría</th><th>Diagnóstico</th>
                <th className="td-right">Casos</th><th>Pico 1</th><th>Pico 2</th><th>Pico 3</th>
              </tr></thead>
              <tbody>
                {filtered.slice(0, 20).map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.mes}</td>
                    <td>{r.nombre_mes}</td>
                    <td className="td-right"><RankBadge rank={r.top} /></td>
                    <td><span className="badge badge-slate">{r.categoria}</span></td>
                    <td>{r.diagnostico}</td>
                    <td className="td-right">{r.total_casos?.toLocaleString("es-BO")}</td>
                    <td><span className="pico-chip">{r.mes_pico_1} <strong>{r.casos_mes_pico_1?.toLocaleString("es-BO")}</strong></span></td>
                    <td><span className="pico-chip">{r.mes_pico_2} <strong>{r.casos_mes_pico_2?.toLocaleString("es-BO")}</strong></span></td>
                    <td><span className="pico-chip">{r.mes_pico_3} <strong>{r.casos_mes_pico_3?.toLocaleString("es-BO")}</strong></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TOP 3 ENFERMEDADES POR AÑO — MOLAP
═══════════════════════════════════════════════════════════════════ */
function Top3Anio() {
  const { data, loading } = useFetch("/top3-enfermedades-anio");
  const f = useFilters({ año: "", sucursal: "", categoria: "", ranking: "" });

  const opts = useMemo(() => ({
    años:       uniques(data, "año"),
    sucursales: uniques(data, "sucursal"),
    categorias: uniques(data, "categoria"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año       || String(r.año)    === String(f.applied.año))  &&
    (!f.applied.sucursal  || r.sucursal        === f.applied.sucursal)     &&
    (!f.applied.categoria || r.categoria       === f.applied.categoria)    &&
    (!f.applied.ranking   || String(r.ranking) === f.applied.ranking)
  ), [data, f.applied]);

  const topDiags   = useMemo(() => [...new Set(filtered.filter(r => r.ranking === 1).map(r => r.diagnostico))].slice(0, 5), [filtered]);
  const diagLabels = topDiags.map(d => d?.length > 30 ? d.substring(0, 30) + "…" : d);

  const chartData = useMemo(() => opts.años.map(año => {
    const row = { año: String(año) };
    topDiags.forEach((d, i) => {
      const match = filtered.find(r => r.año === año && r.diagnostico === d);
      row[diagLabels[i]] = match?.total_casos ?? 0;
    });
    return row;
  }), [opts.años, topDiags, diagLabels, filtered]);

  return (
    <SectionCard title="Top 3 Enfermedades por Año" sub="Evolución anual de los diagnósticos más frecuentes" type="MOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", sucursal: "Sucursal", categoria: "Categoría", ranking: "Ranking" }}>
        <FilterBar.Group label="Año"       id="t3a-año"  value={f.draft.año}       onChange={v => f.set("año", v)}       options={opts.años.map(String)} />
        <FilterBar.Group label="Sucursal"  id="t3a-suc"  value={f.draft.sucursal}  onChange={v => f.set("sucursal", v)}  options={opts.sucursales} />
        <FilterBar.Group label="Categoría" id="t3a-cat"  value={f.draft.categoria} onChange={v => f.set("categoria", v)} options={opts.categorias} />
        <FilterBar.Group label="Ranking"   id="t3a-rank" value={f.draft.ranking}   onChange={v => f.set("ranking", v)}   options={["1","2","3"]} placeholder="Todos los rankings" />
      </FilterBar>
      {loading ? <Skeleton height={220} /> : (
        <>
          {chartData.length > 0 && diagLabels.length > 0
            ? <LineChart data={chartData} index="año" categories={diagLabels} colors={["rose","orange","amber","blue","violet"]} showAnimation showLegend yAxisWidth={55} valueFormatter={fmt} className="h-56" />
            : <EmptyState icon={TrendingUp} text="Sin datos históricos" />}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Año</th>
                <th className="td-right">Ranking</th><th>Categoría</th>
                <th>Diagnóstico</th><th className="td-right">Total casos</th>
              </tr></thead>
              <tbody>
                {filtered.slice(0, 20).map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.año}</td>
                    <td className="td-right"><RankBadge rank={r.ranking} /></td>
                    <td><span className="badge badge-slate">{r.categoria}</span></td>
                    <td>{r.diagnostico}</td>
                    <td className="td-right">{r.total_casos?.toLocaleString("es-BO")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   DEFUNCIONES — MOLAP
═══════════════════════════════════════════════════════════════════ */
function Defunciones() {
  const { data, loading } = useFetch("/defunciones-especialidad");
  const f = useFilters({ año: "", sucursal: "", clasificacion: "" });

  const opts = useMemo(() => ({
    años:            uniques(data, "año").reverse(),
    sucursales:      uniques(data, "sucursal"),
    clasificaciones: uniques(data, "clasificacion"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año           || String(r.año) === String(f.applied.año)) &&
    (!f.applied.sucursal      || r.sucursal     === f.applied.sucursal)   &&
    (!f.applied.clasificacion || r.clasificacion === f.applied.clasificacion)
  ), [data, f.applied]);

  const añoRef = f.applied.año ? Number(f.applied.año) : (opts.años[0] ?? 0);
  const chartData = useMemo(() =>
    filtered.filter(r => r.año === añoRef).map(r => ({ especialidad: r.especialidad, Defunciones: r.defunciones ?? 0 }))
  , [filtered, añoRef]);

  return (
    <SectionCard title="Defunciones por Especialidad" sub={`Mortalidad registrada · Año ${añoRef}`} type="MOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", sucursal: "Sucursal", clasificacion: "Clasificación" }}>
        <FilterBar.Group label="Año"           id="def-año"  value={f.draft.año}           onChange={v => f.set("año", v)}           options={opts.años.map(String)} />
        <FilterBar.Group label="Sucursal"      id="def-suc"  value={f.draft.sucursal}      onChange={v => f.set("sucursal", v)}      options={opts.sucursales} />
        <FilterBar.Group label="Clasificación" id="def-clas" value={f.draft.clasificacion} onChange={v => f.set("clasificacion", v)} options={opts.clasificaciones} />
      </FilterBar>
      {loading ? <Skeleton height={220} /> : (
        <>
          {chartData.length > 0
            ? <BarChart data={chartData} index="especialidad" categories={["Defunciones"]} colors={["slate"]} showAnimation showLegend={false} layout="vertical" yAxisWidth={160} valueFormatter={fmt} className="h-52" />
            : <EmptyState icon={Shield} />}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Año</th><th className="td-right">Ranking</th>
                <th>Especialidad</th><th className="td-right">Defunciones</th>
                <th className="td-right">Pac. fallecidos</th><th>Clasificación</th>
              </tr></thead>
              <tbody>
                {filtered.slice(0, 15).map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.año}</td>
                    <td className="td-right"><RankBadge rank={r.ranking} /></td>
                    <td>{r.especialidad}</td>
                    <td className="td-right">{r.defunciones?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.pacientes_fallecidos?.toLocaleString("es-BO")}</td>
                    <td>
                      <span className={clasColor(r.clasificacion)}>
                        <ClasIcon text={r.clasificacion} size={11} />
                        {r.clasificacion}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CATEGORÍAS GRAVES — MOLAP
═══════════════════════════════════════════════════════════════════ */
function CategoriasGraves() {
  const { data, loading } = useFetch("/categorias-graves");
  const f = useFilters({ año: "", sucursal: "", categoria: "", clasificacion: "" });

  const opts = useMemo(() => ({
    años:            uniques(data, "año").reverse(),
    sucursales:      uniques(data, "sucursal"),
    categorias:      uniques(data, "categoria"),
    clasificaciones: uniques(data, "clasificacion"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año           || String(r.año) === String(f.applied.año)) &&
    (!f.applied.sucursal      || r.sucursal     === f.applied.sucursal)   &&
    (!f.applied.categoria     || r.categoria    === f.applied.categoria)  &&
    (!f.applied.clasificacion || r.clasificacion === f.applied.clasificacion)
  ), [data, f.applied]);

  const añoRef = f.applied.año ? Number(f.applied.año) : (opts.años[0] ?? 0);
  const chartData = useMemo(() =>
    filtered.filter(r => r.año === añoRef).map(r => ({
      categoria: r.categoria, "Casos críticos": r.casos_criticos ?? 0, "Casos graves": r.casos_graves ?? 0,
    }))
  , [filtered, añoRef]);

  return (
    <SectionCard title="Categorías Graves" sub={`Severidad de diagnósticos · Año ${añoRef}`} type="MOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", sucursal: "Sucursal", categoria: "Categoría", clasificacion: "Clasificación" }}>
        <FilterBar.Group label="Año"           id="cg-año"  value={f.draft.año}           onChange={v => f.set("año", v)}           options={opts.años.map(String)} />
        <FilterBar.Group label="Sucursal"      id="cg-suc"  value={f.draft.sucursal}      onChange={v => f.set("sucursal", v)}      options={opts.sucursales} />
        <FilterBar.Group label="Categoría"     id="cg-cat"  value={f.draft.categoria}     onChange={v => f.set("categoria", v)}     options={opts.categorias} />
        <FilterBar.Group label="Clasificación" id="cg-clas" value={f.draft.clasificacion} onChange={v => f.set("clasificacion", v)} options={opts.clasificaciones} />
      </FilterBar>
      {loading ? <Skeleton height={220} /> : (
        <>
          {chartData.length > 0
            ? <BarChart data={chartData} index="categoria" categories={["Casos críticos","Casos graves"]} colors={["rose","orange"]} showAnimation showLegend yAxisWidth={55} valueFormatter={fmt} className="h-52" />
            : <EmptyState icon={AlertTriangle} />}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Año</th><th className="td-right">Ranking</th>
                <th>Categoría</th><th className="td-right">Críticos</th><th className="td-right">Graves</th>
                <th className="td-right">Total</th><th className="td-right">Pac. afectados</th><th>Clasificación</th>
              </tr></thead>
              <tbody>
                {filtered.slice(0, 15).map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.año}</td>
                    <td className="td-right"><RankBadge rank={r.ranking} /></td>
                    <td>{r.categoria}</td>
                    <td className="td-right">{r.casos_criticos?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.casos_graves?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.total_categoria?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.pacientes_afectados?.toLocaleString("es-BO")}</td>
                    <td>
                      <span className={clasColor(r.clasificacion)}>
                        <ClasIcon text={r.clasificacion} size={11} />
                        {r.clasificacion}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   NUEVOS VS RECURRENTES — HOLAP
═══════════════════════════════════════════════════════════════════ */
function NuevosRecurrentes() {
  const { data, loading } = useFetch("/nuevos-vs-recurrentes");
  const f = useFilters({ año: "", sucursal: "", estado: "" });

  const opts = useMemo(() => ({
    años:       uniques(data, "año"),
    sucursales: uniques(data, "sucursal"),
    estados:    uniques(data, "estado"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año      || String(r.año) === String(f.applied.año)) &&
    (!f.applied.sucursal || r.sucursal     === f.applied.sucursal)   &&
    (!f.applied.estado   || r.estado       === f.applied.estado)
  ), [data, f.applied]);

  const miniCards = useMemo(() => {
    const sucs = [...new Set(filtered.map(r => r.sucursal))];
    return sucs.map(suc => {
      const row = filtered.filter(r => r.sucursal === suc).sort((a, b) => b.año - a.año)[0];
      return { suc, nuevos: row?.nuevos ?? 0, recurrentes: row?.recurrentes ?? 0, estado: row?.estado };
    });
  }, [filtered]);

  const chartData = useMemo(() => {
    const años = [...new Set(filtered.map(r => r.año))].sort();
    const sucs = [...new Set(filtered.map(r => r.sucursal))];
    return años.map(año => ({
      año: String(año),
      Nuevos:      sucs.reduce((s, suc) => s + (filtered.find(r => r.año === año && r.sucursal === suc)?.nuevos ?? 0), 0),
      Recurrentes: sucs.reduce((s, suc) => s + (filtered.find(r => r.año === año && r.sucursal === suc)?.recurrentes ?? 0), 0),
    }));
  }, [filtered]);

  return (
    <SectionCard title="Pacientes Nuevos vs Recurrentes" sub="¿Cuántos pacientes regresan? ¿Cuántos son primera vez?" type="HOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", sucursal: "Sucursal", estado: "Estado" }}>
        <FilterBar.Group label="Año"      id="nr-año" value={f.draft.año}      onChange={v => f.set("año", v)}      options={opts.años.map(String)} />
        <FilterBar.Group label="Sucursal" id="nr-suc" value={f.draft.sucursal} onChange={v => f.set("sucursal", v)} options={opts.sucursales} />
        <FilterBar.Group label="Estado"   id="nr-est" value={f.draft.estado}   onChange={v => f.set("estado", v)}   options={opts.estados} />
      </FilterBar>
      {loading ? <Skeleton height={320} /> : (
        <>
          <div className="grid-auto">
            {miniCards.map(r => (
              <div key={r.suc} className="suc-card">
                <div className="suc-name" title={r.suc}>{r.suc}</div>
                <div className="suc-stats">
                  <div className="suc-stat">
                    <label>Nuevos</label>
                    <span className="col-blue">{r.nuevos?.toLocaleString("es-BO")}</span>
                  </div>
                  <div className="suc-stat">
                    <label>Recurrentes</label>
                    <span className="col-teal">{r.recurrentes?.toLocaleString("es-BO")}</span>
                  </div>
                </div>
                {r.estado && (
                  <div style={{ marginTop: ".5rem" }}>
                    <span className={clasColor(r.estado)} style={{ fontSize: ".68rem" }}>
                      <ClasIcon text={r.estado} size={10} />{r.estado}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
          {chartData.length > 0 && (
            <BarChart data={chartData} index="año" categories={["Nuevos","Recurrentes"]} colors={["blue","teal"]} showAnimation showLegend yAxisWidth={60} valueFormatter={fmt} className="h-60" />
          )}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Año</th><th className="td-right">Nuevos</th>
                <th className="td-right">Recurrentes</th><th className="td-right">Total</th>
                <th className="td-right">% Nuevos</th><th className="td-right">% Recurrentes</th><th>Estado</th>
              </tr></thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.año}</td>
                    <td className="td-right">{r.nuevos?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.recurrentes?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.total_pacientes?.toLocaleString("es-BO")}</td>
                    <td className="td-right">{r.pct_nuevos != null ? `${r.pct_nuevos}%` : "—"}</td>
                    <td className="td-right">{r.pct_recurrentes != null ? `${r.pct_recurrentes}%` : "—"}</td>
                    <td>
                      <span className={clasColor(r.estado ?? "")} style={{ fontSize: ".68rem" }}>
                        <ClasIcon text={r.estado ?? ""} size={10} />{r.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MESES PICO — HOLAP
═══════════════════════════════════════════════════════════════════ */
function MesesPico() {
  const { data, loading } = useFetch("/meses-pico");
  const f = useFilters({ año: "", sucursal: "", clasificacion: "" });

  const opts = useMemo(() => ({
    años:            uniques(data, "año").reverse(),
    sucursales:      uniques(data, "sucursal"),
    clasificaciones: uniques(data, "clasificacion"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.año           || String(r.año) === String(f.applied.año)) &&
    (!f.applied.sucursal      || r.sucursal     === f.applied.sucursal)   &&
    (!f.applied.clasificacion || r.clasificacion === f.applied.clasificacion)
  ), [data, f.applied]);

  const añoRef   = f.applied.año ? Number(f.applied.año) : (opts.años[0] ?? 0);
  const sucsFilt = useMemo(() => [...new Set(filtered.map(r => r.sucursal))], [filtered]);

  const chartData = useMemo(() =>
    MESES_CORTOS.map((nombre, idx) => {
      const row = { mes: nombre };
      sucsFilt.forEach(suc => {
        const match = filtered.find(r => r.mes === idx + 1 && r.sucursal === suc && r.año === añoRef);
        row[suc] = match?.hospitalizaciones ?? 0;
      });
      return row;
    })
  , [filtered, sucsFilt, añoRef]);

  return (
    <SectionCard title="Meses Pico de Hospitalizaciones" sub={`Estacionalidad · Año ${añoRef}`} type="HOLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ año: "Año", sucursal: "Sucursal", clasificacion: "Clasificación" }}>
        <FilterBar.Group label="Año"           id="mp-año"  value={f.draft.año}           onChange={v => f.set("año", v)}           options={opts.años.map(String)} />
        <FilterBar.Group label="Sucursal"      id="mp-suc"  value={f.draft.sucursal}      onChange={v => f.set("sucursal", v)}      options={opts.sucursales} />
        <FilterBar.Group label="Clasificación" id="mp-clas" value={f.draft.clasificacion} onChange={v => f.set("clasificacion", v)} options={opts.clasificaciones} />
      </FilterBar>
      {loading ? <Skeleton height={280} /> : (
        <>
          {sucsFilt.length > 0
            ? <BarChart data={chartData} index="mes" categories={sucsFilt} colors={["blue","teal","indigo","violet","rose","amber"]} showAnimation showLegend yAxisWidth={50} valueFormatter={fmt} className="h-64" />
            : <EmptyState icon={Bed} />}
          <div className="divider" />
          <TableLabel text={`${filtered.length} registros encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Sucursal</th><th className="td-right">Año</th><th className="td-right">Mes #</th>
                <th>Nombre mes</th><th className="td-right">Hospitalizaciones</th><th>Clasificación</th>
              </tr></thead>
              <tbody>
                {filtered.slice(0, 30).map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.sucursal}</td>
                    <td className="td-right">{r.año}</td>
                    <td className="td-right">{r.mes}</td>
                    <td>{r.nombre_mes}</td>
                    <td className="td-right">{r.hospitalizaciones?.toLocaleString("es-BO")}</td>
                    <td>
                      <span className={clasColor(r.clasificacion ?? "")} style={{ fontSize: ".68rem" }}>
                        <ClasIcon text={r.clasificacion ?? ""} size={10} />{r.clasificacion}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TRASLADO DE PERSONAL — ROLAP
═══════════════════════════════════════════════════════════════════ */
function TrasladoPersonal() {
  const { data, loading } = useFetch("/traslado-personal");
  const f = useFilters({ sucursal_origen: "", especialidad: "", cargo: "", decision: "" });

  const opts = useMemo(() => ({
    sucursalesOrigen: uniques(data, "sucursal_origen"),
    especialidades:   uniques(data, "especialidad"),
    cargos:           uniques(data, "cargo"),
    decisiones:       uniques(data, "decision"),
  }), [data]);

  const filtered = useMemo(() => (data ?? []).filter(r =>
    (!f.applied.sucursal_origen || r.sucursal_origen === f.applied.sucursal_origen) &&
    (!f.applied.especialidad    || r.especialidad    === f.applied.especialidad)     &&
    (!f.applied.cargo           || r.cargo           === f.applied.cargo)            &&
    (!f.applied.decision        || r.decision        === f.applied.decision)
  ), [data, f.applied]);

  const urgentes = useMemo(() => filtered.filter(r => r.decision?.includes("🔴") || r.decision?.includes("urgente")), [filtered]);
  const evaluar  = useMemo(() => filtered.filter(r => r.decision?.includes("🟡") || r.decision?.includes("Evaluar")), [filtered]);
  const mantener = useMemo(() => filtered.filter(r => r.decision?.includes("🟢") || r.decision?.includes("Mantener")), [filtered]);

  const barDoctores = useMemo(() =>
    [...filtered].sort((a, b) => (a.atenciones_doctor ?? 0) - (b.atenciones_doctor ?? 0)).slice(0, 15).map(r => ({
      doctor: r.doctor?.split(" ").slice(0, 2).join(" ") ?? "—",
      "Atenciones": r.atenciones_doctor ?? 0,
    }))
  , [filtered]);

  const donutData = useMemo(() => [
    { decision: "Trasladar urgente", cantidad: urgentes.length },
    { decision: "Evaluar traslado",  cantidad: evaluar.length  },
    { decision: "Mantener",          cantidad: mantener.length },
  ].filter(d => d.cantidad > 0), [urgentes, evaluar, mantener]);

  const barCarga = useMemo(() => {
    const esps = [...new Set(filtered.map(r => r.especialidad))].slice(0, 12);
    return esps.map(esp => {
      const row = filtered.find(r => r.especialidad === esp);
      return {
        especialidad:     esp?.length > 20 ? esp.substring(0, 20) + "…" : esp,
        "Atenc. origen":  row?.atenciones_doctor     ?? 0,
        "Atenc. destino": row?.atenciones_en_destino ?? 0,
      };
    });
  }, [filtered]);

  return (
    <SectionCard title="Decisión de Traslado de Personal Médico" sub="Médicos con menor carga — análisis de reasignación óptima" type="ROLAP">
      <FilterBar open={f.open} onToggle={f.toggle} applied={f.applied} onApply={f.apply} onReset={f.reset} onRemove={f.remove}
        chipLabels={{ sucursal_origen: "Sucursal", especialidad: "Especialidad", cargo: "Cargo", decision: "Decisión" }}>
        <FilterBar.Group label="Sucursal origen" id="tp-suc" value={f.draft.sucursal_origen} onChange={v => f.set("sucursal_origen", v)} options={opts.sucursalesOrigen} />
        <FilterBar.Group label="Especialidad"    id="tp-esp" value={f.draft.especialidad}    onChange={v => f.set("especialidad", v)}    options={opts.especialidades} />
        <FilterBar.Group label="Cargo"           id="tp-car" value={f.draft.cargo}           onChange={v => f.set("cargo", v)}           options={opts.cargos} />
        <FilterBar.Group label="Decisión"        id="tp-dec" value={f.draft.decision}        onChange={v => f.set("decision", v)}        options={opts.decisiones} placeholder="Todas" />
      </FilterBar>

      {loading ? <Skeleton height={400} /> : (
        <>
          {/* Resumen */}
          <div className="grid-3">
            <div className="dec-card" style={{ borderLeft: "3px solid #f43f5e" }}>
              <div className="dec-label-row"><Bell size={13} color="#f43f5e" /> Trasladar urgente</div>
              <div className="dec-num col-rose">{urgentes.length}</div>
              <div className="dec-sub">Médicos con &lt; 50 atenciones</div>
            </div>
            <div className="dec-card" style={{ borderLeft: "3px solid #f59e0b" }}>
              <div className="dec-label-row"><AlertCircle size={13} color="#f59e0b" /> Evaluar traslado</div>
              <div className="dec-num col-amber">{evaluar.length}</div>
              <div className="dec-sub">Médicos con 50 – 200 atenciones</div>
            </div>
            <div className="dec-card" style={{ borderLeft: "3px solid #10b981" }}>
              <div className="dec-label-row"><CheckCircle2 size={13} color="#10b981" /> Mantener en sede</div>
              <div className="dec-num col-teal">{mantener.length}</div>
              <div className="dec-sub">Médicos con &gt; 200 atenciones</div>
            </div>
          </div>

          {/* Gráficos fila */}
          <div className="chart-row">
            <div className="chart-col">
              <div className="chart-label">Atenciones por médico (menor carga)</div>
              {barDoctores.length > 0
                ? <BarChart data={barDoctores} index="doctor" categories={["Atenciones"]} colors={["rose"]} showAnimation layout="vertical" showLegend={false} yAxisWidth={110} valueFormatter={fmt} className="h-72" />
                : <EmptyState icon={User} text="Sin médicos filtrados" />}
            </div>
            <div className="chart-col">
              <div className="chart-label">Distribución de decisiones</div>
              {donutData.length > 0
                ? <DonutChart data={donutData} index="decision" category="cantidad" colors={["rose","amber","emerald"]} showAnimation valueFormatter={v => `${v} médicos`} className="h-72" />
                : <EmptyState icon={BarChart2} text="Sin datos" />}
            </div>
          </div>

          {/* Gráfico carga */}
          {barCarga.length > 0 && (
            <>
              <div className="chart-label" style={{ marginTop: ".5rem" }}>
                Carga de atenciones — sucursal origen vs destino por especialidad
              </div>
              <BarChart data={barCarga} index="especialidad" categories={["Atenc. origen","Atenc. destino"]} colors={["rose","blue"]} showAnimation showLegend yAxisWidth={55} valueFormatter={fmt} className="h-64" />
            </>
          )}

          {/* Tabla */}
          <div className="divider" />
          <TableLabel text={`${filtered.length} médicos encontrados`} />
          <div className="t-wrap">
            <table className="plain-table">
              <thead><tr>
                <th>Doctor</th><th>Especialidad</th><th>Cargo</th>
                <th>Sucursal Origen</th><th className="td-right">Atenciones</th>
                <th>Sucursal Destino</th><th className="td-right">Méd. destino</th>
                <th className="td-right">Atenc. destino</th><th>Decisión</th>
              </tr></thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i}>
                    <td className="td-bold">{r.doctor}</td>
                    <td>{r.especialidad}</td>
                    <td className="td-muted">{r.cargo}</td>
                    <td>{r.sucursal_origen}</td>
                    <td className="td-right">{r.atenciones_doctor?.toLocaleString("es-BO")}</td>
                    <td>{r.sucursal_destino ?? <span className="col-muted">—</span>}</td>
                    <td className="td-right">{r.medicos_en_destino ?? "—"}</td>
                    <td className="td-right">{r.atenciones_en_destino?.toLocaleString("es-BO") ?? "—"}</td>
                    <td>
                      <span className={clasColor(r.decision ?? "")} style={{ fontSize: ".68rem" }}>
                        <ClasIcon text={r.decision ?? ""} size={10} />{r.decision}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   DASHBOARD PRINCIPAL
═══════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const [tab, setTab] = useState(0);
  const fechaHoy = new Date().toLocaleDateString("es-BO", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className="dash-root">

      {/* Header */}
      <header className="dash-header">
        <div>
          <div className="dash-title">
            <div className="dash-title-icon">
              <Home size={22} />
            </div>
            <div>
              <h1>Panel Administrativo</h1>
              <div className="dash-date">{fechaHoy}</div>
            </div>
          </div>
        </div>
        <div className="dash-pills">
          <div className="pill-online">
            <span className="dot" />
            Sistema en línea
          </div>
          <div className="pill-tags">ROLAP · MOLAP · HOLAP</div>
        </div>
      </header>

      {/* KPIs */}
      <KPISection />

      {/* Tabs */}
      <div className="tabs-wrap">
        <div className="tabs-list">
          {TABS.map(t => (
            <button key={t.id} className={`tab-btn${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
              <t.icon size={15} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Contenido */}
      {tab === 0 && <><Top3Mes /><Top3Anio /></>}
      {tab === 1 && <div className="grid-2"><Defunciones /><CategoriasGraves /></div>}
      {tab === 2 && <NuevosRecurrentes />}
      {tab === 3 && <MesesPico />}
      {tab === 4 && <TrasladoPersonal />}

      {/* Footer */}
      <footer className="dash-footer">
        <Home size={13} />
        Sistema de Gestión Hospitalaria · Panel Administrativo · Datos actualizados automáticamente
      </footer>

    </div>
  );
}