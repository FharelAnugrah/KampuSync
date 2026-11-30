import {
    Award,
    BookOpenCheck,
    CalendarClock,
    CheckCircle2,
    ClipboardCheck,
    GraduationCap,
    Lock,
    QrCode,
    ShieldCheck,
    UserCheck,
} from "lucide-react";
import { KampusyncLogo } from "@/components/shared/kampusync-logo";

const PREVIEW_ROWS = [
    {
        code: "IF202-A",
        course: "Basis Data Relasional",
        meta: "Senin, 08:00 - 10:30 • Lab Basis Data 1",
        badge: "Presensi QR Aktif",
        tone: "bg-primary-light text-primary border-primary-border",
    },
    {
        code: "IF301-A",
        course: "Rekayasa Perangkat Lunak",
        meta: "Selasa, 10:30 - 13:00 • Ruang Kuliah 302",
        badge: "KRS Disetujui",
        tone: "bg-[#ECFDF5] text-[#16803D] border-[#BBF7D0]",
    },
    {
        code: "IF302-A",
        course: "Pemrograman Web Modern",
        meta: "Rabu, 13:30 - 16:00 • Lab Pemrograman 2",
        badge: "Jadwal Terverifikasi",
        tone: "bg-[#F8FAFC] text-primary border-[#E2E8F0]",
    },
];

const ECOSYSTEM_BADGES = [
    { label: "Mahasiswa", icon: GraduationCap },
    { label: "Dosen", icon: BookOpenCheck },
    { label: "Dosen Wali", icon: UserCheck },
    { label: "Admin", icon: ShieldCheck },
];

/**
 * Purely illustrative SaaS dashboard preview of Kampusync's academic portal modules.
 */
export function DashboardMockup() {
    return (
        <div className="relative mx-auto w-full max-w-xl">
            <div
                aria-hidden="true"
                className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary-soft/70 via-primary-light to-primary-soft/60 blur-2xl"
            />

            <div className="overflow-hidden rounded-2xl border border-[#CBD5E1]/80 bg-white shadow-xl shadow-primary/10">
                {/* Browser / Window Top Chrome */}
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-[11px] font-medium text-[#475569]">
                        <Lock className="h-3 w-3 text-primary" aria-hidden="true" />
                        <span>portal.kampusync.ac.id</span>
                    </div>
                    <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold text-primary">
                        Preview
                    </span>
                </div>

                {/* Inner Portal Frame */}
                <div className="grid grid-cols-1 sm:grid-cols-[136px_1fr]">
                    {/* Deep Navy Mini Sidebar */}
                    <div className="hidden flex-col justify-between bg-primary-deep p-3.5 text-white sm:flex">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <KampusyncLogo variant="mark-inverse" size="xs" imgClassName="h-5 w-auto" />
                                <span className="text-xs font-semibold tracking-tight">Kampusync</span>
                            </div>
                            <div className="space-y-1 pt-2 text-[11px]">
                                <div className="flex items-center gap-2 rounded-lg bg-white/15 px-2.5 py-1.5 font-medium text-white">
                                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>KRS & Wali</span>
                                </div>
                                <div className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#CBD5E1]">
                                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Jadwal</span>
                                </div>
                                <div className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#CBD5E1]">
                                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Presensi QR</span>
                                </div>
                                <div className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#CBD5E1]">
                                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Nilai & KHS</span>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-lg bg-white/10 p-2 text-[10px] leading-snug text-[#CBD5E1]">
                            Akses berbasis peran terverifikasi server.
                        </div>
                    </div>

                    {/* Main Portal Content Preview */}
                    <div className="space-y-4 bg-[#F6F8FB] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold text-[#172033]">
                                    Portal Akademik Terintegrasi
                                </p>
                                <p className="text-[11px] text-[#64748B]">
                                    Alur akademik terpusat dalam satu tampilan
                                </p>
                            </div>
                            <span className="rounded-full border border-primary-border bg-primary-light px-2.5 py-1 text-[11px] font-semibold text-primary">
                                Periode Akademik Aktif
                            </span>
                        </div>

                        {/* 3 Module Highlight Cards */}
                        <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                            <div className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-medium text-[#64748B]">
                                        Status KRS
                                    </span>
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16803D]" aria-hidden="true" />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-[#172033]">Disetujui</p>
                                <p className="text-[10px] text-[#64748B]">Validasi otomatis</p>
                            </div>

                            <div className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-medium text-[#64748B]">
                                        Presensi
                                    </span>
                                    <QrCode className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-[#172033]">QR & Manual</p>
                                <p className="text-[10px] text-[#64748B]">Token berwaktu</p>
                            </div>

                            <div className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-medium text-[#64748B]">
                                        Evaluasi
                                    </span>
                                    <Award className="h-3.5 w-3.5 text-primary-hover" aria-hidden="true" />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-[#172033]">Nilai & KHS</p>
                                <p className="text-[10px] text-[#64748B]">IPS & IPK terukur</p>
                            </div>
                        </div>

                        {/* Schedule / Workflow Preview Card */}
                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xs">
                            <div className="mb-2.5 flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#172033]">
                                    Sinkronisasi Kelas & Jadwal
                                </span>
                                <span className="text-[11px] font-medium text-primary">
                                    Bebas Bentrok
                                </span>
                            </div>
                            <div className="space-y-2">
                                {PREVIEW_ROWS.map((row) => (
                                    <div
                                        key={row.code}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F1F5F9] bg-[#F8FAFC] px-2.5 py-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-[11px] font-semibold text-[#172033]">
                                                {row.code} • {row.course}
                                            </p>
                                            <p className="truncate text-[10px] text-[#64748B]">
                                                {row.meta}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${row.tone}`}
                                        >
                                            {row.badge}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Connected Roles Footer Strip inside Mockup */}
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary-soft bg-white px-3 py-2">
                            <span className="text-[11px] font-semibold text-primary">
                                4 Peran Terhubung:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {ECOSYSTEM_BADGES.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <span
                                            key={item.label}
                                            className="inline-flex items-center gap-1 rounded-md bg-primary-light px-2 py-0.5 text-[10px] font-medium text-primary"
                                        >
                                            <Icon className="h-3 w-3" aria-hidden="true" />
                                            {item.label}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
