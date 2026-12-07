"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { Modal, ConfirmDialog } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function StudyProgramsClient({ initialItems, faculties, }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [open, setOpen] = React.useState(false);
    const [editTarget, setEditTarget] = React.useState(null);
    const [archiveTarget, setArchiveTarget] = React.useState(null);
    const [facultyId, setFacultyId] = React.useState(faculties[0]?.id ?? "");
    const [code, setCode] = React.useState("");
    const [name, setName] = React.useState("");
    const [degreeLevel, setDegreeLevel] = React.useState("S1");
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const filtered = React.useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        if (!q)
            return initialItems;
        return initialItems.filter((p) => p.code.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            p.faculty_name.toLowerCase().includes(q));
    }, [initialItems, debouncedSearch]);
    const pagination = usePagination(filtered, 10);
    async function handleSave(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            if (editTarget) {
                await apiFetch(`/api/admin/study-programs/${editTarget.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ facultyId, code, name, degreeLevel }),
                });
                setFeedback({ type: "success", message: "Program studi diperbarui." });
                setEditTarget(null);
            }
            else {
                await apiFetch("/api/admin/study-programs", {
                    method: "POST",
                    body: JSON.stringify({ facultyId, code, name, degreeLevel }),
                });
                setFeedback({ type: "success", message: "Program studi ditambahkan." });
                setOpen(false);
            }
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    async function handleToggleStatus() {
        if (!archiveTarget)
            return;
        setLoading(true);
        try {
            const next = archiveTarget.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
            await apiFetch(`/api/admin/study-programs/${archiveTarget.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: next }),
            });
            setArchiveTarget(null);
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
          <Button onClick={() => {
            setEditTarget(null);
            setFacultyId(faculties[0]?.id ?? "");
            setCode("");
            setName("");
            setDegreeLevel("S1");
            setOpen(true);
          }}>
            <Plus className="h-4 w-4"/>
            Tambah Program Studi
          </Button>
        }
      >
        <SearchInput value={search} onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
        }} placeholder="Cari prodi atau fakultas..." className="w-full sm:max-w-xs"/>
      </TableToolbar>

      {filtered.length === 0 ? (<EmptyState title={search ? "Program studi tidak ditemukan" : "Belum ada program studi"} description={search ? `Tidak ada program studi yang cocok dengan "${search}".` : "Tambahkan program studi untuk menghubungkan mahasiswa dan mata kuliah."} action={search ? (<Button variant="outline" size="sm" onClick={() => setSearch("")}>Reset Pencarian</Button>) : null}/>) : (<Card>
          <TableMobileList>
            {pagination.pagedItems.map((p) => (
              <TableMobileCard
                key={p.id}
                title={p.name}
                subtitle={`Kode ${p.code} • Jenjang ${p.degree_level}`}
                badge={<StatusBadge status={p.status}/>}
                meta={<p>Fakultas: {p.faculty_name}</p>}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(p);
                      setFacultyId(p.faculty_id);
                      setCode(p.code);
                      setName(p.name);
                      setDegreeLevel(p.degree_level);
                    }}>
                      Ubah
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(p)}>
                      {p.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
                    </Button>
                  </>
                }
              />
            ))}
          </TableMobileList>
          <div className="hidden sm:block">
            <Table fixed>
              <TableColGroup
                columns={[
                  { className: "w-[11%] xl:w-[10%]" },
                  { className: "w-[25%] xl:w-[26%]" },
                  { className: "w-[10%]" },
                  { className: "hidden md:table-column md:w-[21%] xl:w-[22%]" },
                  { className: "w-[12%]" },
                  { className: "w-[21%] xl:w-[20%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Program Studi</TableHead>
                  <TableHead>Jenjang</TableHead>
                  <TableHead className="hidden md:table-cell">Fakultas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((p) => (<TableRow key={p.id}>
                    <TableCell className="whitespace-nowrap font-semibold">{p.code}</TableCell>
                    <TableCell>
                      <TableTwoLineCell
                        primary={p.name}
                        secondary={p.faculty_name}
                        secondaryClassName="md:hidden"
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[#475569]">{p.degree_level}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="line-clamp-2 leading-snug text-[#475569]" title={p.faculty_name}>{p.faculty_name}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={p.status}/></TableCell>
                    <TableActionsCell>
                      <Button size="sm" variant="outline" onClick={() => {
                        setEditTarget(p);
                        setFacultyId(p.faculty_id);
                        setCode(p.code);
                        setName(p.name);
                        setDegreeLevel(p.degree_level);
                      }}>
                        Ubah
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(p)}>
                        {p.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
                      </Button>
                    </TableActionsCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="program studi"/>
        </Card>)}

      <Modal open={open || Boolean(editTarget)} onClose={() => {
            setOpen(false);
            setEditTarget(null);
        }} title={editTarget ? "Ubah Program Studi" : "Tambah Program Studi"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sp-fac" required>Fakultas</Label>
            <Select id="sp-fac" value={facultyId} onChange={(e) => setFacultyId(e.target.value)}>
              {faculties.map((f) => (<option key={f.id} value={f.id}>{f.code}: {f.name}</option>))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sp-code" required>Kode Prodi</Label>
              <Input id="sp-code" value={code} onChange={(e) => setCode(e.target.value)} required/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sp-deg" required>Jenjang</Label>
              <Select id="sp-deg" value={degreeLevel} onChange={(e) => setDegreeLevel(e.target.value)}>
                {["D3", "D4", "S1", "S2", "S3", "PROFESSION"].map((d) => (<option key={d} value={d}>{d}</option>))}
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-name" required>Nama Program Studi</Label>
            <Input id="sp-name" value={name} onChange={(e) => setName(e.target.value)} required/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setOpen(false); setEditTarget(null); }}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(archiveTarget)} onClose={() => setArchiveTarget(null)} onConfirm={handleToggleStatus} loading={loading} destructive={archiveTarget?.status === "ACTIVE"} title={archiveTarget?.status === "ACTIVE" ? "Arsipkan Program Studi?" : "Aktifkan Program Studi?"} description={`Riwayat akademik mahasiswa tetap terjaga. Lanjutkan perubahan status "${archiveTarget?.name}"?`}/>
    </div>);
}
