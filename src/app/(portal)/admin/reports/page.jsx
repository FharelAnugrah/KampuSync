import Link from "next/link";
import { Download } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { getAdminReportsSummary } from "@/modules/reports/reports.service";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableTwoLineCell } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/feedback";
export default async function AdminReportsPage() {
    await requirePageUser(["ADMIN"]);
    const summary = await getAdminReportsSummary();
    return (<div className="space-y-6">
      <PageHeader title="Laporan Akademik" description="Ringkasan statistik mahasiswa per program studi, status KRS, dan rekap presensi kelas." breadcrumbs={[{ label: "Dashboard", href: "/admin" }, { label: "Laporan" }]} actions={<Link href="/api/admin/reports/export">
            <Button>
              <Download className="h-4 w-4"/>
              Ekspor CSV
            </Button>
          </Link>}/>

      <Card>
        <CardHeader>
          <CardTitle>Statistik Program Studi</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <TableMobileList>
            {summary.programStats.map((p) => (
              <TableMobileCard
                key={p.study_program_id}
                title={p.program_name}
                subtitle={`Kode ${p.program_code} • ${p.faculty_name} (${p.degree_level})`}
                meta={
                  <p className="tabular-nums">
                    Aktif: <strong className="text-[#172033]">{p.active_students}</strong> • Nonaktif: {p.inactive_students} • MK Aktif: {p.active_courses}
                  </p>
                }
              />
            ))}
          </TableMobileList>
          <div className="hidden sm:block">
            <Table fixed>
              <TableColGroup
                columns={[
                  { className: "hidden md:table-column md:w-[24%]" },
                  { className: "w-[31%]" },
                  { className: "w-[11%]" },
                  { className: "w-[11%]" },
                  { className: "w-[11%]" },
                  { className: "w-[12%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden md:table-cell">Fakultas</TableHead>
                  <TableHead>Program Studi</TableHead>
                  <TableHead>Jenjang</TableHead>
                  <TableHead>Aktif</TableHead>
                  <TableHead>Nonaktif</TableHead>
                  <TableHead>MK Aktif</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.programStats.map((p) => (<TableRow key={p.study_program_id}>
                    <TableCell className="hidden md:table-cell">
                      <span className="line-clamp-2 leading-snug text-[#475569]" title={p.faculty_name}>{p.faculty_name}</span>
                    </TableCell>
                    <TableCell>
                      <TableTwoLineCell
                        primary={p.program_name}
                        secondary={<>Kode {p.program_code}<span className="md:hidden"> • {p.faculty_name}</span></>}
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{p.degree_level}</TableCell>
                    <TableCell className="font-semibold tabular-nums">{p.active_students}</TableCell>
                    <TableCell className="tabular-nums text-[#475569]">{p.inactive_students}</TableCell>
                    <TableCell className="tabular-nums text-[#475569]">{p.active_courses}</TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Rekap Status KRS Periode Aktif</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {summary.krsSummary.length === 0 ? (<p className="text-sm text-[#64748B]">Belum ada data KRS pada periode aktif.</p>) : (summary.krsSummary.map((row) => (<div key={row.status} className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                  <StatusBadge status={row.status}/>
                  <span className="text-sm font-bold text-[#172033]">{row.total} mahasiswa</span>
                </div>)))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Rekap Presensi Kelas Periode Aktif</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <TableMobileList>
              {summary.attendanceSummary.map((a) => (
                <TableMobileCard
                  key={a.class_offering_id}
                  title={`${a.course_code}-${a.class_code} • ${a.course_name}`}
                  meta={
                    <p className="tabular-nums">
                      Sesi: {a.total_sessions} • <span className="font-semibold text-[#16803D]">Hadir: {a.present_count}</span> • Izin: {a.excused_count} • Sakit: {a.sick_count} • <span className="text-[#C53030]">Alpa: {a.absent_count}</span>
                    </p>
                  }
                />
              ))}
            </TableMobileList>
            <div className="hidden sm:block">
              <Table fixed>
                <TableColGroup
                  columns={[
                    { className: "w-[45%]" },
                    { className: "w-[11%]" },
                    { className: "w-[11%]" },
                    { className: "w-[11%]" },
                    { className: "w-[11%]" },
                    { className: "w-[11%]" },
                  ]}
                />
                <TableHeader>
                  <TableRow>
                    <TableHead>Kelas</TableHead>
                    <TableHead>Sesi</TableHead>
                    <TableHead>Hadir</TableHead>
                    <TableHead>Izin</TableHead>
                    <TableHead>Sakit</TableHead>
                    <TableHead>Alpa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.attendanceSummary.map((a) => (<TableRow key={a.class_offering_id}>
                      <TableCell>
                        <p className="line-clamp-2 font-medium leading-snug text-[#172033]" title={`${a.course_code}-${a.class_code} (${a.course_name})`}>
                          {a.course_code}-{a.class_code} • {a.course_name}
                        </p>
                      </TableCell>
                      <TableCell className="tabular-nums">{a.total_sessions}</TableCell>
                      <TableCell className="font-semibold tabular-nums text-[#16803D]">{a.present_count}</TableCell>
                      <TableCell className="tabular-nums">{a.excused_count}</TableCell>
                      <TableCell className="tabular-nums">{a.sick_count}</TableCell>
                      <TableCell className="tabular-nums text-[#C53030]">{a.absent_count}</TableCell>
                    </TableRow>))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
