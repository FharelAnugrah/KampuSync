import Link from "next/link";
import { Download } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { getAdminReportsSummary } from "@/modules/reports/reports.service";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AdminReportsClient } from "@/components/admin/admin-reports-client";

export default async function AdminReportsPage() {
  await requirePageUser(["ADMIN"]);
  const summary = await getAdminReportsSummary();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan Akademik"
        description="Ringkasan statistik mahasiswa per program studi, status KRS, dan rekap presensi kelas."
        breadcrumbs={[{ label: "Dashboard", href: "/admin" }, { label: "Laporan" }]}
        actions={
          <Link href="/api/admin/reports/export">
            <Button>
              <Download className="h-4 w-4" />
              Ekspor CSV
            </Button>
          </Link>
        }
      />
      <AdminReportsClient
        programStats={summary.programStats}
        krsSummary={summary.krsSummary}
        attendanceSummary={summary.attendanceSummary}
      />
    </div>
  );
}
