import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Award,
    BookOpenCheck,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    Compass,
    Database,
    GraduationCap,
    Layers,
    LogIn,
    QrCode,
    ShieldCheck,
    UserCheck,
} from "lucide-react";
import { KampusyncLogo } from "@/components/shared/kampusync-logo";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { CtaAnimatedBackground } from "@/components/landing/cta-animated-background";

export const metadata = {
    title: {
        absolute: "Kampusync | Sistem Informasi Manajemen Akademik Terintegrasi",
    },
    description:
        "Seluruh aktivitas akademik terhubung dalam satu platform: KRS, perwalian, jadwal kelas, presensi QR, nilai, dan KHS.",
};

const ECOSYSTEM_FLOW = [
    {
        step: "01",
        title: "Master Akademik",
        description: "Fakultas, prodi, kurikulum, dan periode berjalan.",
        icon: Database,
    },
    {
        step: "02",
        title: "KRS & Perwalian",
        description: "Validasi aturan studi dan persetujuan Dosen Wali.",
        icon: ClipboardList,
    },
    {
        step: "03",
        title: "Jadwal & Presensi",
        description: "Penjadwalan bebas bentrok dan presensi QR atau manual.",
        icon: QrCode,
    },
    {
        step: "04",
        title: "Nilai & KHS",
        description: "Penilaian berbobot, publikasi terkontrol, dan transkrip KHS.",
        icon: Award,
    },
];

const HIGHLIGHT_ROLES = [
    {
        title: "Mahasiswa",
        summary: "Perencanaan studi, jadwal kuliah, presensi QR, hingga KHS dalam satu akses.",
        icon: GraduationCap,
    },
    {
        title: "Dosen",
        summary: "Pengelolaan kelas ampu, sesi presensi manual atau QR, dan publikasi nilai.",
        icon: BookOpenCheck,
    },
    {
        title: "Dosen Wali",
        summary: "Peninjauan KRS mahasiswa bimbingan lengkap dengan riwayat keputusan.",
        icon: UserCheck,
    },
    {
        title: "Admin Akademik",
        summary: "Pengaturan master data, periode, jadwal bebas bentrok, kebijakan, dan laporan.",
        icon: ShieldCheck,
    },
];

const CORE_FEATURES = [
    {
        title: "KRS Management",
        tag: "Perencanaan Studi",
        description:
            "Pengisian Kartu Rencana Studi per periode aktif dengan pemeriksaan otomatis batas SKS berdasarkan IPS sebelumnya, prasyarat mata kuliah, kapasitas kelas, dan bentrok jadwal.",
        icon: ClipboardList,
        colSpan: "lg:col-span-2",
    },
    {
        title: "Academic Advising Approval",
        tag: "Perwalian Terstruktur",
        description:
            "Antrean pengajuan KRS mahasiswa bimbingan untuk Dosen Wali lengkap dengan detail SKS, jadwal kelas, serta persetujuan atau penolakan dengan alasan yang tercatat.",
        icon: UserCheck,
        colSpan: "lg:col-span-2",
    },
    {
        title: "Class Scheduling",
        tag: "Deteksi Bentrok",
        description:
            "Pengaturan penawaran kelas dan slot jadwal mingguan yang otomatis mencegah bentrok jadwal dosen pengampu, ruang kelas, maupun kelas dalam periode yang sama.",
        icon: CalendarClock,
        colSpan: "lg:col-span-2",
    },
    {
        title: "Attendance Management",
        tag: "Presensi Manual & QR",
        description:
            "Pembukaan sesi pertemuan secara manual atau QR Code dengan token dan kode cadangan berbatas waktu aktif, serta rekap persentase kehadiran per mata kuliah.",
        icon: QrCode,
        colSpan: "lg:col-span-3",
    },
    {
        title: "Grades and KHS",
        tag: "Evaluasi & Audit",
        description:
            "Konfigurasi komponen dan bobot nilai, kalkulasi nilai akhir dan huruf sesuai skala kebijakan, publikasi atau penguncian nilai beraudit, hingga KHS dengan IPS dan IPK.",
        icon: Award,
        colSpan: "md:col-span-2 lg:col-span-3",
    },
];

