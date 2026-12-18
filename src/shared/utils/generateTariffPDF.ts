// Genera el "Reporte Ejecutivo de Optimización Tarifaria y Ahorro Energético" en PDF
// a partir del análisis que devuelve el backend (/tariff-analysis/analyze).
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { TariffAnalysisResult } from "../../services/tariffAnalysis.service";
import {
  TARIFF_COLORS as C,
  coloresEstructura,
  fmtKw,
  fmtNum,
  fmtPct,
  fmtSoles,
  fmtVariacion,
} from "./tariffFormat";

type RGB = [number, number, number];
const hex = (h: string): RGB => {
  const v = h.replace("#", "");
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
const NAVY = hex(C.navy);
const TEAL = hex(C.teal);
const GREEN = hex(C.green);
const ORANGE = hex(C.orange);
const ORANGE_DARK = hex(C.orangeDark);
const RED = hex(C.red);
const TEXT: RGB = [51, 65, 85];
const MUTED: RGB = [100, 116, 139];
const LIGHT: RGB = [241, 245, 249];

// Las fuentes estándar de jsPDF no tienen algunos símbolos Unicode
const t = (s: string | null | undefined): string =>
  String(s ?? "")
    .replace(/→/g, "->")
    .replace(/≈/g, "~")
    .replace(/[■▪]/g, "-")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=");

const FOOTER = "GESENER  |  Strauss 388 Of 401 San Borja, Lima - Perú  |  +51 919 445 232  |  ventas@gesener.pe  |  gesener.pe";

interface LoadedImg {
  dataUrl: string;
  width: number;
  height: number;
}

const loadImage = async (url: string): Promise<LoadedImg | null> => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const size = await new Promise<{ w: number; h: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = reject;
      img.src = dataUrl;
    });
    return { dataUrl, width: size.w, height: size.h };
  } catch {
    return null;
  }
};

export interface TariffPdfOptions {
  logoUrl?: string;
  notes?: string | null;
  fileName?: string;
}

