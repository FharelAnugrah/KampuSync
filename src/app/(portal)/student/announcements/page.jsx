import { requirePageUser } from "@/lib/auth/guards";
import { listPublishedAnnouncements } from "@/modules/portal/portal.service";
import { PageHeader } from "@/components/layout/page-header";
import { AnnouncementsClient } from "@/components/student/announcements-client";

export default async function StudentAnnouncementsPage() {
  await requirePageUser(["STUDENT", "LECTURER", "ADMIN"]);
  const announcements = await listPublishedAnnouncements();

  return (
    <div>
      <PageHeader
        title="Pengumuman"
        description="Informasi dan pengumuman resmi akademik Kampusync."
        breadcrumbs={[{ label: "Beranda", href: "/student" }, { label: "Pengumuman" }]}
      />
      <AnnouncementsClient announcements={announcements} />
    </div>
  );
}
