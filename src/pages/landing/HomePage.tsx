import {
    Activity,
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronDown,
    Cpu,
    Download,
    FileWarning,
    Flame,
    HeartPulse,
    MessageSquare,
    ShieldCheck,
    Sparkles,
    Thermometer,
    X,
    Zap
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    HOME_CONTENT,
    type FAQItem,
    type Plan
} from "../../data/HomeContent.ts";

/* ─── Estilos Globales & Micro-animaciones ───────────────────────────────── */

const STYLE = `
@keyframes riseIn {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes pulseRing {
    0% { transform: scale(0.95); opacity: 0.7; }
    70% { transform: scale(1.6); opacity: 0; }
    100% { transform: scale(1.6); opacity: 0; }
}
@keyframes floatSubtle {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
}
.bg-blueprint-grid {
    background-image: 
        linear-gradient(to right, rgba(29, 111, 216, 0.055) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(29, 111, 216, 0.055) 1px, transparent 1px);
    background-size: 32px 32px;
}
.bg-dark-grid {
    background-image: 
        linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
    background-size: 36px 36px;
}
header.fixed, header.sticky, nav.fixed, nav.sticky {
    background-color: rgba(255, 255, 255, 0.92) !important;
    backdrop-filter: blur(14px) !important;
    -webkit-backdrop-filter: blur(14px) !important;
    border-bottom: 1px solid #E2E8F0 !important;
}
`;

function InjectStyles() {
    useEffect(() => {
        const id = "voltguard-prototype-creative-styles";
        if (document.getElementById(id)) return;
        const el = document.createElement("style");
        el.id = id;
        el.textContent = STYLE;
        document.head.appendChild(el);
        return () => {
            document.getElementById(id)?.remove();
        };
    }, []);
    return null;
}

function usePageMeta(title: string, description: string) {
    useEffect(() => {
        document.title = title;
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", "description");
            document.head.appendChild(meta);
        }
        meta.setAttribute("content", description);
    }, [title, description]);
}

