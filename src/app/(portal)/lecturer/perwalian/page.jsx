import Link from "next/link";
import { requirePageUser } from "@/lib/auth/guards";
import { listAdvisorStudyPlans } from "@/modules/study-plans/study-plan.service";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PerwalianListClient } from "@/components/lecturer/perwalian-list-client";

export default async function LecturerPerwalianPage({ searchParams }) {
  const user = await requirePageUser(["LECTURER"]);
  const lecturer = user.lecturer;
  const params = await searchParams;
  const filter = params.status;
  const rows = await listAdvisorStudyPlans(lecturer.id, filter);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Persetujuan KRS (Perwalian)"
        description="Tinjau, setujui, atau tolak KRS mahasiswa bimbingan pada periode akademik aktif."
        breadcrumbs={[{ label: "Beranda", href: "/lecturer" }, { label: "Persetujuan KRS" }]}
      />

      <div className="flex flex-wrap gap-2">
        {[
          { label: "Semua", val: "" },
          { label: "Diajukan (SUBMITTED)", val: "SUBMITTED" },
          { label: "Disetujui", val: "APPROVED" },
          { label: "Ditolak", val: "REJECTED" },
        ].map((tab) => {
          const active = (filter ?? "") === tab.val;
          return (
            <Link
              key={tab.label}
              href={tab.val ? `/lecturer/perwalian?status=${tab.val}` : "/lecturer/perwalian"}
            >
              <Button size="sm" variant={active ? "default" : "outline"}>
                {tab.label}
              </Button>
            </Link>
          );
        })}
      </div>

      <PerwalianListClient key={filter ?? "all"} rows={rows} />
    </div>
  );
}
