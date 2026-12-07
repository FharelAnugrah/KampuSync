"use client";
import * as React from "react";
import Link from "next/link";
import { formatDayName, formatTimeRange } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, StatusBadge } from "@/components/ui/feedback";

export function LecturerClassesClient({ classes }) {
  const pagination = usePagination(classes, 8);

  if (classes.length === 0) {
    return (
      <EmptyState
        title="Belum ada kelas diampu"
        description="Anda belum ditugaskan mengampu kelas pada periode aktif."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {pagination.pagedItems.map((c) => (
          <Card key={c.id}>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">{c.study_program_name}</p>
                  <h3 className="text-base font-semibold text-[#172033]">
                    {c.course_code}-{c.class_code} • {c.course_name}
                  </h3>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-xs text-[#475569]">
                {c.credits} SKS • Peserta: {c.enrolled_count}/{c.capacity}
              </p>
              <p className="text-xs text-[#64748B]">
                {c.schedules.length === 0
                  ? "Jadwal belum ditetapkan"
                  : c.schedules
                      .map(
                        (s) =>
                          `${formatDayName(s.dayOfWeek)} ${formatTimeRange(
                            s.startTime,
                            s.endTime
                          )} (${s.room})`
                      )
                      .join(" • ")}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href={`/lecturer/attendance?classId=${c.id}`}>
                  <Button size="sm" variant="outline">
                    Kelola Presensi
                  </Button>
                </Link>
                <Link href={`/lecturer/grades?classId=${c.id}`}>
                  <Button size="sm">Kelola Nilai</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PaginationControls
        pagination={pagination}
        itemLabel="kelas"
        className="rounded-xl border border-[#E2E8F0]"
      />
    </div>
  );
}