export async function generateTariffPDF(a: TariffAnalysisResult, opts: TariffPdfOptions = {}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 18; // margen lateral
  const CW = W - M * 2; // ancho útil
  const TOP = 30; // inicio del contenido bajo el encabezado
  const BOTTOM = H - 22; // límite inferior antes del pie
  const logo = await loadImage(opts.logoUrl || "/logo_gesener.png");

  const s = a.simulacion;
  const c = a.cliente;
  const tarifa = c.tarifa || "Actual";
  const migrar = a.recomendacion === "migrar_bt5b";
  const muestraSimulacion = !/^BT5/.test(c.tarifa || "");
  const limite = a.demanda.limiteBT5BKw;

  let y = TOP;

  const headerDrawn = new Set<number>();
  const drawHeader = () => {
    const pageNo = doc.getCurrentPageInfo().pageNumber;
    if (headerDrawn.has(pageNo)) return;
    headerDrawn.add(pageNo);
    if (logo) {
      const maxW = 40;
      const maxH = 11;
      const k = Math.min(maxW / logo.width, maxH / logo.height);
      doc.addImage(logo.dataUrl, "PNG", M, 9, logo.width * k, logo.height * k);
    } else {
      doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(...NAVY);
      doc.text("GESENER", M, 17);
    }
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...MUTED);
    doc.text("Eficiencia Energética Eléctrica", W - M, 15, { align: "right" });
    doc.setDrawColor(226, 232, 240).setLineWidth(0.3);
    doc.line(M, 23, W - M, 23);
  };

  const newPage = () => {
    doc.addPage();
    drawHeader();
    y = TOP;
  };

  const ensure = (h: number) => {
    if (y + h > BOTTOM) newPage();
  };

  const paragraph = (text: string, opt: { size?: number; bold?: boolean; color?: RGB; gap?: number; indent?: number } = {}) => {
    const size = opt.size ?? 9.5;
    const indent = opt.indent ?? 0;
    doc.setFont("helvetica", opt.bold ? "bold" : "normal").setFontSize(size).setTextColor(...(opt.color ?? TEXT));
    const lines = doc.splitTextToSize(t(text), CW - indent) as string[];
    const lh = size * 0.42;
    for (const line of lines) {
      ensure(lh);
      doc.text(line, M + indent, y + lh * 0.8);
      y += lh;
    }
    y += opt.gap ?? 2.5;
  };

  const sectionTitle = (text: string) => {
    // Evita dejar el título solo al pie de la página
    ensure(45);
    y += 2;
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...NAVY);
    doc.text(t(text), M, y + 5);
    y += 8;
    doc.setDrawColor(226, 232, 240).line(M, y, W - M, y);
    y += 4;
  };

  const subTitle = (text: string) => {
    ensure(12);
    doc.setFont("helvetica", "bold").setFontSize(10.5).setTextColor(...TEAL);
    const lines = doc.splitTextToSize(t(text), CW) as string[];
    lines.forEach((l) => {
      doc.text(l, M, y + 4);
      y += 4.8;
    });
    y += 2;
  };

  const caption = (text: string) => {
    doc.setFont("helvetica", "italic").setFontSize(8).setTextColor(...MUTED);
    doc.text(t(text), W / 2, y + 3, { align: "center" });
    y += 7;
  };

  const tableTitle = (text: string) => {
    // Título + encabezado + al menos dos filas en la misma página
    ensure(32);
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...TEAL);
    doc.text(t(text), M, y + 3);
    y += 5;
  };

  // Caja con borde izquierdo de color
  const callout = (title: string, lines: string[], color: RGB = NAVY, bg: RGB = LIGHT) => {
    doc.setFontSize(9.5);
    const bodies = lines.map((l) => doc.splitTextToSize(t(l), CW - 10) as string[]);
    const h = 9 + bodies.reduce((acc, b) => acc + b.length * 4.1, 0) + 3;
    ensure(h);
    doc.setFillColor(...bg).rect(M, y, CW, h, "F");
    doc.setFillColor(...color).rect(M, y, 1.4, h, "F");
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...color);
    doc.text(t(title).toUpperCase(), M + 5, y + 6);
    let yy = y + 11;
    doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(...TEXT);
    for (const b of bodies) {
      for (const l of b) {
        doc.text(l, M + 5, yy);
        yy += 4.1;
      }
    }
    y += h + 4;
  };

  const table = (head: string[], body: (string | { content: string; styles?: object })[][], opt: {
    alignRight?: number[];
    boldRows?: number[];
    colWidths?: Record<number, number>;
    greenCol?: number;
  } = {}) => {
    const columnStyles: Record<number, object> = {};
    (opt.alignRight || []).forEach((i) => (columnStyles[i] = { ...(columnStyles[i] || {}), halign: "right" }));
    Object.entries(opt.colWidths || {}).forEach(([i, w]) => (columnStyles[+i] = { ...(columnStyles[+i] || {}), cellWidth: w }));
    autoTable(doc, {
      startY: y,
      head: [head.map(t)],
      body: body.map((r) => r.map((cell) => (typeof cell === "string" ? t(cell) : { ...cell, content: t(cell.content) }))),
      margin: { left: M, right: M, top: TOP, bottom: H - BOTTOM },
      styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.2, textColor: TEXT, lineColor: [226, 232, 240], lineWidth: 0.1 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      columnStyles,
      didParseCell: (data) => {
        if (data.section !== "body") return;
        if (opt.boldRows?.includes(data.row.index)) {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [226, 232, 240];
        }
        if (opt.greenCol != null && data.column.index === opt.greenCol && String(data.cell.raw).trim().startsWith("-S/")) {
          data.cell.styles.textColor = GREEN;
          data.cell.styles.fontStyle = "bold";
        }
      },
      willDrawPage: () => drawHeader(),
    });
    // @ts-expect-error lastAutoTable lo agrega jspdf-autotable
    y = (doc.lastAutoTable?.finalY ?? y) + 5;
  };

  // Gráfico de barras simple dibujado con primitivas
  const barChart = (cfg: {
    title: string;
    labels: string[];
    series: { name: string; values: number[]; colors: RGB[] | RGB }[];
    height?: number;
    lines?: { value: number; color: RGB; label: string; dash: number[] }[];
    fmt: (v: number) => string;
    yLabel?: string;
    left?: number; // para dibujar paneles lado a lado
    right?: number;
    noAdvance?: boolean;
  }) => {
    const h = cfg.height ?? 62;
    if (!cfg.noAdvance) ensure(h + 14);
    const left = cfg.left ?? M;
    const x0 = left + 12;
    const x1 = cfg.right ?? W - M - 2;
    const top = y + 8;
    const bottom = y + h;
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...NAVY);
    doc.text(t(cfg.title), left, y + 3);

    const all = cfg.series.flatMap((se) => se.values).concat((cfg.lines || []).map((l) => l.value));
    // Escala "redonda": pasos de 1, 2 o 5 × 10^k
    const rawStep = (Math.max(...all, 1) * 1.12) / 4;
    const mag = 10 ** Math.floor(Math.log10(rawStep));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= rawStep) || rawStep;
    const nTicks = Math.ceil((Math.max(...all, 1) * 1.12) / step);
    const maxV = step * nTicks;
    const yPos = (v: number) => bottom - (v / maxV) * (bottom - top);

    // Rejilla
    doc.setDrawColor(226, 232, 240).setLineWidth(0.2);
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...MUTED);
    for (let i = 0; i <= nTicks; i++) {
      const v = step * i;
      const yy = yPos(v);
      doc.line(x0, yy, x1, yy);
      doc.text(cfg.fmt(v), x0 - 1.5, yy + 1, { align: "right" });
    }

    const n = cfg.labels.length;
    const groupW = (x1 - x0) / n;
    const nS = cfg.series.length;
    const barW = Math.min(14, (groupW * 0.7) / nS);
    cfg.labels.forEach((lab, i) => {
      const gx = x0 + groupW * i + (groupW - barW * nS) / 2;
      cfg.series.forEach((se, si) => {
        const v = se.values[i];
        const col = Array.isArray(se.colors[0]) ? (se.colors as RGB[])[i] : (se.colors as RGB);
        const bx = gx + barW * si;
        doc.setFillColor(...col).rect(bx, yPos(v), barW - 0.6, bottom - yPos(v), "F");
        doc.setFontSize(6.5).setTextColor(...TEXT);
        doc.text(cfg.fmt(v), bx + (barW - 0.6) / 2, yPos(v) - 1, { align: "center" });
      });
      doc.setFontSize(7).setTextColor(...MUTED);
      doc.text(t(lab), x0 + groupW * i + groupW / 2, bottom + 4, { align: "center" });
    });

    // Líneas de referencia
    let legendY = top + 1;
    for (const l of cfg.lines || []) {
      const yy = yPos(l.value);
      doc.setDrawColor(...l.color).setLineWidth(0.5);
      doc.setLineDashPattern(l.dash, 0);
      doc.line(x0, yy, x1, yy);
      doc.line(x0 + 3, legendY, x0 + 9, legendY);
      doc.setLineDashPattern([], 0);
      doc.setFontSize(7).setTextColor(...TEXT);
      doc.text(t(l.label), x0 + 10.5, legendY + 1);
      legendY += 4;
    }
    // Leyenda de series
    if (nS > 1) {
      let lx = x1 - 2;
      [...cfg.series].reverse().forEach((se) => {
        const w = doc.getTextWidth(t(se.name)) + 6;
        lx -= w;
        doc.setFillColor(...(se.colors as RGB)).rect(lx, top - 3, 3, 3, "F");
        doc.setFontSize(7).setTextColor(...TEXT);
        doc.text(t(se.name), lx + 4, top - 0.6);
        lx -= 3;
      });
    }
    doc.setDrawColor(148, 163, 184).setLineWidth(0.3).line(x0, bottom, x1, bottom);
    if (cfg.yLabel) {
      doc.setFontSize(7).setTextColor(...MUTED);
      doc.text(t(cfg.yLabel), left + 1, (top + bottom) / 2, { angle: 90, align: "center" });
    }
    if (!cfg.noAdvance) y = bottom + 7;
  };

  // Barra horizontal 100 % para la estructura del recibo (Figura 1)
  const stackedBar = () => {
    const h = 9;
    ensure(h + 26);
    let x = M;
    const total = a.estructura.reduce((acc, e) => acc + e.importe, 0) || 1;
    const colores = coloresEstructura(a.estructura.map((e) => e.grupo));
    a.estructura.forEach((e, i) => {
      const w = (e.importe / total) * CW;
      doc.setFillColor(...hex(colores[i])).rect(x, y, w, h, "F");
      if (w > 12) {
        doc.setFont("helvetica", "bold").setFontSize(7).setTextColor(255, 255, 255);
        doc.text(fmtPct(e.porcentaje), x + w / 2, y + h / 2 + 1.2, { align: "center" });
      }
      x += w;
    });
    y += h + 4;
    // Leyenda
    doc.setFont("helvetica", "normal").setFontSize(7.5);
    let lx = M;
    a.estructura.forEach((e, i) => {
      const label = t(`${e.concepto} (${fmtPct(e.porcentaje)})`);
      const w = doc.getTextWidth(label) + 7;
      if (lx + w > W - M) {
        lx = M;
        y += 4.5;
      }
      doc.setFillColor(...hex(colores[i])).rect(lx, y - 2.5, 3, 3, "F");
      doc.setTextColor(...TEXT).text(label, lx + 4, y);
      lx += w;
    });
    y += 5;
  };

  // ───────────── Página 1 ─────────────
  drawHeader();

  // Bloque título
  const titleLines = doc.setFont("helvetica", "bold").setFontSize(17).splitTextToSize(
    "Reporte Ejecutivo de Optimización Tarifaria y Ahorro Energético",
    CW - 12
  ) as string[];
  const subLines = [
    `Evaluación Técnico-Económica del Suministro N° ${c.suministro || "—"} (${c.distribuidora || "—"})`,
    ...(migrar ? [`Estrategia de Migración Tarifaria ${tarifa} -> BT5B y Optimización de Potencia`] : []),
  ];
  const boxH = 14 + titleLines.length * 7.5 + subLines.length * 5 + 4;
  doc.setFillColor(...NAVY).rect(M, y, CW, boxH, "F");
  doc.setFont("helvetica", "bold").setFontSize(7.5).setTextColor(147, 197, 253);
  doc.text("PROPUESTA DE CONSULTORÍA EN EFICIENCIA ENERGÉTICA Y REGULACIÓN TARIFARIA", M + 6, y + 8);
  doc.setFontSize(17).setTextColor(255, 255, 255);
  titleLines.forEach((l, i) => doc.text(l, M + 6, y + 17 + i * 7.5));
  doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(226, 232, 240);
  subLines.forEach((l, i) => doc.text(t(l), M + 6, y + 17 + titleLines.length * 7.5 + 2 + i * 5));
  y += boxH + 6;

  // KPIs
  const kpis: { label: string; value: string; hint: string; color: RGB }[] = migrar
    ? [
        { label: "AHORRO MENSUAL PROYECTADO", value: fmtSoles(s.ahorroMensual), hint: "Por ciclo de facturación", color: GREEN },
        { label: "AHORRO ANUAL PROYECTADO", value: fmtSoles(s.ahorroAnual), hint: "En los primeros 12 meses", color: GREEN },
        { label: "REDUCCIÓN EN FACTURA", value: `-${fmtPct(s.reduccion)}`, hint: `Costo medio: S/ ${fmtNum(s.costoMedioActual)} -> S/ ${fmtNum(s.costoMedioPropuesta)}/kWh`, color: NAVY },
      ]
    : [
        { label: "FACTURACIÓN DEL MES", value: fmtSoles(a.kpis.totalMes), hint: a.periodo.texto, color: NAVY },
        { label: "COSTO MEDIO", value: `S/ ${fmtNum(a.kpis.costoMedio)}/kWh`, hint: `${fmtNum(a.kpis.kwhTotal)} kWh`, color: NAVY },
        { label: "FACTOR DE CARGA", value: fmtPct(a.kpis.factorCarga), hint: `Demanda máx. ${fmtKw(a.kpis.maxKwMes)}`, color: NAVY },
      ];
  const kw3 = (CW - 4) / 3;
  kpis.forEach((k, i) => {
    const x = M + i * (kw3 + 2);
    doc.setFillColor(...LIGHT).rect(x, y, kw3, 24, "F");
    doc.setFillColor(...k.color).rect(x, y, kw3, 1.2, "F");
    doc.setFont("helvetica", "bold").setFontSize(7).setTextColor(...MUTED);
    doc.text(k.label, x + kw3 / 2, y + 7, { align: "center" });
    doc.setFontSize(15).setTextColor(...k.color);
    doc.text(t(k.value), x + kw3 / 2, y + 15, { align: "center" });
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...MUTED);
    doc.text(t(k.hint), x + kw3 / 2, y + 20.5, { align: "center" });
  });
  y += 30;

  callout("Resumen para la Gerencia General", [a.resumen]);

  table(
    ["Dato", "Detalle"],
    [
      ["Empresa Cliente:", `${c.razonSocial || "—"}${c.ruc ? ` (RUC: ${c.ruc})` : ""}`],
      ["Ubicación:", c.direccion || "—"],
      ["Suministro / Concesionaria:", `N° ${c.suministro || "—"} | ${c.distribuidora || "—"} (Tarifa actual: ${tarifa}${c.tension ? ` – ${c.tension}` : ""})`],
      ["Periodo Evaluado:", `${a.periodo.texto}${a.periodo.historialDesde ? ` (Historial analizado: ${a.periodo.historialDesde} – ${a.periodo.historialHasta})` : ""}`],
      ["Potencia Contratada:", c.potenciaContratadaKw ? fmtKw(c.potenciaContratadaKw) : "—"],
      ["Marco Regulatorio:", "Norma de Opciones Tarifarias Osinergmin (Res. N° 206-2013-OS/CD)"],
      ["Preparado por:", "GESENER – Consultoría en Ingeniería Eléctrica y Regulación Tarifaria"],
    ],
    { colWidths: { 0: 52 } }
  );

  if (a.advertencias.length) {
    callout("Notas de lectura del recibo", a.advertencias.map((w) => `• ${w}`), ORANGE_DARK, [255, 251, 235]);
  }

  // ───────────── 1. Diagnóstico ─────────────
  newPage();
  sectionTitle("1. Diagnóstico de la Situación Actual");
  paragraph(
    `El análisis técnico-comercial del recibo de ${a.periodo.texto} (${fmtSoles(a.kpis.totalMes)}) indica un costo medio efectivo de S/ ${fmtNum(a.kpis.costoMedio)} por cada kWh consumido (${fmtSoles(a.kpis.totalMes)} ÷ ${fmtNum(a.kpis.kwhTotal)} kWh).` +
      (a.kpis.factorCarga != null
        ? ` El factor de carga del mes es de ${fmtPct(a.kpis.factorCarga)}, con una demanda máxima de ${fmtKw(a.kpis.maxKwMes)}${a.demanda.maxHistorica && a.demanda.maxHistorica.maxKw !== a.kpis.maxKwMes ? ` (y hasta ${fmtKw(a.demanda.maxHistorica.maxKw)} en ${a.demanda.maxHistorica.mes})` : ""} para un consumo de ${fmtNum(a.kpis.kwhTotal)} kWh/mes.`
        : "")
  );

  tableTitle(`Tabla 1. Estructura del recibo de ${a.periodo.texto}`);
  table(
    ["Concepto Facturado", "Cantidad / Registro", "Importe (S/)", "% del Total"],
    [
      ...a.estructura.map((e) => [
        e.concepto,
        e.cantidad != null ? `${fmtNum(e.cantidad)} ${e.unidad}` : "—",
        fmtNum(e.importe),
        fmtPct(e.porcentaje, 2),
      ]),
      ["TOTAL FACTURADO DEL MES", "—", fmtNum(a.kpis.totalMes), "100.00%"],
    ],
    { alignRight: [1, 2, 3], boldRows: [a.estructura.length] }
  );

  stackedBar();
  caption(`Figura 1. Estructura del recibo eléctrico – ${a.periodo.texto}`);

  if (a.hallazgo) callout("Hallazgo crítico de auditoría", [a.hallazgo], ORANGE_DARK, [255, 251, 235]);

  // ───────────── 2. Alternativas ─────────────
  sectionTitle("2. Análisis de Cambio de Opción Tarifaria");
  paragraph(
    "De conformidad con la Norma de Opciones Tarifarias y Condiciones de Aplicación de las Tarifas a Usuario Final de Osinergmin (Res. N° 206-2013-OS/CD) y los pliegos tarifarios vigentes, se evaluaron las alternativas regulatorias disponibles:"
  );
  for (const alt of a.alternativas) {
    paragraph(`•  ${alt.titulo}: ${alt.detalle}`, { indent: 2, color: alt.estado === "recomendada" ? GREEN : TEXT });
  }

  if (muestraSimulacion) {
    subTitle(`2.1 Viabilidad Técnica y Simulación Numérica (Base: ${a.periodo.texto} – ${fmtNum(a.kpis.kwhTotal)} kWh)`);
    if (a.demanda.mesesConDato) {
      const sobre = a.demanda.mesesSobreLimite;
      paragraph(
        `El historial confirma que en ${a.demanda.mesesBajoLimite} de los ${a.demanda.mesesConDato} meses la demanda máxima se ubicó por debajo de ${limite} kW` +
          (sobre.length && a.demanda.maxHistorica
            ? `, y en los meses pico superó el umbral entre ${fmtNum(Math.min(...sobre.map((m) => m.exceso)))} y ${fmtNum(Math.max(...sobre.map((m) => m.exceso)))} kW (pico de ${fmtKw(a.demanda.maxHistorica.maxKw)} en ${a.demanda.maxHistorica.mes}).`
            : ".") +
          (a.estadoBT5B === "elegible_con_control"
            ? ` Con un ajuste operativo sencillo (escalonar el arranque de máquinas pesadas o instalar un relé de control de demanda), la operación se mantiene bajo los ${limite} kW.`
            : "")
      );
    }
    paragraph(
      `La siguiente simulación compara la facturación real frente al escenario optimizado en tarifa BT5B (precio unitario referencial de S/ ${fmtNum(s.precioKwh, 4)}/kWh, antes de IGV):`
    );

    const fig2H = 56;
    ensure(fig2H + 14);
    const mid = W / 2;
    const fmtK = (v: number) => (v >= 1000 ? `S/ ${(v / 1000).toFixed(1)}k` : `S/ ${v.toFixed(0)}`);
    barChart({
      title: "Facturación mensual",
      labels: [`Actual (${tarifa})`, "Propuesta (BT5B)"],
      series: [{ name: "Mensual", values: [s.totalActual, s.totalPropuesta], colors: [NAVY, GREEN] }],
      fmt: fmtK,
      height: fig2H,
      left: M,
      right: mid - 5,
      noAdvance: true,
    });
    barChart({
      title: "Facturación anual (12 meses)",
      labels: [`Actual (${tarifa})`, "Propuesta (BT5B)"],
      series: [{ name: "Anual", values: [s.facturacionAnualActual, s.facturacionAnualPropuesta], colors: [NAVY, GREEN] }],
      fmt: fmtK,
      height: fig2H,
      left: mid + 3,
      right: W - M - 2,
      noAdvance: true,
    });
    y += fig2H + 7;
    caption(`Figura 2. Comparativo de facturación mensual y anual ${tarifa} vs. BT5B`);

    tableTitle(`Tabla 2. Simulación de facturación ${tarifa} vs. BT5B`);
    table(
      ["Concepto de Facturación", `Actual (${tarifa})`, "Propuesta (BT5B)", "Variación (S/)"],
      s.filas.map((f) => [
        f.concepto,
        fmtSoles(f.actual),
        fmtSoles(f.propuesta),
        `${fmtVariacion(f.variacion)}${f.total && s.reduccion != null ? ` (${f.variacion < 0 ? "-" : "+"}${fmtPct(Math.abs(s.reduccion))})` : ""}`,
      ]),
      {
        alignRight: [1, 2, 3],
        boldRows: s.filas.map((f, i) => (f.total || f.destacado ? i : -1)).filter((i) => i >= 0),
        greenCol: 3,
      }
    );
  }

  // ───────────── 3. Potencia ─────────────
  sectionTitle("3. Optimización de Potencia Contratada");
  const pd = a.potenciaDistribucion;
  if (pd && pd.facturadoKw != null) {
    subTitle(`3.1 ¿Por qué se facturaron ${fmtKw(pd.facturadoKw)} en Distribución si en ${a.periodo.texto} solo se registraron ${fmtKw(pd.demandaMesKw)}?`);
    paragraph(
      `De acuerdo con la normativa de Osinergmin para la tarifa ${tarifa}, el cargo por Potencia de Redes de Distribución no se calcula sobre la demanda del mes en curso, sino sobre el promedio aritmético de las dos (2) demandas máximas más altas registradas durante los últimos seis (6) meses (incluyendo el mes facturado). Historial: ${pd.ultimosSeisMeses.map((m) => `${m.mes}: ${fmtKw(m.maxKw)}`).join(", ")}.`
    );
    callout(
      `Cálculo regulatorio de potencia de distribución (${a.periodo.texto})`,
      [
        `Potencia Distribución Facturada = (Demanda Máx. ${pd.picos[0].mes} + Demanda Máx. ${pd.picos[1].mes}) ÷ 2`,
        `Potencia Distribución Facturada = (${fmtKw(pd.picos[0].maxKw)} + ${fmtKw(pd.picos[1].maxKw)}) ÷ 2 = ${fmtNum(pd.calculadoExacto, 3)} kW ~ ${fmtKw(pd.calculadoKw)}`,
        ...(pd.coincide === false ? [`El recibo factura ${fmtKw(pd.facturadoKw)}; conviene verificar el cálculo con la distribuidora.`] : []),
        "Impacto económico: un solo pico aislado continúa encareciendo la factura hasta cinco meses después.",
      ],
      TEAL,
      [236, 254, 255]
    );
  }

  const demanda = a.historial.filter((h) => h.maxKw != null);
  if (demanda.length) {
    const picos = new Set(pd?.picos.map((p) => p.mes) || []);
    barChart({
      title: `Historial de Demanda Máxima (${demanda.length} meses) vs. Límite BT5B${c.potenciaContratadaKw ? ` (Potencia Contratada Actual: ${c.potenciaContratadaKw} kW)` : ""}`,
      labels: demanda.map((h) => h.mes),
      series: [
        {
          name: "Demanda máxima",
          values: demanda.map((h) => h.maxKw as number),
          colors: demanda.map((h) => ((h.maxKw as number) > limite ? (picos.has(h.mes) ? ORANGE_DARK : ORANGE) : TEAL)),
        },
      ],
      lines: [
        { value: limite, color: RED, label: `Límite Máximo Tarifa BT5B (${fmtKw(limite)})`, dash: [2, 1.5] },
        ...(pd?.facturadoKw != null
          ? [{ value: pd.facturadoKw, color: NAVY, label: `Potencia Distribución Facturada ${a.periodo.mesFacturado} (${fmtKw(pd.facturadoKw)})`, dash: [0.6, 1] }]
          : []),
      ],
      fmt: (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2)),
      height: 70,
      yLabel: "Demanda Máxima (kW)",
    });
    caption(`Figura 3. Historial de demanda máxima (${demanda.length} meses) vs. límite BT5B`);
  }

  const pc = a.potenciaContratada;
  if (pc.escenarios.length || pc.actualKw) {
    subTitle("3.2 Impacto Técnico y Administrativo de Ajustar la Potencia Contratada");
    if (pc.actualKw && pc.maxHistoricaKw) {
      paragraph(
        `La potencia contratada actual de ${fmtKw(pc.actualKw)} ${(pc.sobredimension ?? 0) > 0 ? `representa una sobredimensión del ${fmtPct(pc.sobredimension, 0)}` : "está alineada"} frente a la demanda máxima histórica anual (${fmtKw(pc.maxHistoricaKw)}).`
      );
    }
    for (const e of pc.escenarios) paragraph(`•  ${e.titulo}: ${e.detalle}`, { indent: 2 });
  }

  // ───────────── 4. Reactiva ─────────────
  sectionTitle("4. Corrección del Factor de Potencia (Energía Reactiva)");
  const r = a.reactiva;
  if (r.inductivaKvarh != null) {
    paragraph(
      `En ${a.periodo.texto} se registraron ${fmtNum(r.inductivaKvarh)} kVARh de energía reactiva inductiva. La regulación exime de pago hasta el ${fmtPct(r.porcentajeLibre, 0)} de la energía activa total consumida (${fmtNum(a.kpis.kwhTotal)} kWh × ${fmtPct(r.porcentajeLibre, 0)} = ${fmtNum(r.libreKvarh)} kVARh)` +
        (r.importe > 0
          ? `, motivo por el cual se facturó el exceso de ${fmtNum(r.excesoKvarh)} kVARh${r.precioKvarh ? ` a S/ ${fmtNum(r.precioKvarh, 4)}/kVARh` : ""} (${fmtSoles(r.importe)} + IGV = ${fmtSoles(r.importeConIgv)}/mes).`
          : "; este mes no hubo cargo por exceso.")
    );
  } else {
    paragraph("No se registró cargo por energía reactiva en el recibo.");
  }
  if (migrar) {
    paragraph("•  Si la empresa migra a BT5B: el recargo desaparece automáticamente sin necesidad de inversión, dado que la tarifa BT5B no factura energía reactiva.", { indent: 2 });
  }
  if (muestraSimulacion && (r.capacitivaKvarh || r.importe > 0)) {
    paragraph(
      `•  Si la empresa permanece en ${tarifa}: ` +
        (r.capacitivaKvarh
          ? `se observa además un registro de ${fmtNum(r.capacitivaKvarh)} kVARh de energía reactiva capacitiva, síntoma típico de condensadores fijos que permanecen energizados cuando los motores operan en vacío. Se recomienda instalar un controlador automático de factor de potencia (banco automático escalonado) y establecer el apagado de motores en vacío.`
          : "se recomienda instalar un banco de condensadores automático para eliminar la penalidad."),
      { indent: 2 }
    );
  }

  // ───────────── 5. Resumen ─────────────
  sectionTitle("5. Resumen Ejecutivo de Ahorro y Hoja de Ruta");
  if (migrar) {
    tableTitle("Tabla 3. Cuadro comparativo de impacto económico");
    table(
      ["Indicador Económico", `Situación Actual (${tarifa})`, "Propuesta (BT5B)", "Ahorro Proyectado"],
      [
        ["Facturación Mensual Estimada", fmtSoles(s.totalActual), fmtSoles(s.totalPropuesta), `${fmtSoles(s.ahorroMensual)} / mes`],
        ["Facturación Anual (12 meses)", fmtSoles(s.facturacionAnualActual), fmtSoles(s.facturacionAnualPropuesta), `${fmtSoles(s.ahorroAnual)} / año`],
        ["Costo Medio por kWh", `S/ ${fmtNum(s.costoMedioActual)} / kWh`, `S/ ${fmtNum(s.costoMedioPropuesta)} / kWh`, `-${fmtPct(s.reduccion)} en costo unitario`],
        ["Inversión Requerida (CAPEX)", "—", "Mínima (Gestión / Relé)", "Retorno inmediato (< 1 mes)"],
      ],
      { alignRight: [1, 2, 3] }
    );

    tableTitle(`Tabla 4. Hoja de ruta y plazos para la solicitud ante ${c.distribuidora || "la distribuidora"}`);
    table(
      ["Etapa y Plazo", "Actividad Clave", "Entregable / Resultado"],
      a.hojaDeRuta.map((h) => [h.etapa, h.actividad, h.entregable]),
      { colWidths: { 0: 42, 2: 48 } }
    );

    callout(
      "Próximo paso recomendado",
      [
        `Quedamos a disposición de la Gerencia General para iniciar de inmediato la verificación rápida en tablero y preparar el expediente técnico-administrativo ante ${c.distribuidora || "la distribuidora"}, asegurando una transición ordenada hacia la tarifa BT5B desde el próximo ciclo de facturación.`,
      ],
      GREEN,
      [236, 253, 245]
    );
  } else {
    paragraph(a.resumen);
  }

  if (opts.notes) callout("Observaciones del solicitante", [opts.notes], TEAL, [236, 254, 255]);

  paragraph(
    `Nota: la simulación BT5B usa un precio referencial de S/ ${fmtNum(s.precioKwh, 4)}/kWh (antes de IGV) y la proyección anual repite el mes evaluado 12 veces. Confirmar con el pliego tarifario vigente de la distribuidora.`,
    { size: 7.5, color: MUTED }
  );

  // Pie de página en todas las hojas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240).setLineWidth(0.3).line(M, H - 15, W - M, H - 15);
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...MUTED);
    doc.text(t(FOOTER), W / 2, H - 10.5, { align: "center" });
    doc.text(`Página ${i} de ${total}`, W / 2, H - 6.5, { align: "center" });
  }

  const safe = (c.razonSocial || "Empresa").replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "_");
  doc.save(opts.fileName || `Reporte_Optimizacion_Tarifaria_${safe}_${a.periodo.mesFacturado}.pdf`);
}