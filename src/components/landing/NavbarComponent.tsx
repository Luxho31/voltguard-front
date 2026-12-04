import {
    ArrowRight,
    LayoutDashboard,
    LogOut,
    User2
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Voltguard_PDF from "../../../public/pdfs/VoltGuard_PDF.pdf";
import { useAuth } from "../../shared/hooks/useAuth";

const NavbarComponent = () => {
    const navigate = useNavigate();
    const { auth, handleLogout } = useAuth();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mounted, setMounted] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    const isAuthenticated = Boolean(auth?._id || auth?.email);
    const firstname = auth?.firstname || "Usuario";
    const lastname = auth?.lastname || "";
    const role = auth?.role || "Usuario";
    const initials = `${firstname.charAt(0)}${lastname.charAt(0)}`.toUpperCase();

    /* ── Entrada inicial ──────────────────────────────────────────────── */
    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 50);
        return () => clearTimeout(t);
    }, []);

    /* ── Scroll ───────────────────────────────────────────────────────── */
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 10);
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    /* ── Click outside ────────────────────────────────────────────────── */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header
            style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? "translateY(0)" : "translateY(-10px)",
                transition:
                    "opacity 0.45s ease, transform 0.45s ease, background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease",
            }}
            className={`
                fixed top-0 left-0 right-0 z-50
                ${isScrolled
                    ? "border-b border-slate-200 bg-white/92 backdrop-blur-md shadow-xs"
                    : "border-b border-slate-200/70 bg-white/85 backdrop-blur-md"
                }
            `}
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

                {/* ── LOGO ──────────────────────────────────────────────── */}
                <Link
                    to="/"
                    className="group flex items-center gap-2.5"
                    style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? "translateX(0)" : "translateX(-12px)",
                        transition: "opacity 0.45s ease 0.08s, transform 0.45s ease 0.08s",
                    }}
                >
                    <img
                        src="/voltguard.png"
                        alt="Voltguard"
                        className="size-8 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="text-base sm:text-lg font-bold tracking-tight text-slate-950 transition-colors duration-300 group-hover:text-[#0797d5]">
                        VoltGuard
                    </span>
                </Link>

                {/* ── RIGHT ─────────────────────────────────────────────── */}
                <div
                    className="flex items-center gap-2.5"
                    style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? "translateX(0)" : "translateX(12px)",
                        transition: "opacity 0.45s ease 0.16s, transform 0.45s ease 0.16s",
                    }}
                >
                    {!isAuthenticated ? (
                        <button
                            onClick={() => navigate("/auth")}
                            className="group relative inline-flex items-center gap-1.5 overflow-hidden
                                rounded-xl bg-[#0797d5] px-4 py-2 text-xs sm:text-sm font-semibold text-white
                                transition-all duration-300
                                hover:bg-[#087fb3] hover:-translate-y-0.5
                                hover:shadow-md hover:shadow-[#0797d5]/25 cursor-pointer"
                        >
                            <span
                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent
                                -translate-x-full group-hover:translate-x-full transition-transform duration-500"
                            />
                            Ingresar
                            <ArrowRight
                                size={16}
                                className="transition-transform duration-200 group-hover:translate-x-0.5"
                            />
                        </button>
                    ) : (
                        <div className="flex items-center gap-2.5">
                            <a
                                href={Voltguard_PDF}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0797d5] hover:bg-[#0797d5]/6 transition-all duration-200"
                            >
                                Catálogo
                            </a>

                            <div className="relative z-50" ref={dropdownRef}>
                                {/* AVATAR SIN MARCO NI BORDE EXTERIOR */}
                                <button
                                    type="button"
                                    onClick={() => setIsMenuOpen((prev) => !prev)}
                                    aria-label="Abrir menú de usuario"
                                    className="relative flex size-9 items-center justify-center rounded-full
                                        bg-gradient-to-br from-[#0797d5] to-[#8ccf2f]
                                        text-xs font-bold text-white shadow-xs
                                        transition-transform duration-200 hover:scale-105 cursor-pointer focus:outline-none"
                                >
                                    {initials}
                                </button>

                                {/* DROPDOWN */}
                                <div
                                    className={`
                                        absolute right-0 top-[calc(100%+10px)] w-72 overflow-hidden
                                        rounded-3xl border border-slate-200 bg-white shadow-2xl
                                        transition-all duration-250 origin-top-right
                                        ${isMenuOpen
                                            ? "opacity-100 translate-y-0 scale-100"
                                            : "pointer-events-none opacity-0 -translate-y-3 scale-95"
                                        }
                                    `}
                                >
                                    {/* HEADER */}
                                    <div className="border-b border-slate-100 bg-slate-50 p-4">
                                        <div className="flex items-center gap-3.5">
                                            <div
                                                className="flex size-11 shrink-0 items-center justify-center rounded-full
                                                bg-gradient-to-br from-[#0797d5] to-[#8ccf2f]
                                                text-sm font-bold text-white"
                                            >
                                                {initials}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-slate-950">
                                                    {firstname} {lastname}
                                                </p>
                                                <div
                                                    className="mt-1 inline-flex rounded-full bg-[#8ccf2f]/15
                                                    px-2.5 py-0.5 text-xs font-semibold text-[#3aaa35]"
                                                >
                                                    {role}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* MENU ITEMS */}
                                    <div className="p-2">
                                        {[
                                            {
                                                icon: LayoutDashboard,
                                                label: "Dashboard",
                                                path: "/dashboard",
                                                delay: "0ms",
                                            },
                                            {
                                                icon: User2,
                                                label: "Mi perfil",
                                                path: "/dashboard/profile",
                                                delay: "40ms",
                                            },
                                        ].map(({ icon: Icon, label, path, delay }) => (
                                            <button
                                                key={path}
                                                onClick={() => {
                                                    setIsMenuOpen(false);
                                                    navigate(path);
                                                }}
                                                style={{
                                                    opacity: isMenuOpen ? 1 : 0,
                                                    transform: isMenuOpen ? "translateX(0)" : "translateX(-8px)",
                                                    transition: `opacity 0.25s ease ${delay}, transform 0.25s ease ${delay}`,
                                                }}
                                                className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5
                                                    text-sm font-medium text-slate-700
                                                    hover:bg-slate-100 hover:text-slate-950
                                                    hover:pl-5 transition-all duration-200 group cursor-pointer"
                                            >
                                                <Icon
                                                    size={18}
                                                    className="text-slate-400 group-hover:text-[#0797d5] transition-colors duration-200"
                                                />
                                                {label}
                                            </button>
                                        ))}

                                        <div className="my-1.5 border-t border-slate-100" />

                                        <button
                                            onClick={handleLogout}
                                            style={{
                                                opacity: isMenuOpen ? 1 : 0,
                                                transform: isMenuOpen ? "translateX(0)" : "translateX(-8px)",
                                                transition: "opacity 0.25s ease 80ms, transform 0.25s ease 80ms",
                                            }}
                                            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5
                                                text-sm font-medium text-red-500
                                                hover:bg-red-50 hover:text-red-600
                                                hover:pl-5 transition-all duration-200 group cursor-pointer"
                                        >
                                            <LogOut
                                                size={18}
                                                className="transition-transform duration-200 group-hover:translate-x-0.5"
                                            />
                                            Cerrar sesión
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default NavbarComponent;