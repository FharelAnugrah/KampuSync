import { requirePageUser } from "@/lib/auth/guards";
import { query } from "@/lib/db/pool";
import { formatDateTimeID } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableTwoLineCell } from "@/components/ui/table";
import { EmptyState, StatusBadge } from "@/components/ui/feedback";
export default async function AdminKrsOverviewPage() {
    await requirePageUser(["ADMIN"]);
    const res = await query(`SELECT
       sp.id, st.nim, st.full_name AS student_name,
       prog.name AS program_name, adv.full_name AS advisor_name,
       ap.name AS period_name, sp.status::text,
       COALESCE(SUM(spd.credits_snapshot), 0)::int AS total_credits,
       sp.submitted_at::text, sp.approved_at::text
     FROM study_plans sp
     JOIN students st ON st.id = sp.student_id
     JOIN study_programs prog ON prog.id = st.study_program_id
     LEFT JOIN lecturers adv ON adv.id = st.advisor_lecturer_id
     JOIN academic_periods ap ON ap.id = sp.academic_period_id
     LEFT JOIN study_plan_details spd ON spd.study_plan_id = sp.id
     WHERE ap.is_active = true
     GROUP BY sp.id, st.nim, st.full_name, prog.name, adv.full_name, ap.name
     ORDER BY sp.updated_at DESC`);
    return (<div>
      <PageHeader title="Monitoring KRS Periode Aktif" description="Pantau status pengisian dan persetujuan KRS seluruh mahasiswa pada periode berjalan." breadcrumbs={[{ label: "Dashboard", href: "/admin" }, { label: "KRS" }]}/>
      {res.rows.length === 0 ? (<EmptyState title="Belum ada KRS pada periode aktif" description="Mahasiswa belum menyimpan atau mengajukan KRS pada semester aktif saat ini."/>) : (<Card>
          <TableMobileList>
            {res.rows.map((r) => (
              <TableMobileCard
                key={r.id}
                title={r.student_name}
                subtitle={`${r.nim} • ${r.program_name}`}
                badge={<StatusBadge status={r.status}/>}
                meta={
                  <>
                    <p>Total SKS: {r.total_credits} SKS • Dosen Wali: {r.advisor_name ?? "Belum ditetapkan"}</p>
                    <p>Diajukan: {r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}</p>
                  </>
                }
              />
            ))}
          </TableMobileList>
          <div className="hidden sm:block">
            <Table fixed>
              <TableColGroup
                columns={[
                  { className: "w-[14%] xl:w-[13%]" },
                  { className: "w-[19%] xl:w-[20%]" },
                  { className: "hidden md:table-column md:w-[17%]" },
                  { className: "hidden lg:table-column lg:w-[16%]" },
                  { className: "w-[9%]" },
                  { className: "w-[11%]" },
                  { className: "hidden md:table-column md:w-[14%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>NIM</TableHead>
                  <TableHead>Mahasiswa</TableHead>
                  <TableHead className="hidden md:table-cell">Program Studi</TableHead>
                  <TableHead className="hidden lg:table-cell">Dosen Wali</TableHead>
                  <TableHead>SKS</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Diajukan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {res.rows.map((r) => (<TableRow key={r.id}>
                    <TableCell className="whitespace-nowrap font-semibold tabular-nums">{r.nim}</TableCell>
                    <TableCell>
                      <TableTwoLineCell primary={r.student_name}/>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="line-clamp-2 leading-snug text-[#475569]" title={r.program_name}>{r.program_name}</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {r.advisor_name ? (
                        <span className="line-clamp-2 leading-snug text-[#172033]" title={r.advisor_name}>{r.advisor_name}</span>
                      ) : (
                        <span className="text-xs text-[#64748B]">Belum ditetapkan</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium tabular-nums">{r.total_credits} SKS</TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={r.status}/></TableCell>
                    <TableCell className="hidden text-xs leading-snug text-[#64748B] md:table-cell" title={r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}>
                      {r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
        </Card>)}
    </div>);
}
