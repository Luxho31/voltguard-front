import clientAxios from "../shared/config/clientAxios";

export type ClientType = "regulado" | "libre";

export interface TariffAnalysisItem {
  _id: string;
  companyPublicCode: string;
  companyName?: string;
  clientType: ClientType;
  provider: string;
  notes?: string;
  receiptUrl: string;
  report: string;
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
};