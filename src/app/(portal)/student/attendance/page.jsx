import { headers } from "next/headers";
import { requirePageUser } from "@/lib/auth/guards";
import { getStudentAttendanceOverview } from "@/modules/attendance/attendance.service";
import { PageHeader } from "@/components/layout/page-header";
import { StudentAttendanceClient } from "@/components/student/student-attendance-client";

const MOBILE_UA_REGEX = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

export default async function StudentAttendancePage() {
  const user = await requirePageUser(["STUDENT"]);
  const [overview, headerList] = await Promise.all([
    getStudentAttendanceOverview(user.student.id),
    headers(),
  ]);
  const userAgent = headerList.get("user-agent") ?? "";
  const initialIsMobile = MOBILE_UA_REGEX.test(userAgent);

  return (
    <div>
      <PageHeader
        title="Presensi Kuliah"
        description={
          initialIsMobile
            ? "Pindai QR Code sesi aktif atau masukkan kode presensi dan pantau rekap kehadiran."
            : "Masukkan kode presensi sesi aktif dari dosen dan pantau rekap kehadiran per mata kuliah."
        }
        breadcrumbs={[{ label: "Beranda", href: "/student" }, { label: "Presensi" }]}
      />
      <StudentAttendanceClient
        openQrSessions={overview.openQrSessions}
        recaps={overview.recaps}
        initialIsMobile={initialIsMobile}
      />
    </div>
  );
}
