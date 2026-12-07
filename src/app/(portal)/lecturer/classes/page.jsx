import { requirePageUser } from "@/lib/auth/guards";
import { getActiveAcademicPeriod } from "@/modules/academic-master/master.repository";
import { listClassOfferings } from "@/modules/classes/classes.service";
import { PageHeader } from "@/components/layout/page-header";
import { LecturerClassesClient } from "@/components/lecturer/lecturer-classes-client";

export default async function LecturerClassesPage() {
  const user = await requirePageUser(["LECTURER"]);
  const activePeriod = await getActiveAcademicPeriod();
  const classes = await listClassOfferings({
    academicPeriodId: activePeriod?.id,
    lecturerId: user.lecturer.id,
  });

  return (
    <div>
      <PageHeader
        title="Kelas Saya"
        description="Daftar kelas yang Anda ampu pada periode akademik aktif."
        breadcrumbs={[{ label: "Beranda", href: "/lecturer" }, { label: "Kelas Saya" }]}
      />
      <LecturerClassesClient classes={classes} />
    </div>
  );
}
