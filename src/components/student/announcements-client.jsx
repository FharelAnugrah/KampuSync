"use client";
import * as React from "react";
import { formatDateTimeID } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/feedback";

export function AnnouncementsClient({ announcements }) {
  const pagination = usePagination(announcements, 10);

  if (announcements.length === 0) {
    return (
      <EmptyState
        title="Belum ada pengumuman"
        description="Belum ada pengumuman yang dipublikasikan."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {pagination.pagedItems.map((a) => (
          <Card key={a.id}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{a.title}</CardTitle>
              <Badge variant="info">{a.category}</Badge>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                {a.content}
              </p>
              <p className="mt-3 text-xs text-[#64748B]">
                Diterbitkan {formatDateTimeID(a.published_at)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <PaginationControls
        pagination={pagination}
        itemLabel="pengumuman"
        className="rounded-xl border border-[#E2E8F0]"
      />
    </div>
  );
}
