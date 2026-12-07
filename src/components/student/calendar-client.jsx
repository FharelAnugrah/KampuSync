"use client";
import * as React from "react";
import { Calendar } from "lucide-react";
import { formatDateID } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/feedback";

export function CalendarClient({ events }) {
  const pagination = usePagination(events, 10);

  if (events.length === 0) {
    return (
      <EmptyState
        title="Belum ada agenda kalender"
        description="Kalender akademik belum ditambahkan."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {pagination.pagedItems.map((ev) => (
          <Card key={ev.id}>
            <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{ev.event_type}</Badge>
                  {ev.period_name ? (
                    <span className="text-xs text-[#64748B]">{ev.period_name}</span>
                  ) : null}
                </div>
                <h3 className="font-semibold text-[#172033]">{ev.title}</h3>
                {ev.description ? <p className="text-sm text-[#475569]">{ev.description}</p> : null}
              </div>
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#172033]">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {formatDateID(ev.start_date)} – {formatDateID(ev.end_date)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PaginationControls
        pagination={pagination}
        itemLabel="agenda"
        className="rounded-xl border border-[#E2E8F0]"
      />
    </div>
  );
}
