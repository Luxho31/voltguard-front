import clientAxios from "../shared/config/clientAxios";

export type ClientType = "regulado" | "libre";

// ── Resultado del cálculo que devuelve el backend (campo "analysis") ──
export interface TariffEstructuraRow {
  concepto: string;
  grupo: "potencia" | "energia" | "reactiva" | "fijos" | "otros" | "impuestos";
  cantidad: number | null;
  unidad: string | null;
  importe: number;
  porcentaje: number | null;
}

export interface TariffSimulacionRow {
  concepto: string;
  actual: number;
  propuesta: number;
  variacion: number;
  destacado?: boolean;
  total?: boolean;
}

export interface TariffHistorialRow {
  mes: string;
  kwhFP: number | null;
  kwhHP: number | null;
  kwhTotal: number | null;
  maxKw: number | null;
}

export interface TariffMesKw {
  mes: string;
  maxKw: number;
}

export type TariffRecomendacion =
  | "migrar_bt5b"
  | "mantener_bt5"
  | "evaluar_mt"
  | "optimizar_actual";

export interface TariffAnalysisResult {
  eligible: boolean;
  recomendacion: TariffRecomendacion;
  estadoBT5B:
    | "elegible"
    | "elegible_con_control"
    | "no_elegible"
    | "ya_en_bt5"
    | "media_tension"
    | "sin_datos";
  cliente: {
    razonSocial: string | null;
    ruc: string | null;
    direccion: string | null;
    suministro: string | null;
    distribuidora: string | null;
    tarifa: string | null;
    tension: string | null;
    potenciaContratadaKw: number | null;
    modalidadPotencia: string | null;
  };
  periodo: {
    mesFacturado: string;
    texto: string;
    historialDesde: string | null;
    historialHasta: string | null;
    dias: number;
    fechaVencimiento: string | null;
  };
  kpis: {
    totalMes: number;
    totalPagar: number | null;
    kwhTotal: number;
    kwhHP: number | null;
    kwhFP: number | null;
    costoMedio: number;
    maxKwMes: number | null;
    factorCarga: number | null;
    ahorroMensual: number;
    ahorroAnual: number;
    reduccion: number | null;
  };
  resumen: string;
  hallazgo: string | null;
  estructura: TariffEstructuraRow[];
  subtotales: {
    potencia: { importe: number; porcentaje: number | null; porcentajeAntesIgv: number | null };
    energia: { importe: number; kwh: number; porcentaje: number | null };
  };
  alternativas: {
    tarifa: string;
    estado: "actual" | "descartada" | "recomendada" | "evaluar";
    titulo: string;
    detalle: string;
  }[];
  simulacion: {
    precioKwh: number;
    filas: TariffSimulacionRow[];
    totalActual: number;
    totalPropuesta: number;
    ahorroMensual: number;
    ahorroAnual: number;
    reduccion: number | null;
    costoMedioActual: number;
    costoMedioPropuesta: number;
    facturacionAnualActual: number;
    facturacionAnualPropuesta: number;
  };
  historial: TariffHistorialRow[];
  demanda: {
    limiteBT5BKw: number;
    maxHistorica: TariffMesKw | null;
    minHistorica: TariffMesKw | null;
    mesesBajoLimite: number;
    mesesSobreLimite: (TariffMesKw & { exceso: number })[];
    mesesConDato: number;
  };
  potenciaDistribucion: {
    ultimosSeisMeses: TariffMesKw[];
    picos: TariffMesKw[];
    calculadoKw: number;
    calculadoExacto: number;
    facturadoKw: number | null;
    coincide: boolean | null;
    demandaMesKw: number | null;
  } | null;
  potenciaContratada: {
    actualKw: number | null;
    maxHistoricaKw: number | null;
    mesMaxHistorica: string | null;
    sobredimension: number | null;
    recomendadaBT5BKw: number;
    alternativaKw: number | null;
    escenarios: { id: string; titulo: string; detalle: string }[];
  };
  reactiva: {
    inductivaKvarh: number | null;
    capacitivaKvarh: number | null;
    libreKvarh: number;
    excesoKvarh: number | null;
    facturadoKvarh: number | null;
    precioKvarh: number | null;
    importe: number;
    importeConIgv: number;
    porcentajeLibre: number;
    factorPotencia: number | null;
  };
  hojaDeRuta: { etapa: string; actividad: string; entregable: string }[];
  advertencias: string[];
}

export interface TariffAnalysisItem {
  _id: string;
  companyPublicCode: string;
  companyName?: string;
  clientType: ClientType;
  provider: string;
  notes?: string;
  receiptUrl: string;
  receiptFileName?: string;
  eligible?: boolean;
  recommendation?: TariffRecomendacion;
  period?: string;
  currentTariff?: string;
  monthlyTotal?: number;
  monthlySavings?: number;
  annualSavings?: number;
  analysis?: TariffAnalysisResult;
  report?: string;
  createdAt: string;
}

export interface AnalyzeTariffPayload {
  companyPublicCode: string;
  companyName?: string;
  clientType?: ClientType;
  provider?: string;
  notes?: string;
  receipt: File;
}

export interface AnalyzeTariffResponse {
  eligible: boolean;
  id?: string;
  receiptUrl?: string;
  report?: string;
  analysis?: TariffAnalysisResult;
  message?: string;
  data?: TariffAnalysisItem;
}

export const tariffAnalysisService = {
  async analyzeReceipt(
    payload: AnalyzeTariffPayload
  ): Promise<AnalyzeTariffResponse> {
    const formData = new FormData();
    formData.append("companyPublicCode", payload.companyPublicCode);
    formData.append("companyName", payload.companyName || "");
    formData.append("clientType", payload.clientType || "regulado");
    formData.append("provider", payload.provider || "Luz del Sur");
    formData.append("notes", payload.notes || "");
    formData.append("receipt", payload.receipt);

    const { data } = await clientAxios.post<AnalyzeTariffResponse>(
      "/tariff-analysis/analyze",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        // La lectura con OpenAI puede tardar
        timeout: 180000,
      }
    );

    return data;
  },

  async getByCompany(publicCode: string): Promise<TariffAnalysisItem[]> {
    const { data } = await clientAxios.get<{ data: TariffAnalysisItem[] }>(
      `/tariff-analysis/company/${publicCode}`
    );
    return data?.data || [];
  },

  async getById(id: string): Promise<TariffAnalysisItem | null> {
    const { data } = await clientAxios.get<{ data: TariffAnalysisItem }>(
      `/tariff-analysis/${id}`
    );
    return data?.data || null;
  },

  async remove(id: string): Promise<void> {
    await clientAxios.delete(`/tariff-analysis/${id}`);
  },
};