import {
    Activity,
    Award,
    Building2,
    CheckCircle2,
    FileText,
    HeartPulse,
    ShieldCheck,
    Truck,
    Zap,
    type LucideIcon
} from "lucide-react";

import sikaLogo from "/companies_logo/sika.webp";
import volvoLogo from "/companies_logo/volvo.webp";
import indelatLogo from "/companies_logo/indelat.webp";

import sikaImage from "/companies_portraits/sika-lurin.webp";
import volvoImage from "/companies_portraits/volvo-lurin.webp";
import laminadosImage from "/companies_portraits/laminados.webp";
import indelatImage from "/companies_portraits/indelat.webp";

export interface HeroCarouselBanner {
    id: string;
    eyebrow: string;
    title: string;
    highlightWord?: string;
    subtitle: string;
    badge: string;
    image: string;
    alt: string;
    layoutVariant: "hero-left" | "top-pill" | "split-bottom" | "badge-right" | "cta-checklist";
    bullets?: string[];
    primaryCta?: { label: string; href?: string; path?: string; isExternal?: boolean };
    secondaryCta?: { label: string; path: string };
}

export interface Problems {
    id: string;
    title: string;
    description: string;
    image: string;
}

export interface Stat {
    id: string;
    target: number;
    prefix?: string;
    suffix: string;
    label: string;
}

export interface Plan {
    id: "basic" | "enterprise";
    name: string;
    badge?: string;
    priceLabel: string;
    subLabel: string;
    sectorTag: string;
    sectorColor: string;
    description: string;
    featured: boolean;
    features: string[];
    cta: string;
    path: string;
}

export interface Metric {
    label: string;
    value: string;
    icon: LucideIcon;
}

export interface Story {
    id: string;
    company: string;
    logo?: string;
    sector: string;
    sectorIcon: LucideIcon;
    image: string;
    sectorColor: string;
    tagline: string;
    challenge: string;
    solution: string;
    metrics: Metric[];
    accentColor: string;
    year: string;
}

export interface FAQItem {
    q: string;
    a: string;
}

export interface EnergyAuditStep {
    id: string;
    stepNumber: string;
    tag: string;
    title: string;
    highlightWord: string;
    subtitle: string;
    painMetric: string;
    solutionDetail: string;
    image: string;
    imageAlt: string;
    isCtaStep?: boolean;
    checklist?: string[];
    analogy?: {
        labelA: string;
        valueA: string;
        labelB: string;
        valueB: string;
    };
}

export interface ElectricalCheckupStep {
    id: string;
    stepNumber: string;
    phaseLabel: string;
    title: string;
    highlightWord: string;
    subtitle: string;
    detail: string;
    image: string;
    imageAlt: string;
    clinicalMetrics?: {
        iticSummary: string;
        peakThdu: string;
        peakTime: string;
        avgThdu: string;
        limitThdu: string;
        standardLabel: string;
    };
    checklist?: string[];
    isCtaStep?: boolean;
}

export interface DigitalTwinShowcaseStep {
    id: string;
    stepNumber: string;
    phaseLabel: string;
    title: string;
    highlightWord: string;
    subtitle: string;
    detail: string;
    image: string;
    imageAlt: string;
    comparison?: {
        leftLabel: string;
        rightLabel: string;
        rightPill: string;
        highlights: string[];
    };
    pillars?: {
        category: string;
        title: string;
        description: string;
    }[];
    activeBanner?: string;
    isCtaStep?: boolean;
}

export interface ThermographyStep {
    id: string;
    stepNumber: string;
    phaseLabel: string;
    title: string;
    highlightWord: string;
    subtitle: string;
    detail: string;
    image: string;
    imageAlt: string;
    thermalSnapshot?: {
        boardName: string;
        code: string;
        maxTemp: string;
        spotTemp: string;
        viewModes: string;
    };
    standards?: {
        title: string;
        description: string;
    }[];
    footnote?: string;
    isCtaStep?: boolean;
}

