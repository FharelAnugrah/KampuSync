import { requirePageUser } from "@/lib/auth/guards";
import { getStudentPublishedGrades } from "@/modules/grades/grades.service";
import { PageHeader } from "@/components/layout/page-header";
import { StudentGradesClient } from "@/components/student/student-grades-client";

export default async function StudentGradesPage() {
  const user = await requirePageUser(["STUDENT"]);
  const rows = await getStudentPublishedGrades(user.student.id);

  return (
    <div>
      <PageHeader
        title="Nilai Mata Kuliah"
        description="Nilai akhir hanya ditampilkan setelah resmi diterbitkan oleh dosen pengampu."
        breadcrumbs={[{ label: "Beranda", href: "/student" }, { label: "Nilai" }]}
      />
      <StudentGradesClient rows={rows} />
    </div>
  );
}
