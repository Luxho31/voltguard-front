import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, CircleSlash, Info, Star } from "lucide-react";
import type { TariffAnalysisResult } from "../../../services/tariffAnalysis.service";
import {
  TARIFF_COLORS as C,
  coloresEstructura,
  fmtKw,
  fmtNum,
  fmtPct,
  fmtSoles,
  fmtVariacion,
} from "../../../shared/utils/tariffFormat";

interface Props {
  analysis: TariffAnalysisResult;
  notes?: string | null;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-lg font-bold text-[#12305b] border-b border-slate-200 pb-2 mt-2">
    {children}
  </h3>
);

const SubTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="text-sm font-bold text-[#1d5f73]">{children}</h4>
);

const Caption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs italic text-slate-500 text-center">{children}</p>
);

const TableTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs font-bold text-[#1d5f73] mb-1.5">{children}</p>
);

const Callout: React.FC<{
  title: string;
  tone?: "navy" | "teal" | "amber" | "green";
  children: React.ReactNode;
}> = ({ title, tone = "navy", children }) => {
  const tones = {
    navy: "border-[#12305b] bg-slate-50 text-[#12305b]",
    teal: "border-[#1d5f73] bg-cyan-50/60 text-[#1d5f73]",
    amber: "border-amber-500 bg-amber-50 text-amber-800",
    green: "border-emerald-600 bg-emerald-50 text-emerald-800",
  };
  return (
    <div className={`border-l-4 rounded-r-xl px-4 py-3 ${tones[tone]}`}>
      <p className="text-xs font-bold uppercase tracking-wide mb-1">{title}</p>
      <div className="text-sm leading-relaxed text-slate-700 space-y-1">{children}</div>
    </div>
  );
};

const thCls = "px-3 py-2 text-left text-xs font-semibold";
const tdCls = "px-3 py-2 text-sm text-slate-700";

const varColor = (v: number) =>
  v < -0.005 ? "text-emerald-600 font-semibold" : "text-slate-700";

const AltIcon: React.FC<{ estado: string }> = ({ estado }) => {
  if (estado === "recomendada") return <Star className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
  if (estado === "descartada") return <CircleSlash className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />;
  if (estado === "evaluar") return <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
  return <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />;
};

