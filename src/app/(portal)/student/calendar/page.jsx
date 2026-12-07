import { requirePageUser } from "@/lib/auth/guards";
import { listAcademicEvents } from "@/modules/portal/portal.service";
import { PageHeader } from "@/components/layout/page-header";
import { CalendarClient } from "@/components/student/calendar-client";

export default async function StudentCalendarPage() {
  await requirePageUser(["STUDENT", "LECTURER", "ADMIN"]);
  const events = await listAcademicEvents();

  return (
    <div>
      <PageHeader
        title="Kalender Akademik"
        description="Jadwal kegiatan akademik penting universitas dan tenggat KRS."
        breadcrumbs={[{ label: "Beranda", href: "/student" }, { label: "Kalender Akademik" }]}
      />
      <CalendarClient events={events} />
    </div>
  );
}
