"use client";
import * as React from "react";
import Link from "next/link";
import { formatDateTimeID } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableToolbar,
} from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, StatusBadge } from "@/components/ui/feedback";

export function PerwalianListClient({ rows }) {
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const filtered = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.nim.toLowerCase().includes(q) ||
        r.student_name.toLowerCase().includes(q) ||
        r.study_program_name.toLowerCase().includes(q)
    );
  }, [rows, debouncedSearch]);

  const pagination = usePagination(filtered, 10);

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Tidak ada data perwalian"
        description="Belum ada mahasiswa bimbingan dengan filter status yang dipilih."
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
          placeholder="Cari NIM, nama mahasiswa, atau prodi..."
          className="w-full sm:max-w-xs"
        />
      </TableToolbar>

      {filtered.length === 0 ? (
        <EmptyState
          title="Mahasiswa bimbingan tidak ditemukan"
          description={`Tidak ada mahasiswa yang cocok dengan "${search}".`}
          action={
            <Button variant="outline" size="sm" onClick={() => setSearch("")}>
              Reset Pencarian
            </Button>
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NIM</TableHead>
                <TableHead>Mahasiswa</TableHead>
                <TableHead>Program Studi</TableHead>
                <TableHead>SKS / Kelas</TableHead>
                <TableHead>Status KRS</TableHead>
                <TableHead>Waktu Ajuan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.map((r) => (
                <TableRow key={r.student_id}>
                  <TableCell className="font-semibold">{r.nim}</TableCell>
                  <TableCell>{r.student_name}</TableCell>
                  <TableCell>{r.study_program_name}</TableCell>
                  <TableCell>
                    {r.total_credits} SKS ({r.class_count} kelas)
                  </TableCell>
                  <TableCell>
                    {r.status ? (
                      <StatusBadge status={r.status} />
                    ) : (
                      <span className="text-xs text-[#64748B]">Belum isi</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-[#64748B]">
                    {formatDateTimeID(r.submitted_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    {r.study_plan_id ? (
                      <Link href={`/lecturer/perwalian/${r.study_plan_id}`}>
                        <Button
                          size="sm"
                          variant={r.status === "SUBMITTED" ? "default" : "outline"}
                        >
                          {r.status === "SUBMITTED" ? "Tinjau KRS" : "Detail"}
                        </Button>
                      </Link>
                    ) : (
                      <span className="text-xs text-[#64748B]">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationControls pagination={pagination} itemLabel="mahasiswa" />
        </Card>
      )}
    </div>
  );
}