const ROLE_DETAILS = [
    {
        role: "Mahasiswa",
        subtitle: "Akses mandiri perjalanan studi dari awal hingga akhir semester",
        icon: GraduationCap,
        accent: "bg-primary-light text-primary border-primary-border",
        benefits: [
            "Mengisi dan mengajukan KRS secara online dengan validasi prasyarat dan batas SKS otomatis.",
            "Memantau jadwal kuliah mingguan, kalender akademik, serta pengumuman resmi kampus.",
            "Melakukan presensi QR atau kode sesi dan mengunduh ringkasan nilai serta KHS (IPS dan IPK).",
        ],
    },
    {
        role: "Dosen",
        subtitle: "Kendali penuh kelas pengajaran, kehadiran, dan penilaian",
        icon: BookOpenCheck,
        accent: "bg-primary-light text-primary border-primary-border",
        benefits: [
            "Melihat daftar kelas yang diampu beserta mahasiswa terdaftar dan jadwal mengajar.",
            "Membuka sesi presensi manual maupun QR Code dengan rotasi token dan durasi terkontrol.",
            "Menetapkan bobot komponen nilai, menginput skor, serta menerbitkan dan mengunci nilai akhir.",
        ],
    },
    {
        role: "Dosen Wali",
        subtitle: "Bimbingan akademik dan persetujuan KRS berbasis riwayat jelas",
        icon: UserCheck,
        accent: "bg-primary-light text-primary border-primary-border",
        benefits: [
            "Melihat daftar mahasiswa bimbingan beserta status pengisian KRS pada periode aktif.",
            "Meninjau detail mata kuliah, total SKS, dan jadwal pilihan mahasiswa sebelum memutuskan.",
            "Menyetujui atau menolak pengajuan KRS disertai alasan dan notifikasi langsung ke mahasiswa.",
        ],
    },
    {
        role: "Admin Akademik",
        subtitle: "Tata kelola data master, jadwal, kebijakan, dan pelaporan kampus",
        icon: ShieldCheck,
        accent: "bg-primary text-white border-primary",
        benefits: [
            "Mengelola fakultas, program studi, akun mahasiswa dan dosen, mata kuliah, serta periode aktif.",
            "Membuka kelas perkuliahan dan menyusun jadwal dengan deteksi bentrok otomatis di server.",
            "Mengonfigurasi kebijakan akademik (SKS, skala nilai, TTL QR) dan mengekspor laporan CSV.",
        ],
    },
];