function resolvePublicAsset(src?: string): string {
    if (!src) return "";
    if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) {
        return src;
    }
    const cleaned = src.replace(/^(\.\.\/)+public\//, "/").replace(/^public\//, "/");
    return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

/* ─── Tipos para el Modal de Diagnóstico (5 Pasos) ───────────────────────── */

interface DiagnosticSlide {
    id: string;
    stepNumber: string;
    tag: string;
    title: string;
    subtitle: string;
    detail: string;
    image: string;
    imageAlt: string;
    checklist?: string[];
    isCtaStep?: boolean;
}

interface DiagnosticCardItem {
    id: string;
    badge: string;
    icon: typeof Zap;
    accentColor: string;
    title: string;
    description: string;
    ctaLabel: string;
    slides: DiagnosticSlide[];
}

/* ─── Modal / Visor de los 5 Pasos por Diagnóstico ───────────────────────── */

function DiagnosticDetailModal({
    item,
    onClose,
    whatsappUrl
}: {
    item: DiagnosticCardItem | null;
    onClose: () => void;
    whatsappUrl: string;
}) {
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        setIdx(0);
    }, [item?.id]);

    useEffect(() => {
        if (!item) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight") setIdx((p) => (p + 1) % item.slides.length);
            if (e.key === "ArrowLeft") setIdx((p) => (p - 1 + item.slides.length) % item.slides.length);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [item, onClose]);

    if (!item) return null;

    const current = item.slides[idx] || item.slides[0];
    const count = item.slides.length;

    const prev = () => setIdx((p) => (p - 1 + count) % count);
    const next = () => setIdx((p) => (p + 1) % count);

    return (
        <div
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
        >
            <div
                className="relative w-full max-w-5xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                style={{ animation: "riseIn 0.25s ease-out both" }}
            >
                {/* Barra superior con progreso segmentado */}
                <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F7F9FC] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1D6FD8]/10 text-[#1D6FD8] text-xs font-bold uppercase tracking-wider">
                            Paso {current.stepNumber} / {String(count).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-semibold text-[#475569] hidden sm:inline">
                            {current.tag}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-1 max-w-xs mx-4">
                        {item.slides.map((s, i) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => setIdx(i)}
                                aria-label={`Ir al paso ${i + 1}`}
                                className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${i <= idx ? "bg-[#1D6FD8]" : "bg-slate-200 hover:bg-slate-300"
                                    }`}
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="size-8 rounded-full border border-[#CBD5E1] bg-white hover:bg-slate-100 text-[#0F172A] flex items-center justify-center transition cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px]">
                    <div className="lg:col-span-6 bg-[#E2E8F0] h-64 lg:h-auto overflow-hidden relative group">
                        <img
                            key={current.image}
                            src={resolvePublicAsset(current.image)}
                            alt={current.imageAlt}
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                            style={{ animation: "riseIn 0.3s ease-out both" }}
                        />
                    </div>

                    <div
                        key={current.id}
                        className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6"
                        style={{ animation: "riseIn 0.28s ease-out both" }}
                    >
                        <div className="space-y-3.5">
                            <h3 className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
                                {current.title}
                            </h3>
                            <p className="text-sm sm:text-base font-semibold text-[#1D6FD8]">
                                {current.subtitle}
                            </p>
                            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                                {current.detail}
                            </p>

                            {current.checklist && (
                                <ul className="pt-2 space-y-2.5">
                                    {current.checklist.map((bullet, i) => (
                                        <li
                                            key={i}
                                            className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A] bg-[#F7F9FC] p-2.5 rounded-xl border border-[#E2E8F0]"
                                        >
                                            <span className="size-5 rounded-full bg-[#1D6FD8] text-white flex items-center justify-center shrink-0 mt-0.5">
                                                <Check size={11} strokeWidth={3} />
                                            </span>
                                            <span>{bullet}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={prev}
                                    aria-label="Anterior"
                                    className="size-9 rounded-xl border border-[#CBD5E1] hover:border-[#1D6FD8] hover:text-[#1D6FD8] flex items-center justify-center text-[#0F172A] transition cursor-pointer"
                                >
                                    <ArrowLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={next}
                                    aria-label="Siguiente"
                                    className="size-9 rounded-xl border border-[#CBD5E1] hover:border-[#1D6FD8] hover:text-[#1D6FD8] flex items-center justify-center text-[#0F172A] transition cursor-pointer"
                                >
                                    <ArrowRight size={16} />
                                </button>
                            </div>

                            {current.isCtaStep && (
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D6FD8] hover:bg-[#185ec0] text-white text-xs sm:text-sm font-semibold shadow-sm transition"
                                >
                                    <MessageSquare size={15} />
                                    Agendar por WhatsApp
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── FAQ Row Interactiva ────────────────────────────────────────────────── */

function FAQItemRow({ q, a, isLast }: FAQItem & { isLast: boolean }) {
    const [open, setOpen] = useState(false);

    return (
        <div
            className={`rounded-2xl border transition-all duration-200 ${open
                    ? "border-[#1D6FD8]/40 bg-[#F7F9FC]/70 shadow-xs"
                    : `border-[#E2E8F0] bg-white hover:border-[#CBD5E1] ${isLast ? "" : ""}`
                }`}
        >
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer group"
            >
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] group-hover:text-[#1D6FD8] transition-colors">
                    {q}
                </h3>
                <span
                    className={`size-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${open
                            ? "bg-[#1D6FD8] text-white rotate-180"
                            : "bg-[#F7F9FC] text-[#475569] group-hover:bg-[#1D6FD8]/10 group-hover:text-[#1D6FD8]"
                        }`}
                >
                    <ChevronDown size={17} />
                </span>
            </button>
            {open && (
                <div
                    className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 text-base leading-[1.6] text-[#475569]"
                    style={{ animation: "riseIn 0.2s ease-out both" }}
                >
                    <div className="pt-3 border-t border-[#E2E8F0]/80">{a}</div>
                </div>
            )}
        </div>
    );
}

/* ─── Componente Principal (Estructura idéntica, estética elevada) ───────── */

export default function HomePage() {
    const navigate = useNavigate();
    const {
        seo,
        hero,
        problems,
        digitalTwinShowcase,
        energyAuditSection,
        electricalCheckupSection,
        thermographySection,
        cumplimiento,
        stories,
        plans,
        faqs,
        whatsappUrl
    } = HOME_CONTENT;

    usePageMeta(seo.title, seo.description);

    const [selectedDiagnostic, setSelectedDiagnostic] = useState<DiagnosticCardItem | null>(null);
    const [storyIdx, setStoryIdx] = useState(0);
    const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

    const activeStory = stories[storyIdx] || stories[0];
    const activeStoryHasLogo = Boolean(activeStory?.logo) && !brokenLogos[activeStory?.id];

    const handleLogoError = useCallback((id: string) => {
        setBrokenLogos((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    }, []);

    const nextStory = useCallback(() => {
        setStoryIdx((i) => (i + 1) % stories.length);
    }, [stories.length]);

    const prevStory = useCallback(() => {
        setStoryIdx((i) => (i - 1 + stories.length) % stories.length);
    }, [stories.length]);

    const problemIcons = [Cpu, FileWarning, Flame, Activity];
    const standardIcons = [ShieldCheck, Zap, Activity];

    /* Tres diagnósticos con sus respectivas imágenes y pasos */
    const threeDiagnostics: DiagnosticCardItem[] = [
        {
            id: "diag-recibo",
            badge: "Auditoría Energética",
            icon: Zap,
            accentColor: "#1D6FD8",
            title: "¿Sabes por qué pagas lo que pagas en tu recibo de energía?",
            description: "Diagnóstico paso a paso de tu consumo, cargo por cargo.",
            ctaLabel: "Diagnosticar mi recibo",
            slides: energyAuditSection.steps.map((s) => ({
                id: s.id,
                stepNumber: s.stepNumber,
                tag: s.tag,
                title: s.title,
                subtitle: s.subtitle,
                detail: s.solutionDetail,
                image: resolvePublicAsset(s.image),
                imageAlt: s.imageAlt,
                checklist: s.checklist,
                isCtaStep: s.isCtaStep
            }))
        },
        {
            id: "diag-chequeo",
            badge: "Chequeo Eléctrico",
            icon: HeartPulse,
            accentColor: "#0EA5E9",
            title: "Tus equipos también se enferman",
            description: "Somos sus médicos: los diagnosticamos para que vivan más años y funcionen bien.",
            ctaLabel: "Agendar chequeo",
            slides: electricalCheckupSection.steps.map((s) => ({
                id: s.id,
                stepNumber: s.stepNumber,
                tag: s.phaseLabel,
                title: s.title,
                subtitle: s.subtitle,
                detail: s.detail,
                image: resolvePublicAsset(s.image),
                imageAlt: s.imageAlt,
                checklist: s.checklist,
                isCtaStep: s.isCtaStep
            }))
        },
        {
            id: "diag-termografia",
            badge: "Termografía Nivel 2 ITC",
            icon: Thermometer,
            accentColor: "#2563EB",
            title: "Muchas paradas no programadas empiezan con un punto caliente",
            description:
                "Inspección termográfica certificada por técnico Nivel 2 ITC, con hallazgos activos en VoltGuard.",
            ctaLabel: "Solicitar inspección",
            slides: thermographySection.steps.map((s) => ({
                id: s.id,
                stepNumber: s.stepNumber,
                tag: s.phaseLabel,
                title: s.title,
                subtitle: s.subtitle,
                detail: s.detail,
                image: resolvePublicAsset(s.image),
                imageAlt: s.imageAlt,
                checklist: s.standards?.map((st) => `${st.title}: ${st.description}`),
                isCtaStep: s.isCtaStep
            }))
        }
    ];

    const heroImageSrc = resolvePublicAsset(hero.image) || "/hero-technician3.webp";
    const digitalTwinImageSrc =
        resolvePublicAsset(digitalTwinShowcase.steps[0]?.image) ||
        "/banners/digitalTwinShowcase/banner_C4_1_Por_que.png";

    return (
        <div className="min-h-screen bg-[#FFFFFF] text-[#0F172A] font-sans antialiased selection:bg-[#1D6FD8]/15 selection:text-[#1D6FD8]">
            <InjectStyles />

            {/* ── 1. HERO (Fondo #F7F9FC con Blueprint Grid) ───────────────── */}
            <section className="relative pt-28 pb-20 px-6 bg-[#F7F9FC] bg-blueprint-grid overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 right-1/4 w-[480px] h-[480px] rounded-full bg-[#1D6FD8]/[0.07] blur-3xl"
                />

                <div className="relative max-w-[1200px] mx-auto flex flex-wrap gap-12 items-center">
                    <div className="flex-1 basis-[480px] flex flex-col gap-6">
                        <div className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-white border border-[#1D6FD8]/20 shadow-2xs">
                            <span className="relative flex size-2">
                                <span
                                    className="absolute inline-flex h-full w-full rounded-full bg-[#1D6FD8]"
                                    style={{ animation: "pulseRing 2.2s infinite" }}
                                />
                                <span className="relative inline-flex rounded-full size-2 bg-[#1D6FD8]" />
                            </span>
                            <span className="text-[12px] font-bold tracking-[0.08em] uppercase text-[#1D6FD8]">
                                Gemelo digital para tableros eléctricos
                            </span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] font-extrabold text-[#0F172A] tracking-tight">
                            Su tablero eléctrico ahora tiene un{" "}
                            <span className="relative inline-block text-[#1D6FD8]">
                                gemelo digital
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 240 12"
                                    fill="none"
                                    className="absolute -bottom-1.5 left-0 w-full h-3 text-[#1D6FD8]/30"
                                >
                                    <path
                                        d="M2 9C65 3 175 3 238 9"
                                        stroke="currentColor"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                        </h1>

                        <p className="text-lg sm:text-[19px] leading-[1.6] text-[#334155] max-w-[560px]">
                            Expediente técnico consultable en todo momento: medición, termografía y documentación lista para su ITSE.
                        </p>

                        <div className="flex flex-wrap gap-3.5 pt-1">
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2.5 bg-[#1D6FD8] hover:bg-[#185ec0] text-white px-6 py-4 rounded-xl font-semibold text-base shadow-lg shadow-[#1D6FD8]/20 hover:shadow-xl hover:shadow-[#1D6FD8]/25 hover:-translate-y-0.5 transition-all"
                            >
                                <MessageSquare size={18} />
                                Agendar diagnóstico por WhatsApp
                            </a>

                            <button
                                type="button"
                                onClick={() => navigate(hero.secondaryCta?.path || "/auth")}
                                className="inline-flex items-center justify-center gap-2 border-[1.5px] border-[#CBD5E1] hover:border-[#1D6FD8] text-[#0F172A] hover:text-[#1D6FD8] bg-white px-6 py-4 rounded-xl font-semibold text-base shadow-2xs hover:-translate-y-0.5 transition-all cursor-pointer"
                            >
                                Ver la plataforma
                                <ArrowRight size={17} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 basis-[420px] relative">
                        <div className="min-h-[360px] sm:min-h-[420px] bg-[#E2E8F0] rounded-2xl overflow-hidden shadow-xl shadow-slate-900/10 border border-white">
                            <img
                                src={heroImageSrc}
                                alt={hero.imageAlt || "Técnico con tablet junto al tablero eléctrico"}
                                className="w-full h-full min-h-[360px] sm:min-h-[420px] object-cover object-center"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 2. LOGOS DE CLIENTES (Logo opcional, fallback a nombre) ──── */}
            <section className="py-10 px-6 border-b border-[#E2E8F0] bg-[#FFFFFF]">
                <div className="max-w-[1200px] mx-auto flex flex-wrap gap-6 justify-between items-center">
                    <div className="flex-1 basis-[320px] flex items-center gap-3">
                        <span className="h-8 w-1 rounded-full bg-[#1D6FD8]" />
                        <p className="text-[15px] font-semibold text-[#475569] leading-snug">
                            Empresas que ya gestionan sus tableros con VoltGuard
                        </p>
                    </div>

                    <div className="flex-[2] basis-[480px] flex flex-wrap gap-3.5 items-center">
                        {stories.map((st) => {
                            const hasLogo = Boolean(st.logo) && !brokenLogos[st.id];
                            return (
                                <div
                                    key={st.id}
                                    className="flex-1 basis-[140px] h-20 border border-[#E2E8F0] hover:border-[#1D6FD8]/40 rounded-xl px-4 flex items-center justify-center bg-[#F7F9FC]/50 hover:bg-white hover:shadow-sm transition-all group"
                                >
                                    {hasLogo ? (
                                        <img
                                            src={resolvePublicAsset(st.logo)}
                                            alt={st.company}
                                            loading="lazy"
                                            onError={() => handleLogoError(st.id)}
                                            className="max-h-12 w-auto object-contain transition duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <span className="text-base font-extrabold text-[#0F172A] group-hover:text-[#1D6FD8] tracking-tight text-center transition-colors">
                                            {st.company}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 3. EL PROBLEMA (4 Cards con numeración técnica e iconos) ─── */}
            <section className="py-[88px] px-6 bg-[#FFFFFF]">
                <div className="max-w-[1200px] mx-auto flex flex-col gap-12">
                    <div className="max-w-[720px] space-y-3">
                        <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#1D6FD8]">
                            El costo oculto del papel
                        </span>
                        <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold text-[#0F172A] tracking-tight">
                            Lo que cuesta seguir gestionando tableros en papel
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-5">
                        {problems.map((item, index) => {
                            const Icon = problemIcons[index % problemIcons.length];
                            return (
                                <div
                                    key={item.id}
                                    className="flex-1 basis-[260px] border border-[#E2E8F0] hover:border-[#1D6FD8]/40 rounded-2xl p-7 flex flex-col justify-between gap-5 bg-white hover:shadow-lg hover:shadow-slate-900/[0.04] hover:-translate-y-1 transition-all duration-200 group"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="size-11 rounded-xl bg-[#F7F9FC] group-hover:bg-[#1D6FD8]/10 text-[#0F172A] group-hover:text-[#1D6FD8] border border-[#E2E8F0] group-hover:border-[#1D6FD8]/20 flex items-center justify-center transition-colors">
                                                <Icon size={20} />
                                            </div>
                                            <span className="text-xs font-extrabold tracking-widest text-slate-300 group-hover:text-[#1D6FD8]/60 transition-colors">
                                                0{index + 1}
                                            </span>
                                        </div>

                                        <h3 className="text-[20px] font-bold text-[#0F172A] leading-snug">
                                            {item.title}
                                        </h3>
                                        <p className="text-base leading-[1.55] text-[#475569]">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="h-1 w-10 rounded-full bg-slate-100 group-hover:w-full group-hover:bg-[#1D6FD8] transition-all duration-300" />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 4. DEL TABLERO FÍSICO AL EXPEDIENTE DIGITAL (#F7F9FC) ─────── */}
            <section className="py-[88px] px-6 bg-[#F7F9FC] border-y border-[#E2E8F0]/70">
                <div className="max-w-[1200px] mx-auto flex flex-wrap gap-12 items-center">
                    <div className="flex-1 basis-[420px] relative">
                        <div className="min-h-[360px] bg-[#E2E8F0] rounded-2xl overflow-hidden shadow-lg shadow-slate-900/10 border border-white">
                            <img
                                src={digitalTwinImageSrc}
                                alt={
                                    digitalTwinShowcase.steps[0]?.imageAlt ||
                                    "Comparación entre tablero físico y gemelo digital en VoltGuard"
                                }
                                loading="lazy"
                                className="w-full h-full min-h-[360px] object-cover object-center"
                            />
                        </div>
                    </div>

                    <div className="flex-1 basis-[480px] flex flex-col gap-[22px]">
                        <span className="text-[13px] font-bold tracking-[0.08em] uppercase text-[#1D6FD8]">
                            Del tablero físico al expediente digital
                        </span>

                        <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold text-[#0F172A] tracking-tight">
                            ¿Por qué tu tablero eléctrico debería tener un gemelo digital?
                        </h2>

                        <p className="text-[17px] leading-[1.6] text-[#334155]">
                            Medimos calidad de energía, termografía y arco eléctrico. Preparamos la documentación para Defensa Civil. Un expediente consultable en cualquier momento.
                        </p>

                        <ul className="space-y-3 pt-1">
                            {[
                                "Medición de calidad de energía",
                                "Termografía infrarroja",
                                "Documentación para Defensa Civil"
                            ].map((point) => (
                                <li
                                    key={point}
                                    className="flex items-center gap-3 text-base text-[#0F172A] font-semibold bg-white px-4 py-3 rounded-xl border border-[#E2E8F0] shadow-2xs"
                                >
                                    <span className="size-6 rounded-full bg-[#1D6FD8]/10 text-[#1D6FD8] flex items-center justify-center shrink-0">
                                        <Check size={14} strokeWidth={3} />
                                    </span>
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* ── 5. TRES DIAGNÓSTICOS PARA SU OPERACIÓN (Con visor de 5 pasos) */}
            <section className="py-[88px] px-6 bg-[#FFFFFF]">
                <div className="max-w-[1200px] mx-auto flex flex-col gap-12">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="space-y-2 max-w-[720px]">
                            <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#1D6FD8]">
                                Rutas de diagnóstico interactivo
                            </span>
                            <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold text-[#0F172A] tracking-tight">
                                Tres diagnósticos para su operación
                            </h2>
                        </div>
                        <p className="text-sm font-medium text-[#64748B]">
                            Selecciona una tarjeta para explorar los 5 pasos →
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-6">
                        {threeDiagnostics.map((diag) => {
                            const Icon = diag.icon;
                            return (
                                <button
                                    key={diag.id}
                                    type="button"
                                    onClick={() => setSelectedDiagnostic(diag)}
                                    className="flex-1 basis-[300px] text-left border border-[#E2E8F0] hover:border-[#1D6FD8] rounded-2xl p-8 flex flex-col justify-between gap-6 bg-white hover:bg-[#F7F9FC]/60 shadow-2xs hover:shadow-xl hover:shadow-[#1D6FD8]/[0.08] hover:-translate-y-1 transition-all duration-200 cursor-pointer group relative overflow-hidden"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1D6FD8]/10 text-[#1D6FD8] text-xs font-bold">
                                                <Icon size={13} />
                                                {diag.badge}
                                            </span>
                                            <span className="text-[11px] font-bold text-[#64748B] bg-[#F7F9FC] px-2.5 py-1 rounded-md border border-[#E2E8F0]">
                                                5 pasos
                                            </span>
                                        </div>

                                        <h3 className="text-[22px] leading-[1.3] font-extrabold text-[#0F172A] group-hover:text-[#1D6FD8] transition-colors">
                                            {diag.title}
                                        </h3>

                                        <p className="text-base leading-[1.55] text-[#475569]">
                                            {diag.description}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between w-full">
                                        <span className="font-bold text-sm text-[#1D6FD8]">
                                            {diag.ctaLabel}
                                        </span>
                                        <span className="size-8 rounded-full bg-[#1D6FD8]/10 group-hover:bg-[#1D6FD8] text-[#1D6FD8] group-hover:text-white flex items-center justify-center transition-colors">
                                            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 6. UN SOLO EXPEDIENTE PARA ITSE, CNE Y NFPA (Fondo #0F172A) ─ */}
            <section className="py-[88px] px-6 bg-[#0F172A] bg-dark-grid text-[#FFFFFF] relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 left-1/3 w-[520px] h-[300px] rounded-full bg-[#1D6FD8]/20 blur-3xl"
                />

                <div className="relative max-w-[1200px] mx-auto flex flex-col gap-12">
                    <div className="space-y-3 max-w-[720px]">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                            <ShieldCheck size={14} /> Respaldo normativo
                        </span>
                        <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold tracking-tight">
                            Un solo expediente para ITSE, CNE y NFPA
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-5">
                        {cumplimiento.map((card, index) => {
                            const Icon = standardIcons[index % standardIcons.length];
                            return (
                                <div
                                    key={card.id}
                                    className="flex-1 basis-[260px] bg-white/[0.03] hover:bg-white/[0.06] border border-[#334155] hover:border-[#60A5FA]/50 rounded-2xl p-7 flex flex-col gap-4 transition-all duration-200"
                                >
                                    <div className="size-11 rounded-xl bg-[#1D6FD8]/20 border border-[#1D6FD8]/40 text-[#60A5FA] flex items-center justify-center">
                                        <Icon size={21} />
                                    </div>
                                    <h3 className="text-[20px] font-bold text-white">
                                        {card.title}
                                    </h3>
                                    <p className="text-base leading-[1.6] text-[#CBD5E1]">
                                        {card.items.join(" · ")}.
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 7. TESTIMONIO / CASO DE ÉXITO REAL ───────────────────────── */}
            <section className="py-[88px] px-6 bg-[#FFFFFF]">
                <div className="max-w-[960px] mx-auto flex flex-col gap-8 text-center items-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7F9FC] border border-[#E2E8F0] text-[12px] font-bold tracking-[0.08em] uppercase text-[#475569]">
                        <Sparkles size={13} className="text-[#1D6FD8]" />
                        Caso de éxito · {activeStory.company} ({activeStory.sector})
                    </div>

                    <blockquote
                        key={activeStory.id}
                        className="text-2xl sm:text-[28px] leading-[1.42] font-bold text-[#0F172A] max-w-[840px]"
                        style={{ animation: "riseIn 0.3s ease-out both" }}
                    >
                        &ldquo;{activeStory.tagline}. {activeStory.solution}&rdquo;
                    </blockquote>

                    {/* Fotografía limpia con logo opcional o solo nombre */}
                    <div className="w-full relative rounded-2xl overflow-hidden bg-[#E2E8F0] border border-[#E2E8F0] shadow-md h-80 sm:h-96 group">
                        <img
                            key={activeStory.image}
                            src={resolvePublicAsset(activeStory.image)}
                            alt={`Instalación de ${activeStory.company}`}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

                        <div className="absolute bottom-4 left-4 inline-flex items-center gap-3 bg-white/95 backdrop-blur-md rounded-xl px-4 py-2.5 border border-white/80 shadow-lg">
                            {activeStoryHasLogo && (
                                <img
                                    src={resolvePublicAsset(activeStory.logo)}
                                    alt={activeStory.company}
                                    onError={() => handleLogoError(activeStory.id)}
                                    className="h-8 w-auto object-contain"
                                />
                            )}
                            <div className="text-left">
                                <p className="text-sm font-extrabold text-[#0F172A] leading-tight">
                                    {activeStory.company}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Controles e indicadores de casos */}
                    <div className="flex items-center justify-center gap-4 pt-1">
                        <button
                            type="button"
                            onClick={prevStory}
                            aria-label="Caso anterior"
                            className="size-10 rounded-full border border-[#CBD5E1] hover:border-[#1D6FD8] bg-white flex items-center justify-center text-[#475569] hover:text-[#1D6FD8] shadow-2xs transition cursor-pointer"
                        >
                            <ArrowLeft size={16} />
                        </button>

                        <div className="flex items-center gap-2">
                            {stories.map((st, idx) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setStoryIdx(idx)}
                                    aria-label={`Ver caso ${st.company}`}
                                    className={`h-2 rounded-full transition-all cursor-pointer ${idx === storyIdx
                                            ? "w-7 bg-[#1D6FD8]"
                                            : "w-2 bg-slate-300 hover:bg-slate-400"
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={nextStory}
                            aria-label="Siguiente caso"
                            className="size-10 rounded-full border border-[#CBD5E1] hover:border-[#1D6FD8] bg-white flex items-center justify-center text-[#475569] hover:text-[#1D6FD8] shadow-2xs transition cursor-pointer"
                        >
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </section>

            {/* ── 8. PLANES (Fondo #F7F9FC) ────────────────────────────────── */}
            <section id="pricing" className="py-[88px] px-6 bg-[#F7F9FC] border-y border-[#E2E8F0]/70">
                <div className="max-w-[1200px] mx-auto flex flex-col gap-12">
                    <div className="flex flex-col gap-3 max-w-[720px]">
                        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#1D6FD8]">
                            Planes y alcance
                        </span>
                        <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold text-[#0F172A] tracking-tight">
                            Elija el plan que necesita su expediente
                        </h2>
                        <p className="text-[17px] text-[#475569]">
                            Empiece gratis con un tablero. Cotizamos el plan empresarial según el número de tableros.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-6">
                        {plans.map((plan: Plan) => {
                            const isFeatured = Boolean(plan.featured);
                            return (
                                <div
                                    key={plan.id}
                                    className={`relative flex-1 basis-[360px] bg-[#FFFFFF] rounded-2xl p-9 flex flex-col gap-5 transition-all duration-200 ${isFeatured
                                            ? "border-2 border-[#1D6FD8] shadow-xl shadow-[#1D6FD8]/10"
                                            : "border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-2xs"
                                        }`}
                                >
                                    {isFeatured && (
                                        <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1D6FD8] text-white text-xs font-bold uppercase tracking-wider">
                                            Recomendado para plantas
                                        </span>
                                    )}

                                    <div className="space-y-1">
                                        <h3 className="text-[22px] font-bold text-[#0F172A]">
                                            {plan.name}
                                        </h3>
                                        <p className="text-sm text-[#64748B]">{plan.subLabel}</p>
                                    </div>

                                    <p className="text-4xl sm:text-[42px] font-extrabold text-[#0F172A] tracking-tight">
                                        {plan.priceLabel}
                                    </p>

                                    <ul className="space-y-3 text-base text-[#334155] flex-grow pt-2 border-t border-[#E2E8F0]">
                                        {plan.features.map((feat, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5">
                                                <span
                                                    className={`mt-1 size-5 rounded-full flex items-center justify-center shrink-0 ${isFeatured
                                                            ? "bg-[#1D6FD8]/15 text-[#1D6FD8]"
                                                            : "bg-slate-100 text-[#475569]"
                                                        }`}
                                                >
                                                    <Check size={12} strokeWidth={3} />
                                                </span>
                                                <span>{feat}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <button
                                        type="button"
                                        onClick={() => navigate(plan.path)}
                                        className={`w-full py-4 px-5 rounded-xl font-bold text-center transition-all cursor-pointer ${isFeatured
                                                ? "bg-[#1D6FD8] hover:bg-[#185ec0] text-white shadow-md shadow-[#1D6FD8]/20 hover:-translate-y-0.5"
                                                : "border-[1.5px] border-[#1D6FD8] text-[#1D6FD8] hover:bg-[#1D6FD8]/5"
                                            }`}
                                    >
                                        {plan.cta}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 9. PREGUNTAS FRECUENTES ──────────────────────────────────── */}
            <section className="py-[88px] px-6 bg-[#FFFFFF]">
                <div className="max-w-[900px] mx-auto flex flex-col gap-8">
                    <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#1D6FD8]">
                            Resolvemos tus dudas
                        </span>
                        <h2 className="text-3xl sm:text-[40px] leading-[1.15] font-extrabold text-[#0F172A] tracking-tight">
                            Preguntas frecuentes
                        </h2>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        {faqs.map((faq, idx) => (
                            <FAQItemRow
                                key={idx}
                                q={faq.q}
                                a={faq.a}
                                isLast={idx === faqs.length - 1}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 10. CTA FINAL (Fondo #1D6FD8) ────────────────────────────── */}
            <section className="py-[88px] px-6 bg-[#1D6FD8] bg-dark-grid text-[#FFFFFF] relative overflow-hidden">
                <div className="relative max-w-[1200px] mx-auto flex flex-wrap gap-8 items-center justify-between">
                    <div className="flex-1 basis-[480px] flex flex-col gap-4">
                        <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider">
                            Empieza hoy con VoltGuard
                        </span>
                        <h2 className="text-3xl sm:text-[44px] leading-[1.1] font-extrabold tracking-tight">
                            Deje de archivar papeles
                        </h2>
                        <p className="text-lg sm:text-[19px] leading-[1.5] text-[#E0F2FE]">
                            Gestione su energía y su huella de carbono.
                        </p>
                    </div>

                    <div className="flex-1 basis-[300px] flex flex-col gap-3.5">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2.5 bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] py-4 px-6 rounded-xl font-bold text-center shadow-lg hover:-translate-y-0.5 transition-all"
                        >
                            <MessageSquare size={18} className="text-[#1D6FD8]" />
                            Agendar por WhatsApp
                        </a>

                        <button
                            type="button"
                            onClick={() => navigate("/technical-sheet")}
                            className="inline-flex items-center justify-center gap-2 border-[1.5px] border-[#FFFFFF]/80 hover:border-[#FFFFFF] hover:bg-white/10 text-[#FFFFFF] py-4 px-6 rounded-xl font-semibold text-center transition-all cursor-pointer"
                        >
                            <Download size={18} />
                            Descargar datasheet (PDF)
                        </button>
                    </div>
                </div>
            </section>

            {/* Modal interactivo de 5 pasos al pulsar en cualquiera de los 3 diagnósticos */}
            <DiagnosticDetailModal
                item={selectedDiagnostic}
                onClose={() => setSelectedDiagnostic(null)}
                whatsappUrl={whatsappUrl}
            />
        </div>
    );
}