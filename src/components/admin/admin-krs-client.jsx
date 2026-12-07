"use client";
import * as React from "react";
import { formatDateTimeID } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { Select } from "@/components/ui/form-controls";
import {
  Table,
  TableBody,
  TableCell,
  TableColGroup,
  TableHead,
  TableHeader,
  TableMobileCard,
  TableMobileList,
  TableRow,
  TableToolbar,
  TableTwoLineCell,
} from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, StatusBadge } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export function AdminKrsClient({ initialRows }) {
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return initialRows.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.nim.toLowerCase().includes(q) ||
        r.student_name.toLowerCase().includes(q) ||
        r.program_name.toLowerCase().includes(q) ||
        (r.advisor_name ?? "").toLowerCase().includes(q)
      );
    });
  }, [initialRows, debouncedSearch, statusFilter]);

  const pagination = usePagination(filtered, 10);

  if (initialRows.length === 0) {
    return (
      <EmptyState
        title="Belum ada KRS pada periode aktif"
        description="Mahasiswa belum menyimpan atau mengajukan KRS pada semester aktif saat ini."
      />
    );
  }

  return (
    <div className="space-y-4">
      <TableToolbar>
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
          }}
          placeholder="Cari NIM, mahasiswa, atau prodi..."
          className="w-full sm:max-w-xs"
        />
        <Select
          aria-label="Filter status KRS"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            pagination.resetPage();
          }}
          className="w-full sm:w-48"
        >
          <option value="">Semua Status</option>
          <option value="DRAFT">Draft</option>
          <option value="SUBMITTED">Diajukan</option>
          <option value="APPROVED">Disetujui</option>
          <option value="REJECTED">Ditolak</option>
        </Select>
      </TableToolbar>

      {filtered.length === 0 ? (
        <EmptyState
          title="KRS tidak ditemukan"
          description="Tidak ada data KRS yang cocok dengan pencarian atau filter status saat ini."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("");
                pagination.resetPage();
              }}
            >
              Reset Filter
            </Button>
          }
        />
      ) : (
        <Card>
          <TableMobileList>
            {pagination.pagedItems.map((r) => (
              <TableMobileCard
                key={r.id}
                title={r.student_name}
                subtitle={`${r.nim} • ${r.program_name}`}
                badge={<StatusBadge status={r.status} />}
                meta={
                  <>
                    <p>
                      Total SKS: {r.total_credits} SKS • Dosen Wali:{" "}
                      {r.advisor_name ?? "Belum ditetapkan"}
                    </p>
                    <p>
                      Diajukan:{" "}
                      {r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}
                    </p>
                  </>
                }
              />
            ))}
          </TableMobileList>
          <div className="hidden sm:block">
            <Table fixed>
              <TableColGroup
                columns={[
                  { className: "w-[14%] xl:w-[13%]" },
                  { className: "w-[19%] xl:w-[20%]" },
                  { className: "hidden md:table-column md:w-[17%]" },
                  { className: "hidden lg:table-column lg:w-[16%]" },
                  { className: "w-[9%]" },
                  { className: "w-[11%]" },
                  { className: "hidden md:table-column md:w-[14%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>NIM</TableHead>
                  <TableHead>Mahasiswa</TableHead>
                  <TableHead className="hidden md:table-cell">Program Studi</TableHead>
                  <TableHead className="hidden lg:table-cell">Dosen Wali</TableHead>
                  <TableHead>SKS</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Diajukan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="whitespace-nowrap font-semibold tabular-nums">
                      {r.nim}
                    </TableCell>
                    <TableCell>
                      <TableTwoLineCell primary={r.student_name} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span
                        className="line-clamp-2 leading-snug text-[#475569]"
                        title={r.program_name}
                      >
                        {r.program_name}
                      </span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {r.advisor_name ? (
                        <span
                          className="line-clamp-2 leading-snug text-[#172033]"
                          title={r.advisor_name}
                        >
                          {r.advisor_name}
                        </span>
                      ) : (
                        <span className="text-xs text-[#64748B]">Belum ditetapkan</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium tabular-nums">
                      {r.total_credits} SKS
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell
                      className="hidden text-xs leading-snug text-[#64748B] md:table-cell"
                      title={r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}
                    >
                      {r.submitted_at ? formatDateTimeID(r.submitted_at) : "Belum diajukan"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="KRS" />
        </Card>
      )}
    </div>
  );
}