export const TariffReport: React.FC<Props> = ({ analysis: a, notes }) => {
  const s = a.simulacion;
  const c = a.cliente;
  const tarifa = c.tarifa || "Actual";
  const migrar = a.recomendacion === "migrar_bt5b";
  const muestraSimulacion = !/^BT5/.test(c.tarifa || "");
  const limite = a.demanda.limiteBT5BKw;
  const picos = new Set(a.potenciaDistribucion?.picos.map((p) => p.mes) || []);

  const colores = coloresEstructura(a.estructura.map((e) => e.grupo));
  const pieData = a.estructura.map((e, i) => ({
    name: e.concepto,
    value: e.importe,
    color: colores[i],
  }));

  const comparativo = [
    {
      titulo: "Facturación mensual",
      data: [
        { name: `Actual (${tarifa})`, value: s.totalActual, color: C.navy },
        { name: "Propuesta (BT5B)", value: s.totalPropuesta, color: C.green },
      ],
    },
    {
      titulo: "Facturación anual (12 meses)",
      data: [
        { name: `Actual (${tarifa})`, value: s.facturacionAnualActual, color: C.navy },
        { name: "Propuesta (BT5B)", value: s.facturacionAnualPropuesta, color: C.green },
      ],
    },
  ];

  const demandaData = a.historial
    .filter((h) => h.maxKw != null)
    .map((h) => ({ mes: h.mes, maxKw: h.maxKw as number }));

  const maxDemanda = Math.max(limite, a.potenciaDistribucion?.facturadoKw ?? 0, ...demandaData.map((d) => d.maxKw));
  const pasoDemanda = maxDemanda > 60 ? 20 : maxDemanda > 30 ? 10 : 5;
  const yMaxDemanda = Math.ceil((maxDemanda * 1.12) / pasoDemanda) * pasoDemanda;
  const ticksDemanda = Array.from({ length: yMaxDemanda / pasoDemanda + 1 }, (_, i) => i * pasoDemanda);

  const datos: [string, string][] = [
    ["Empresa Cliente", `${c.razonSocial || "—"}${c.ruc ? ` (RUC: ${c.ruc})` : ""}`],
    ["Ubicación", c.direccion || "—"],
    [
      "Suministro / Concesionaria",
      `N° ${c.suministro || "—"} | ${c.distribuidora || "—"} (Tarifa actual: ${tarifa}${c.tension ? ` – ${c.tension}` : ""})`,
    ],
    [
      "Periodo Evaluado",
      `${a.periodo.texto}${a.periodo.historialDesde ? ` (Historial analizado: ${a.periodo.historialDesde} – ${a.periodo.historialHasta})` : ""}`,
    ],
    ["Potencia Contratada", c.potenciaContratadaKw ? fmtKw(c.potenciaContratadaKw) : "—"],
    ["Marco Regulatorio", "Norma de Opciones Tarifarias Osinergmin (Res. N° 206-2013-OS/CD)"],
    ["Preparado por", "GESENER – Consultoría en Ingeniería Eléctrica y Regulación Tarifaria"],
  ];

  return (
    <div className="space-y-6">
      {/* Portada */}
      <div className="rounded-2xl bg-[#12305b] text-white px-6 py-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
          Propuesta de consultoría en eficiencia energética y regulación tarifaria
        </p>
        <h2 className="text-2xl font-bold mt-1">
          Reporte Ejecutivo de Optimización Tarifaria y Ahorro Energético
        </h2>
        <p className="text-sm text-slate-200 mt-2">
          Evaluación Técnico-Económica del Suministro N° {c.suministro || "—"} ({c.distribuidora || "—"})
        </p>
        {migrar && (
          <p className="text-sm text-slate-200">
            Estrategia de Migración Tarifaria {tarifa} → BT5B y Optimización de Potencia
          </p>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {migrar ? (
          <>
            <Kpi label="Ahorro mensual proyectado" value={fmtSoles(s.ahorroMensual)} hint="Por ciclo de facturación" tone="green" />
            <Kpi label="Ahorro anual proyectado" value={fmtSoles(s.ahorroAnual)} hint="En los primeros 12 meses" tone="green" />
            <Kpi
              label="Reducción en factura"
              value={`-${fmtPct(s.reduccion)}`}
              hint={`Costo medio: S/ ${fmtNum(s.costoMedioActual)} → S/ ${fmtNum(s.costoMedioPropuesta)}/kWh`}
              tone="navy"
            />
          </>
        ) : (
          <>
            <Kpi label="Facturación del mes" value={fmtSoles(a.kpis.totalMes)} hint={a.periodo.texto} tone="navy" />
            <Kpi label="Costo medio" value={`S/ ${fmtNum(a.kpis.costoMedio)}/kWh`} hint={`${fmtNum(a.kpis.kwhTotal)} kWh`} tone="navy" />
            <Kpi
              label="Factor de carga"
              value={fmtPct(a.kpis.factorCarga)}
              hint={a.kpis.maxKwMes ? `Demanda máx. ${fmtKw(a.kpis.maxKwMes)}` : "—"}
              tone="navy"
            />
          </>
        )}
      </div>

      <Callout title="Resumen para la Gerencia General">
        <p className="text-justify">{a.resumen}</p>
      </Callout>

      {a.advertencias.length > 0 && (
        <Callout title="Notas de lectura del recibo" tone="amber">
          <ul className="list-disc pl-5">
            {a.advertencias.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Callout>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full">
          <tbody>
            {datos.map(([k, v]) => (
              <tr key={k} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-2 text-sm font-semibold text-[#12305b] bg-slate-50 w-56">{k}:</td>
                <td className={tdCls}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 1. Diagnóstico */}
      <SectionTitle>1. Diagnóstico de la Situación Actual</SectionTitle>
      <p className="text-sm text-slate-700 leading-relaxed text-justify">
        El análisis técnico-comercial del recibo de {a.periodo.texto} ({fmtSoles(a.kpis.totalMes)}) indica un costo
        medio efectivo de <b>S/ {fmtNum(a.kpis.costoMedio)} por kWh</b> ({fmtSoles(a.kpis.totalMes)} ÷{" "}
        {fmtNum(a.kpis.kwhTotal)} kWh).
        {a.kpis.factorCarga != null && (
          <>
            {" "}El factor de carga del mes es de <b>{fmtPct(a.kpis.factorCarga)}</b>, con una demanda máxima de{" "}
            {fmtKw(a.kpis.maxKwMes)}
            {a.demanda.maxHistorica && a.demanda.maxHistorica.maxKw !== a.kpis.maxKwMes && (
              <> (y hasta {fmtKw(a.demanda.maxHistorica.maxKw)} en {a.demanda.maxHistorica.mes})</>
            )}
            {" "}para un consumo de {fmtNum(a.kpis.kwhTotal)} kWh/mes.
          </>
        )}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
        <div className="lg:col-span-3">
          <TableTitle>Tabla 1. Estructura del recibo de {a.periodo.texto}</TableTitle>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full">
              <thead className="bg-[#12305b] text-white">
                <tr>
                  <th className={thCls}>Concepto facturado</th>
                  <th className={`${thCls} text-right`}>Cantidad</th>
                  <th className={`${thCls} text-right`}>Importe</th>
                  <th className={`${thCls} text-right`}>% Total</th>
                </tr>
              </thead>
              <tbody>
                {a.estructura.map((e) => (
                  <tr key={e.concepto} className="border-b border-slate-100">
                    <td className={tdCls}>{e.concepto}</td>
                    <td className={`${tdCls} text-right whitespace-nowrap`}>
                      {e.cantidad != null ? `${fmtNum(e.cantidad)} ${e.unidad}` : "—"}
                    </td>
                    <td className={`${tdCls} text-right whitespace-nowrap`}>{fmtSoles(e.importe)}</td>
                    <td className={`${tdCls} text-right`}>{fmtPct(e.porcentaje, 2)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-100 font-bold">
                  <td className={tdCls}>TOTAL FACTURADO DEL MES</td>
                  <td className={tdCls} />
                  <td className={`${tdCls} text-right whitespace-nowrap`}>{fmtSoles(a.kpis.totalMes)}</td>
                  <td className={`${tdCls} text-right`}>100.00%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius="45%" outerRadius="80%" paddingAngle={1}>
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmtSoles(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center">
            {pieData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
                {d.name}
              </span>
            ))}
          </div>
          <Caption>Figura 1. Estructura del recibo eléctrico – {a.periodo.texto}</Caption>
        </div>
      </div>

      {a.hallazgo && (
        <Callout title="Hallazgo crítico de auditoría" tone="amber">
          <p className="text-justify">{a.hallazgo}</p>
        </Callout>
      )}

      {/* 2. Alternativas */}
      <SectionTitle>2. Análisis de Cambio de Opción Tarifaria</SectionTitle>
      <p className="text-sm text-slate-700">
        De conformidad con la Norma de Opciones Tarifarias de Osinergmin (Res. N° 206-2013-OS/CD) y los pliegos
        tarifarios vigentes, se evaluaron las alternativas regulatorias disponibles:
      </p>
      <ul className="space-y-2.5">
        {a.alternativas.map((alt) => (
          <li
            key={alt.tarifa}
            className={`flex gap-2.5 rounded-xl border px-4 py-3 ${
              alt.estado === "recomendada" ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"
            }`}
          >
            <AltIcon estado={alt.estado} />
            <p className="text-sm text-slate-700">
              <b className="text-[#12305b]">{alt.titulo}:</b> {alt.detalle}
            </p>
          </li>
        ))}
      </ul>

      {muestraSimulacion && (
        <>
          <SubTitle>2.1 Viabilidad Técnica y Simulación Numérica (Base: {a.periodo.texto} – {fmtNum(a.kpis.kwhTotal)} kWh)</SubTitle>
          {a.demanda.mesesConDato > 0 && (
            <p className="text-sm text-slate-700 leading-relaxed text-justify">
              El historial confirma que en <b>{a.demanda.mesesBajoLimite} de los {a.demanda.mesesConDato} meses</b> la
              demanda máxima se ubicó por debajo de {limite} kW
              {a.demanda.mesesSobreLimite.length > 0 && a.demanda.maxHistorica && (
                <>
                  , y en los meses pico superó el umbral entre{" "}
                  {fmtNum(Math.min(...a.demanda.mesesSobreLimite.map((m) => m.exceso)))} y{" "}
                  {fmtNum(Math.max(...a.demanda.mesesSobreLimite.map((m) => m.exceso)))} kW (pico de{" "}
                  {fmtKw(a.demanda.maxHistorica.maxKw)} en {a.demanda.maxHistorica.mes})
                </>
              )}
              .
              {a.estadoBT5B === "elegible_con_control" &&
                ` Con un ajuste operativo sencillo (escalonar el arranque de máquinas pesadas o instalar un relé de control de demanda), la operación se mantiene bajo los ${limite} kW.`}
            </p>
          )}
          <p className="text-sm text-slate-700">
            Simulación de la facturación real frente al escenario en tarifa BT5B (precio unitario referencial de{" "}
            <b>S/ {fmtNum(s.precioKwh, 4)}/kWh</b> antes de IGV):
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {comparativo.map((panel) => (
              <div key={panel.titulo} className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-semibold text-slate-600 text-center mb-1">{panel.titulo}</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={panel.data} margin={{ top: 22, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        tickFormatter={(v) =>
                          Number(v) >= 1000 ? `S/\u00A0${(Number(v) / 1000).toFixed(1)}k` : `S/\u00A0${v}`
                        }
                        width={64}
                      />
                      <Tooltip formatter={(v) => fmtSoles(Number(v))} />
                      <Bar dataKey="value" name="Facturación" radius={[4, 4, 0, 0]} maxBarSize={80}>
                        {panel.data.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                        <LabelList
                          dataKey="value"
                          position="top"
                          formatter={(v) => fmtSoles(Number(v)).replace(" ", "\u00A0")}
                          fontSize={11}
                          fill="#334155"
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
          <Caption>Figura 2. Comparativo de facturación mensual y anual {tarifa} vs. BT5B</Caption>

          <div>
            <TableTitle>Tabla 2. Simulación de facturación {tarifa} vs. BT5B</TableTitle>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full">
                <thead className="bg-[#12305b] text-white">
                  <tr>
                    <th className={thCls}>Concepto de facturación</th>
                    <th className={`${thCls} text-right`}>Actual ({tarifa})</th>
                    <th className={`${thCls} text-right`}>Propuesta (BT5B)</th>
                    <th className={`${thCls} text-right`}>Variación (S/)</th>
                  </tr>
                </thead>
                <tbody>
                  {s.filas.map((f) => (
                    <tr
                      key={f.concepto}
                      className={`border-b border-slate-100 ${f.total || f.destacado ? "bg-slate-100 font-bold" : ""}`}
                    >
                      <td className={tdCls}>{f.concepto}</td>
                      <td className={`${tdCls} text-right whitespace-nowrap`}>{fmtSoles(f.actual)}</td>
                      <td className={`${tdCls} text-right whitespace-nowrap`}>{fmtSoles(f.propuesta)}</td>
                      <td className={`px-3 py-2 text-sm text-right whitespace-nowrap ${varColor(f.variacion)}`}>
                        {fmtVariacion(f.variacion)}
                        {f.total && s.reduccion != null && ` (${f.variacion < 0 ? "-" : "+"}${fmtPct(Math.abs(s.reduccion))})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* 3. Potencia */}
      <SectionTitle>3. Optimización de Potencia Contratada</SectionTitle>
      {a.potenciaDistribucion && a.potenciaDistribucion.facturadoKw != null && (
        <>
          <SubTitle>
            3.1 ¿Por qué se facturaron {fmtKw(a.potenciaDistribucion.facturadoKw)} en Distribución si en{" "}
            {a.periodo.texto} solo se registraron {fmtKw(a.potenciaDistribucion.demandaMesKw)}?
          </SubTitle>
          <p className="text-sm text-slate-700 leading-relaxed text-justify">
            De acuerdo con la normativa de Osinergmin para la tarifa {tarifa}, el cargo por Potencia de Redes de
            Distribución no se calcula sobre la demanda del mes en curso, sino sobre el promedio aritmético de las dos
            (2) demandas máximas más altas registradas durante los últimos seis (6) meses (incluyendo el mes
            facturado). Historial:{" "}
            {a.potenciaDistribucion.ultimosSeisMeses.map((m) => `${m.mes}: ${fmtKw(m.maxKw)}`).join(", ")}.
          </p>
          <Callout title={`Cálculo regulatorio de potencia de distribución (${a.periodo.texto})`} tone="teal">
            <p>
              Potencia Distribución Facturada = (Demanda Máx. {a.potenciaDistribucion.picos[0].mes} + Demanda Máx.{" "}
              {a.potenciaDistribucion.picos[1].mes}) ÷ 2
            </p>
            <p>
              Potencia Distribución Facturada = ({fmtKw(a.potenciaDistribucion.picos[0].maxKw)} +{" "}
              {fmtKw(a.potenciaDistribucion.picos[1].maxKw)}) ÷ 2 = {fmtNum(a.potenciaDistribucion.calculadoExacto, 3)} kW ≈{" "}
              <b>{fmtKw(a.potenciaDistribucion.calculadoKw)}</b>
            </p>
            {a.potenciaDistribucion.coincide === false && (
              <p className="text-amber-700">
                El recibo factura {fmtKw(a.potenciaDistribucion.facturadoKw)}; conviene verificar el cálculo con la
                distribuidora.
              </p>
            )}
            <p>
              <b>Impacto económico:</b> un solo pico aislado continúa encareciendo la factura hasta cinco meses después.
            </p>
          </Callout>
        </>
      )}

      {demandaData.length > 0 && (
        <>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-6 border-t-2 border-dashed" style={{ borderColor: C.red }} />
              Límite máximo tarifa BT5B ({fmtKw(limite)})
            </span>
            {a.potenciaDistribucion?.facturadoKw != null && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-6 border-t-2 border-dotted" style={{ borderColor: C.navy }} />
                Potencia distribución facturada {a.periodo.mesFacturado} ({fmtKw(a.potenciaDistribucion.facturadoKw)})
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ background: C.teal }} /> ≤ {limite} kW
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ background: C.orange }} /> &gt; {limite} kW
            </span>
            {picos.size > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: C.orangeDark }} /> Picos que definen la potencia de distribución
              </span>
            )}
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandaData} margin={{ top: 24, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  domain={[0, yMaxDemanda]}
                  ticks={ticksDemanda}
                  label={{ value: "Demanda Máxima (kW)", angle: -90, position: "insideLeft", fontSize: 11 }}
                />
                <Tooltip formatter={(v) => fmtKw(Number(v))} />
                <ReferenceLine y={limite} stroke={C.red} strokeDasharray="6 4" />
                {a.potenciaDistribucion?.facturadoKw != null && (
                  <ReferenceLine y={a.potenciaDistribucion.facturadoKw} stroke={C.navy} strokeDasharray="2 3" />
                )}
                <Bar dataKey="maxKw" name="Demanda máxima" radius={[4, 4, 0, 0]}>
                  {demandaData.map((d) => (
                    <Cell
                      key={d.mes}
                      fill={d.maxKw > limite ? (picos.has(d.mes) ? C.orangeDark : C.orange) : C.teal}
                    />
                  ))}
                  <LabelList dataKey="maxKw" position="top" formatter={(v) => fmtNum(Number(v))} fontSize={10} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Caption>
            Figura 3. Historial de demanda máxima ({demandaData.length} meses) vs. límite BT5B
            {c.potenciaContratadaKw ? ` (Potencia contratada actual: ${c.potenciaContratadaKw} kW)` : ""}
          </Caption>
        </>
      )}

      {(a.potenciaContratada.escenarios.length > 0 || a.potenciaContratada.actualKw) && (
        <>
          <SubTitle>3.2 Impacto Técnico y Administrativo de Ajustar la Potencia Contratada</SubTitle>
          {a.potenciaContratada.actualKw && a.potenciaContratada.maxHistoricaKw && (
            <p className="text-sm text-slate-700">
              La potencia contratada actual de {fmtKw(a.potenciaContratada.actualKw)}{" "}
              {(a.potenciaContratada.sobredimension ?? 0) > 0
                ? `representa una sobredimensión del ${fmtPct(a.potenciaContratada.sobredimension, 0)}`
                : "está alineada"}{" "}
              frente a la demanda máxima histórica anual ({fmtKw(a.potenciaContratada.maxHistoricaKw)}).
            </p>
          )}
          <ul className="space-y-2">
            {a.potenciaContratada.escenarios.map((e) => (
              <li key={e.id} className="flex gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#1d5f73] shrink-0 mt-0.5" />
                <span>
                  <b className="text-[#12305b]">{e.titulo}:</b> {e.detalle}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* 4. Reactiva */}
      <SectionTitle>4. Corrección del Factor de Potencia (Energía Reactiva)</SectionTitle>
      {a.reactiva.inductivaKvarh != null ? (
        <p className="text-sm text-slate-700 leading-relaxed text-justify">
          En {a.periodo.texto} se registraron <b>{fmtNum(a.reactiva.inductivaKvarh)} kVARh</b> de energía reactiva
          inductiva. La regulación exime de pago hasta el {fmtPct(a.reactiva.porcentajeLibre, 0)} de la energía activa
          consumida ({fmtNum(a.kpis.kwhTotal)} kWh × {fmtPct(a.reactiva.porcentajeLibre, 0)} ={" "}
          {fmtNum(a.reactiva.libreKvarh)} kVARh)
          {a.reactiva.importe > 0 ? (
            <>
              , motivo por el cual se facturó el exceso de {fmtNum(a.reactiva.excesoKvarh)} kVARh
              {a.reactiva.precioKvarh ? ` a S/ ${fmtNum(a.reactiva.precioKvarh, 4)}/kVARh` : ""} (
              {fmtSoles(a.reactiva.importe)} + IGV = {fmtSoles(a.reactiva.importeConIgv)}/mes).
            </>
          ) : (
            "; este mes no hubo cargo por exceso."
          )}
          {a.reactiva.factorPotencia != null && ` Factor de potencia promedio estimado: ${fmtNum(a.reactiva.factorPotencia, 2)}.`}
        </p>
      ) : (
        <p className="text-sm text-slate-700">No se registró cargo por energía reactiva en el recibo.</p>
      )}
      <ul className="space-y-2 text-sm text-slate-700">
        {migrar && (
          <li className="flex gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <b className="text-[#12305b]">Si la empresa migra a BT5B:</b> el recargo desaparece automáticamente sin
              necesidad de inversión, dado que la tarifa BT5B no factura energía reactiva.
            </span>
          </li>
        )}
        {muestraSimulacion && (a.reactiva.capacitivaKvarh || a.reactiva.importe > 0) && (
          <li className="flex gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1d5f73] shrink-0 mt-0.5" />
            <span>
              <b className="text-[#12305b]">Si la empresa permanece en {tarifa}:</b>{" "}
              {a.reactiva.capacitivaKvarh
                ? `se observa además un registro de ${fmtNum(a.reactiva.capacitivaKvarh)} kVARh de energía reactiva capacitiva, síntoma típico de condensadores fijos que permanecen energizados cuando los motores operan en vacío. Se recomienda instalar un controlador automático de factor de potencia (banco automático escalonado) y establecer el apagado de motores en vacío.`
                : "se recomienda instalar un banco de condensadores automático para eliminar la penalidad."}
            </span>
          </li>
        )}
      </ul>

      {/* 5. Resumen */}
      <SectionTitle>5. Resumen Ejecutivo de Ahorro y Hoja de Ruta</SectionTitle>
      {migrar ? (
        <>
          <div>
            <TableTitle>Tabla 3. Cuadro comparativo de impacto económico</TableTitle>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full">
                <thead className="bg-[#12305b] text-white">
                  <tr>
                    <th className={thCls}>Indicador económico</th>
                    <th className={`${thCls} text-right`}>Situación actual ({tarifa})</th>
                    <th className={`${thCls} text-right`}>Propuesta (BT5B)</th>
                    <th className={`${thCls} text-right`}>Ahorro proyectado</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Facturación mensual estimada", fmtSoles(s.totalActual), fmtSoles(s.totalPropuesta), `${fmtSoles(s.ahorroMensual)} / mes`],
                    ["Facturación anual (12 meses)", fmtSoles(s.facturacionAnualActual), fmtSoles(s.facturacionAnualPropuesta), `${fmtSoles(s.ahorroAnual)} / año`],
                    ["Costo medio por kWh", `S/ ${fmtNum(s.costoMedioActual)} / kWh`, `S/ ${fmtNum(s.costoMedioPropuesta)} / kWh`, `-${fmtPct(s.reduccion)} en costo unitario`],
                    ["Inversión requerida (CAPEX)", "—", "Mínima (gestión / relé)", "Retorno inmediato (< 1 mes)"],
                  ].map((row) => (
                    <tr key={row[0]} className="border-b border-slate-100">
                      <td className={`${tdCls} font-semibold`}>{row[0]}</td>
                      <td className={`${tdCls} text-right`}>{row[1]}</td>
                      <td className={`${tdCls} text-right`}>{row[2]}</td>
                      <td className={`${tdCls} text-right text-emerald-600 font-semibold`}>{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <TableTitle>Tabla 4. Hoja de ruta y plazos para la solicitud ante {c.distribuidora || "la distribuidora"}</TableTitle>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full">
                <thead className="bg-[#12305b] text-white">
                  <tr>
                    <th className={thCls}>Etapa y plazo</th>
                    <th className={thCls}>Actividad clave</th>
                    <th className={thCls}>Entregable / resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {a.hojaDeRuta.map((h) => (
                    <tr key={h.etapa} className="border-b border-slate-100 align-top">
                      <td className={`${tdCls} font-semibold text-[#12305b] w-48`}>{h.etapa}</td>
                      <td className={tdCls}>{h.actividad}</td>
                      <td className={tdCls}>{h.entregable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Callout title="Próximo paso recomendado" tone="green">
            <p>
              Quedamos a disposición de la Gerencia General para iniciar la verificación rápida en tablero y preparar
              el expediente técnico-administrativo ante {c.distribuidora || "la distribuidora"}, asegurando una
              transición ordenada hacia la tarifa BT5B desde el próximo ciclo de facturación.
            </p>
          </Callout>
        </>
      ) : (
        <p className="text-sm text-slate-700 text-justify">{a.resumen}</p>
      )}

      {notes && (
        <Callout title="Observaciones del solicitante" tone="teal">
          <p>{notes}</p>
        </Callout>
      )}

      <p className="text-xs text-slate-500">
        Nota: la simulación BT5B usa un precio referencial de S/ {fmtNum(s.precioKwh, 4)}/kWh (antes de IGV) y la
        proyección anual repite el mes evaluado 12 veces. Confirmar con el pliego tarifario vigente de la distribuidora.
      </p>
    </div>
  );
};

const Kpi: React.FC<{ label: string; value: string; hint: string; tone: "green" | "navy" }> = ({
  label,
  value,
  hint,
  tone,
}) => (
  <div
    className={`rounded-xl bg-slate-50 px-4 py-4 text-center border-t-4 ${
      tone === "green" ? "border-emerald-600" : "border-[#12305b]"
    }`}
  >
    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
    <p className={`text-2xl font-bold mt-1 ${tone === "green" ? "text-emerald-600" : "text-[#12305b]"}`}>{value}</p>
    <p className="text-xs text-slate-500 mt-0.5">{hint}</p>
  </div>
);