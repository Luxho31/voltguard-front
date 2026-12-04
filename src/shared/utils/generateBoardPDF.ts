import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { BoardResponseDTO } from "../types/BoardProps";

export interface BoardReportPayload {
  companyName?: string;
  boardLocation?: string;
  sistemaCompleto?: string;
  analisisPotencia?: {
    maxHP: { valor: number; hora: string; fecha: string } | null;
    maxHFP: { valor: number; hora: string; fecha: string } | null;
    ahorroEstimado: number;
  } | null;
  energiaDiariaMedida?: { name: string; kWh: number; count?: number }[];
  thdSummary?: {
    activeDay?: string;
    maxThd: number;
    maxThdTime: string;
    avgThd: number;
    cumpleNorma: boolean;
  } | null;
  iticSummary?: {
    eventsCount: number;
    tensionBase: number;
  } | null;
  thermographySummary?: {
    hotspotTemp?: number | null;
    minTemp?: number | null;
    observation?: string | null;
    thermalImageUrl?: string | null;
    visualImageUrl?: string | null;
  } | null;
  chartImages?: {
    demand?: string;
    reactive?: string;
    thd?: string;
    itic?: string;
    carbon?: string;
  };
}

type BoardAny = BoardResponseDTO & Record<string, any>;

const val = (d: unknown) =>
  d === null || d === undefined || d === "" ? "-" : String(d);

const bool = (d?: boolean) => (d ? "Sí" : "No");

const fmtInsul = (d: number | null | undefined, unit = "MΩ") =>
  d === null || d === undefined ? "-" : `${d} ${unit}`;

const BLUE: [number, number, number] = [7, 151, 213];
const GREEN: [number, number, number] = [140, 207, 47];
const SLATE: [number, number, number] = [15, 23, 42];
const SLATE_MUTED: [number, number, number] = [100, 116, 139];
const BORDER: [number, number, number] = [226, 232, 240];
const SOFT: [number, number, number] = [248, 250, 252];
const RED_ALERT: [number, number, number] = [185, 28, 28];
const AMBER_SOFT: [number, number, number] = [255, 251, 235];
const AMBER_BORDER: [number, number, number] = [253, 230, 138];

const defaultSistema = (b: BoardAny) => {
  const s = b.sistema || "TRIFÁSICO";
  const t = b.tensionNominal ? `${b.tensionNominal}VAC` : "220VAC";
  const f = b.numeroFases || 3;
  const n = b.incluyeNeutro ? " + NEUTRO" : "";
  return `${s} ${t} DELTA (${f} HILOS${n} + TIERRA)`;
};

