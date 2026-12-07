"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { formatDateID, formatDateTimeID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert } from "@/components/ui/feedback";
export function PeriodsClient({ initialItems }) {
    const router = useRouter();
    const pagination = usePagination(initialItems, 10);
    const [open, setOpen] = React.useState(false);
    const [krsTarget, setKrsTarget] = React.useState(null);
    const [name, setName] = React.useState("");
    const [academicYear, setAcademicYear] = React.useState("2026/2027");
    const [term, setTerm] = React.useState("GANJIL");
    const [startDate, setStartDate] = React.useState("");
    const [endDate, setEndDate] = React.useState("");
    const [krsStartAt, setKrsStartAt] = React.useState("");
    const [krsEndAt, setKrsEndAt] = React.useState("");
    const [isActive, setIsActive] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    async function handleCreate(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            await apiFetch("/api/admin/periods", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    academicYear,
                    term,
                    startDate,
                    endDate,
                    krsStartAt: krsStartAt ? new Date(krsStartAt).toISOString() : null,
                    krsEndAt: krsEndAt ? new Date(krsEndAt).toISOString() : null,
                    isActive,
                }),
            });
            setOpen(false);
            setFeedback({ type: "success", message: "Periode akademik berhasil dibuat." });
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    async function handleActivate(id) {
        setLoading(true);
        setFeedback(null);
        try {
            await apiFetch(`/api/admin/periods/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ action: "activate" }),
            });
            setFeedback({ type: "success", message: "Periode aktif berhasil diganti." });
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    async function handleSaveKrsWindow(e) {
        e.preventDefault();
        if (!krsTarget)
            return;
        setLoading(true);
        try {
            await apiFetch(`/api/admin/periods/${krsTarget.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    action: "krs_window",
                    krsStartAt: krsStartAt ? new Date(krsStartAt).toISOString() : null,
                    krsEndAt: krsEndAt ? new Date(krsEndAt).toISOString() : null,
                }),
            });
            setKrsTarget(null);
            setFeedback({ type: "success", message: "Jendela pengisian KRS diperbarui." });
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
            Tambah Periode Akademik
          </Button>
        }
      >
        <p className="text-sm text-[#64748B]">
          Kelola periode semester aktif serta jendela waktu pengisian KRS.
        </p>
      </TableToolbar>

      {initialItems.length === 0 ? (<EmptyState title="Belum ada periode akademik" description="Tambahkan periode akademik untuk memulai pengelolaan semester dan KRS."/>) : (<Card>
        <TableMobileList>
          {pagination.pagedItems.map((p) => {
            const termLabel = p.term === "GANJIL" ? "Ganjil" : p.term === "GENAP" ? "Genap" : "Pendek";
            return (
              <TableMobileCard
                key={p.id}
                title={p.name}
                subtitle={`${p.academic_year} (${termLabel})`}
                badge={p.is_active ? (<Badge variant="success"><CheckCircle2 className="h-3 w-3"/>Aktif</Badge>) : (<Badge variant="neutral">Tidak Aktif</Badge>)}
                meta={
                  <>
                    <p>Periode: {formatDateID(p.start_date)} s.d. {formatDateID(p.end_date)}</p>
                    <p>KRS: {p.krs_start_at && p.krs_end_at ? `${formatDateTimeID(p.krs_start_at)} s.d. ${formatDateTimeID(p.krs_end_at)}` : "Belum diatur"}</p>
                  </>
                }
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setKrsTarget(p);
                      setKrsStartAt(p.krs_start_at ? p.krs_start_at.slice(0, 16) : "");
                      setKrsEndAt(p.krs_end_at ? p.krs_end_at.slice(0, 16) : "");
                    }}>
                      Atur KRS
                    </Button>
                    {!p.is_active ? (<Button size="sm" onClick={() => handleActivate(p.id)} disabled={loading}>
                        Aktifkan
                      </Button>) : null}
                  </>
                }
              />
            );
          })}
        </TableMobileList>
        <div className="hidden sm:block">
          <Table fixed>
            <TableColGroup
              columns={[
                { className: "w-[14%] xl:w-[16%]" },
                { className: "w-[16%] xl:w-[15%]" },
                { className: "hidden md:table-column md:w-[18%] xl:w-[19%]" },
                { className: "hidden lg:table-column lg:w-[18%] xl:w-[19%]" },
                { className: "w-[11%]" },
                { className: "w-[23%] xl:w-[20%]" },
              ]}
            />
            <TableHeader>
              <TableRow>
                <TableHead>Periode</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead className="hidden md:table-cell">Rentang Periode</TableHead>
                <TableHead className="hidden lg:table-cell">Jadwal KRS</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.map((p) => {
                  const termLabel = p.term === "GANJIL" ? "Ganjil" : p.term === "GENAP" ? "Genap" : "Pendek";
                  return (<TableRow key={p.id}>
                  <TableCell>
                    <TableTwoLineCell primary={p.name}/>
                  </TableCell>
                  <TableCell className="text-[#475569]">{p.academic_year} ({termLabel})</TableCell>
                  <TableCell className="hidden text-xs text-[#475569] md:table-cell">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#172033]" title={formatDateID(p.start_date)}>{formatDateID(p.start_date)}</p>
                      <p className="mt-0.5 truncate text-[#64748B]" title={formatDateID(p.end_date)}>s.d. {formatDateID(p.end_date)}</p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-xs text-[#475569] lg:table-cell">
                    {p.krs_start_at && p.krs_end_at ? (<div className="min-w-0">
                        <p className="truncate" title={formatDateTimeID(p.krs_start_at)}>{formatDateTimeID(p.krs_start_at)}</p>
                        <p className="mt-0.5 truncate text-[#64748B]" title={formatDateTimeID(p.krs_end_at)}>s.d. {formatDateTimeID(p.krs_end_at)}</p>
                      </div>) : (<span className="text-[#64748B]">Belum diatur</span>)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {p.is_active ? (<Badge variant="success">
                        <CheckCircle2 className="h-3 w-3"/>
                        Aktif
                      </Badge>) : (<Badge variant="neutral">Tidak Aktif</Badge>)}
                  </TableCell>
                  <TableActionsCell>
                    <Button size="sm" variant="outline" onClick={() => {
                      setKrsTarget(p);
                      setKrsStartAt(p.krs_start_at ? p.krs_start_at.slice(0, 16) : "");
                      setKrsEndAt(p.krs_end_at ? p.krs_end_at.slice(0, 16) : "");
                    }}>
                      Atur KRS
                    </Button>
                    {!p.is_active ? (<Button size="sm" onClick={() => handleActivate(p.id)} disabled={loading}>
                        Aktifkan
                      </Button>) : null}
                  </TableActionsCell>
                </TableRow>);
              })}
            </TableBody>
          </Table>
        </div>
        <PaginationControls pagination={pagination} itemLabel="periode"/>
      </Card>)}

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Periode Akademik">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="per-name" required>Nama Periode</Label>
            <Input id="per-name" placeholder="2026/2027 Genap" value={name} onChange={(e) => setName(e.target.value)} required/>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="per-year" required>Tahun Akademik</Label>
              <Input id="per-year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} required/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="per-term" required>Semester</Label>
              <Select id="per-term" value={term} onChange={(e) => setTerm(e.target.value)}>
                <option value="GANJIL">Ganjil</option>
                <option value="GENAP">Genap</option>
                <option value="PENDEK">Pendek</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="per-start" required>Tanggal Mulai</Label>
              <Input id="per-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="per-end" required>Tanggal Selesai</Label>
              <Input id="per-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required/>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-[#172033]">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}/>
            Jadikan periode akademik aktif saat ini
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(krsTarget)} onClose={() => setKrsTarget(null)} title={`Atur Jadwal KRS (${krsTarget?.name ?? ""})`}>
        <form onSubmit={handleSaveKrsWindow} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="krs-open">Dibuka Pada</Label>
            <Input id="krs-open" type="datetime-local" value={krsStartAt} onChange={(e) => setKrsStartAt(e.target.value)}/>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="krs-close">Ditutup Pada</Label>
            <Input id="krs-close" type="datetime-local" value={krsEndAt} onChange={(e) => setKrsEndAt(e.target.value)}/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setKrsTarget(null)}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan Jadwal KRS"}</Button>
          </div>
        </form>
      </Modal>
    </div>);
}
