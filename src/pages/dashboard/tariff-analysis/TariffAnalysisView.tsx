import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  FileText,
  Upload,
  Zap,
  Sparkles,
  RotateCcw,
  Download,
  History,
  Trash2,
  Loader2,
} from "lucide-react";
import { getCompanies } from "../../../services/company.service";
import {
  tariffAnalysisService,
  type TariffAnalysisItem,
  type TariffAnalysisResult,
} from "../../../services/tariffAnalysis.service";
import { TariffReport } from "./TariffReport";
import { generateTariffPDF } from "../../../shared/utils/generateTariffPDF";
import { fmtSoles } from "../../../shared/utils/tariffFormat";
import type { CompanyResponseDTO } from "../../../shared/types/CompanyProps";

export const TariffAnalysisView: React.FC = () => {
  const { publicCode } = useParams<{ publicCode?: string }>();

  const [companyName, setCompanyName] = useState<string>(publicCode || "Empresa");
  const [provider, setProvider] = useState<string>("Luz del Sur");
  const [notes, setNotes] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reportText, setReportText] = useState<string | null>(null);
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<TariffAnalysisResult | null>(null);
  const [reportNotes, setReportNotes] = useState<string | null>(null);
  const [history, setHistory] = useState<TariffAnalysisItem[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);

  const loadHistory = useCallback(async () => {
    if (!publicCode) return;
    try {
      setHistory(await tariffAnalysisService.getByCompany(publicCode));
    } catch {
      setHistory([]);
    }
  }, [publicCode]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const loadCompanyName = async () => {
      if (!publicCode) {
        setCompanyName("Empresa");
        return;
      }

      setCompanyName(publicCode);

      try {
        const companies: CompanyResponseDTO[] = await getCompanies();
        const found = companies.find((c) => c.publicCode === publicCode);
        if (found?.name) {
          setCompanyName(found.name);
        }
      } catch {
        setCompanyName(publicCode);
      }
    };

    loadCompanyName();
  }, [publicCode]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setErrorMsg(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!selected) {
      setFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!allowedTypes.includes(selected.type)) {
      setErrorMsg("Sube un recibo en formato JPG, PNG, WEBP o PDF.");
      setFile(null);
      return;
    }

    setFile(selected);
    if (selected.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(selected));
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!publicCode) {
      setErrorMsg("No se encontró el código de la empresa en la URL.");
      return;
    }

    if (!file) {
      setErrorMsg("Por favor adjunta el recibo de luz para continuar.");
      return;
    }

    try {
      setLoading(true);
      const data = await tariffAnalysisService.analyzeReceipt({
        companyPublicCode: publicCode,
        companyName,
        clientType: "regulado",
        provider,
        notes,
        receipt: file,
      });

      setReportText(data.report || "Análisis completado sin detalle adicional.");
      setUploadedReceiptUrl(data.receiptUrl || null);
      setAnalysis(data.analysis || null);
      setReportNotes(notes.trim() || null);
      loadHistory();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(
          err.response?.data?.message ||
            (err.response
              ? `Error ${err.response.status} del backend al generar el análisis.`
              : err.code === "ECONNABORTED"
                ? "El análisis tardó demasiado (más de 3 minutos). Intenta nuevamente."
                : `No hubo respuesta del backend (${err.message}). Revisa que esté corriendo en ${import.meta.env.VITE_BACKEND_URL}.`)
        );
      } else {
        setErrorMsg("Ocurrió un error inesperado al procesar el recibo.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setProvider("Luz del Sur");
    setNotes("");
    setFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    setReportText(null);
    setUploadedReceiptUrl(null);
    setAnalysis(null);
    setReportNotes(null);
  };

  const handleOpenHistory = async (id: string) => {
    try {
      setLoadingId(id);
      setErrorMsg(null);
      const item = await tariffAnalysisService.getById(id);
      if (!item) return;
      setAnalysis(item.analysis || null);
      setReportText(item.report || null);
      setUploadedReceiptUrl(item.receiptUrl || null);
      setReportNotes(item.notes?.trim() || null);
      document.getElementById("tariff-report")?.scrollIntoView({ behavior: "smooth" });
    } catch {
      setErrorMsg("No se pudo abrir el análisis seleccionado.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDeleteHistory = async (id: string) => {
    if (!window.confirm("¿Eliminar este análisis tarifario? El recibo también se borrará de Cloudinary.")) return;
    try {
      await tariffAnalysisService.remove(id);
      setHistory((prev) => prev.filter((h) => h._id !== id));
    } catch {
      setErrorMsg("No se pudo eliminar el análisis.");
    }
  };

  const handleDownloadPdf = async () => {
    if (!analysis) return;
    try {
      setDownloading(true);
      await generateTariffPDF(analysis, { notes: reportNotes });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Encabezado */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-500 p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-white/15">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-100 font-semibold">
              {companyName}
              {publicCode ? ` (${publicCode})` : ""} • Análisis Tarifario
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              ANÁLISIS TARIFARIO DE SUMINISTRO ELÉCTRICO
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-medium transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reiniciar flujo
        </button>
      </div>

      {/* Formulario de carga del recibo de luz */}
      <form
        onSubmit={handleAnalyze}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Adjuntar recibo de luz para análisis con OpenAI
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cliente regulado (ej. Luz del Sur) • El recibo se subirá a Cloudinary y se generará el informe técnico.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proveedor de energía
            </label>
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Observaciones adicionales (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Evaluar demanda máxima o energía reactiva"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Recibo de luz (JPG, PNG, WEBP o PDF)
          </label>
          <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-2xl bg-slate-50/60 hover:bg-sky-50/30 transition cursor-pointer p-4 text-center">
            <Upload className="w-8 h-8 text-sky-600 mb-2" />
            <span className="text-sm font-semibold text-slate-800">
              {file
                ? file.name
                : "Haz clic aquí para seleccionar el recibo de luz"}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              Formatos admitidos: JPG, PNG, WEBP o PDF
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {previewUrl && (
          <div className="rounded-xl border border-slate-200 p-3 bg-slate-50">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Vista previa del recibo:
            </p>
            <img
              src={previewUrl}
              alt="Vista previa del recibo de luz"
              className="max-h-72 rounded-lg object-contain mx-auto"
            />
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !file}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-semibold text-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            {loading
              ? "Generando informe con OpenAI..."
              : "Generar Análisis Tarifario"}
          </button>
        </div>
      </form>

      {/* Historial de análisis de la empresa */}
      {history.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">Análisis anteriores</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Periodo</th>
                  <th className="py-2 pr-3">Tarifa</th>
                  <th className="py-2 pr-3 text-right">Factura</th>
                  <th className="py-2 pr-3 text-right">Ahorro mensual</th>
                  <th className="py-2 pr-3">Resultado</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h._id} className="border-b border-slate-100">
                    <td className="py-2 pr-3 text-slate-600">
                      {new Date(h.createdAt).toLocaleDateString("es-PE")}
                    </td>
                    <td className="py-2 pr-3 text-slate-800">{h.period || "—"}</td>
                    <td className="py-2 pr-3 text-slate-800">{h.currentTariff || "—"}</td>
                    <td className="py-2 pr-3 text-right text-slate-800">{fmtSoles(h.monthlyTotal)}</td>
                    <td className="py-2 pr-3 text-right font-semibold text-emerald-600">
                      {h.eligible ? fmtSoles(h.monthlySavings) : "—"}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          h.eligible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {h.eligible ? "Migrar a BT5B" : "Optimizar tarifa"}
                      </span>
                    </td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenHistory(h._id)}
                        disabled={loadingId === h._id}
                        className="text-sky-600 hover:underline text-sm font-medium mr-3 cursor-pointer"
                      >
                        {loadingId === h._id ? "Abriendo..." : "Ver"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(h._id)}
                        className="text-slate-400 hover:text-red-600 align-middle cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Reporte del Análisis Tarifario */}
      {(analysis || reportText) && (
        <section
          id="tariff-report"
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-sky-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Reporte de Análisis Tarifario
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {uploadedReceiptUrl && (
                <a
                  href={uploadedReceiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-sky-600 hover:underline"
                >
                  Ver recibo en Cloudinary ↗
                </a>
              )}
              {analysis && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#12305b] hover:bg-[#0c2244] disabled:bg-slate-300 text-white text-sm font-semibold transition cursor-pointer"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Descargar PDF
                </button>
              )}
            </div>
          </div>

          {analysis ? (
            <TariffReport analysis={analysis} notes={reportNotes} />
          ) : (
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 bg-slate-50 rounded-xl p-5 border border-slate-200">
              {reportText}
            </div>
          )}
        </section>
      )}
    </div>
  );
};