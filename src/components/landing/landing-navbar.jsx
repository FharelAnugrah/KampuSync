"use client";
import * as React from "react";
import Link from "next/link";
import { LogIn, Menu, X } from "lucide-react";
import { KampusyncLogo } from "@/components/shared/kampusync-logo";

const NAV_LINKS = [
    { label: "Home", href: "#home" },
    { label: "Features", href: "#features" },
    { label: "About", href: "#about" },
];

export function LandingNavbar() {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    React.useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        function onKeyDown(event) {
            if (event.key === "Escape") {
                setMobileOpen(false);
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileOpen]);

    return (
        <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/80 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link
                    href="#home"
                    aria-label="Kampusync Home"
                    className="rounded-lg transition-opacity duration-150 hover:opacity-90"
                >
                    <KampusyncLogo size="sm" priority />
                </Link>

                <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
                    {NAV_LINKS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium text-[#475569] transition-colors duration-150 hover:bg-primary-light hover:text-primary"
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center md:flex">
                    <Link
                        href="/login"
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-xs transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-primary-hover active:bg-primary-active hover:shadow-sm motion-safe:active:scale-[0.98]"
                    >
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        Login
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-controls="landing-mobile-nav"
                    aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#172033] transition-colors duration-150 hover:bg-[#F6F8FB] md:hidden"
                >
                    {mobileOpen ? (
                        <X className="h-5 w-5" aria-hidden="true" />
                    ) : (
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </div>

            {mobileOpen ? (
                <div
                    id="landing-mobile-nav"
                    className="border-t border-[#E2E8F0] bg-white px-4 pb-5 pt-3 shadow-sm md:hidden"
                >
                    <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
                        {NAV_LINKS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[#172033] transition-colors hover:bg-primary-light hover:text-primary"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="mt-3 border-t border-[#E2E8F0] pt-3">
                        <Link
                            href="/login"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover active:bg-primary-active"
                        >
                            <LogIn className="h-4 w-4" aria-hidden="true" />
                            Login ke Portal
                        </Link>
                    </div>
                </div>
            ) : null}
        </header>
    );
}
