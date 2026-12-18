// Formatos compartidos por el reporte tarifario (vista y PDF)

export const fmtSoles = (n: number | null | undefined, decimals = 2): string =>
  n == null || !Number.isFinite(n)
    ? "—"
    : `S/ ${n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}`;

// Variación con signo: "-S/ 1,841.11", "+S/ 875.04", "S/ 0.00"
export const fmtVariacion = (n: number | null | undefined): string => {
  if (n == null || !Number.isFinite(n)) return "—";
  if (Math.abs(n) < 0.005) return fmtSoles(0);
  return `${n > 0 ? "+" : "-"}${fmtSoles(Math.abs(n))}`;
};

export const fmtNum = (n: number | null | undefined, decimals = 2): string =>
  n == null || !Number.isFinite(n)
    ? "—"
    : n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });

export const fmtPct = (n: number | null | undefined, decimals = 1): string =>
  n == null || !Number.isFinite(n) ? "—" : `${(n * 100).toFixed(decimals)}%`;

export const fmtKw = (n: number | null | undefined): string =>
  n == null || !Number.isFinite(n) ? "—" : `${n.toFixed(2)} kW`;

export const TARIFF_COLORS = {
  navy: "#12305b",
  teal: "#1d5f73",
  tealLight: "#2a8aa3",
  green: "#0f9d58",
  orange: "#f59e0b",
  orangeDark: "#d97706",
  red: "#dc2626",
  slate: "#64748b",
  // Colores por grupo de la estructura del recibo
  grupos: {
    potencia: "#12305b",
    energia: "#1d5f73",
    reactiva: "#f59e0b",
    fijos: "#94a3b8",
    otros: "#cbd5e1",
    impuestos: "#64748b",
  } as Record<string, string>,
};

// Color de cada fila de la estructura del recibo (distingue filas del mismo grupo)
const PALETA_GRUPO: Record<string, string[]> = {
  potencia: ["#12305b", "#3b6aa8"],
  energia: ["#1d5f73", "#4fb3c8", "#2a8aa3"],
  reactiva: ["#f59e0b"],
  fijos: ["#94a3b8"],
  otros: ["#cbd5e1", "#e2e8f0"],
  impuestos: ["#64748b"],
};

export const coloresEstructura = (grupos: string[]): string[] => {
  const usados: Record<string, number> = {};
  return grupos.map((g) => {
    const paleta = PALETA_GRUPO[g] || ["#64748b"];
    const i = usados[g] ?? 0;
    usados[g] = i + 1;
    return paleta[i % paleta.length];
  });
};