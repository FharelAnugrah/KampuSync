import { BookOpen, CheckCircle2, Clock, GraduationCap, Layers, Users } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { query } from "@/lib/db/pool";
import { formatDateTimeID } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard, StatusBadge } from "@/components/ui/feedback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminDashboardPage() {
    await requirePageUser(["ADMIN"]);
    const [statsRes, periodRes, recentKrsRes] = await Promise.all([
        query(`
      SELECT
        (SELECT COUNT(*)::int FROM students WHERE status = 'ACTIVE') AS active_students,
        (SELECT COUNT(*)::int FROM lecturers WHERE status = 'ACTIVE') AS active_lecturers,
        (SELECT COUNT(*)::int FROM study_programs WHERE status = 'ACTIVE') AS active_programs,
        (SELECT COUNT(*)::int FROM class_offerings co JOIN academic_periods ap ON ap.id = co.academic_period_id WHERE ap.is_active = true AND co.status = 'ACTIVE') AS active_classes,
        (SELECT COUNT(*)::int FROM study_plans sp JOIN academic_periods ap ON ap.id = sp.academic_period_id WHERE ap.is_active = true AND sp.status = 'SUBMITTED') AS submitted_krs,
        (SELECT COUNT(*)::int FROM study_plans sp JOIN academic_periods ap ON ap.id = sp.academic_period_id WHERE ap.is_active = true AND sp.status = 'APPROVED') AS approved_krs,
        (SELECT COUNT(*)::int FROM study_plans sp JOIN academic_periods ap ON ap.id = sp.academic_period_id WHERE ap.is_active = true AND sp.status = 'REJECTED') AS rejected_krs
    `),
        query(`SELECT name, academic_year, term FROM academic_periods WHERE is_active = true LIMIT 1`),
        query(`SELECT
        sp.id,
        st.nim,
        st.full_name,
        prog.name AS program_name,
        sp.status::text,
        sp.submitted_at::text
      FROM study_plans sp
      JOIN students st ON st.id = sp.student_id
      JOIN study_programs prog ON prog.id = st.study_program_id
      JOIN academic_periods ap ON ap.id = sp.academic_period_id AND ap.is_active = true
      ORDER BY sp.updated_at DESC
      LIMIT 6`),
    ]);

    const stats = statsRes.rows[0];
    const activePeriod = periodRes.rows[0];
    const termLabel = activePeriod?.term === "GANJIL"
        ? "Ganjil"
        : activePeriod?.term === "GENAP"
            ? "Genap"
            : activePeriod?.term ?? "";

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dashboard Admin Akademik"
                description={activePeriod
                    ? `Ringkasan operasional dan monitoring periode ${activePeriod.name} (${activePeriod.academic_year}).`
                    : "Belum ada periode akademik aktif."}
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Mahasiswa Aktif"
                    value={stats?.active_students ?? 0}
                    subtitle="Terdaftar aktif"
                    icon={<GraduationCap className="h-5 w-5" />}
                />
                <StatCard
                    title="Dosen Aktif"
                    value={stats?.active_lecturers ?? 0}
                    subtitle="Pengajar dan Dosen Wali"
                    icon={<Users className="h-5 w-5" />}
                />
                <StatCard
                    title="Program Studi"
                    value={stats?.active_programs ?? 0}
                    subtitle="Program studi aktif"
                    icon={<BookOpen className="h-5 w-5" />}
                />
                <StatCard
                    title="Kelas Periode Aktif"
                    value={stats?.active_classes ?? 0}
                    subtitle={`${stats?.submitted_krs ?? 0} KRS menunggu persetujuan`}
                    icon={<Layers className="h-5 w-5" />}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Aktivitas KRS Terbaru</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentKrsRes.rows.length === 0 ? (
                            <p className="text-sm text-[#64748B]">
                                Belum ada pengisian KRS pada periode aktif.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[#E2E8F0]">
                                {recentKrsRes.rows.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-[#172033]">
                                                {item.full_name}
                                            </p>
                                            <p className="truncate text-xs text-[#64748B]">
                                                NIM {item.nim} • {item.program_name}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3">
                                            <span className="hidden text-xs text-[#64748B] sm:inline">
                                                {item.submitted_at ? formatDateTimeID(item.submitted_at) : "Draft"}
                                            </span>
                                            <StatusBadge status={item.status} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Ringkasan Periode & KRS</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                            <p className="text-xs font-medium text-[#64748B]">Periode Berjalan</p>
                            <p className="mt-1 text-sm font-semibold text-[#172033]">
                                {activePeriod ? activePeriod.name : "Belum ditetapkan"}
                            </p>
                            {activePeriod ? (
                                <p className="mt-0.5 text-xs text-[#64748B]">
                                    Tahun Akademik {activePeriod.academic_year} ({termLabel})
                                </p>
                            ) : null}
                        </div>

                        <div className="space-y-2.5 text-sm">
                            <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                                <span className="flex items-center gap-2 text-[#475569]">
                                    <CheckCircle2 className="h-4 w-4 text-[#16803D]" aria-hidden="true" />
                                    KRS Disetujui
                                </span>
                                <span className="font-bold tabular-nums text-[#172033]">
                                    {stats?.approved_krs ?? 0}
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                                <span className="flex items-center gap-2 text-[#475569]">
                                    <Clock className="h-4 w-4 text-[#B7791F]" aria-hidden="true" />
                                    Menunggu Persetujuan
                                </span>
                                <span className="font-bold tabular-nums text-[#172033]">
                                    {stats?.submitted_krs ?? 0}
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                                <span className="text-[#475569]">KRS Ditolak</span>
                                <span className="font-bold tabular-nums text-[#C53030]">
                                    {stats?.rejected_krs ?? 0}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
