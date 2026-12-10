import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface SpatReportData {
  certificateCode: string;
  revision: string;
  measurementDate: string;
  issueDate: string;
  validityDate: string;
  globalResult: string;
  fileName?: string;
  logoUrl?: string;
  chartImages?: { resistance?: string; leakage?: string; rod?: string; ph?: string };

  // KPIs
  resistanceValue: number;
  resistanceLimit: number;
  leakageCurrent: number;
  leakageLimit: number;
  rodDiameter: number;
  rodNominal: number;
  healthIndex: number;
  healthStatus: string;

  executiveSummary?: string;

  // Datos del cliente y sistema
  clientData: {
    businessName: string;
    ruc: string;
    facility: string;
    address: string;
    coordinates: string;
    spatId: string;
    systemFunction: string;
    configuration: string;
    electrode: string;
    conductor: string;
    connectionType: string;
    registerBox: string;
    installationDate: string;
    totalSpats: string;
  };

  // Tendencia quinquenal (5 años)
  historicalYears?: string[];
  resistanceHistory?: number[];
  leakageHistory?: number[];
  rodHistory?: number[];
  phHistory?: number[];

  // Fotos comparativas
  photosBefore?: { label: string; url: string }[];
  photosAfter?: { label: string; url: string }[];

  diagnosisParagraphs?: string[];

  // Firmas
  signers?: {
    measurement: { name: string; role: string; date: string };
    review: { name: string; role: string; date: string };
    approval: { name: string; role: string; date: string };
  };
}

// Paleta de colores exacta de GESENER
const PRIMARY_BLUE: [number, number, number] = [11, 75, 140];
const ACCENT_BLUE: [number, number, number] = [7, 151, 213];
const TEXT_DARK: [number, number, number] = [30, 41, 59];
const TEXT_MUTED: [number, number, number] = [100, 116, 139];
const BORDER_COLOR: [number, number, number] = [226, 232, 240];
const ROW_ALT: [number, number, number] = [248, 250, 252];
const COLOR_GREEN: [number, number, number] = [22, 163, 74];
const COLOR_AMBER: [number, number, number] = [217, 119, 6];
const COLOR_RED: [number, number, number] = [220, 38, 38];

/**
 * Sanitiza símbolos que Helvetica (WinAnsi) no renderiza bien en jsPDF
 */
function sanitizePdfText(text: string): string {
  return text
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u03A9/g, "Ohm");
}

function buildSafePdfFileName(rawName: string): string {
  const cleaned = rawName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita tildes (ej. ó -> o)
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_") // reemplaza espacios y símbolos por "_"
    .replace(/_+/g, "_") // evita "__" dobles
    .replace(/^_|_$/g, "");

  const base = cleaned || "SPAT_Reporte_Voltguard";
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

interface LoadedPhoto {
  dataUrl: string;
  format: "PNG" | "JPEG" | "WEBP";
  width: number;
  height: number;
}

async function loadPhoto(url: string): Promise<LoadedPhoto | null> {
  if (!url || !url.trim()) return null;

  try {
    const cleanUrl = url.trim();
    let dataUrl = cleanUrl;
    let format: "PNG" | "JPEG" | "WEBP" = "JPEG";

    if (cleanUrl.startsWith("data:image/")) {
      if (cleanUrl.startsWith("data:image/png")) format = "PNG";
      else if (cleanUrl.startsWith("data:image/webp")) format = "WEBP";
    } else {
      const res = await fetch(cleanUrl);
      if (!res.ok) return null;
      const blob = await res.blob();
      if (blob.type.includes("png")) format = "PNG";
      else if (blob.type.includes("webp")) format = "WEBP";
      else format = "JPEG";

      dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });

    return {
      dataUrl,
      format,
      width: img.naturalWidth || 4,
      height: img.naturalHeight || 3,
    };
  } catch {
    return null;
  }
}

