"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { formatDayName, formatTimeRange } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { Modal } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function ClassesClient({ initialItems, courses, lecturers, periods, }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [open, setOpen] = React.useState(false);
    const activePeriod = periods.find((p) => p.is_active) ?? periods[0];
    const [courseId, setCourseId] = React.useState(courses[0]?.id ?? "");
    const [lecturerId, setLecturerId] = React.useState(lecturers[0]?.id ?? "");
    const [academicPeriodId, setAcademicPeriodId] = React.useState(activePeriod?.id ?? "");
    const [classCode, setClassCode] = React.useState("A");
    const [capacity, setCapacity] = React.useState("35");
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const filtered = React.useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        if (!q)
            return initialItems;
        return initialItems.filter((c) => c.course_code.toLowerCase().includes(q) ||
            c.course_name.toLowerCase().includes(q) ||
            c.lecturer_name.toLowerCase().includes(q));
    }, [initialItems, debouncedSearch]);
    const pagination = usePagination(filtered, 10);
    async function handleCreate(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            await apiFetch("/api/admin/classes", {
                method: "POST",
                body: JSON.stringify({
                    courseId,
                    lecturerId,
                    academicPeriodId,
                    classCode,
                    capacity: Number(capacity),
                }),
            });
            setOpen(false);
            setFeedback({ type: "success", message: "Kelas perkuliahan berhasil dibuka." });
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    return (<div className="space-y-4">
      {feedback ? <FeedbackAlert type={feedback.type} message={feedback.message}/> : null}

      <TableToolbar
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4"/>
            Buka Kelas Baru
          </Button>
        }
      >
        <SearchInput value={search} onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
        }} placeholder="Cari mata kuliah atau dosen..." className="w-full sm:max-w-xs"/>
      </TableToolbar>

      {filtered.length === 0 ? (<EmptyState title={search ? "Kelas tidak ditemukan" : "Belum ada kelas dibuka"} description={search ? `Tidak ada kelas yang cocok dengan "${search}".` : "Buka kelas dari mata kuliah pada periode aktif."} action={search ? (<Button variant="outline" size="sm" onClick={() => setSearch("")}>Reset Pencarian</Button>) : null}/>) : (<Card>
          <TableMobileList>
            {pagination.pagedItems.map((c) => (
              <TableMobileCard
                key={c.id}
                title={`${c.course_code}-${c.class_code} • ${c.course_name}`}
                subtitle={`${c.credits} SKS • ${c.study_program_name}`}
                badge={<StatusBadge status={c.status}/>}
                meta={
                  <>
                    <p>Dosen: {c.lecturer_name} • Peserta: {c.enrolled_count}/{c.capacity}</p>
                    <p>
                      Jadwal: {c.schedules.length === 0 ? "Belum dijadwalkan" : c.schedules.map((s) => `${formatDayName(s.dayOfWeek)} ${formatTimeRange(s.startTime, s.endTime)} (${s.room})`).join("; ")}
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
                  { className: "w-[27%]" },
                  { className: "hidden md:table-column md:w-[14%]" },
                  { className: "hidden lg:table-column lg:w-[18%]" },
                  { className: "w-[21%]" },
                  { className: "w-[10%]" },
                  { className: "w-[10%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>Mata Kuliah & Kelas</TableHead>
                  <TableHead className="hidden md:table-cell">Periode</TableHead>
                  <TableHead className="hidden lg:table-cell">Dosen Pengampu</TableHead>
                  <TableHead>Jadwal</TableHead>
                  <TableHead>Peserta</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((c) => (<TableRow key={c.id}>
                    <TableCell>
                      <TableTwoLineCell
                        primary={`${c.course_code}-${c.class_code} • ${c.course_name}`}
                        primaryTitle={`${c.course_code}-${c.class_code} ${c.course_name}`}
                        secondary={`${c.credits} SKS • ${c.study_program_name}`}
                        secondaryTitle={c.study_program_name}
                      />
                    </TableCell>
                    <TableCell className="hidden truncate whitespace-nowrap text-xs text-[#475569] md:table-cell" title={c.period_name}>{c.period_name}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="line-clamp-2 leading-snug text-[#172033]" title={c.lecturer_name}>{c.lecturer_name}</span>
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {c.schedules.length === 0 ? (<span className="text-[#B7791F]">Belum dijadwalkan</span>) : (<div className="space-y-0.5">{c.schedules.map((s) => (<p key={s.id} className="truncate" title={`${formatDayName(s.dayOfWeek)} ${formatTimeRange(s.startTime, s.endTime)} (${s.room})`}>
                            {formatDayName(s.dayOfWeek)}, {formatTimeRange(s.startTime, s.endTime)} ({s.room})
                          </p>))}</div>)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium tabular-nums">{c.enrolled_count}/{c.capacity}</TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={c.status}/></TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="kelas"/>
        </Card>)}

      <Modal open={open} onClose={() => setOpen(false)} title="Buka Kelas Perkuliahan">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cls-period" required>Periode Akademik</Label>
            <Select id="cls-period" value={academicPeriodId} onChange={(e) => setAcademicPeriodId(e.target.value)}>
              {periods.map((p) => (<option key={p.id} value={p.id}>{p.name}{p.is_active ? " (Aktif)" : ""}</option>))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cls-course" required>Mata Kuliah</Label>
            <Select id="cls-course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (<option key={c.id} value={c.id}>{c.code}: {c.name} ({c.credits} SKS)</option>))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cls-lec" required>Dosen Pengampu</Label>
            <Select id="cls-lec" value={lecturerId} onChange={(e) => setLecturerId(e.target.value)}>
              {lecturers.map((l) => (<option key={l.id} value={l.id}>{l.full_name}</option>))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cls-code" required>Kode Kelas</Label>
              <Input id="cls-code" value={classCode} onChange={(e) => setClassCode(e.target.value)} required/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-cap" required>Kapasitas</Label>
              <Input id="cls-cap" type="number" min={1} max={500} value={capacity} onChange={(e) => setCapacity(e.target.value)} required/>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>
    </div>);
}