export const HOME_CONTENT = {
    seo: {
        title: "VoltGuard | Gemelo Digital de Tableros Eléctricos y Certificación ITSE - GESENER",
        description:
            "El fin del informe estático. Medimos bajo norma (IEC 61000-4-30, IEEE 519, NFPA 70E/70B), firmamos con Ingeniero CIP y su expediente queda consultable 24/7 con QR en planta."
    },

    whatsappUrl:
        "https://wa.me/51970733451?text=Hola%20GESENER,%20deseo%20agendar%20un%20diagn%C3%B3stico%20el%C3%A9ctrico%20para%20mi%20instalaci%C3%B3n.",
    footnoteStats:
        "* Cifras acumuladas de proyectos ejecutados por GESENER. Sustento disponible a solicitud.",

    /* Cuando tengas las fotos reales en /public, coloca aquí sus rutas (ej. "/qr-tablero-real.webp") */
    realCaptures: {
        qrBoardPhoto: "",
        iticScreenshot: "",
        thduScreenshot: ""
    },

    hero: {
        badge: "CHEQUEO ELÉCTRICO & GEMELO DIGITAL",
        titlePrefix: "Su tablero eléctrico ahora tiene un ",
        titleHighlight: "gemelo digital",
        subtitle:
            "El fin del informe estático. Medimos bajo norma, firmamos el informe y su expediente queda consultable 24/7.",
        primaryCta: { label: "Agendar diagnóstico", path: "/contact-sales?service=chequeo" },
        secondaryCta: { label: "Ver la plataforma", path: "/auth" },
        image: "/hero-technician3.webp",
        imageAlt: "Ingeniero realizando inspección eléctrica ITSE con tablet"
    },

    heroStats: [
        { id: "h1", prefix: "+", target: 3940, suffix: "", label: "Tableros con expediente digital*" },
        { id: "h2", prefix: "", target: 100, suffix: "%", label: "Inspecciones ITSE aprobadas*" },
        { id: "h3", prefix: "+", target: 250, suffix: "", label: "Certificados con firma CIP*" }
    ] as Stat[],

    carouselBanners: [
        {
            id: "banner-1-por-que-pagas",
            eyebrow: "01 · Eficiencia Energética",
            title: "¿Sabes por qué pagas lo que pagas en tu recibo de energía?",
            highlightWord: "por qué pagas",
            subtitle:
                "Identifica sobrecostos en tus tableros eléctricos con mediciones reales y expediente digital 24/7.",
            badge: "VoltGuard · Gemelo Digital",
            image: "../../../public/banners/banner_1_Gancho.png",
            alt: "¿Sabes por qué pagas lo que pagas en tu recibo de energía?",
            layoutVariant: "hero-left",
            primaryCta: { label: "Agendar diagnóstico", path: "/contact-sales?service=chequeo" },
            secondaryCta: { label: "Ver la plataforma", path: "/auth" }
        },
        {
            id: "banner-2-energia-no-usas",
            eyebrow: "02 · Pérdidas Ocultas",
            title: "Hay energía que pagas y no usas",
            highlightWord: "no usas",
            subtitle: "Te mostramos cuánta y dónde se desperdicia en tus circuitos.",
            badge: "Medición en Planta",
            image: "../../../public/banners/banner_2_Armonicos.png",
            alt: "Hay energía que pagas y no usas — Te mostramos cuánta y dónde",
            layoutVariant: "top-pill",
            primaryCta: { label: "Ver la plataforma", path: "/auth" }
        },
        {
            id: "banner-3-reactiva",
            eyebrow: "03 · Factor de Potencia",
            title: "¿Pagas energía reactiva en tu recibo de energía?",
            highlightWord: "energía reactiva",
            subtitle: "Un factor de potencia bajo se cobra. Te decimos por qué y cómo evitarlo.",
            badge: "kW vs kVAR",
            image: "../../../public/banners/banner_3_Reactiva.png",
            alt: "¿Pagas energía reactiva en tu recibo de energía?",
            layoutVariant: "split-bottom",
            primaryCta: { label: "Evaluar reactiva", path: "/contact-sales?service=tarifaria" }
        },
        {
            id: "banner-4-termografia",
            eyebrow: "04 · Mantenimiento Predictivo",
            title: "Lo que se calienta hoy, se para mañana",
            highlightWord: "se para mañana",
            subtitle: "Termografía infrarroja: mantenimiento predictivo, más barato que una parada de planta.",
            badge: "NFPA 70B",
            image: "../../../public/banners/banner_4_Termografia.png",
            alt: "Lo que se calienta hoy, se para mañana — Termografía infrarroja",
            layoutVariant: "badge-right",
            primaryCta: { label: "Agendar termografía", path: "/contact-sales?service=chequeo" }
        },
        {
            id: "banner-5-cta",
            eyebrow: "05 · Diagnóstico + Plataforma",
            title: "Ponle números a tus pérdidas",
            highlightWord: "números",
            subtitle: "Diagnóstico técnico con respaldo CIP y expediente activo en VoltGuard.",
            badge: "GESENER · VoltGuard",
            image: "../../../public/banners/banner_5_CTA.png",
            alt: "Ponle números a tus pérdidas — VoltGuard",
            layoutVariant: "cta-checklist",
            bullets: [
                "Medición en planta",
                "Informe digital firmado por ingeniero colegiado",
                "Plataforma VoltGuard incluida"
            ],
            primaryCta: {
                label: "WhatsApp +51 970 733 451",
                href: "https://wa.me/51970733451?text=Hola%20GESENER%2C%20quiero%20ponerle%20n%C3%BAmeros%20a%20mis%20p%C3%A9rdidas%20energ%C3%A9ticas%20con%20VoltGuard.",
                isExternal: true
            }
        }
    ] as HeroCarouselBanner[],

    trustStandards: [
        "IEC 61000-4-30",
        "NTCSE",
        "IEEE 519",
        "IEEE 1584",
        "NFPA 70E / 70B",
        "ISO 50001",
        "FIRMA CIP"
    ],

    energyAuditSection: {
        badge: "Eficiencia Energética",
        headline: "Diagnóstico paso a paso de tu consumo y recibo eléctrico",
        highlightedHeadline: "paso a paso",
        subheadline:
            "Recorre los 5 puntos clave que explican por qué pagas lo que pagas y cómo llevarlo a números claros en VoltGuard.",
        steps: [
            {
                id: "sabes-por-que",
                stepNumber: "01",
                tag: "Eficiencia Energética",
                title: "¿Sabes por qué pagas lo que pagas en tu recibo de energía?",
                highlightWord: "por qué pagas",
                subtitle: "El recibo no siempre refleja solo lo que tu operación produce.",
                painMetric: "Fugas en el tablero y cargos que pasan desapercibidos.",
                solutionDetail:
                    "Muchas empresas revisan el monto total a fin de mes sin desglosar qué parte corresponde a uso útil, ineficiencia de red o sobrecostos evitables en el tablero.",
                image: "../../../public/banners/energyAuditSection/banner_C1_1_Gancho.png",
                imageAlt: "Tablero eléctrico y recibo de energía con fuga de dinero"
            },
            {
                id: "energia-que-pagas",
                stepNumber: "02",
                tag: "Armónicos y Pérdidas",
                title: "Hay energía que pagas y no usas",
                highlightWord: "no usas",
                subtitle: "Te mostramos cuánta y dónde.",
                painMetric: "Pérdidas por armónicos y consumos que no aportan producción.",
                solutionDetail:
                    "Identificamos qué cargas y tramos de tu instalación generan energía que terminas facturando sin traducirse en trabajo útil para tu planta o local.",
                image: "../../../public/banners/energyAuditSection/banner_C1_2_Armonicos.png",
                imageAlt: "Ingeniero revisando factura eléctrica y reportes de consumo"
            },
            {
                id: "energia-reactiva",
                stepNumber: "03",
                tag: "Factor de Potencia",
                title: "¿Pagas energía reactiva en tu recibo de energía?",
                highlightWord: "energía reactiva",
                subtitle: "Un factor de potencia bajo se cobra. Te decimos por qué y cómo evitarlo.",
                painMetric: "Penalidad en recibo por exceso de energía reactiva.",
                solutionDetail:
                    "Visualizamos la diferencia entre la energía reactiva (que ocupa capacidad sin hacer trabajo útil) y la energía utilizada en tu operación para corregirla a tiempo.",
                image: "../../../public/banners/energyAuditSection/banner_C1_3_Reactiva.png",
                imageAlt: "Comparación de potencia reactiva y potencia real",
                analogy: {
                    labelA: "Energía no útil",
                    valueA: "Potencia Reactiva (kVAR)",
                    labelB: "Energía Utilizada",
                    valueB: "Potencia Real (kW)"
                }
            },
            {
                id: "lo-que-se-calienta",
                stepNumber: "04",
                tag: "Termografía Infrarroja",
                title: "Lo que se calienta hoy, se para mañana",
                highlightWord: "se para mañana",
                subtitle: "Termografía infrarroja: mantenimiento predictivo, más barato que una parada de planta.",
                painMetric: "Calentamiento anómalo previo a fallas y paradas.",
                solutionDetail:
                    "Detectamos puntos calientes en tableros y componentes eléctri  cos mediante cámara térmica antes de que provoquen disparos, daños o detenciones imprevistas.",
                image: "../../../public/banners/energyAuditSection/banner_C1_4_Termografia.png",
                imageAlt: "Especialista con cámara termográfica FLIR inspeccionando tablero"
            },
            {
                id: "ponle-numeros",
                stepNumber: "05",
                tag: "Diagnóstico en Campo",
                title: "Ponle números a tus pérdidas",
                highlightWord: "números",
                subtitle: "Convierte cada hallazgo en un plan técnico medible y respaldado.",
                painMetric: "De la sospecha al expediente técnico con datos reales.",
                solutionDetail:
                    "Integramos la medición en tu instalación, el respaldo profesional y el seguimiento en plataforma para cuantificar exactamente qué estás perdiendo y cómo corregirlo.",
                image: "../../../public/banners/energyAuditSection/banner_C1_5_CTA.png",
                imageAlt: "Revisión de imágenes térmicas en tablet y cámara infrarroja",
                isCtaStep: true,
                checklist: [
                    "Medición en planta",
                    "Informe digital firmado por ingeniero colegiado",
                    "Plataforma VoltGuard incluida"
                ]
            }
        ] as EnergyAuditStep[]
    },

    electricalCheckupSection: {
        badge: "Chequeo Eléctrico",
        headline: "Diagnóstico clínico de tus tableros y equipos críticos",
        highlightedHeadline: "clínico",
        subheadline:
            "De la consulta y medición tipo electrocardiograma hasta la historia clínica y el plan correctivo en VoltGuard.",
        steps: [
            {
                id: "consulta-equipos",
                stepNumber: "01",
                phaseLabel: "Consulta",
                title: "Tus equipos también se enferman",
                highlightWord: "se enferman",
                subtitle:
                    "Somos sus médicos: los diagnosticamos para que vivan más años y funcionen correctamente.",
                detail:
                    "Evaluamos el estado de salud real de tus activos críticos antes de que el desgaste acumulado o las fallas eléctricas comprometan su vida útil y continuidad.",
                image: "../../../public/banners/electricalCheckupSection/banner_C3_1_Consulta.png",
                imageAlt: "Técnica realizando diagnóstico con equipo de medición en sala clínica"
            },
            {
                id: "chequeo-pulso",
                stepNumber: "02",
                phaseLabel: "Chequeo",
                title: "Le tomamos el pulso a tu tablero",
                highlightWord: "a tu tablero",
                subtitle:
                    "Instalamos analizadores de calidad de energía que, como un electrocardiograma, registran tensión, corriente, armónicos y eventos.",
                detail:
                    "Capturamos el comportamiento eléctrico continuo en tus tableros con registro de alta resolución para ver qué ocurre en cada fase y cada ciclo.",
                image: "../../../public/banners/electricalCheckupSection/banner_C3_2_Chequeo.png",
                imageAlt: "Especialista con equipo de protección midiendo en tablero con analizador"
            },
            {
                id: "sintomas-ocultos",
                stepNumber: "03",
                phaseLabel: "Síntomas",
                title: "Encontramos y ubicamos los síntomas",
                highlightWord: "los síntomas",
                subtitle:
                    "Picos, microcortes y sobretensiones que duran menos que un parpadeo. Tú no los percibes, pero dañan tus equipos.",
                detail:
                    "Localizamos eventos transitorios breves que no siempre disparan una protección de inmediato, pero estresan fuentes, variadores, PLCs y tarjetas electrónicas.",
                image: "../../../public/banners/electricalCheckupSection/banner_C3_3_Sintomas.png",
                imageAlt: "Ingeniero inspeccionando tablero y equipos de potencia con instrumento portátil"
            },
            {
                id: "historia-clinica",
                stepNumber: "04",
                phaseLabel: "Historia clínica",
                title: "Tu historia clínica, clara y precisa",
                highlightWord: "clara y precisa",
                subtitle:
                    "VoltGuard muestra tus parámetros eléctricos, como armónicos y variaciones de tensión, de forma ágil, práctica y sencilla.",
                detail:
                    "Contrastamos los eventos frente a la Curva de Tolerancia ITIC y supervisamos la Distorsión Armónica Total de tensión (THD-U) para detectar cuándo se supera el límite permitido.",
                image: "../../../public/banners/electricalCheckupSection/banner_C3_4_Historia_clinica.png",
                imageAlt: "Curva de Tolerancia ITIC y panel de calidad de tensión THD-U en VoltGuard",
                clinicalMetrics: {
                    iticSummary: "Curva ITIC · Fases L1, L2 y L3",
                    peakThdu: "13.83%",
                    peakTime: "Pico máximo a las 12:05 hrs",
                    avgThdu: "9.62%",
                    limitThdu: "5.00%",
                    standardLabel: "IEEE 519 / CNE · BT ≤ 1 kV"
                }
            },
            {
                id: "plan-correctivo",
                stepNumber: "05",
                phaseLabel: "Correctivos",
                title: "Y te damos el mejor plan correctivo",
                highlightWord: "plan correctivo",
                subtitle:
                    "Acciones concretas respaldadas por diagnóstico y seguimiento continuo en plataforma.",
                detail:
                    "Traducimos la historia clínica eléctrica en medidas priorizadas para proteger tus equipos, cumplir la normativa y mantener tu operación bajo control.",
                image: "../../../public/banners/electricalCheckupSection/banner_C3_5_Correctivos.png",
                imageAlt: "Ingeniero revisando diagnóstico en tablet junto a tablero eléctrico",
                checklist: [
                    "Qué corregir y qué potenciar",
                    "La protección que exige la norma",
                    "Todo tu perfil energético, activo en VoltGuard"
                ],
                isCtaStep: true
            }
        ] as ElectricalCheckupStep[]
    },

    digitalTwinShowcase: {
        badge: "Gemelo Digital",
        headline: "Del tablero físico al expediente digital en VoltGuard",
        highlightedHeadline: "expediente digital",
        subheadline:
            "Recorre los 5 pasos para entender por qué conviene digitalizar tu tablero, qué cubre y cómo consultarlo desde tu QR.",
        steps: [
            {
                id: "por-que-gemelo",
                stepNumber: "01",
                phaseLabel: "Por qué",
                title: "¿Por qué tu tablero eléctrico debería tener un gemelo digital?",
                highlightWord: "gemelo digital",
                subtitle:
                    "Compara el tablero tradicional con un tablero respaldado por diagnóstico, trazabilidad y datos vivos.",
                detail:
                    "Pasas de una caja cerrada sin historial a un gemelo digital activo que vincula el estado físico del tablero con indicadores energéticos y normativos.",
                image: "../../../public/banners/digitalTwinShowcase/banner_C4_1_Por_que.png",
                imageAlt: "Comparación entre tablero eléctrico tradicional y su gemelo digital con métricas en VoltGuard",
                comparison: {
                    leftLabel: "El tablero de siempre",
                    rightLabel: "Con su gemelo digital",
                    rightPill: "GEMELO DIGITAL ACTIVO",
                    highlights: [
                        "Consumo de Energía",
                        "Huella de CO₂ · 0.2 t CO₂e evitadas",
                        "Optimización de Tarifa · S/ -10%"
                    ]
                }
            },
            {
                id: "la-respuesta",
                stepNumber: "02",
                phaseLabel: "La respuesta",
                title: "En tu tablero eléctrico hay más que energía",
                highlightWord: "más que energía",
                subtitle: "Como no lo ves, no sabes:",
                detail:
                    "Sin medición ni registro estructurado, se pierden señales clave sobre costos eléctricos, salud de la red y evolución de tus indicadores operativos.",
                image: "../../../public/banners/digitalTwinShowcase/banner_C4_2_La_respuesta.png",
                imageAlt: "Tres claves ocultas en el tablero: gasto energético, calidad de energía e indicadores",
                pillars: [
                    {
                        category: "S/",
                        title: "En qué se gasta tu dinero",
                        description: "Si ahorras o pierdes por tarifa, energía reactiva o potencia contratada."
                    },
                    {
                        category: "Calidad",
                        title: "Cómo está tu calidad de energía",
                        description: "Armónicos y eventos que acortan la vida de tus equipos."
                    },
                    {
                        category: "Indicadores",
                        title: "Qué te dicen tus indicadores",
                        description: "Datos que nadie registra ni vuelve a mirar."
                    }
                ]
            },
            {
                id: "como-funciona",
                stepNumber: "03",
                phaseLabel: "Cómo",
                title: "Gestionamos tu tablero eléctrico y lo digitalizamos en VoltGuard",
                highlightWord: "lo digitalizamos",
                subtitle:
                    "Escanea el QR de tu tablero y consúltalo desde tu celular, tablet o computadora.",
                detail:
                    "Levantamos la información en campo, la ordenamos en tu expediente digital y la vinculamos con el código QR del tablero para acceder al instante cuando lo necesites.",
                image: "../../../public/banners/digitalTwinShowcase/banner_C4_3_Como.png",
                imageAlt: "Especialista con equipo de protección midiendo dentro de un tablero eléctrico"
            },
            {
                id: "que-incluye",
                stepNumber: "04",
                phaseLabel: "Qué",
                title: "Un solo equipo. Todo tu tablero, digital.",
                highlightWord: "Todo tu tablero, digital.",
                subtitle:
                    "Mantenimiento predictivo, seguridad eléctrica y cumplimiento normativo centralizados.",
                detail:
                    "Integramos medición y evaluación técnica bajo un mismo marco para mantener un expediente claro y trazable en el tiempo.",
                image: "../../../public/banners/digitalTwinShowcase/banner_C4_4_Que.png",
                imageAlt: "Pilares de mantenimiento predictivo NFPA 70B, seguridad NFPA 70E y Defensa Civil",
                pillars: [
                    {
                        category: "Mantenimiento predictivo",
                        title: "Power quality y termografía infrarroja",
                        description: "Medimos para anticipar fallas, según NFPA 70B."
                    },
                    {
                        category: "Seguridad",
                        title: "Riesgo de arco y choque eléctrico",
                        description: "Lo evaluamos según NFPA 70E."
                    },
                    {
                        category: "Cumplimiento",
                        title: "Documentación para Defensa Civil",
                        description: "La preparamos para tu inspección."
                    }
                ],
                activeBanner:
                    "Todo en un expediente digital activo: lo consultas 24/7, lo analizas y le sigues la trazabilidad."
            },
            {
                id: "cierre-digitaliza",
                stepNumber: "05",
                phaseLabel: "Cierre",
                title: "¿Listo para digitalizar tu tablero?",
                highlightWord: "digitalizar tu tablero",
                subtitle: "Agenda tu diagnóstico y te decimos por dónde empezar.",
                detail:
                    "Coordina con nuestro equipo técnico para evaluar tus tableros, priorizar acciones y activar su expediente en VoltGuard.",
                image: "../../../public/banners/digitalTwinShowcase/banner_C4_5_Cierre.png",
                imageAlt: "Especialista revisando datos del analizador de red en laptop de escritorio",
                isCtaStep: true
            }
        ] as DigitalTwinShowcaseStep[]
    },

    thermographySection: {
        badge: "Termografía",
        headline: "Inspección térmica y gestión activa en VoltGuard",
        highlightedHeadline: "gestión activa",
        subheadline:
            "Recorre los 5 pasos desde la detección de puntos calientes hasta el análisis lado a lado en plataforma y el respaldo normativo.",
        steps: [
            {
                id: "por-que-termografia",
                stepNumber: "01",
                phaseLabel: "Por qué",
                title: "Muchas paradas no programadas empiezan con un punto caliente.",
                highlightWord: "un punto caliente.",
                subtitle: "Empieza como unos grados de más. Termina en una parada de planta.",
                detail:
                    "Un calentamiento localizado en conexiones, bornes o barras puede evolucionar sin aviso hasta provocar fallas mayores o detenciones operativas costosas.",
                image: "../../../public/banners/ThermographySection/banner_C5_1_Por_que.png",
                imageAlt: "Tablero eléctrico con signos de calentamiento y humo en planta industrial"
            },
            {
                id: "solucion-termografia",
                stepNumber: "02",
                phaseLabel: "La solución",
                title: "La termografía detecta las fallas térmicas cuando aún son incipientes.",
                highlightWord: "cuando aún son incipientes.",
                subtitle: "Sin contacto, sin detener la producción y con tus equipos operando a carga real.",
                detail:
                    "Al medir en condiciones reales de operación, identificamos anomalías térmicas tempranas para programar intervenciones preventivas sin interrumpir tu turno.",
                image: "../../../public/banners/ThermographySection/banner_C5_2_La_solucion.png",
                imageAlt: "Especialista utilizando cámara termográfica FLIR en tablero energizado"
            },
            {
                id: "gestion-voltguard",
                stepNumber: "03",
                phaseLabel: "VoltGuard",
                title: "Un informe termográfico en PDF se archiva. En VoltGuard, se gestiona.",
                highlightWord: "En VoltGuard, se gestiona.",
                subtitle:
                    "Imagen térmica y visual, lado a lado. Analizas cada punto dentro de VoltGuard, junto con tus demás mediciones eléctricas.",
                detail:
                    "Centraliza la captura infrarroja y la fotografía visual de cada tablero dentro de tu expediente digital para revisar temperaturas y dar seguimiento continuo.",
                image: "../../../public/banners/ThermographySection/banner_C5_3_VoltGuard.png",
                imageAlt: "Vista en VoltGuard del Tablero General TG-01 con termografía interactiva y foto visual lado a lado",
                thermalSnapshot: {
                    boardName: "TABLERO GENERAL TG-01",
                    code: "ELC-MIR-TE-001",
                    maxTemp: "MAX 33.1 °C",
                    spotTemp: "32.55 °C",
                    viewModes: "Termografía Interactiva + Cámara Visual FLIR"
                }
            },
            {
                id: "respaldo-tecnico",
                stepNumber: "04",
                phaseLabel: "Respaldo",
                title: "Lo inspeccionan termógrafos certificados Nivel 2 ITC*",
                highlightWord: "Nivel 2 ITC*",
                subtitle:
                    "Metodología técnica, equipos especializados y apego a normas internacionales de mantenimiento y seguridad.",
                detail:
                    "Cada inspección combina criterio especializado con protocolos definidos para evaluar condiciones térmicas y riesgos asociados en campo.",
                image: "../../../public/banners/ThermographySection/banner_C5_4_Respaldo.png",
                imageAlt: "Respaldo de termógrafos certificados Nivel 2 ITC, equipos de alta resolución y normas NFPA 70B y NFPA 70E",
                standards: [
                    {
                        title: "Equipos termográficos y drones de alta resolución",
                        description: "Portátiles y aéreos: miden la temperatura de cada punto."
                    },
                    {
                        title: "Procedimientos bajo NFPA 70B",
                        description: "Estándar de mantenimiento predictivo de equipos eléctricos."
                    },
                    {
                        title: "Ejecución de trabajos bajo NFPA 70E",
                        description: "Estándar de seguridad para intervenir equipos energizados."
                    }
                ],
                footnote: "* ITC: Infrared Training Center. Certificación de termógrafos bajo ISO 18436-7."
            },
            {
                id: "cierre-termografia",
                stepNumber: "05",
                phaseLabel: "Cierre",
                title: "Agenda la termografía de tus tableros eléctricos.",
                highlightWord: "de tus tableros eléctricos.",
                subtitle: "Recibe y analiza tus hallazgos en VoltGuard.",
                detail:
                    "Coordina la inspección térmica de tus tableros y mantén tus registros y observaciones organizados dentro de la plataforma.",
                image: "../../../public/banners/ThermographySection/banner_C5_5_Cierre.png",
                imageAlt: "Especialista con casco y cámara termográfica lista para inspección en campo",
                isCtaStep: true
            }
        ] as ThermographyStep[]
    },

    problems: [
        {
            id: "Fuga_de_conocimiento",
            title: "Fuga de conocimiento",
            description:
                "La rotación de personal técnico se lleva planos, mediciones históricas y criterio operativo en archivos dispersos.",
            image: "../../../public/problems/Fuga_de_conocimiento.jpg"
        },
        {
            id: "Multas_y_clausura_ITSE",
            title: "Multas y clausura ITSE",
            description:
                "Observaciones de Defensa Civil por unifilares desactualizados, falta de firma CIP o rotulación fuera de norma CNE.",
            image: "../../../public/problems/Multas_y_clausura_ITSE.jpg"
        },
        {
            id: "Paradas_imprevistas",
            title: "Paradas imprevistas",
            description:
                "Puntos calientes y fallas de aislamiento que detienen la producción sin alertas tempranas de mantenimiento.",
            image: "../../../public/problems/Paradas_imprevistas.jpg"
        },
        {
            id: "Emisiones_y_sobrecostos_invisibles",
            title: "Emisiones y sobrecostos invisibles",
            description:
                "Energía reactiva penalizada y consumos en hora punta sin trazabilidad para reportes ESG o ISO 50001.",
            image: "../../../public/problems/Emisiones_y_sobrecostos_invisibles.jpg"
        }
    ] as Problems[],

    symptoms: [
        {
            title: "Picos de tensión",
            description:
                "Degradan aislamientos de motores y queman fuentes electrónicas sensibles sin disparar protecciones convencionales."
        },
        {
            title: "Microcortes",
            description:
                "Apagan y reinician PLCs, servidores y variadores de frecuencia en milisegundos, deteniendo líneas completas."
        },
        {
            title: "Sobretensiones",
            description:
                "Someten a tus equipos eléctricos a esfuerzos por encima de su curva de tolerancia ITIC."
        }
    ],

    beforeAfter: {
        before: [
            "Técnico midiendo de forma aislada en campo",
            "Informe estático en Word o PDF entregado por correo",
            "Archivo olvidado sin trazabilidad (cada auditoría empieza de cero)"
        ],
        after: [
            "Medición Clase A (7 días) subida directamente a la nube VoltGuard",
            "Análisis normativo y firma digital de Ingeniero Colegiado (CIP)",
            "Dashboard consultable 24/7 + etiqueta QR adherida en puerta de tablero"
        ]
    },

    digitalTwinSteps: [
        {
            num: "01",
            title: "Medición física",
            description:
                "En campo durante 7 días continuos con analizador de redes Clase A (IEC 61000-4-30)."
        },
        {
            num: "02",
            title: "El QR adherido",
            description:
                "Instalamos la etiqueta con código QR de autenticidad directamente en la puerta del tablero."
        },
        {
            num: "03",
            title: "La tablet del operario",
            description:
                "Lectura en segundos frente al equipo: diagrama unifilar, categoría EPP y últimos hallazgos."
        },
        {
            num: "04",
            title: "Dashboard activo",
            description:
                "Su estudio, curvas ITIC, termografía y certificados con V°B° CIP consultables 24/7."
        }
    ],

    methodology: [
        {
            step: "01",
            badge: "Medición e Instrumental",
            badgeColor: "bg-[#0797d5] text-white",
            accentColor: "#0797d5",
            src: "/Inspeccion_ITSE.jpg",
            title: "Inspección ITSE & Clase A Presencial",
            sub: "Levantamiento de observaciones en campo, revisión técnica de tableros, analizador Clase A (7 días) y pruebas SPAT con instrumentos calibrados."
        },
        {
            step: "02",
            badge: "Norma NFPA 70B / 70E",
            badgeColor: "bg-[#8ccf2f] text-slate-950 font-bold",
            accentColor: "#8ccf2f",
            src: "/thermography_home.webp",
            title: "Análisis Termográfico Predictivo",
            sub: "Detección temprana de puntos calientes, desbalance de fases y cálculo de energía incidente con cámara infrarroja radiométrica."
        },
        {
            step: "03",
            badge: "Firma CIP & QR Validable",
            badgeColor: "bg-slate-800 text-white border border-white/20",
            accentColor: "#0797d5",
            src: "/certification_nfpa_home.jpeg",
            title: "Certificación & Expediente en Nube",
            sub: "Emisión de reportes ejecutivos, diagramas unifilares CNE y dictamen firmado por Ingeniero Colegiado (CIP) vinculado al QR del tablero."
        }
    ],

    otherServiceLines: [
        {
            norm: "CNE · Pliegos OSINERGMIN",
            title: "¿Estás en la tarifa correcta?",
            description:
                "Analizamos tu perfil de carga en hora punta y fuera de punta (HP/HFP), opción tarifaria, potencia contratada y cargos por reactiva.",
            path: "/contact-sales?service=tarifaria"
        },
        {
            norm: "ISO 50001 · GHG Protocol Alcance 2",
            title: "Cada kWh que no se pierde es CO₂ que no se emite",
            description:
                "Construimos tu línea base energética medida, cálculo de t CO₂e evitadas por correctivo y sustento ESG.",
            path: "/contact-sales?service=sostenibilidad"
        },
        {
            norm: "IEC 61724 · CNE",
            title: "Generación propia, medida como corresponde",
            description:
                "Auditoría de plantas fotovoltaicas, análisis de rendimiento, calidad de inyección y diseño de microrredes híbridas.",
            path: "/contact-sales?service=renovables"
        }
    ],

    cumplimiento: [
        {
            id: "itse-cne",
            icon: ShieldCheck,
            title: "Cumplimiento ITSE & CNE",
            badgeColor: "bg-[#0797d5]/10 text-[#0797d5]",
            accentGradient: "from-[#0797d5] to-[#0797d5]/20",
            borderColor: "hover:border-[#0797d5]/40",
            hoverTextColor: "group-hover:text-[#0797d5]",
            checkColor: "text-[#0797d5]",
            items: [
                "Levantamiento de observaciones en campo",
                "Diagramas unifilares y leyendas CNE",
                "Firma de Ingeniero Colegiado (CIP) + QR",
                "Expediente digital listo para Defensa Civil"
            ]
        },
        {
            id: "nfpa-spat",
            icon: Zap,
            title: "Seguridad NFPA 70E / 70B",
            badgeColor: "bg-[#8ccf2f]/15 text-[#528410]",
            accentGradient: "from-[#8ccf2f] to-[#8ccf2f]/20",
            borderColor: "hover:border-[#8ccf2f]/50",
            hoverTextColor: "group-hover:text-[#528410]",
            checkColor: "text-[#8ccf2f]",
            items: [
                "Etiquetas de arco eléctrico (Energía Incidente)",
                "Inspección y termografía infrarroja de precisión",
                "Índice de salud SPAT y tendencia a 5 años",
                "Alertas tempranas para evitar paradas"
            ]
        },
        {
            id: "analytics-energy",
            icon: Activity,
            title: "Analítica & Eficiencia Energética",
            badgeColor: "bg-slate-100 text-slate-800",
            accentGradient: "from-slate-700 to-slate-200",
            borderColor: "hover:border-slate-400/40",
            hoverTextColor: "group-hover:text-slate-800",
            checkColor: "text-slate-700",
            items: [
                "Perfil de consumo y demanda máxima (HP/HFP)",
                "Control de potencia reactiva (Cero penalizaciones)",
                "Estudio de Calidad de Energía (IEC 61000-4-30)",
                "Cálculo de Huella de Carbono (tCO₂eq)"
            ]
        }
    ],

    plans: [
        {
            id: "basic",
            name: "Plan Básico",
            priceLabel: "Gratis",
            subLabel: "01 Tablero Eléctrico",
            sectorTag: "Pequeño Comercio / Bodegas",
            sectorColor: "bg-slate-200 text-slate-700",
            description: "Mapeo y rotulación inicial para pequeños negocios.",
            featured: false,
            cta: "Comenzar Gratis",
            path: "/auth?plan=basic",
            features: [
                "01 Tablero eléctrico registrado",
                "Diagrama unifilar base en PDF",
                "Rotulación / leyenda de circuitos en PDF",
                "Visor web digital VoltGuard"
            ]
        },
        {
            id: "enterprise",
            name: "Plan Empresarial",
            badge: "Alta Exigencia",
            priceLabel: "Contáctenos",
            subLabel: "Más de 05 Tableros Eléctricos",
            sectorTag: "Industria / Plantas / Multi-Sede",
            sectorColor: "bg-[#8ccf2f]/20 text-[#528410]",
            description: "Solución integral de monitoreo, termografía y analítica energética.",
            featured: true,
            cta: "Contactar Ventas",
            path: "/contact-sales?plan=enterprise",
            features: [
                "Más de 05 Tableros eléctricos (Multi-Sede)",
                "Certificación ITSE, diagramas unifilares y firma CIP",
                "Inspección termográfica infrarroja (NFPA 70B)",
                "Etiquetado de seguridad eléctrica (NFPA 70E)",
                "Medición de pozo a tierra (SPAT - 5 años)",
                "Analítica de consumo, reactiva y Power Quality"
            ]
        }
    ] as Plan[],

    planFootnotes: [
        "La emisión de certificados con firma CIP y el monitoreo continuo con medidores IoT están condicionados al Plan Empresarial."
    ],

    stories: [
        {
            id: "volvo",
            company: "Volvo Perú",
            logo: volvoLogo,
            sector: "Transporte",
            sectorIcon: Truck,
            image: volvoImage,
            sectorColor: "text-blue-700",
            tagline: "Visibilidad total de sus tableros en talleres y sedes",
            challenge:
                "Tener una visión clara del estado eléctrico en zonas de trabajo de alta exigencia.",
            solution:
                "Unifican el diagnóstico de sus tableros para tomar decisiones con respaldo.",
            year: "2026",
            accentColor: "#1d4ed8",
            metrics: [
                { label: "Tableros inspeccionados", value: "171", icon: Zap },
                { label: "Observaciones registradas", value: "13", icon: FileText },
                { label: "Informe técnico", value: "1", icon: CheckCircle2 },
                { label: "Servicio", value: "Completado", icon: Award }
            ]
        },
        {
            id: "sika",
            company: "SIKA Perú",
            logo: sikaLogo,
            sector: "Industria",
            sectorIcon: Building2,
            image: sikaImage,
            sectorColor: "text-orange-600",
            tagline: "Control claro y preventivo en sus tableros de producción",
            challenge:
                "Evitar que las fallas o el desgaste en planta pasen desapercibidos en el día a día.",
            solution:
                "Hoy centralizan el estado de sus tableros y el seguimiento de mejoras en un solo lugar.",
            year: "2026",
            accentColor: "#f97316",
            metrics: [
                { label: "Tableros inspeccionados", value: "73", icon: Zap },
                { label: "Observaciones registradas", value: "18", icon: FileText },
                { label: "Informe técnico", value: "1", icon: CheckCircle2 },
                { label: "Servicio", value: "Completado", icon: Award }
            ]
        },
        {
            id: "laminados",
            company: "Laminados",
            // logo: "/companies_logo/laminados.webp",
            sector: "Industria",
            sectorIcon: Building2,
            image: laminadosImage,
            sectorColor: "text-slate-700",
            tagline: "Continuidad operativa en líneas de alta demanda eléctrica",
            challenge:
                "Prevenir detenciones en procesos continuos sin perder el historial de cada tablero.",
            solution:
                "Mantienen el control técnico de sus equipos y el avance de cada observación al alcance.",
            year: "2026",
            accentColor: "#0f172a",
            metrics: [
                { label: "Tableros inspeccionados", value: "100%", icon: Zap },
                { label: "Seguimiento activo", value: "24/7", icon: CheckCircle2 },
                { label: "Servicio", value: "Completado", icon: Award }
            ]
        },
        {
            id: "indelat",
            company: "Indelat",
            logo: indelatLogo,
            sector: "Salud / Industria",
            sectorIcon: HeartPulse,
            image: indelatImage,
            sectorColor: "text-sky-600",
            tagline: "Confiabilidad eléctrica en entornos de precisión y control",
            challenge:
                "Garantizar condiciones estables en instalaciones donde la continuidad es clave.",
            solution:
                "Ordenan sus registros técnicos y planes de acción para responder con rapidez.",
            year: "2026",
            accentColor: "#0284c7",
            metrics: [
                { label: "Tableros inspeccionados", value: "100%", icon: Zap },
                { label: "Seguimiento activo", value: "24/7", icon: CheckCircle2 },
                { label: "Servicio", value: "Completado", icon: Award }
            ]
        }
    ] as Story[],

    faqs: [
        {
            q: "¿Cómo ayuda VoltGuard a aprobar las Inspecciones ITSE de Defensa Civil?",
            a: "VoltGuard organiza y mantiene actualizados los diagramas unifilares en CAD, certificados de operatividad firmados por un Ingeniero Colegiado (CIP) y la rotulación normativa CNE para que tu establecimiento supere cualquier auditoría de ITSE sin riesgo de clausura."
        },
        {
            q: "¿Qué tipo de documentación técnica puedo centralizar en cada tablero?",
            a: "VoltGuard almacena certificados de operatividad, diagramas unifilares (PDF/DWG), leyendas de circuitos CNE, protocolos de puesta a tierra, curvas de calidad de energía (ITIC / THD-U) y reportes de termografía infrarroja."
        },
        {
            q: "¿Cuál es la diferencia entre el Plan Básico y el Plan Empresarial?",
            a: "El Plan Básico es gratuito y te permite digitalizar y consultar 01 tablero eléctrico con su diagrama unifilar y leyenda en PDF. El Plan Empresarial cubre instalaciones de más de 05 tableros o multi-sede e incluye estudios de Calidad de Energía Clase A (7 días), termografía NFPA 70B, arco eléctrico NFPA 70E, medición SPAT y certificados firmados por Ingeniero CIP."
        },
        {
            q: "¿Los certificados expedidos cuentan con firma de Ingeniero Colegiado?",
            a: "Sí. En el Plan Empresarial, la gestión documental incluye la validación y firma de un Ingeniero Colegiado y Habilitado (CIP) especialista en instalaciones eléctricas, vinculada al QR del tablero."
        },
        {
            q: "¿Quién realiza el trabajo técnico en campo y sube los documentos?",
            a: "El equipo especializado de GESENER / VoltGuard realiza la inspección presencial, mediciones de calidad de energía, pruebas de pozo a tierra y termografía. Todos los planos, reportes y certificados quedan disponibles en tu gemelo digital."
        }
    ] as FAQItem[]
};