export const generateSpatPDF = async (data: SpatReportData) => {
  const doc = new jsPDF({
    format: "a4",
    unit: "mm",
  });

  const pageWidth = 210;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;

  const defaultBefore = [
    { label: "F-01 · Caja de registro / entorno", url: "" },
    { label: "F-02 · Medición de electrodo", url: "" },
    { label: "F-03 · Corriente de fuga", url: "" },
  ];
  const defaultAfter = [
    { label: "F-04 · Caja de registro / entorno", url: "" },
    { label: "F-05 · Medición de electrodo", url: "" },
    { label: "F-06 · Corriente de fuga", url: "" },
  ];

  const beforePhotos = data.photosBefore?.length ? data.photosBefore : defaultBefore;
  const afterPhotos = data.photosAfter?.length ? data.photosAfter : defaultAfter;

  const [loadedBefore, loadedAfter, loadedLogo] = await Promise.all([
    Promise.all(beforePhotos.map((p) => loadPhoto(p.url))),
    Promise.all(afterPhotos.map((p) => loadPhoto(p.url))),
    data.logoUrl ? loadPhoto(data.logoUrl) : Promise.resolve(null),
  ]);

  // Encabezado institucional de página (Logo GESENER corregido y alineado)
  const drawPageHeader = (showTitleBar = false) => {
    if (loadedLogo) {
      const maxLogoW = 34;
      const maxLogoH = 9.5;
      const scale = Math.min(maxLogoW / loadedLogo.width, maxLogoH / loadedLogo.height);
      const drawW = loadedLogo.width * scale;
      const drawH = loadedLogo.height * scale;
      const drawY = 12 - drawH / 2;

      doc.addImage(loadedLogo.dataUrl, loadedLogo.format, marginX, drawY, drawW, drawH);
    } else {
      const logoCenterX = marginX + 4.8;
      const logoCenterY = 12;

      doc.setFillColor(...PRIMARY_BLUE);
      doc.circle(logoCenterX, logoCenterY, 4.6, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("G", logoCenterX, logoCenterY + 1.3, { align: "center" });

      const brandTextX = marginX + 11;
      doc.setTextColor(...PRIMARY_BLUE);
      doc.setFontSize(14.5);
      doc.setFont("helvetica", "bold");
      doc.text("ESENER", brandTextX, 12.6);

      doc.setTextColor(...ACCENT_BLUE);
      doc.setFontSize(5.8);
      doc.setFont("helvetica", "bold");
      doc.text("SMART ENERGY", brandTextX, 15.8);
    }

    // Metadatos derecha y barra de título
    doc.setTextColor(...TEXT_DARK);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.text(
      sanitizePdfText(`${data.certificateCode} · Rev. ${data.revision}`),
      pageWidth - marginX,
      11,
      { align: "right" }
    );
    doc.setTextColor(...TEXT_MUTED);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(
      sanitizePdfText("Certificado de medición y mantenimiento de SPAT"),
      pageWidth - marginX,
      15,
      { align: "right" }
    );

    if (showTitleBar) {
      doc.setFillColor(...PRIMARY_BLUE);
      doc.rect(marginX, 20, contentWidth, 11, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text(
        "CERTIFICADO PROTOCOLO DE MEDICIÓN Y MANTENIMIENTO",
        pageWidth / 2,
        24.5,
        { align: "center" }
      );
      doc.setFontSize(8);
      doc.text(
        sanitizePdfText(`SISTEMA DE PUESTA A TIERRA · SPAT ${data.clientData.spatId.split(" ")[0]}`),
        pageWidth / 2,
        29,
        { align: "center" }
      );
    }
  };

  const drawFooter = () => {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setDrawColor(...BORDER_COLOR);
      doc.line(marginX, 285, pageWidth - marginX, 285);

      doc.setTextColor(...TEXT_MUTED);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text(
        sanitizePdfText("GESENER SMART ENERGY S.A.C. · Protocolo validado según CNE y NTP 370.052"),
        marginX,
        290
      );
      doc.text(`Página ${i} de ${pages}`, pageWidth - marginX, 290, { align: "right" });
    }
  };

  const drawSectionHeader = (title: string, y: number): number => {
    doc.setFillColor(...PRIMARY_BLUE);
    doc.rect(marginX, y, contentWidth, 6.5, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(sanitizePdfText(title.toUpperCase()), marginX + 3, y + 4.5);

    return y + 9.5;
  };

  // ══════════════════════════════════════════════════════════════════
  // PÁGINA 1: DATOS GENERALES Y KPIS
  // ══════════════════════════════════════════════════════════════════
  drawPageHeader(true);
  let currentY = 34;

  autoTable(doc, {
    startY: currentY,
    margin: { left: marginX, right: marginX },
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 7.5,
      cellPadding: 1.8,
      lineColor: BORDER_COLOR,
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: "normal", textColor: TEXT_MUTED, fillColor: ROW_ALT },
      1: { cellWidth: contentWidth - 50, fontStyle: "bold", textColor: TEXT_DARK },
    },
    body: [
      ["Código de documento", sanitizePdfText(data.certificateCode)],
      ["Revisión", sanitizePdfText(`Rev. ${data.revision}`)],
      ["Fecha de medición", sanitizePdfText(data.measurementDate)],
      ["Fecha de emisión", sanitizePdfText(data.issueDate)],
      ["Vigencia del certificado", sanitizePdfText(`${data.validityDate} (12 meses)`)],
      ["Resultado global", sanitizePdfText(data.globalResult)],
    ],
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  const kpiWidth = (contentWidth - 6) / 4;
  const kpis = [
    {
      title: "Resistencia PAT",
      value: sanitizePdfText(`${data.resistanceValue.toFixed(2)} Ohm`),
      sub: sanitizePdfText(`Criterio <= ${data.resistanceLimit.toFixed(2)} Ohm`),
      color: data.resistanceValue <= data.resistanceLimit ? COLOR_GREEN : COLOR_RED,
    },
    {
      title: "Corriente de fuga",
      value: `${data.leakageCurrent.toFixed(2)} mA`,
      sub: sanitizePdfText(`Criterio <= ${data.leakageLimit.toFixed(2)} mA`),
      color: data.leakageCurrent <= data.leakageLimit ? COLOR_GREEN : COLOR_RED,
    },
    {
      title: "Diámetro varilla",
      value: `${data.rodDiameter.toFixed(2)} mm`,
      sub: `Nominal ${data.rodNominal.toFixed(2)} mm`,
      color: COLOR_AMBER,
    },
    {
      title: "Índice de salud SPAT",
      value: `${data.healthIndex} / 100`,
      sub: sanitizePdfText(`Clasificación: ${data.healthStatus.toLowerCase()}`),
      color: data.healthIndex >= 80 ? COLOR_GREEN : COLOR_AMBER,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = marginX + idx * (kpiWidth + 2);
    doc.setFillColor(...ROW_ALT);
    doc.roundedRect(x, currentY, kpiWidth, 20, 2, 2, "F");

    doc.setDrawColor(...BORDER_COLOR);
    doc.roundedRect(x, currentY, kpiWidth, 20, 2, 2, "S");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(sanitizePdfText(kpi.title), x + 3, currentY + 5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(...TEXT_DARK);
    doc.text(kpi.value, x + 3, currentY + 12);

    doc.setFontSize(6);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...kpi.color);
    doc.text(kpi.sub, x + 3, currentY + 17);
  });

  currentY += 24;

  const summaryText = sanitizePdfText(
    data.executiveSummary ||
      "Resumen ejecutivo: Todos los valores medidos son conformes con los criterios de aceptación adoptados. El análisis de tendencia quinquenal activa alerta temprana por velocidad de corrosión del electrodo y acidificación sostenida del terreno."
  );

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(summaryText, marginX, currentY, { maxWidth: contentWidth });

  currentY += 10;

  currentY = drawSectionHeader("1. DATOS GENERALES DEL CLIENTE Y DEL SISTEMA", currentY);

  autoTable(doc, {
    startY: currentY,
    margin: { left: marginX, right: marginX },
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 7.2,
      cellPadding: 2,
      lineColor: BORDER_COLOR,
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 55, fontStyle: "normal", textColor: TEXT_MUTED, fillColor: ROW_ALT },
      1: { cellWidth: contentWidth - 55, fontStyle: "normal", textColor: TEXT_DARK },
    },
    body: [
      ["Razón social", sanitizePdfText(data.clientData.businessName)],
      ["RUC", sanitizePdfText(data.clientData.ruc)],
      ["Sede / instalación", sanitizePdfText(data.clientData.facility)],
      ["Dirección", sanitizePdfText(data.clientData.address)],
      ["Coordenadas (WGS-84)", sanitizePdfText(data.clientData.coordinates)],
      ["Identificación del SPAT", sanitizePdfText(data.clientData.spatId)],
      ["Función del sistema", sanitizePdfText(data.clientData.systemFunction)],
      ["Configuración", sanitizePdfText(data.clientData.configuration)],
      ["Electrodo", sanitizePdfText(data.clientData.electrode)],
      ["Conductor de conexión", sanitizePdfText(data.clientData.conductor)],
      ["Tipo de conexión", sanitizePdfText(data.clientData.connectionType)],
      ["Caja de registro", sanitizePdfText(data.clientData.registerBox)],
      ["Fecha de instalación", sanitizePdfText(data.clientData.installationDate)],
      ["N.° de SPAT en la instalación", sanitizePdfText(data.clientData.totalSpats)],
    ],
  });

  // ══════════════════════════════════════════════════════════════════
  // PÁGINA 2: GRÁFICOS DE TENDENCIA QUINQUENAL
  // ══════════════════════════════════════════════════════════════════
  doc.addPage();
  drawPageHeader(false);
  currentY = 24;

  currentY = drawSectionHeader("2. TENDENCIA HISTÓRICA QUINQUENAL Y ALERTA TEMPRANA", currentY);

  const years = data.historicalYears || ["2022", "2023", "2024", "2025", "2026"];
  const resData = data.resistanceHistory || [2.12, 2.38, 2.58, 2.71, 2.98];
  const leakData = data.leakageHistory || [0.8, 0.9, 1.1, 1.2, 1.4];
  const rodData = data.rodHistory || [15.8, 15.6, 15.3, 15.0, 14.6];
  const phData = data.phHistory || [7.4, 7.1, 6.8, 6.5, 6.1];

  const drawMiniChart = async (
    title: string,
    badgeText: string,
    badgeColor: [number, number, number],
    subtext: string,
    vals: number[],
    minY: number,
    maxY: number,
    critLimit: number | null,
    critLabel: string,
    x: number,
    y: number,
    w: number,
    h: number,
    chartImage?: string
  ) => {
    const cleanTitle = sanitizePdfText(title);
    const cleanBadge = sanitizePdfText(badgeText);
    const cleanSub = sanitizePdfText(subtext);
    const cleanCritLabel = sanitizePdfText(critLabel);

    // Badge a la derecha (ancho calculado para no invadir el título)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(5.5);
    const badgeW = Math.max(17, doc.getTextWidth(cleanBadge) + 5);
    const badgeX = x + w - badgeW;

    doc.setFillColor(...badgeColor);
    doc.roundedRect(badgeX, y, badgeW, 5, 1, 1, "F");
    doc.setTextColor(255, 255, 255);
    doc.text(cleanBadge, badgeX + badgeW / 2, y + 3.5, { align: "center" });

    // Título limitado al espacio libre antes del badge
    const maxTitleWidth = badgeX - x - 2.5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...TEXT_DARK);
    doc.text(cleanTitle, x, y + 3.8, { maxWidth: maxTitleWidth });

    // Subtítulo
    doc.setTextColor(...TEXT_MUTED);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.8);
    doc.text(cleanSub, x, y + 8, { maxWidth: w });

    const plotAreaX = x;
    const plotAreaY = y + 10.5;
    const plotAreaW = w;
    const plotAreaH = h - 11.5;

    // Si viene la imagen capturada desde Recharts, dibujarla manteniendo proporción
    const loadedChart = chartImage ? await loadPhoto(chartImage) : null;
    if (loadedChart) {
      const scale = Math.min(plotAreaW / loadedChart.width, plotAreaH / loadedChart.height);
      const drawW = loadedChart.width * scale;
      const drawH = loadedChart.height * scale;
      const drawX = plotAreaX + (plotAreaW - drawW) / 2;
      const drawY = plotAreaY + (plotAreaH - drawH) / 2;

      doc.addImage(loadedChart.dataUrl, loadedChart.format, drawX, drawY, drawW, drawH);
      return;
    }

    // Fallback vectorial con etiquetas en el eje Y si no se capturó imagen desde el DOM
    const yAxisLabelWidth = 8.5;
    const chartX = x + yAxisLabelWidth + 2;
    const chartY = y + 14;
    const chartW = w - (chartX - x) - 3;
    const chartH = h - 22;

    const yLevels = [
      { value: maxY, py: chartY },
      { value: (maxY + minY) / 2, py: chartY + chartH / 2 },
      { value: minY, py: chartY + chartH },
    ];

    doc.setLineWidth(0.2);
    yLevels.forEach(({ value, py }) => {
      doc.setDrawColor(241, 245, 249);
      doc.line(chartX, py, chartX + chartW, py);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(value.toFixed(1), chartX - 1.8, py + 1.3, { align: "right" });
    });

    if (critLimit !== null && critLimit >= minY && critLimit <= maxY) {
      const critY = chartY + chartH - ((critLimit - minY) / (maxY - minY)) * chartH;
      doc.setDrawColor(...COLOR_RED);
      doc.setLineDashPattern([1.5, 1.5], 0);
      doc.line(chartX, critY, chartX + chartW, critY);
      doc.setLineDashPattern([], 0);

      doc.setTextColor(...COLOR_RED);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5);
      doc.text(cleanCritLabel, chartX + chartW - 1, critY - 1.2, { align: "right" });
    }

    const points: { px: number; py: number }[] = [];
    vals.forEach((v, idx) => {
      const px = chartX + (idx / Math.max(vals.length - 1, 1)) * chartW;
      const py = chartY + chartH - ((v - minY) / (maxY - minY)) * chartH;
      points.push({ px, py });
    });

    doc.setDrawColor(...ACCENT_BLUE);
    doc.setLineWidth(0.7);
    for (let i = 0; i < points.length - 1; i++) {
      doc.line(points[i].px, points[i].py, points[i + 1].px, points[i + 1].py);
    }
    doc.setLineWidth(0.2);

    points.forEach((pt, idx) => {
      doc.setFillColor(...ACCENT_BLUE);
      doc.circle(pt.px, pt.py, 1.2, "F");

      doc.setTextColor(...TEXT_MUTED);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.text(years[idx], pt.px, chartY + chartH + 5, { align: "center" });
    });

    const last = points[points.length - 1];
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_DARK);
    doc.text(`${vals[vals.length - 1].toFixed(2)}`, last.px + 1.8, last.py - 2);
  };

  const chartBoxW = (contentWidth - 8) / 2;
  const chartBoxH = 50;

  await drawMiniChart(
    "Resistencia de puesta a tierra (Ohm)",
    "VIGILANCIA",
    COLOR_AMBER,
    "Criterio <= 5.00 Ohm  ·  Tendencia quinquenal",
    resData,
    1.5,
    5.5,
    5.0,
    "--- Criterio 5.00 Ohm ---",
    marginX,
    currentY,
    chartBoxW,
    chartBoxH,
    data.chartImages?.resistance
  );

  await drawMiniChart(
    "Corriente de fuga (mA)",
    "NORMAL",
    COLOR_GREEN,
    "Criterio <= 5.00 mA  ·  Tendencia quinquenal",
    leakData,
    0.5,
    5.5,
    5.0,
    "--- Criterio 5.00 mA ---",
    marginX + chartBoxW + 8,
    currentY,
    chartBoxW,
    chartBoxH,
    data.chartImages?.leakage
  );

  currentY += chartBoxH + 6;

  await drawMiniChart(
    "Diámetro de varilla (mm)",
    "ALERTA",
    COLOR_RED,
    "Nominal 16.0 mm  ·  Tendencia quinquenal",
    rodData,
    14.0,
    16.2,
    14.4,
    "- - - Umbral observación 14.40 mm - - -",
    marginX,
    currentY,
    chartBoxW,
    chartBoxH,
    data.chartImages?.rod
  );

  await drawMiniChart(
    "pH del terreno",
    "VIGILANCIA",
    COLOR_AMBER,
    "Rango óptimo 6.5 - 8.0  ·  Tendencia quinquenal",
    phData,
    5.0,
    8.0,
    5.5,
    "- - - Crítico 5.50 - - -",
    marginX + chartBoxW + 8,
    currentY,
    chartBoxW,
    chartBoxH,
    data.chartImages?.ph
  );

  currentY += chartBoxH + 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    sanitizePdfText("Verde: dentro de criterio    Ámbar: vigilancia por tendencia    Rojo: alerta temprana"),
    marginX,
    currentY
  );
  doc.text(
    sanitizePdfText(
      `SPAT ${data.clientData.spatId.split(" ")[0]} — ${data.clientData.businessName}, ${data.clientData.facility}`
    ),
    pageWidth - marginX,
    currentY,
    { align: "right" }
  );

  // ══════════════════════════════════════════════════════════════════
  // PÁGINA 3: PANEL FOTOGRÁFICO, DIAGNÓSTICO Y FIRMAS
  // ══════════════════════════════════════════════════════════════════
  doc.addPage();
  drawPageHeader(false);
  currentY = 22;

  currentY = drawSectionHeader("3. PANEL FOTOGRÁFICO COMPARATIVO", currentY);

  const photoWidth = (contentWidth - 6) / 3;
  const photoHeight = 32;

  const drawPhotoRow = (
    subTitle: string,
    photos: { label: string; url: string }[],
    loadedList: (LoadedPhoto | null)[],
    y: number
  ): number => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...PRIMARY_BLUE);
    doc.text(sanitizePdfText(subTitle), marginX, y);
    y += 3;

    photos.slice(0, 3).forEach((photo, idx) => {
      const px = marginX + idx * (photoWidth + 3);
      const boxY = y + 5;
      const loaded = loadedList[idx];

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(...PRIMARY_BLUE);
      doc.text(sanitizePdfText(photo.label), px + photoWidth / 2, y + 3.5, {
        align: "center",
        maxWidth: photoWidth,
      });

      doc.setFillColor(...ROW_ALT);
      doc.roundedRect(px, boxY, photoWidth, photoHeight, 1.5, 1.5, "F");
      doc.setDrawColor(...BORDER_COLOR);
      doc.roundedRect(px, boxY, photoWidth, photoHeight, 1.5, 1.5, "S");

      if (loaded) {
        const pad = 1.5;
        const maxW = photoWidth - pad * 2;
        const maxH = photoHeight - pad * 2;
        const scale = Math.min(maxW / loaded.width, maxH / loaded.height);
        const drawW = loaded.width * scale;
        const drawH = loaded.height * scale;
        const drawX = px + (photoWidth - drawW) / 2;
        const drawY = boxY + (photoHeight - drawH) / 2;

        doc.addImage(loaded.dataUrl, loaded.format, drawX, drawY, drawW, drawH);
      } else {
        doc.setTextColor(...TEXT_MUTED);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text("[Evidencia Fotográfica]", px + photoWidth / 2, boxY + photoHeight / 2 + 1, {
          align: "center",
        });
      }
    });

    return y + photoHeight + 8;
  };

  currentY = drawPhotoRow("5.1  Antes del mantenimiento", beforePhotos, loadedBefore, currentY);
  currentY = drawPhotoRow("5.2  Después del mantenimiento", afterPhotos, loadedAfter, currentY);

  // 6. Diagnóstico Técnico Integral
  currentY = drawSectionHeader("4. DIAGNÓSTICO TÉCNICO INTEGRAL", currentY);

  const diagText = (
    data.diagnosisParagraphs || [
      `El valor de resistencia es conforme, pero es el indicador menos preocupante del conjunto. Los ${data.resistanceValue} Ohm representan el 60% del criterio de ${data.resistanceLimit.toFixed(2)} Ohm y dejan margen operativo. Lo relevante es que ese valor ha crecido de forma monótona, es una tendencia física de degradación por lixiviación del compuesto químico.`,
      `La causa de esa tendencia obedece a la pérdida de área efectiva del electrodo (diámetro descendió a ${data.rodDiameter.toFixed(2)} mm) y al incremento de resistividad del suelo circundante desprovisto de humedad pluvial bajo el pavimento de concreto. Se detecta acidificación a pH ${phData[phData.length - 1].toFixed(2)}.`,
      `El hallazgo crítico es la velocidad de corrosión del electrodo (-0.40 mm/año). Se recomienda programar reemplazo preventivo de varilla antes del año 2028 para evitar pérdida de continuidad ante corrientes de falla.`,
    ]
  ).map(sanitizePdfText);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(...TEXT_DARK);

  diagText.forEach((p) => {
    const lines = doc.splitTextToSize(p, contentWidth);
    doc.text(lines, marginX, currentY);
    currentY += lines.length * 3 + 2;
  });

  currentY += 2;

  // 7. Firmas en 3 Columnas
  currentY = drawSectionHeader("5. RESPONSABLES, FIRMAS Y VERIFICACIÓN DIGITAL", currentY);

  const colWidth = (contentWidth - 8) / 3;
  const signers = data.signers || {
    measurement: {
      name: "Eduardo Huamán Choque",
      role: "Proyectos e Ingeniería",
      date: data.measurementDate,
    },
    review: {
      name: "Geily Vela",
      role: "Ingeniería GESENER",
      date: data.issueDate,
    },
    approval: {
      name: "Ing. César Augusto Inga Zapata",
      role: "Ingeniero Electricista · CIP 99496",
      date: data.issueDate,
    },
  };

  const signatureColumns = [
    { title: "EJECUCIÓN DE LA MEDICIÓN", ...signers.measurement },
    { title: "REVISIÓN TÉCNICA", ...signers.review },
    { title: "SUPERVISIÓN Y APROBACIÓN", ...signers.approval },
  ];

  signatureColumns.forEach((col, idx) => {
    const cx = marginX + idx * (colWidth + 4);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(sanitizePdfText(col.title), cx + colWidth / 2, currentY + 3, { align: "center" });

    const lineY = currentY + 22;
    doc.setDrawColor(...TEXT_DARK);
    doc.setLineWidth(0.3);
    doc.line(cx + 4, lineY, cx + colWidth - 4, lineY);
    doc.setLineWidth(0.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_DARK);
    doc.text(sanitizePdfText(col.name), cx + colWidth / 2, lineY + 4, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(sanitizePdfText(col.role), cx + colWidth / 2, lineY + 7.5, { align: "center" });
    doc.text(sanitizePdfText(col.date), cx + colWidth / 2, lineY + 11, { align: "center" });
  });

  currentY += 38;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(6);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    sanitizePdfText(
      "Verificación digital: código QR enlazado al registro del certificado en el repositorio GESENER, que permite al cliente y a auditores validar autenticidad, revisión vigente y fecha de vencimiento."
    ),
    marginX,
    currentY,
    { maxWidth: contentWidth }
  );

  drawFooter();

  // window.open(doc.output("bloburl"));

const defaultFileName = `SPAT_${data.clientData.spatId.split(" ")[0]}_${data.clientData.businessName}_Voltguard.pdf`;
  doc.save(buildSafePdfFileName(data.fileName || defaultFileName));
};