export default function LandingPage() {
    return (
        <div className="min-h-dvh overflow-x-clip bg-[#F6F8FB] text-[#172033]">
            <LandingNavbar />

            <main>
                {/* 1. Hero Section */}
                <section
                    id="home"
                    aria-labelledby="hero-heading"
                    className="relative border-b border-[#E2E8F0] bg-gradient-to-b from-primary-light/90 via-[#F6F8FB] to-white"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-full max-w-4xl -translate-x-1/2 rounded-full bg-gradient-to-r from-primary-soft/50 via-primary-light/70 to-primary-soft/40 blur-3xl"
                    />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
                        <div className="lg:col-span-6">
                            <div className="inline-flex items-center gap-2 rounded-full border border-primary-border bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-2xs">
                                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Sistem Informasi Manajemen Akademik Terintegrasi</span>
                            </div>

                            <h1
                                id="hero-heading"
                                className="mt-6 text-3xl font-bold tracking-tight text-primary-deep sm:text-5xl sm:leading-[1.12]"
                            >
                                Seluruh Aktivitas Akademik, Terhubung dalam Satu Platform.
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                                Kampusync menyatukan pengelolaan kurikulum, KRS, perwalian Dosen Wali,
                                penjadwalan kelas, presensi QR, hingga publikasi nilai dan KHS dalam
                                satu portal terpusat untuk seluruh civitas akademika.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-primary-hover active:bg-primary-active hover:shadow-md motion-safe:active:scale-[0.98] sm:text-base"
                                >
                                    <LogIn className="h-4 w-4" aria-hidden="true" />
                                    Login ke Portal
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>

                                <Link
                                    href="#features"
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-6 text-sm font-semibold text-[#172033] shadow-2xs transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#94A3B8] hover:bg-[#F8FAFC] sm:text-base"
                                >
                                    <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
                                    Jelajahi Fitur
                                </Link>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E2E8F0] pt-6 text-xs font-medium text-[#475569]">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4 text-[#16803D]" aria-hidden="true" />
                                    Akses berbasis peran
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4 text-[#16803D]" aria-hidden="true" />
                                    Validasi KRS & bentrok otomatis
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4 text-[#16803D]" aria-hidden="true" />
                                    Audit perwalian & nilai
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="relative mx-auto w-full max-w-xl">
                                <div
                                    aria-hidden="true"
                                    className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary-soft/70 via-primary-light to-primary-soft/60 blur-2xl"
                                />
                                <div className="overflow-hidden rounded-2xl border border-[#CBD5E1]/80 bg-white shadow-xl shadow-primary/10">
                                    <Image
                                        src="/hero-preview.gif"
                                        alt="Preview animasi portal Kampusync yang menampilkan alur KRS, persetujuan perwalian Dosen Wali, presensi QR Code, serta pengelolaan nilai dan KHS"
                                        width={960}
                                        height={640}
                                        unoptimized
                                        priority
                                        className="block h-auto w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Platform Highlights (About / Integrated Ecosystem) */}
                <section
                    id="about"
                    aria-labelledby="highlights-heading"
                    className="bg-white py-16 sm:py-24"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Ekosistem Terintegrasi
                            </p>
                            <h2
                                id="highlights-heading"
                                className="mt-2.5 text-2xl font-bold tracking-tight text-primary-deep sm:text-4xl"
                            >
                                Satu Alur Data dari Perencanaan hingga Hasil Studi
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-[#475569]">
                                Kampusync menghilangkan pencatatan akademik yang terpisah-pisah. Data
                                fakultas, mata kuliah, KRS, presensi, dan nilai saling terhubung
                                secara relasional dengan hak akses yang sesuai bagi empat peran utama.
                            </p>
                        </div>

                        {/* Connected Ecosystem Flow */}
                        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {ECOSYSTEM_FLOW.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.step}
                                        className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-[border-color,box-shadow] duration-150 hover:border-primary-border hover:shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                                                <Icon className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                            <span className="text-xs font-bold tracking-wider text-[#94A3B8]">
                                                {item.step}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 text-base font-semibold text-[#172033]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* 4 User Roles Highlight Strip */}
                        <div className="mt-8 rounded-2xl border border-primary-soft bg-gradient-to-r from-primary-light/80 via-[#F8FAFC] to-primary-light/80 p-6 sm:p-8">
                            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-primary-deep">
                                        Dirancang untuk Empat Peran Utama Kampus
                                    </h3>
                                    <p className="text-sm text-[#475569]">
                                        Setiap akun langsung diarahkan ke ruang kerja yang relevan setelah masuk.
                                    </p>
                                </div>
                                <Link
                                    href="#roles"
                                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover hover:underline"
                                >
                                    Lihat detail peran
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {HIGHLIGHT_ROLES.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.title}
                                            className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                                </span>
                                                <h4 className="text-sm font-bold text-[#172033]">
                                                    {item.title}
                                                </h4>
                                            </div>
                                            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                                                {item.summary}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Features Section */}
                <section
                    id="features"
                    aria-labelledby="features-heading"
                    className="border-y border-[#E2E8F0] bg-[#F6F8FB] py-16 sm:py-24"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Fitur Utama
                            </p>
                            <h2
                                id="features-heading"
                                className="mt-2.5 text-2xl font-bold tracking-tight text-primary-deep sm:text-4xl"
                            >
                                Modul Inti untuk Operasional Akademik Harian
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-[#475569]">
                                Seluruh proses akademik penting berjalan dalam modul yang tervalidasi
                                di sisi server dan tersimpan terstruktur di database PostgreSQL.
                            </p>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
                            {CORE_FEATURES.map((feature) => {
                                const Icon = feature.icon;
                                return (
                                    <article
                                        key={feature.title}
                                        className={`group rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:border-primary-border hover:shadow-md motion-safe:hover:-translate-y-0.5 sm:p-7 ${feature.colSpan}`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover text-white shadow-xs">
                                                <Icon className="h-6 w-6" aria-hidden="true" />
                                            </span>
                                            <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                                                {feature.tag}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold text-primary-deep">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                                            {feature.description}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 4. User Roles Section */}
                <section
                    id="roles"
                    aria-labelledby="roles-heading"
                    className="bg-white py-16 sm:py-24"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Peran & Manfaat
                            </p>
                            <h2
                                id="roles-heading"
                                className="mt-2.5 text-2xl font-bold tracking-tight text-primary-deep sm:text-4xl"
                            >
                                Pengalaman Terfokus untuk Setiap Peran Akademik
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-[#475569]">
                                Menu, tindakan, dan kontrol akses menyesuaikan peran pengguna agar
                                setiap civitas akademika dapat bekerja lebih cepat dan tertib.
                            </p>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                            {ROLE_DETAILS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.role}
                                        className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-6 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-primary-border hover:bg-white hover:shadow-sm sm:p-8"
                                    >
                                        <div>
                                            <div className="flex items-center gap-3.5">
                                                <span
                                                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                                                >
                                                    <Icon className="h-6 w-6" aria-hidden="true" />
                                                </span>
                                                <div>
                                                    <h3 className="text-xl font-bold text-primary-deep">
                                                        {item.role}
                                                    </h3>
                                                    <p className="text-sm text-[#64748B]">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                            </div>

                                            <ul className="mt-6 space-y-3">
                                                {item.benefits.map((benefit) => (
                                                    <li
                                                        key={benefit}
                                                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#334155]"
                                                    >
                                                        <CheckCircle2
                                                            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{benefit}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 5. CTA Section */}
                <section
                    aria-labelledby="cta-heading"
                    className="bg-[#F6F8FB] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
                >
                    <div className="cta-animated-surface relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-xl ring-1 ring-white/10 sm:px-12 sm:py-16">
                        <CtaAnimatedBackground />

                        <div className="relative z-10 mx-auto max-w-2xl">
                            <p className="text-xs font-semibold uppercase tracking-wider text-primary-border">
                                Akses Portal Akademik
                            </p>
                            <h2
                                id="cta-heading"
                                className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
                            >
                                Siap Mengakses Layanan Akademik Kampusync?
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-primary-soft">
                                Masuk menggunakan Email, NIM, atau NIDN Anda untuk mengakses
                                dashboard Mahasiswa, Dosen, Dosen Wali, atau Admin Akademik.
                            </p>

                            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-bold text-primary shadow-sm transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-light hover:shadow-md motion-safe:active:scale-[0.98] sm:w-auto sm:text-base"
                                >
                                    <LogIn className="h-4 w-4" aria-hidden="true" />
                                    Login ke Portal
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                                <Link
                                    href="#home"
                                    className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/20 sm:w-auto sm:text-base"
                                >
                                    Kembali ke Atas
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* 6. Footer */}
            <footer className="border-t border-[#1E293B] bg-primary-deep text-white">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                            <KampusyncLogo variant="inverse" size="sm" />
                            <p className="text-xs text-[#CBD5E1] sm:border-l sm:border-white/15 sm:pl-4">
                                Sistem Informasi Manajemen Akademik Terintegrasi.
                            </p>
                        </div>

                        <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-x-5 gap-y-1">
                            <Link
                                href="#home"
                                className="inline-flex min-h-11 items-center text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white"
                            >
                                Home
                            </Link>
                            <Link
                                href="#features"
                                className="inline-flex min-h-11 items-center text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white"
                            >
                                Features
                            </Link>
                            <Link
                                href="#about"
                                className="inline-flex min-h-11 items-center text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white"
                            >
                                About
                            </Link>
                            <Link
                                href="/login"
                                className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-tint transition-colors hover:text-white"
                            >
                                Login
                            </Link>
                        </nav>
                    </div>

                    <div className="mt-4 border-t border-white/10 pt-4 text-xs text-[#94A3B8]">
                        Kampusync Academic Portal &copy; {new Date().getFullYear()}
                    </div>
                </div>
            </footer>
        </div>
    );
}