export const generateBoardPDF = async (
  board: BoardAny,
  extra: BoardReportPayload = {}
) => {
  const doc = new jsPDF({ format: "a4", unit: "mm" });

  const pageWidth = 210;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = 274;

  const companyName =
    extra.companyName ??
    (typeof board.company === "object" && board.company?.name
      ? board.company.name
      : "Sin empresa");
  const boardLocation = extra.boardLocation ?? val(board.location);
  const sistemaTexto = extra.sistemaCompleto ?? defaultSistema(board);

  const drawHeader = () => {
    doc.setFillColor(...BLUE);
    doc.rect(0, 0, pageWidth, 30, "F");

    doc.setFillColor(...GREEN);
    doc.rect(0, 27, pageWidth, 3, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("VOLTGUARD", marginX, 14);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Sistema de gestión de tableros eléctricos", marginX, 20);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("REPORTE TÉCNICO DE TABLERO", pageWidth - marginX, 15, {
      align: "right",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(companyName, pageWidth - marginX, 21, { align: "right" });

    doc.setTextColor(...SLATE);
  };

  const drawFooter = () => {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setDrawColor(...BORDER);
      doc.line(marginX, 282, pageWidth - marginX, 282);

      doc.setTextColor(...SLATE_MUTED);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(`Generado el ${new Date().toLocaleString("es-PE")}`, marginX, 289);
      doc.text(`Página ${i} de ${pages}`, pageWidth - marginX, 289, {
        align: "right",
      });
      doc.setTextColor(...SLATE);
    }
  };

  const checkPage = (y: number, space = 30) => {
    if (y + space > bottomLimit) {
      doc.addPage();
      drawHeader();
      return 42;
    }
    return y;
  };

  const sectionTitle = (title: string, y: number) => {
    y = checkPage(y, 22);
    doc.setFillColor(...SOFT);
    doc.roundedRect(marginX, y - 6, contentWidth, 12, 3, 3, "F");
    doc.setFillColor(...BLUE);
    doc.roundedRect(marginX, y - 6, 3, 12, 1.5, 1.5, "F");

    doc.setTextColor(...SLATE);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(title, marginX + 8, y + 1);
    return y + 11;
  };

  const drawHero = (y: number) => {
    doc.setFillColor(...SLATE);
    doc.roundedRect(marginX, y, contentWidth, 34, 5, 5, "F");
    doc.setFillColor(...BLUE);
    doc.roundedRect(marginX, y, 5, 34, 2, 2, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(val(board.name), marginX + 10, y + 13, { maxWidth: 120 });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`${companyName} • ${boardLocation}`, marginX + 10, y + 22, {
      maxWidth: 120,
    });

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(pageWidth - marginX - 50, y + 7, 42, 20, 4, 4, "F");

    doc.setTextColor(...SLATE_MUTED);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("CÓDIGO", pageWidth - marginX - 29, y + 14, { align: "center" });

    doc.setTextColor(...SLATE);
    doc.setFontSize(10.5);
    doc.text(val(board.boardCode), pageWidth - marginX - 29, y + 22, {
      align: "center",
      maxWidth: 38,
    });

    doc.setTextColor(...SLATE);
    return y + 44;
  };

  const drawSummaryCards = (y: number) => {
    y = checkPage(y, 32);
    const gap = 4;
    const cardWidth = (contentWidth - gap * 3) / 4;
    const cards = [
      ["Empresa", companyName],
      ["Ubicación", boardLocation],
      ["Sistema", sistemaTexto],
      ["Estado", val(board.estadoGeneral)],
    ];

    cards.forEach(([label, data], idx) => {
      const x = marginX + idx * (cardWidth + gap);
      doc.setFillColor(...SOFT);
      doc.roundedRect(x, y, cardWidth, 24, 4, 4, "F");
      doc.setDrawColor(...BORDER);
      doc.roundedRect(x, y, cardWidth, 24, 4, 4, "S");

      doc.setTextColor(...SLATE_MUTED);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text(label.toUpperCase(), x + 4, y + 8);

      doc.setTextColor(...SLATE);
      doc.setFontSize(8.5);
      doc.text(data, x + 4, y + 16, { maxWidth: cardWidth - 8 });
    });

    return y + 34;
  };

  const drawKeyValueTable = (
    title: string,
    rows: [string, string][],
    startY: number
  ) => {
    startY = sectionTitle(title, startY);
    autoTable(doc, {
      startY,
      head: [["Campo", "Valor"]],
      body: rows,
      margin: { left: marginX, right: marginX },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 2.8,
        lineColor: BORDER,
        lineWidth: 0.1,
        textColor: SLATE,
        overflow: "linebreak",
      },
      headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: {
        0: { cellWidth: 58, fontStyle: "bold", textColor: SLATE },
        1: { cellWidth: contentWidth - 58, textColor: SLATE_MUTED },
      },
    });
    return (doc as any).lastAutoTable.finalY + 9;
  };

  const drawChartBox = (
    dataUrl: string | undefined,
    caption: string,
    y: number,
    height = 70
  ) => {
    if (!dataUrl) return y;
    y = checkPage(y, height + 14);

    doc.setFillColor(...SOFT);
    doc.roundedRect(marginX, y, contentWidth, height + 8, 3, 3, "F");
    doc.setDrawColor(...BORDER);
    doc.roundedRect(marginX, y, contentWidth, height + 8, 3, 3, "S");

    doc.addImage(
      dataUrl,
      "PNG",
      marginX + 2,
      y + 2,
      contentWidth - 4,
      height - 2,
      undefined,
      "FAST"
    );

    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(caption, marginX + 4, y + height + 5.5);
    doc.setTextColor(...SLATE);

    return y + height + 13;
  };

  const loadImage = async (
    url: string | null | undefined
  ): Promise<{ data: string; img: HTMLImageElement } | null> => {
    if (!url) return null;
    try {
      const cleanUrl = url.split("?")[0];
      const optimizedUrl = cleanUrl.includes("/upload/")
        ? cleanUrl.replace("/upload/", "/upload/w_1200,q_auto:good/")
        : cleanUrl;

      const res = await fetch(optimizedUrl, { mode: "cors" });
      if (!res.ok) return null;
      const blob = await res.blob();

      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const img = new Image();
          img.onload = () => resolve({ data: result, img });
          img.onerror = () => resolve(null);
          img.src = result;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const drawImages = async (
    title: string,
    description: string,
    images: (string | null | undefined)[] = []
  ) => {
    const validUrls = images.filter((u): u is string => Boolean(u));
    if (!validUrls.length) return;

    doc.addPage();
    drawHeader();
    let y = 42;
    y = sectionTitle(title, y);

    doc.setTextColor(...SLATE_MUTED);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(description, marginX, y, { maxWidth: contentWidth });
    y += 10;

    for (let i = 0; i < validUrls.length; i++) {
      const loaded = await loadImage(validUrls[i]);
      if (!loaded) continue;

      const ratio =
        loaded.img.width && loaded.img.height
          ? loaded.img.width / loaded.img.height
          : 1.4;
      const maxW = contentWidth - 10;
      const maxH = 112;
      let width = maxW;
      let height = width / ratio;
      if (height > maxH) {
        height = maxH;
        width = height * ratio;
      }

      if (y + height + 20 > bottomLimit) {
        doc.addPage();
        drawHeader();
        y = 42;
      }

      doc.setFillColor(...SOFT);
      doc.roundedRect(marginX, y, contentWidth, height + 18, 4, 4, "F");
      doc.setDrawColor(...BORDER);
      doc.roundedRect(marginX, y, contentWidth, height + 18, 4, 4, "S");

      doc.setTextColor(...SLATE);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`${title} ${i + 1}`, marginX + 5, y + 8);

      const x = (pageWidth - width) / 2;
      doc.addImage(loaded.data, "JPEG", x, y + 12, width, height);
      y += height + 25;
    }
  };

  // ── CONSTRUCCIÓN DEL REPORTE ──
  drawHeader();
  let y = 42;
  y = drawHero(y);
  y = drawSummaryCards(y);

  y = drawKeyValueTable(
    "Información general y eléctrica",
    [
      ["Código del tablero", val(board.boardCode)],
      ["Nombre", val(board.name)],
      ["Empresa", companyName],
      ["Ubicación", boardLocation],
      ["Sistema", sistemaTexto],
      ["Estado general", val(board.estadoGeneral)],
      ["Descripción", val(board.description)],
      ["Tensión nominal", board.tensionNominal ? `${board.tensionNominal} V` : "-"],
      ["Número de fases", val(board.numeroFases)],
      ["Incluye neutro", bool(board.incluyeNeutro)],
    ],
    y
  );

  // NFPA 70E
  if (board.nfpa) {
    const nfpa: any = board.nfpa;
    y = sectionTitle("Riesgo de arco y choque eléctrico (NFPA 70E)", y);
    autoTable(doc, {
      startY: y,
      head: [["Parámetro", "Valor"]],
      body: [
        ["Categoría EPP", val(nfpa.categoriaRiesgo)],
        ["Energía incidente", val(nfpa.energiaIncidente)],
        ["Distancia de arco", val(nfpa.distanciaArco)],
        ["Distancia de trabajo", val(nfpa.distanciaTrabajo)],
        ["Límite de aproximación", val(nfpa.limiteAproximacion)],
        ["Distancia restringida", val(nfpa.distanciaRestringida)],
        ["Guantes dieléctricos", val(nfpa.guantesClase)],
        [
          "EPP requerido",
          Array.isArray(nfpa.eppRequerido) && nfpa.eppRequerido.length
            ? nfpa.eppRequerido.join(" • ")
            : "-",
        ],
      ],
      margin: { left: marginX, right: marginX },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 2.5,
        lineColor: BORDER,
        lineWidth: 0.1,
        textColor: SLATE,
        overflow: "linebreak",
      },
      headStyles: { fillColor: RED_ALERT, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: {
        0: { cellWidth: 55, fontStyle: "bold" },
        1: { cellWidth: contentWidth - 55 },
      },
    });
    y = (doc as any).lastAutoTable.finalY + 9;
  }

  // Demanda
  if (extra.analisisPotencia || extra.chartImages?.demand) {
    y = sectionTitle("Cuadro de demanda de potencia activa (kW)", y);
    if (extra.analisisPotencia && (extra.analisisPotencia.maxHP || extra.analisisPotencia.maxHFP)) {
      autoTable(doc, {
        startY: y,
        head: [["Franja horaria", "Pico máximo", "Día", "Hora"]],
        body: [
          [
            "Hora Punta (HP: 18:00 - 23:00)",
            extra.analisisPotencia.maxHP ? `${extra.analisisPotencia.maxHP.valor} kW` : "-",
            val(extra.analisisPotencia.maxHP?.fecha),
            val(extra.analisisPotencia.maxHP?.hora),
          ],
          [
            "Hora Fuera de Punta (HFP)",
            extra.analisisPotencia.maxHFP ? `${extra.analisisPotencia.maxHFP.valor} kW` : "-",
            val(extra.analisisPotencia.maxHFP?.fecha),
            val(extra.analisisPotencia.maxHFP?.hora),
          ],
        ],
        margin: { left: marginX, right: marginX },
        theme: "grid",
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.5, lineColor: BORDER, lineWidth: 0.1, textColor: SLATE },
        headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
      });
      y = (doc as any).lastAutoTable.finalY + 6;
    }
    y = drawChartBox(
      extra.chartImages?.demand,
      "Curva de demanda instantánea (kW) — Hora Punta y Fuera de Punta",
      y,
      68
    );
  }

  // Potencia reactiva
  if (extra.chartImages?.reactive) {
    y = sectionTitle("Análisis de potencia reactiva (kvar)", y);
    y = drawChartBox(
      extra.chartImages.reactive,
      "Curvas de potencia reactiva Qc (Capacitiva) y Qi (Inductiva)",
      y,
      65
    );
  }

  // THD-U
  if (extra.thdSummary || extra.chartImages?.thd) {
    y = sectionTitle("Calidad de tensión: distorsión armónica total (THD-U)", y);
    if (extra.thdSummary) {
      autoTable(doc, {
        startY: y,
        head: [["Día evaluado", "Pico máximo", "Promedio diario", "Límite IEEE 519", "Estado"]],
        body: [
          [
            val(extra.thdSummary.activeDay),
            `${extra.thdSummary.maxThd.toFixed(2)}% (${extra.thdSummary.maxThdTime})`,
            `${extra.thdSummary.avgThd.toFixed(2)}%`,
            "5.00%",
            extra.thdSummary.cumpleNorma ? "CONFORME" : "SUPERA LÍMITE (>5%)",
          ],
        ],
        margin: { left: marginX, right: marginX },
        theme: "grid",
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.5, lineColor: BORDER, lineWidth: 0.1, textColor: SLATE },
        headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
      });
      y = (doc as any).lastAutoTable.finalY + 6;
    }
    y = drawChartBox(
      extra.chartImages?.thd,
      "Evolución horaria de THD-U (%) frente al límite máximo IEEE 519 (5.00%)",
      y,
      65
    );
  }

  // ITIC
  if (extra.iticSummary || extra.chartImages?.itic) {
    y = sectionTitle("Curva de tolerancia ITIC / CBEMA (IEEE 446)", y);
    if (extra.iticSummary) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...SLATE_MUTED);
      doc.text(
        `Tensión base: ${extra.iticSummary.tensionBase} V   |   Eventos registrados: ${extra.iticSummary.eventsCount}`,
        marginX,
        y
      );
      doc.setTextColor(...SLATE);
      y += 6;
    }
    y = drawChartBox(
      extra.chartImages?.itic,
      "Sensibilidad a perturbaciones transitorias por fase según curva ITIC",
      y,
      65
    );
  }

  // Emisiones CO2
  if (
    (extra.energiaDiariaMedida && extra.energiaDiariaMedida.length > 0) ||
    extra.chartImages?.carbon
  ) {
    const factorSein = 210;
    y = sectionTitle("Emisiones de CO₂ por día de la semana", y);

    if (extra.energiaDiariaMedida && extra.energiaDiariaMedida.length > 0) {
      const rows = extra.energiaDiariaMedida.map((d) => {
        const gCo2 = Math.round((d.kWh || 0) * factorSein);
        return [d.name, `${d.kWh} kWh`, `${gCo2.toLocaleString("es-PE")} g CO₂`];
      });
      const totalG = rows.reduce(
        (acc, r) => acc + Number(r[2].replace(/[^\d]/g, "")),
        0
      );
      const promG = Math.round(totalG / rows.length);
      rows.push([
        "Promedio / Total",
        "-",
        `Prom: ${promG.toLocaleString("es-PE")} g/día | Total: ${totalG.toLocaleString("es-PE")} g`,
      ]);

      autoTable(doc, {
        startY: y,
        head: [["Día", "Energía activa", "Emisión (Factor SEIN: 210 g CO₂/kWh)"]],
        body: rows,
        margin: { left: marginX, right: marginX },
        theme: "grid",
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.3, lineColor: BORDER, lineWidth: 0.1, textColor: SLATE },
        headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
      });
      y = (doc as any).lastAutoTable.finalY + 6;
    }

    y = drawChartBox(
      extra.chartImages?.carbon,
      "Emisiones diarias de CO₂ (g CO₂ / día)",
      y,
      62
    );
  }

  // Circuitos
  y = checkPage(y, 50);
  y = sectionTitle("Leyenda de circuitos", y);
  autoTable(doc, {
    startY: y,
    head: [["Circuito", "Descripción"]],
    body:
      board.circuits && board.circuits.length > 0
        ? board.circuits.map((c: any) => [val(c.circuito), val(c.descripcion)])
        : [["-", "Sin circuitos registrados"]],
    margin: { left: marginX, right: marginX },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      cellPadding: 2.8,
      lineColor: BORDER,
      lineWidth: 0.1,
      textColor: SLATE,
      overflow: "linebreak",
    },
    headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: SOFT },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: "bold" },
      1: { cellWidth: contentWidth - 48 },
    },
  });
  y = (doc as any).lastAutoTable.finalY + 9;

  // Aislamiento
  const records = board.insulationMeasurements ?? [];
  const lastRecord = records.length > 0 ? records[records.length - 1] : null;
  const insulRow = lastRecord?.rows?.[0];
  if (insulRow) {
    const unit = insulRow.unit || lastRecord?.unit || "MΩ";
    y = sectionTitle("Mediciones de aislamiento", y);
    autoTable(doc, {
      startY: y,
      head: [["Descripción", "Fase 1 - Tierra", "Fase 2 - Tierra", "Fase 3 - Tierra"]],
      body: [
        [
          val(insulRow.description || "Barras generales"),
          fmtInsul(insulRow.measurement_l1_g, unit),
          fmtInsul(insulRow.measurement_l2_g, unit),
          fmtInsul(insulRow.measurement_l3_g, unit),
        ],
      ],
      margin: { left: marginX, right: marginX },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.8, lineColor: BORDER, lineWidth: 0.1, textColor: SLATE },
      headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontStyle: "bold" },
    });
    y = (doc as any).lastAutoTable.finalY + 9;
  }

  // Termografía observación
  if (
    extra.thermographySummary?.hotspotTemp != null ||
    extra.thermographySummary?.observation
  ) {
    y = sectionTitle("Inspección termográfica radiométrica (NFPA 70B)", y);
    y = checkPage(y, 28);

    doc.setFillColor(...AMBER_SOFT);
    doc.roundedRect(marginX, y, contentWidth, 24, 3, 3, "F");
    doc.setDrawColor(...AMBER_BORDER);
    doc.roundedRect(marginX, y, contentWidth, 24, 3, 3, "S");

    doc.setTextColor(...SLATE);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const hotspotStr =
      extra.thermographySummary?.hotspotTemp != null
        ? `${Number(extra.thermographySummary.hotspotTemp).toFixed(2)} °C`
        : "-";
    doc.text(`Punto caliente (Hotspot): ${hotspotStr}`, marginX + 4, y + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(val(extra.thermographySummary?.observation), marginX + 4, y + 14, {
      maxWidth: contentWidth - 8,
    });
    y += 30;
  }

  // Imágenes
  await drawImages(
    "Diagrama unifilar",
    "Plano eléctrico asociado al tablero.",
    board.images?.unifilar || []
  );

  const termografiaImgs = [
    extra.thermographySummary?.thermalImageUrl,
    extra.thermographySummary?.visualImageUrl,
    ...(board.images?.termografia || []),
  ];
  await drawImages(
    "Termografía y vista del tablero",
    "Evidencias térmicas radiométricas y cámara visual.",
    termografiaImgs
  );

  drawFooter();
  window.open(doc.output("bloburl"), "_blank");
};